import type { CapturedElement, Viewport } from "./types.mts";

type VariantProperties = Record<string, string>;

interface ComponentDefinition {
  group: string;
  isResponsive?: boolean;
  getVariant?: (
    element: CapturedElement,
    props: Record<string, string | number | boolean>,
  ) => VariantProperties;
}

const BUTTON_VARIANT_CLASSES: [className: string, variant: string][] = [
  ["bg-primary-soft", "soft"],
  ["bg-primary", "default"],
  ["bg-secondary", "secondary"],
  ["bg-destructive/10", "destructive"],
  ["border-border", "outline"],
  ["underline-offset-4", "link"],
  ["hover:text-primary", "plain"],
];

function toTitle(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function getState(element: CapturedElement): string {
  if (element.state) {
    return element.state;
  }
  if (element.attributes["aria-busy"] === "true") {
    return "Pending";
  }
  if ("disabled" in element.attributes) {
    return "Disabled";
  }
  if (element.attributes["aria-invalid"] === "true") {
    return "Invalid";
  }
  return "Default";
}

function containsComponent(element: CapturedElement, name: string): boolean {
  return element.children.some(
    (child) =>
      child.kind === "element" &&
      (child.components.some((component) => component.name === name) ||
        containsComponent(child, name)),
  );
}

function getButtonVariant(
  element: CapturedElement,
  props: Record<string, string | number | boolean>,
): VariantProperties {
  const classNames = element.className.split(/\s+/);
  const variant =
    props.variant ??
    BUTTON_VARIANT_CLASSES.find(([className]) =>
      classNames.includes(className),
    )?.[1] ??
    "ghost";
  const state = getState(element);
  const isText = (index: number) => element.children[index]?.kind === "text";
  const icons = element.children.filter(
    (child) => child.kind === "element" && child.isIcon,
  ).length;
  const hasText = element.children.some(
    (child) =>
      child.kind === "text" ||
      (child.kind === "element" &&
        !child.isIcon &&
        child.children.some((item) => item.kind === "text")),
  );
  const icon =
    !icons || state === "Pending"
      ? "None"
      : !hasText
        ? "Only"
        : isText(0) || element.children[0]?.name === "span"
          ? "Trailing"
          : "Leading";
  return {
    Variant: toTitle(String(variant)),
    Size: toTitle(String(props.size ?? "default")),
    State: state,
    Icon: icon,
  };
}

const COMPONENTS: Record<string, ComponentDefinition> = {
  Button: { group: "Controls", getVariant: getButtonVariant },
  Input: {
    group: "Controls",
    getVariant: (element) => ({ State: getState(element) }),
  },
  TabsTrigger: {
    group: "Controls",
    getVariant: (element) => ({
      State:
        "data-active" in element.attributes
          ? "Active"
          : element.attributes["aria-disabled"] === "true"
            ? "Disabled"
            : "Default",
    }),
  },
  ProductOptionTabs: { group: "Controls", isResponsive: true },
  ThemeSwitcher: { group: "Controls" },
  Separator: { group: "Controls" },
  Header: { group: "Layout", isResponsive: true },
  Footer: { group: "Layout", isResponsive: true },
  StickyBar: { group: "Layout", isResponsive: true },
  ProductCategoryFilters: { group: "Menu", isResponsive: true },
  ProductCard: {
    group: "Menu",
    isResponsive: true,
    getVariant: (element) => ({
      State: getState(element),
      Vegetarian: containsComponent(element, "LeafIcon") ? "True" : "False",
    }),
  },
  PizzaImage: { group: "Menu", isResponsive: true },
  AuthUserAvatar: { group: "Controls" },
};

export const COMPONENT_GROUPS = ["Controls", "Layout", "Menu", "Icons"];

export interface ComponentMatch {
  name: string;
  group: string;
  variant: VariantProperties;
}

export function isIconName(name: string): boolean {
  return /^[A-Z]\w+Icon$/.test(name);
}

export function matchComponent(
  element: CapturedElement,
  viewport: Viewport,
): ComponentMatch | undefined {
  const isButtonLink = /(?:^|\s)group\/button(?=\s|$)/.test(element.className);
  const component =
    element.components.find(
      ({ name }) => COMPONENTS[name] || isIconName(name),
    ) ?? (isButtonLink ? { name: "Button", props: {} } : undefined);
  if (!component) {
    return undefined;
  }
  if (isIconName(component.name)) {
    return {
      name: component.name,
      group: "Icons",
      variant: { Weight: toTitle(String(component.props.weight ?? "regular")) },
    };
  }
  const definition = COMPONENTS[component.name];
  if (!definition) {
    return undefined;
  }
  return {
    name: component.name,
    group: definition.group,
    variant: {
      ...definition.getVariant?.(element, component.props),
      ...(definition.isResponsive ? { Viewport: viewport } : {}),
    },
  };
}
