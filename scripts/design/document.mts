import { createHash } from "node:crypto";

import {
  COMPONENT_GROUPS,
  type ComponentMatch,
  isIconName,
  matchComponent,
} from "./registry.mts";
import type {
  Box,
  CapturedColor,
  CapturedElement,
  CapturedFade,
  CapturedGradient,
  CapturedImage,
  CapturedLayout,
  CapturedNode,
  CapturedPaint,
  CapturedText,
  CapturedTextStyle,
  CapturedVector,
  Viewport,
} from "./types.mts";
import {
  getThemeMode,
  toFigmaColor,
  type VariableAlias,
  type VariableStore,
} from "./variables.mts";

interface FigmaPaint {
  type: string;
  blendMode: "NORMAL";
  [key: string]: unknown;
}

export interface FigmaNode {
  id: string;
  name: string;
  type: string;
  absoluteBoundingBox?: Box;
  children?: FigmaNode[];
  fills?: FigmaPaint[];
  strokes?: FigmaPaint[];
  effects?: object[];
  componentId?: string;
  layoutMode?: string;
  [key: string]: unknown;
}

interface ComponentRecord {
  match: ComponentMatch;
  variants: Map<
    string,
    { node: FigmaNode; properties: Record<string, string> }
  >;
}

interface ScreenInput {
  page: string;
  name: string;
  viewport: Viewport;
  light: CapturedElement;
  dark: CapturedElement;
}

interface BuildContext {
  viewport: Viewport;
  frame: Box;
}

const SCREEN_GAP = 120;
const COMPONENT_GAP = 32;
const COMPONENT_PADDING = 24;
const COMPONENT_ROW_WIDTH = 3000;
const SECTION_GAP = 96;
const PIXEL_TOLERANCE = 0.75;
const SCREEN_FONT = "SN Pro";

function round(value: number): number {
  return Number(value.toFixed(3));
}

function roundBox(box: Box): Box {
  return {
    x: round(box.x),
    y: round(box.y),
    width: round(box.width),
    height: round(box.height),
  };
}

function isClose(first: number, second: number): boolean {
  return Math.abs(first - second) <= PIXEL_TOLERANCE;
}

function isSameBox(first: Box, second: Box): boolean {
  return (
    isClose(first.x, second.x) &&
    isClose(first.y, second.y) &&
    isClose(first.width, second.width) &&
    isClose(first.height, second.height)
  );
}

function intersects(first: Box, second: Box): boolean {
  return (
    first.x < second.x + second.width &&
    first.x + first.width > second.x &&
    first.y < second.y + second.height &&
    first.y + first.height > second.y
  );
}

function isGradient(paint: CapturedPaint): paint is CapturedGradient {
  return "stops" in paint;
}

function createBaseNode(id: string, name: string, type: string, box: Box) {
  const bounds = roundBox(box);
  return {
    id,
    name,
    type,
    scrollBehavior: "SCROLLS",
    blendMode: "PASS_THROUGH",
    absoluteBoundingBox: bounds,
    absoluteRenderBounds: bounds,
    constraints: { vertical: "TOP", horizontal: "LEFT" },
    fills: [] as FigmaPaint[],
    strokes: [] as FigmaPaint[],
    strokeWeight: 0,
    strokeAlign: "INSIDE",
    effects: [] as object[],
  };
}

function getSignature(node: FigmaNode): string {
  const children = (node.children ?? []).map(getSignature).join(",");
  return `${node.type === "COMPONENT" ? "INSTANCE" : node.type}(${children})`;
}

function visitNodes(node: FigmaNode, visit: (node: FigmaNode) => void): void {
  visit(node);
  node.children?.forEach((child) => visitNodes(child, visit));
}

function moveNode(node: FigmaNode, dx: number, dy: number): void {
  visitNodes(node, (current) => {
    for (const key of ["absoluteBoundingBox", "absoluteRenderBounds"]) {
      const box = current[key] as Box | undefined;
      if (box) {
        current[key] = roundBox({ ...box, x: box.x + dx, y: box.y + dy });
      }
    }
  });
}

