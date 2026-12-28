import type { CapturedColor, Rgba } from "./types.mts";

const THEME_COLLECTION = "VariableCollectionId:1:0";
const RADIUS_COLLECTION = "VariableCollectionId:2:0";
const LIGHT_MODE = "1:0";
const DARK_MODE = "1:1";
const RADIUS_MODE = "2:0";
const COLOR_TOLERANCE = 0.003;
const PREFERRED_TOKENS = [
  "foreground",
  "background",
  "muted-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "border",
  "card",
];

export interface FigmaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface VariableAlias {
  type: "VARIABLE_ALIAS";
  id: string;
}

export interface ResolvedColor {
  color: FigmaColor;
  opacity?: number;
  variable?: VariableAlias;
}

interface ColorToken {
  id: string;
  light: Rgba;
  dark: Rgba;
}

export function toFigmaColor([r, g, b, a]: Rgba): FigmaColor {
  return { r, g, b, a };
}

function isSameColor(first: Rgba, second: Rgba): boolean {
  return first.every(
    (value, index) => Math.abs(value - (second[index] ?? 0)) < COLOR_TOLERANCE,
  );
}

function withAlpha([r, g, b]: Rgba, alpha: number): Rgba {
  return [r, g, b, alpha];
}

export class VariableStore {
  private readonly colors = new Map<string, ColorToken>();
  private readonly radii = new Map<string, { id: string; value: number }>();
  private derivedCount = 0;

  constructor(
    light: Record<string, Rgba>,
    dark: Record<string, Rgba>,
    radii: Record<string, number>,
  ) {
    for (const [name, value] of Object.entries(light)) {
      this.addColor(name, value, dark[name] ?? value);
    }
    for (const [name, value] of Object.entries(radii)) {
      this.radii.set(name, {
        id: `VariableID:2:${this.radii.size + 1}`,
        value,
      });
    }
  }

  resolveRadius(value: number, className: string): VariableAlias | undefined {
    const name = className.match(
      /(?:^|\s)rounded-(sm|md|lg|xl|2xl|3xl|4xl)(?=\s|$)/,
    )?.[1];
    const radius = name ? this.radii.get(name) : undefined;
    return radius && Math.abs(radius.value - value) < 0.05
      ? { type: "VARIABLE_ALIAS", id: radius.id }
      : undefined;
  }

  resolveColor(light: CapturedColor, dark: CapturedColor): ResolvedColor {
    if (light.token) {
      const token = this.colors.get(light.token);
      if (token) {
        return {
          color: toFigmaColor(light.rgba),
          variable: { type: "VARIABLE_ALIAS", id: token.id },
        };
      }
    }
    if (light.isStatic) {
      return { color: toFigmaColor(light.rgba) };
    }
    const exact = this.findToken(
      light,
      (token) =>
        isSameColor(token.light, light.rgba) &&
        isSameColor(token.dark, dark.rgba),
    );
    if (exact) {
      return {
        color: toFigmaColor(light.rgba),
        variable: { type: "VARIABLE_ALIAS", id: exact.id },
      };
    }
    const alpha = light.rgba[3];
    const tinted =
      alpha < 1 && Math.abs(alpha - dark.rgba[3]) < COLOR_TOLERANCE
        ? this.findToken(
            light,
            (token) =>
              token.light[3] === 1 &&
              token.dark[3] === 1 &&
              isSameColor(token.light, withAlpha(light.rgba, 1)) &&
              isSameColor(token.dark, withAlpha(dark.rgba, 1)),
          )
        : undefined;
    if (tinted) {
      return {
        color: toFigmaColor(withAlpha(light.rgba, 1)),
        opacity: alpha,
        variable: { type: "VARIABLE_ALIAS", id: tinted.id },
      };
    }
    if (isSameColor(light.rgba, dark.rgba)) {
      return { color: toFigmaColor(light.rgba) };
    }
    const derived = this.addColor(
      this.getDerivedName(light),
      light.rgba,
      dark.rgba,
    );
    return {
      color: toFigmaColor(light.rgba),
      variable: { type: "VARIABLE_ALIAS", id: derived.id },
    };
  }

