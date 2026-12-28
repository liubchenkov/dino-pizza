export type Rgba = [red: number, green: number, blue: number, alpha: number];

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface CapturedColor {
  rgba: Rgba;
  hint: string;
  isStatic?: boolean;
  token?: string;
}

export interface CapturedGradient {
  type: "GRADIENT_LINEAR" | "GRADIENT_RADIAL";
  handles: Point[];
  stops: { position: number; color: CapturedColor }[];
}

export type CapturedPaint = CapturedColor | CapturedGradient;

export interface CapturedComponent {
  name: string;
  props: Record<string, string | number | boolean>;
}

export interface CapturedShadow {
  isInset: boolean;
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: CapturedColor;
}

export interface CapturedTextStyle {
  fontFamily: string;
  fontWeight: number;
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  isItalic: boolean;
  isTabular: boolean;
  decoration: "NONE" | "UNDERLINE" | "STRIKETHROUGH";
  color: CapturedColor;
}

export interface CapturedLayout {
  isRow: boolean;
  gap: number;
  padding: [top: number, right: number, bottom: number, left: number];
  justify: string;
  align: string;
}

interface CapturedBase {
  name: string;
  box: Box;
  order: number;
  opacity: number;
}

export interface CapturedElement extends CapturedBase {
  kind: "element";
  tag: string;
  components: CapturedComponent[];
  className: string;
  state: string;
  attributes: Record<string, string>;
  background: CapturedColor;
  isBackgroundInset: boolean;
  border: {
    widths: [top: number, right: number, bottom: number, left: number];
    color: CapturedColor;
    isDashed: boolean;
  };
  radii: [number, number, number, number];
  shadows: CapturedShadow[];
  blur: number;
  backdropBlur: number;
  isClipping: boolean;
  isIcon: boolean;
  mode?: "light" | "dark";
  layout?: CapturedLayout;
  children: CapturedNode[];
}

export interface CapturedText extends CapturedBase {
  kind: "text";
  characters: string;
  runs: { length: number; style: CapturedTextStyle }[];
  align: "LEFT" | "CENTER" | "RIGHT";
  lineCount: number;
  isTruncated: boolean;
}

export interface CapturedVector extends CapturedBase {
  kind: "vector";
  path: string;
  isEvenOdd: boolean;
  fill?: CapturedPaint;
  stroke?: CapturedColor;
  strokeWidth: number;
}

export interface CapturedImage extends CapturedBase {
  kind: "image";
  source: string;
  fit: "FILL" | "FIT" | "STRETCH";
  radii: [number, number, number, number];
}

export interface CapturedFade extends CapturedBase {
  kind: "fade";
  gradient: CapturedGradient;
}

export type CapturedNode =
  | CapturedElement
  | CapturedText
  | CapturedVector
  | CapturedImage
  | CapturedFade;

export interface CaptureOptions {
  componentNames: string[];
}

export interface CaptureResult {
  root: CapturedElement;
  tokens: Record<string, Rgba>;
}

export type Viewport = "Desktop" | "Mobile";