function findAutoLayout(
  layout: CapturedLayout,
  box: Box,
  children: FigmaNode[],
): Record<string, unknown> | undefined {
  const boxes = children.flatMap((child) =>
    child.layoutPositioning === "ABSOLUTE" || !child.absoluteBoundingBox
      ? []
      : [child.absoluteBoundingBox],
  );
  if (!boxes.length) {
    return undefined;
  }
  const { isRow, gap, padding } = layout;
  const [top, right, bottom, left] = padding;
  const main = isRow ? "width" : "height";
  const cross = isRow ? "height" : "width";
  const mainStart = isRow ? left : top;
  const crossStart = isRow ? top : left;
  const mainSpace = box[main] - (isRow ? left + right : top + bottom);
  const crossSpace = box[cross] - (isRow ? top + bottom : left + right);
  const used =
    boxes.reduce((sum, child) => sum + child[main], 0) +
    gap * (boxes.length - 1);
  const isBetween = layout.justify === "space-between" && boxes.length > 1;
  const free = mainSpace - used;
  const spacing = isBetween ? gap + free / (boxes.length - 1) : gap;
  const primary = isBetween
    ? "SPACE_BETWEEN"
    : layout.justify === "center"
      ? "CENTER"
      : layout.justify.endsWith("end")
        ? "MAX"
        : "MIN";
  const counter =
    layout.align === "center"
      ? "CENTER"
      : layout.align.endsWith("end")
        ? "MAX"
        : "MIN";
  let cursor =
    mainStart +
    (primary === "CENTER" ? free / 2 : primary === "MAX" ? free : 0);
  for (const child of boxes) {
    const offset = (crossSpace - child[cross]) / 2;
    const expectedCross =
      crossStart +
      (counter === "CENTER" ? offset : counter === "MAX" ? offset * 2 : 0);
    const mainPosition = isRow ? child.x - box.x : child.y - box.y;
    const crossPosition = isRow ? child.y - box.y : child.x - box.x;
    if (
      !isClose(mainPosition, cursor) ||
      !isClose(crossPosition, expectedCross)
    ) {
      return undefined;
    }
    cursor += child[main] + spacing;
  }
  return {
    layoutMode: isRow ? "HORIZONTAL" : "VERTICAL",
    primaryAxisSizingMode: "FIXED",
    counterAxisSizingMode: "FIXED",
    primaryAxisAlignItems: primary,
    counterAxisAlignItems: counter,
    itemSpacing: round(gap),
    paddingTop: round(top),
    paddingRight: round(right),
    paddingBottom: round(bottom),
    paddingLeft: round(left),
  };
}

function createDashedPath(length: number, width: number): string {
  const dash = width >= 3 ? 2 * width : 3 * width;
  const gap = width >= 3 ? width : 2 * width;
  const minCount = Math.floor((length + gap) / (dash + gap));
  const maxCount = minCount + 1;
  const minGap = (length - minCount * dash) / (minCount - 1);
  const maxGap = (length - maxCount * dash) / (maxCount - 1);
  const isMin = maxGap <= 0 || Math.abs(minGap - gap) < Math.abs(maxGap - gap);
  const step = dash + (isMin ? minGap : maxGap);
  return Array.from({ length: isMin ? minCount : maxCount }, (_, index) => {
    const x = round(index * step);
    return `M${x} 0H${round(x + dash)}V${width}H${x}Z`;
  }).join("");
}

export class DocumentBuilder {
  private readonly variables: VariableStore;
  private readonly imageRefs: Map<string, string>;
  private readonly components = new Map<string, ComponentRecord>();
  private readonly pages = new Map<string, FigmaNode[]>();
  private nextId = 1;

  constructor(variables: VariableStore, imageRefs: Map<string, string>) {
    this.variables = variables;
    this.imageRefs = imageRefs;
  }