  resolveToken(name: string): Required<Omit<ResolvedColor, "opacity">> {
    const token = this.colors.get(name);
    if (!token) {
      throw new Error(`Unknown color token ${name}`);
    }
    return {
      color: toFigmaColor(token.light),
      variable: { type: "VARIABLE_ALIAS", id: token.id },
    };
  }

  toJson(): object {
    const describe = (id: string, name: string) => ({
      id,
      name,
      key: id.replaceAll(/\D+/g, "-"),
      remote: false,
      description: "",
      hiddenFromPublishing: false,
      scopes: ["ALL_SCOPES"],
      codeSyntax: name.startsWith("derived/")
        ? {}
        : { WEB: `var(--${name.replace("/", "-")})` },
    });
    const colorVariables = [...this.colors].map(([name, token]) => ({
      ...describe(token.id, name),
      variableCollectionId: THEME_COLLECTION,
      resolvedType: "COLOR",
      valuesByMode: {
        [LIGHT_MODE]: toFigmaColor(token.light),
        [DARK_MODE]: toFigmaColor(token.dark),
      },
    }));
    const radiusVariables = [...this.radii].map(([name, radius]) => ({
      ...describe(radius.id, `radius/${name}`),
      variableCollectionId: RADIUS_COLLECTION,
      resolvedType: "FLOAT",
      valuesByMode: { [RADIUS_MODE]: radius.value },
    }));
    const createCollection = (
      id: string,
      name: string,
      modes: { modeId: string; name: string }[],
      variableIds: string[],
    ) => ({
      id,
      name,
      key: id.replaceAll(/\D+/g, "-"),
      modes,
      defaultModeId: modes[0]?.modeId,
      remote: false,
      hiddenFromPublishing: false,
      variableIds,
    });
    return {
      status: 200,
      error: false,
      meta: {
        variables: Object.fromEntries(
          [...colorVariables, ...radiusVariables].map((variable) => [
            variable.id,
            variable,
          ]),
        ),
        variableCollections: {
          [THEME_COLLECTION]: createCollection(
            THEME_COLLECTION,
            "Theme",
            [
              { modeId: LIGHT_MODE, name: "Light" },
              { modeId: DARK_MODE, name: "Dark" },
            ],
            colorVariables.map((variable) => variable.id),
          ),
          [RADIUS_COLLECTION]: createCollection(
            RADIUS_COLLECTION,
            "Radius",
            [{ modeId: RADIUS_MODE, name: "Default" }],
            radiusVariables.map((variable) => variable.id),
          ),
        },
      },
    };
  }

  private addColor(name: string, light: Rgba, dark: Rgba): ColorToken {
    const token = {
      id: `VariableID:1:${this.colors.size + 1}`,
      light,
      dark,
    };
    this.colors.set(name, token);
    return token;
  }

  private findToken(
    color: CapturedColor,
    isMatch: (token: ColorToken) => boolean,
  ): ColorToken | undefined {
    const matches = [...this.colors].filter(([, token]) => isMatch(token));
    const hint = color.hint.replace(/^[a-z]+-/, "").replace(/\/\d+$/, "");
    const hinted = matches.find(([name]) => name === hint);
    const preferred = PREFERRED_TOKENS.map((name) =>
      matches.find(([matchName]) => matchName === name),
    ).find(Boolean);
    return (hinted ?? preferred ?? matches[0])?.[1];
  }

  private getDerivedName(color: CapturedColor): string {
    const base = `derived/${color.hint || "color"}`;
    if (!this.colors.has(base)) {
      return base;
    }
    this.derivedCount += 1;
    return `${base}-${this.derivedCount}`;
  }
}

export function getThemeMode(mode: "light" | "dark"): Record<string, string> {
  return { [THEME_COLLECTION]: mode === "dark" ? DARK_MODE : LIGHT_MODE };
}