  addScreen({ page, name, viewport, light, dark }: ScreenInput): void {
    const context = { viewport, frame: light.box };
    const node = this.convertElement(light, dark, context, true);
    if (!node) {
      return;
    }
    node.name = `${name} — ${viewport} ${light.box.width}`;
    node.clipsContent = true;
    this.assignInstanceIds(node);
    const frames = this.pages.get(page) ?? [];
    frames.push(node);
    this.pages.set(page, frames);
  }

  addStates({
    viewport,
    light,
    dark,
  }: Omit<ScreenInput, "page" | "name">): void {
    this.convertElement(light, dark, { viewport, frame: light.box }, true);
  }

  build(name: string, pageOrder: string[]) {
    const canvases = pageOrder.map((page) => {
      const children =
        page === "Components"
          ? this.layoutComponents()
          : this.layoutScreens(this.pages.get(page) ?? []);
      return this.createCanvas(page, children);
    });
    const components: Record<string, object> = {};
    const componentSets: Record<string, object> = {};
    for (const canvas of canvases) {
      visitNodes(canvas, (node) => {
        if (node.type === "COMPONENT_SET") {
          componentSets[node.id] = this.describeComponent(node.name);
          for (const child of node.children ?? []) {
            components[child.id] = {
              ...this.describeComponent(`${node.name}/${child.name}`),
              name: child.name,
              componentSetId: node.id,
            };
          }
        } else if (node.type === "COMPONENT" && !components[node.id]) {
          components[node.id] = this.describeComponent(node.name);
        }
      });
    }
    return {
      document: {
        id: "0:0",
        name: "Document",
        type: "DOCUMENT",
        scrollBehavior: "SCROLLS",
        children: canvases,
      },
      components,
      componentSets,
      schemaVersion: 0,
      styles: {},
      name,
      version: "1",
      role: "owner",
      editorType: "figma",
    };
  }

  private describeComponent(name: string) {
    return {
      key: createHash("sha1").update(name).digest("hex"),
      name,
      description: "",
      remote: false,
      documentationLinks: [],
    };
  }

  private createId(): string {
    return `1:${this.nextId++}`;
  }

  private createCanvas(name: string, children: FigmaNode[]): FigmaNode {
    return {
      id: `0:${name.replace(/\W+/g, "")}`,
      name,
      type: "CANVAS",
      scrollBehavior: "SCROLLS",
      backgroundColor: { r: 0.9, g: 0.9, b: 0.91, a: 1 },
      prototypeStartNodeID: null,
      flowStartingPoints: [],
      prototypeDevice: { type: "NONE", rotation: "NONE" },
      children,
    };
  }

  private toSolidPaint(light: CapturedColor, dark: CapturedColor): FigmaPaint {
    const { color, opacity, variable } = this.variables.resolveColor(
      light,
      dark,
    );
    return {
      type: "SOLID",
      blendMode: "NORMAL",
      ...(opacity === undefined ? {} : { opacity: round(opacity) }),
      color,
      ...(variable ? { boundVariables: { color: variable } } : {}),
    };
  }

  private toGradientPaint(
    light: CapturedGradient,
    dark: CapturedGradient,
  ): FigmaPaint {
    return {
      type: light.type,
      blendMode: "NORMAL",
      gradientHandlePositions: light.handles,
      gradientStops: light.stops.map((stop, index) => {
        const { color, opacity, variable } = this.variables.resolveColor(
          stop.color,
          dark.stops[index]?.color ?? stop.color,
        );
        if (opacity !== undefined) {
          return {
            position: stop.position,
            color: { ...color, a: opacity },
          };
        }
        return {
          position: stop.position,
          color,
          ...(variable ? { boundVariables: { color: variable } } : {}),
        };
      }),
    };
  }

  private toPaint(light: CapturedPaint, dark: CapturedPaint): FigmaPaint {
    if (isGradient(light)) {
      return this.toGradientPaint(light, isGradient(dark) ? dark : light);
    }
    return this.toSolidPaint(light, isGradient(dark) ? light : dark);
  }

  private convert(
    light: CapturedNode,
    dark: CapturedNode,
    context: BuildContext,
  ): FigmaNode | undefined {
    if (light.kind !== dark.kind) {
      throw new Error(`Themes render different trees at "${light.name}"`);
    }
    if (!intersects(light.box, context.frame)) {
      return undefined;
    }
    switch (light.kind) {
      case "element":
        return this.convertElement(light, dark as CapturedElement, context);
      case "text":
        return this.convertText(light, dark as CapturedText);
      case "vector":
        return this.convertVector(light, dark as CapturedVector);
      case "image":
        return this.convertImage(light);
      case "fade":
        return this.convertFade(light, dark as CapturedFade);
    }
  }

  private convertElement(
    light: CapturedElement,
    dark: CapturedElement,
    context: BuildContext,
    isRoot = false,
  ): FigmaNode | undefined {
    if (light.children.length !== dark.children.length) {
      throw new Error(`Themes render different trees at "${light.name}"`);
    }
    const match = isRoot ? undefined : matchComponent(light, context.viewport);
    const children = light.children
      .map((child, index) => ({ child, index }))
      .toSorted((first, second) => first.child.order - second.child.order)
      .flatMap(({ child, index }) => {
        const node = this.convert(
          child,
          dark.children[index] ?? child,
          context,
        );
        if (node && child.order !== 0 && light.layout) {
          node.layoutPositioning = this.isInFlow(child, light)
            ? "AUTO"
            : "ABSOLUTE";
        }
        return node ? [node] : [];
      });

    const node: FigmaNode = {
      ...createBaseNode(this.createId(), "", "FRAME", light.box),
      name: match?.name ?? this.getLayerName(light),
      clipsContent: light.isClipping,
      children,
    };
    const hasAppearance = this.applyAppearance(node, light, dark);
    if (light.mode) {
      node.explicitVariableModes = getThemeMode(light.mode);
    }

    const [onlyChild] = children;
    if (!isRoot && !match && !hasAppearance && !light.mode) {
      if (!onlyChild) {
        return undefined;
      }
      const isWrapper =
        children.length === 1 &&
        (onlyChild.type === "TEXT" ||
          isSameBox(light.box, onlyChild.absoluteBoundingBox ?? light.box));
      if (isWrapper) {
        if (light.components.length && onlyChild.type === "FRAME") {
          onlyChild.name = this.getLayerName(light);
        }
        return onlyChild;
      }
    }
    if (light.layout) {
      Object.assign(node, findAutoLayout(light.layout, light.box, children));
    }
    return match ? this.createInstance(node, match) : node;
  }

  private isInFlow(child: CapturedNode, parent: CapturedElement): boolean {
    return (
      child.kind !== "element" ||
      (child.box.x >= parent.box.x - PIXEL_TOLERANCE &&
        !/(?:^|\s)(?:absolute|fixed)(?=\s|$)/.test(child.className))
    );
  }

  private getLayerName(element: CapturedElement): string {
    return element.components[0]?.name ?? element.name;
  }

  private applyAppearance(
    node: FigmaNode,
    light: CapturedElement,
    dark: CapturedElement,
  ): boolean {
    const isVisible = (first: CapturedColor, second: CapturedColor) =>
      Boolean(first.token) || first.rgba[3] > 0 || second.rgba[3] > 0;
    let hasAppearance = false;
    const [topLeft, topRight, bottomRight, bottomLeft] = light.radii;
    if (light.radii.every((radius) => radius === topLeft)) {
      node.cornerRadius = topLeft;
      const variable = this.variables.resolveRadius(topLeft, light.className);
      if (variable) {
        node.boundVariables = { cornerRadius: variable };
      }
    } else {
      node.rectangleCornerRadii = [topLeft, topRight, bottomRight, bottomLeft];
    }

    const hasBorder = light.border.widths.some((width) => width > 0);
    const isBorderVisible =
      hasBorder && isVisible(light.border.color, dark.border.color);
    if (isVisible(light.background, dark.background)) {
      hasAppearance = true;
      const paint = this.toSolidPaint(light.background, dark.background);
      if (light.isBackgroundInset && hasBorder && !isBorderVisible) {
        node.children?.unshift(this.createInsetBackground(light, paint));
      } else {
        node.fills = [paint];
      }
    }
    if (isBorderVisible) {
      hasAppearance = true;
      const paint = this.toSolidPaint(light.border.color, dark.border.color);
      const [top, right, bottom, left] = light.border.widths;
      if (light.border.isDashed) {
        node.children?.push(this.createDashedLine(light, paint));
      } else {
        node.strokes = [paint];
        node.strokeWeight = Math.max(...light.border.widths);
        if (new Set(light.border.widths).size > 1) {
          node.individualStrokeWeights = { top, right, bottom, left };
        }
      }
    }
    light.shadows.forEach((shadow, index) => {
      const darkColor = dark.shadows[index]?.color ?? shadow.color;
      if (!isVisible(shadow.color, darkColor)) {
        return;
      }
      hasAppearance = true;
      node.effects?.push({
        type: shadow.isInset ? "INNER_SHADOW" : "DROP_SHADOW",
        visible: true,
        blendMode: "NORMAL",
        color: toFigmaColor(shadow.color.rgba),
        offset: { x: shadow.x, y: shadow.y },
        radius: shadow.blur,
        spread: shadow.spread,
        showShadowBehindNode: false,
      });
    });
    if (light.blur) {
      hasAppearance = true;
      node.effects?.push({
        type: "LAYER_BLUR",
        visible: true,
        radius: light.blur,
      });
    }
    if (light.backdropBlur) {
      hasAppearance = true;
      node.effects?.push({
        type: "BACKGROUND_BLUR",
        visible: true,
        radius: light.backdropBlur,
      });
    }
    if (light.opacity < 1) {
      hasAppearance = true;
      node.opacity = light.opacity;
    }
    return hasAppearance || light.isClipping;
  }

  private createInsetBackground(
    element: CapturedElement,
    paint: FigmaPaint,
  ): FigmaNode {
    const [top, right, bottom, left] = element.border.widths;
    const box = {
      x: element.box.x + left,
      y: element.box.y + top,
      width: Math.max(0, element.box.width - left - right),
      height: Math.max(0, element.box.height - top - bottom),
    };
    return {
      ...createBaseNode(this.createId(), "Background", "RECTANGLE", box),
      constraints: { vertical: "TOP_BOTTOM", horizontal: "LEFT_RIGHT" },
      layoutPositioning: "ABSOLUTE",
      fills: [paint],
      cornerRadius: Math.max(0, element.radii[0] - left),
    };
  }

  private createDashedLine(
    element: CapturedElement,
    paint: FigmaPaint,
  ): FigmaNode {
    const [top, , bottom] = element.border.widths;
    const width = top || bottom;
    const box = {
      x: element.box.x,
      y: top ? element.box.y : element.box.y + element.box.height - width,
      width: element.box.width,
      height: width,
    };
    return {
      ...createBaseNode(this.createId(), "Dashed line", "VECTOR", box),
      layoutPositioning: "ABSOLUTE",
      fills: [paint],
      fillGeometry: [
        { path: createDashedPath(box.width, width), windingRule: "NONZERO" },
      ],
      strokeGeometry: [],
    };
  }

  private toTextStyle(style: CapturedTextStyle) {
    return {
      fontFamily: style.fontFamily,
      fontPostScriptName: null,
      fontStyle: style.isItalic ? "Italic" : "Regular",
      italic: style.isItalic,
      fontWeight: style.fontWeight,
      fontSize: round(style.fontSize),
      letterSpacing: round(style.letterSpacing),
      lineHeightPx: round(style.lineHeight),
      lineHeightPercentFontSize: round(
        (style.lineHeight / style.fontSize) * 100,
      ),
      lineHeightUnit: "PIXELS",
      textDecoration: style.decoration,
      ...(style.isTabular ? { opentypeFlags: { TNUM: 1 } } : {}),
    };
  }

  private convertText(light: CapturedText, dark: CapturedText): FigmaNode {
    const longest = light.runs.reduce(
      (best, run, index) =>
        run.length > (light.runs[best]?.length ?? 0) ? index : best,
      0,
    );
    const base = light.runs[longest];
    if (!base) {
      throw new Error(`Text "${light.name}" has no style`);
    }
    const toFill = (index: number) => {
      const color = light.runs[index]?.style.color ?? base.style.color;
      return [this.toSolidPaint(color, dark.runs[index]?.style.color ?? color)];
    };
    const node: FigmaNode = {
      ...createBaseNode(this.createId(), light.name, "TEXT", light.box),
      fills: toFill(longest),
      characters: light.characters,
      style: {
        ...this.toTextStyle(base.style),
        textAlignHorizontal: light.align,
        textAlignVertical: "TOP",
        textAutoResize: "WIDTH_AND_HEIGHT",
        ...(light.isTruncated ? { textTruncation: "ENDING" } : {}),
      },
      layoutVersion: 4,
      characterStyleOverrides: [],
      styleOverrideTable: {},
      lineTypes: light.characters.split("\n").map(() => "NONE"),
      lineIndentations: light.characters.split("\n").map(() => 0),
    };
    const signatures = light.runs.map((run) => JSON.stringify(run.style));
    if (new Set(signatures).size > 1) {
      const overrides: Record<string, object> = {};
      node.characterStyleOverrides = light.runs.flatMap((run, index) => {
        const isBase = signatures[index] === signatures[longest];
        if (!isBase) {
          overrides[index + 1] = {
            ...this.toTextStyle(run.style),
            fills: toFill(index),
          };
        }
        return Array.from({ length: run.length }, () =>
          isBase ? 0 : index + 1,
        );
      });
      node.styleOverrideTable = overrides;
    }
    return node;
  }

  private convertVector(
    light: CapturedVector,
    dark: CapturedVector,
  ): FigmaNode {
    return {
      ...createBaseNode(this.createId(), light.name, "VECTOR", light.box),
      constraints: { vertical: "SCALE", horizontal: "SCALE" },
      fills: light.fill
        ? [this.toPaint(light.fill, dark.fill ?? light.fill)]
        : [],
      fillGeometry: [
        {
          path: light.path,
          windingRule: light.isEvenOdd ? "EVENODD" : "NONZERO",
        },
      ],
      strokes: light.stroke
        ? [this.toSolidPaint(light.stroke, dark.stroke ?? light.stroke)]
        : [],
      strokeWeight: round(light.strokeWidth),
      strokeAlign: "CENTER",
      strokeCap: "ROUND",
      strokeJoin: "ROUND",
      strokeGeometry: [],
    };
  }

  private convertImage(light: CapturedImage): FigmaNode {
    const imageRef = this.imageRefs.get(light.source);
    if (!imageRef) {
      throw new Error(`Image ${light.source} was not downloaded`);
    }
    return {
      ...createBaseNode(this.createId(), light.name, "RECTANGLE", light.box),
      constraints: { vertical: "SCALE", horizontal: "SCALE" },
      opacity: light.opacity,
      cornerRadius: light.radii[0],
      fills: [
        {
          type: "IMAGE",
          blendMode: "NORMAL",
          scaleMode: light.fit,
          imageRef,
        },
      ],
    };
  }

  private convertFade(light: CapturedFade, dark: CapturedFade): FigmaNode {
    return {
      ...createBaseNode(this.createId(), light.name, "RECTANGLE", light.box),
      layoutPositioning: "ABSOLUTE",
      fills: [this.toGradientPaint(light.gradient, dark.gradient)],
    };
  }

  private createInstance(node: FigmaNode, match: ComponentMatch): FigmaNode {
    let record = this.components.get(match.name);
    if (!record) {
      record = { match, variants: new Map() };
      this.components.set(match.name, record);
    }
    node.type = "INSTANCE";
    const signature = getSignature(node);
    const isStrict = match.name !== "Button" && !isIconName(match.name);
    let properties = match.variant;
    let key = "";
    let layout = 1;
    let variant = record.variants.get(key);
    do {
      properties = isStrict
        ? { ...match.variant, Layout: String(layout) }
        : match.variant;
      key = JSON.stringify(properties);
      variant = record.variants.get(key);
      layout += 1;
    } while (isStrict && variant && getSignature(variant.node) !== signature);

    if (!variant) {
      const component = structuredClone(node);
      visitNodes(component, (current) => {
        current.id = this.createId();
      });
      component.type = "COMPONENT";
      delete component.layoutPositioning;
      component.children?.forEach((child) => this.assignInstanceIds(child));
      variant = { node: component, properties };
      record.variants.set(key, variant);
    }
    node.componentId = variant.node.id;
    node.overrides = [];
    return node;
  }

  private assignInstanceIds(root: FigmaNode): void {
    const mains = new Map(
      [...this.components.values()].flatMap((record) =>
        [...record.variants.values()].map(({ node }) => [node.id, node]),
      ),
    );
    const assign = (node: FigmaNode) => {
      const main = node.componentId ? mains.get(node.componentId) : undefined;
      if (node.type !== "INSTANCE" || !main) {
        node.children?.forEach(assign);
        return;
      }
      const mainIds: string[] = [];
      visitNodes(main, (current) => mainIds.push(current.id));
      const isMatching = getSignature(main) === getSignature(node);
      let index = 0;
      visitNodes(node, (current) => {
        if (current !== node) {
          const sourceId = isMatching ? mainIds[index] : current.id;
          current.id = `I${node.id.replace(/^I/, "")};${sourceId?.replace(/^I/, "")}`;
        }
        index += 1;
      });
    };
    assign(root);
  }

  private layoutScreens(frames: FigmaNode[]): FigmaNode[] {
    let x = 0;
    for (const frame of frames) {
      const box = frame.absoluteBoundingBox;
      if (box) {
        moveNode(frame, x - box.x, -box.y);
        x += box.width + SCREEN_GAP;
      }
    }
    return frames;
  }

  private createTitle(
    characters: string,
    y: number,
    fontSize: number,
  ): FigmaNode {
    const lineHeight = fontSize * 1.25;
    return {
      ...createBaseNode(this.createId(), characters, "TEXT", {
        x: 0,
        y,
        width: characters.length * fontSize * 0.7,
        height: lineHeight,
      }),
      characters,
      fills: [
        {
          type: "SOLID",
          blendMode: "NORMAL",
          color: { r: 0.09, g: 0.09, b: 0.09, a: 1 },
        },
      ],
      style: {
        fontFamily: SCREEN_FONT,
        fontWeight: 700,
        fontSize,
        lineHeightPx: lineHeight,
        letterSpacing: 0,
        textAlignHorizontal: "LEFT",
        textAlignVertical: "TOP",
        textAutoResize: "WIDTH_AND_HEIGHT",
      },
      characterStyleOverrides: [],
      styleOverrideTable: {},
    };
  }

  private layoutComponents(): FigmaNode[] {
    const nodes: FigmaNode[] = [];
    let y = 0;
    for (const group of COMPONENT_GROUPS) {
      const records = [...this.components.values()]
        .filter((record) => record.match.group === group)
        .toSorted((first, second) =>
          first.match.name.localeCompare(second.match.name),
        );
      if (!records.length) {
        continue;
      }
      nodes.push(this.createTitle(group, y, 48));
      y += 60 + COMPONENT_GAP;
      let x = 0;
      let rowHeight = 0;
      for (const record of records) {
        const node = this.createComponentSet(record);
        const box = node.absoluteBoundingBox;
        if (!box) {
          continue;
        }
        if (x > 0 && x + box.width > COMPONENT_ROW_WIDTH) {
          x = 0;
          y += rowHeight + COMPONENT_GAP;
          rowHeight = 0;
        }
        moveNode(node, x - box.x, y - box.y);
        nodes.push(node);
        x += box.width + COMPONENT_GAP;
        rowHeight = Math.max(rowHeight, box.height);
      }
      y += rowHeight + SECTION_GAP;
    }
    return nodes;
  }

  private createComponentSet(record: ComponentRecord): FigmaNode {
    const variants = [...record.variants.values()];
    const names = [
      ...new Set(variants.flatMap(({ properties }) => Object.keys(properties))),
    ].filter(
      (name) =>
        new Set(variants.map(({ properties }) => properties[name])).size > 1,
    );
    if (variants.length === 1 || !names.length) {
      const [variant] = variants;
      if (!variant) {
        throw new Error(`${record.match.name} has no variants`);
      }
      variant.node.name = record.match.name;
      return variant.node;
    }

    let x = COMPONENT_PADDING;
    let y = COMPONENT_PADDING;
    let rowHeight = 0;
    let width = 0;
    for (const { node, properties } of variants) {
      const box = node.absoluteBoundingBox;
      if (!box) {
        continue;
      }
      if (x > COMPONENT_PADDING && x + box.width > COMPONENT_ROW_WIDTH / 2) {
        x = COMPONENT_PADDING;
        y += rowHeight + COMPONENT_PADDING;
        rowHeight = 0;
      }
      node.name = names
        .map((name) => `${name}=${properties[name] ?? "Default"}`)
        .join(", ");
      moveNode(node, x - box.x, y - box.y);
      x += box.width + COMPONENT_PADDING;
      width = Math.max(width, x);
      rowHeight = Math.max(rowHeight, box.height);
    }
    const definitions = Object.fromEntries(
      names.map((name) => [
        name,
        {
          type: "VARIANT",
          defaultValue: variants[0]?.properties[name],
          variantOptions: [
            ...new Set(variants.map(({ properties }) => properties[name])),
          ],
        },
      ]),
    );
    const background = this.variables.resolveToken("background");
    return {
      ...createBaseNode(this.createId(), record.match.name, "COMPONENT_SET", {
        x: 0,
        y: 0,
        width,
        height: y + rowHeight + COMPONENT_PADDING,
      }),
      cornerRadius: 16,
      clipsContent: false,
      fills: [
        {
          type: "SOLID",
          blendMode: "NORMAL",
          color: background.color,
          boundVariables: { color: background.variable as VariableAlias },
        },
      ],
      componentPropertyDefinitions: definitions,
      children: variants.map(({ node }) => node),
    };
  }

  finishInstances(): void {
    const definitions = new Map<string, Record<string, object>>();
    for (const record of this.components.values()) {
      const variants = [...record.variants.values()];
      for (const { node, properties } of variants) {
        definitions.set(
          node.id,
          Object.fromEntries(
            Object.entries(properties)
              .filter(([name, value]) =>
                variants.some((variant) => variant.properties[name] !== value),
              )
              .map(([name, value]) => [
                name,
                { value, type: "VARIANT", boundVariables: {} },
              ]),
          ),
        );
      }
    }
    const apply = (node: FigmaNode) => {
      const properties = definitions.get(node.componentId ?? "");
      if (node.type === "INSTANCE" && properties) {
        node.componentProperties = properties;
      }
    };
    for (const record of this.components.values()) {
      for (const { node } of record.variants.values()) {
        visitNodes(node, apply);
        this.linkButtonState(record, node);
      }
    }
    for (const frames of this.pages.values()) {
      frames.forEach((frame) => visitNodes(frame, apply));
    }
  }

  private linkButtonState(record: ComponentRecord, node: FigmaNode): void {
    const variant = [...record.variants.values()].find(
      (item) => item.node === node,
    );
    if (variant?.properties.State !== "Default") {
      return;
    }
    const hover = record.variants.get(
      JSON.stringify({ ...variant.properties, State: "Hover" }),
    );
    if (hover) {
      node.interactions = [
        {
          trigger: { type: "ON_HOVER" },
          actions: [
            {
              type: "NODE",
              destinationId: hover.node.id,
              navigation: "CHANGE_TO",
              transition: null,
              preserveScrollPosition: false,
            },
          ],
        },
      ];
    }
  }
}
