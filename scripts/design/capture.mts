import type {
  Box,
  CapturedColor,
  CapturedComponent,
  CapturedElement,
  CapturedFade,
  CapturedGradient,
  CapturedLayout,
  CapturedNode,
  CapturedPaint,
  CapturedShadow,
  CapturedTextStyle,
  CapturedVector,
  CaptureOptions,
  CaptureResult,
  Point,
  Rgba,
} from "./types.mts";

export async function captureDocument(
  options: CaptureOptions,
): Promise<CaptureResult> {
  interface Fiber {
    type: unknown;
    tag: number;
    return: Fiber | null;
    child: Fiber | null;
    sibling: Fiber | null;
    memoizedProps: unknown;
    _debugInfo?: { name?: string; props?: Record<string, unknown> }[] | null;
  }

  interface TextGlyph {
    text: string;
    style: CapturedTextStyle;
    left: number;
    right: number;
    middle: number;
  }

  type PathCommand = { type: "M" | "L" | "C" | "Z"; points: Point[] };

  const HOST_ROOT_TAG = 3;
  const PORTAL_TAG = 4;
  const HOST_TEXT_TAG = 6;
  const IGNORED_SELECTOR =
    "script,style,link,meta,template,title,noscript,head,nextjs-portal,next-route-announcer,vercel-live-feedback,.tsqd-parent-container,[data-base-ui-focus-guard],[data-base-ui-inert]";
  const SHAPE_SELECTOR = "path,rect,circle,ellipse,line,polyline,polygon";
  const componentNames = new Set(options.componentNames);

  const probe = document.createElement("i");
  document.body.append(probe);
  const colorCache = new Map<string, Rgba>();

  function toRgba(color: string): Rgba {
    const cached = colorCache.get(color);
    if (cached) {
      return cached;
    }
    probe.style.color = "";
    probe.style.color = `color(from ${color} srgb r g b / alpha)`;
    const numbers = getComputedStyle(probe).color.match(/-?[\d.]+(?:e-?\d+)?/g);
    const [red = 0, green = 0, blue = 0, alpha = 1] = (numbers ?? []).map(
      Number,
    );
    const clamp = (value: number) => Math.min(1, Math.max(0, value));
    const rgba: Rgba = [clamp(red), clamp(green), clamp(blue), clamp(alpha)];
    colorCache.set(color, rgba);
    return rgba;
  }

  function findColorHint(element: Element, property: string): string {
    const pattern = new RegExp(
      `(?:^|\\s)${property}-((?!\\[)(?:primary|secondary|muted|accent|card|popover|background|foreground|destructive|border|input|ring|white|black|[a-z]+-\\d+)[a-z0-9-]*(?:/\\d+)?)(?=\\s|$)`,
    );
    let current: Element | null = element;
    while (current) {
      const match = (current.getAttribute("class") ?? "").match(pattern);
      if (match) {
        return `${property}-${match[1]}`;
      }
      if (property !== "text") {
        break;
      }
      current = current.parentElement;
    }
    return "";
  }

  function readColor(
    element: Element,
    color: string,
    property: string,
  ): CapturedColor {
    return {
      rgba: toRgba(color),
      hint: findColorHint(element, property),
      token:
        property === "bg"
          ? (element.getAttribute("data-design-token") ?? undefined)
          : undefined,
    };
  }

  function getPageBox(element: Element): Box {
    const rect = element.getBoundingClientRect();
    return {
      x: rect.left + window.scrollX,
      y: rect.top + window.scrollY,
      width: rect.width,
      height: rect.height,
    };
  }

  function getFiber(element: Element): Fiber | undefined {
    const key = Object.keys(element).find((name) =>
      name.startsWith("__reactFiber$"),
    );
    return key ? (element as unknown as Record<string, Fiber>)[key] : undefined;
  }

  function hasHostNode(fiber: Fiber | null): boolean {
    if (!fiber || fiber.tag === PORTAL_TAG) {
      return false;
    }
    if (typeof fiber.type === "string" || fiber.tag === HOST_TEXT_TAG) {
      return true;
    }
    for (let child = fiber.child; child; child = child.sibling) {
      if (hasHostNode(child)) {
        return true;
      }
    }
    return false;
  }

  function toPlainProps(props: unknown): CapturedComponent["props"] {
    const plain: CapturedComponent["props"] = {};
    for (const [key, value] of Object.entries(
      (props ?? {}) as Record<string, unknown>,
    )) {
      if (
        key !== "className" &&
        (typeof value === "string" ||
          typeof value === "number" ||
          typeof value === "boolean")
      ) {
        plain[key] = value;
      }
    }
    return plain;
  }

  function getFiberName(fiber: Fiber): string | undefined {
    const type = fiber.type as {
      displayName?: string;
      name?: string;
      render?: { displayName?: string; name?: string };
    } | null;
    return (
      type?.displayName ??
      type?.name ??
      type?.render?.displayName ??
      type?.render?.name
    );
  }

  function getServerComponents(fiber: Fiber): CapturedComponent[] {
    return (fiber._debugInfo ?? []).flatMap((info) =>
      info.name ? [{ name: info.name, props: toPlainProps(info.props) }] : [],
    );
  }

  function getComponents(element: Element): CapturedComponent[] {
    const declared = element.getAttribute("data-design-component");
    if (declared) {
      return [JSON.parse(declared) as CapturedComponent];
    }
    const fiber = getFiber(element);
    if (!fiber) {
      return [];
    }
    let components = getServerComponents(fiber);
    let current = fiber;
    while (current.return) {
      const parent = current.return;
      if (
        typeof parent.type === "string" ||
        parent.tag === HOST_ROOT_TAG ||
        parent.tag === PORTAL_TAG
      ) {
        break;
      }
      let hasSiblings = false;
      for (let child = parent.child; child; child = child.sibling) {
        if (child !== current && hasHostNode(child)) {
          hasSiblings = true;
        }
      }
      if (hasSiblings) {
        break;
      }
      const name = getFiberName(parent);
      components = [
        ...getServerComponents(parent),
        ...(name ? [{ name, props: toPlainProps(parent.memoizedProps) }] : []),
        ...components,
      ];
      current = parent;
    }
    return components.filter(
      (component, index) =>
        componentNames.has(component.name) &&
        components[index - 1]?.name !== component.name,
    );
  }

  function multiply(matrix: DOMMatrix, point: Point): Point {
    return {
      x: matrix.a * point.x + matrix.c * point.y + matrix.e,
      y: matrix.b * point.x + matrix.d * point.y + matrix.f,
    };
  }

  function arcToCurves(
    from: Point,
    radiusX: number,
    radiusY: number,
    rotation: number,
    isLarge: boolean,
    isSweep: boolean,
    to: Point,
  ): PathCommand[] {
    let rx = Math.abs(radiusX);
    let ry = Math.abs(radiusY);
    if (!rx || !ry) {
      return [{ type: "L", points: [to] }];
    }
    const phi = (rotation * Math.PI) / 180;
    const cos = Math.cos(phi);
    const sin = Math.sin(phi);
    const dx = (from.x - to.x) / 2;
    const dy = (from.y - to.y) / 2;
    const x1 = cos * dx + sin * dy;
    const y1 = -sin * dx + cos * dy;
    const lambda = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry);
    if (lambda > 1) {
      rx *= Math.sqrt(lambda);
      ry *= Math.sqrt(lambda);
    }
    const denominator = rx * rx * y1 * y1 + ry * ry * x1 * x1;
    if (!denominator) {
      return [];
    }
    const factor =
      (isLarge === isSweep ? -1 : 1) *
      Math.sqrt(Math.max(0, (rx * rx * ry * ry - denominator) / denominator));
    const cx1 = (factor * rx * y1) / ry;
    const cy1 = (-factor * ry * x1) / rx;
    const cx = cos * cx1 - sin * cy1 + (from.x + to.x) / 2;
    const cy = sin * cx1 + cos * cy1 + (from.y + to.y) / 2;
    const start = Math.atan2((y1 - cy1) / ry, (x1 - cx1) / rx);
    let sweep = Math.atan2((-y1 - cy1) / ry, (-x1 - cx1) / rx) - start;
    if (isSweep && sweep < 0) {
      sweep += 2 * Math.PI;
    }
    if (!isSweep && sweep > 0) {
      sweep -= 2 * Math.PI;
    }
    const count = Math.max(1, Math.ceil(Math.abs(sweep) / (Math.PI / 2)));
    const step = sweep / count;
    const handle = (4 / 3) * Math.tan(step / 4);
    const at = (x: number, y: number): Point => ({
      x: cx + cos * rx * x - sin * ry * y,
      y: cy + sin * rx * x + cos * ry * y,
    });
    return Array.from({ length: count }, (_, index) => {
      const a = start + index * step;
      const b = a + step;
      return {
        type: "C" as const,
        points: [
          at(
            Math.cos(a) - handle * Math.sin(a),
            Math.sin(a) + handle * Math.cos(a),
          ),
          at(
            Math.cos(b) + handle * Math.sin(b),
            Math.sin(b) - handle * Math.cos(b),
          ),
          at(Math.cos(b), Math.sin(b)),
        ],
      };
    });
  }

  function readPathArguments(command: string, source: string): number[] {
    const values: number[] = [];
    const pattern = /[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/gi;
    const isArc = command.toLowerCase() === "a";
    let position = 0;
    while (position < source.length) {
      const flagIndex = values.length % 7;
      if (isArc && (flagIndex === 3 || flagIndex === 4)) {
        const flag = source.slice(position).match(/^[\s,]*([01])/);
        if (!flag) {
          break;
        }
        values.push(Number(flag[1]));
        position += flag[0].length;
        continue;
      }
      pattern.lastIndex = position;
      const match = pattern.exec(source);
      if (!match) {
        break;
      }
      values.push(Number(match[0]));
      position = pattern.lastIndex;
    }
    return values;
  }

  function parsePath(source: string): PathCommand[] {
    const argumentCounts: Record<string, number> = {
      m: 2,
      l: 2,
      h: 1,
      v: 1,
      c: 6,
      s: 4,
      q: 4,
      t: 2,
      a: 7,
      z: 0,
    };
    const commands: PathCommand[] = [];
    let current: Point = { x: 0, y: 0 };
    let start: Point = { x: 0, y: 0 };
    let lastControl: Point | undefined;
    let lastType = "";

    for (const match of source.matchAll(/([mlhvcsqtaz])([^mlhvcsqtaz]*)/gi)) {
      let letter = match[1] ?? "";
      const values = readPathArguments(letter, match[2] ?? "");
      const size = argumentCounts[letter.toLowerCase()] ?? 0;
      let offset = 0;
      do {
        const type = letter.toLowerCase();
        const isRelative = letter === type;
        const origin = isRelative ? current : { x: 0, y: 0 };
        const args = values.slice(offset, offset + size);
        const point = (index: number): Point => ({
          x: origin.x + (args[index] ?? 0),
          y: origin.y + (args[index + 1] ?? 0),
        });
        const reflected = (types: string): Point =>
          lastControl && types.includes(lastType)
            ? {
                x: 2 * current.x - lastControl.x,
                y: 2 * current.y - lastControl.y,
              }
            : current;
        const addQuadratic = (control: Point, end: Point) => {
          commands.push({
            type: "C",
            points: [
              {
                x: current.x + (2 / 3) * (control.x - current.x),
                y: current.y + (2 / 3) * (control.y - current.y),
              },
              {
                x: end.x + (2 / 3) * (control.x - end.x),
                y: end.y + (2 / 3) * (control.y - end.y),
              },
              end,
            ],
          });
          lastControl = control;
          current = end;
        };

        if (type === "z") {
          commands.push({ type: "Z", points: [] });
          current = start;
        } else if (type === "m") {
          current = point(0);
          start = current;
          commands.push({ type: "M", points: [current] });
          letter = isRelative ? "l" : "L";
        } else if (type === "l") {
          current = point(0);
          commands.push({ type: "L", points: [current] });
        } else if (type === "h") {
          current = { x: origin.x + (args[0] ?? 0), y: current.y };
          commands.push({ type: "L", points: [current] });
        } else if (type === "v") {
          current = { x: current.x, y: origin.y + (args[0] ?? 0) };
          commands.push({ type: "L", points: [current] });
        } else if (type === "c") {
          commands.push({ type: "C", points: [point(0), point(2), point(4)] });
          lastControl = point(2);
          current = point(4);
        } else if (type === "s") {
          const first = reflected("cs");
          commands.push({ type: "C", points: [first, point(0), point(2)] });
          lastControl = point(0);
          current = point(2);
        } else if (type === "q") {
          addQuadratic(point(0), point(2));
        } else if (type === "t") {
          addQuadratic(reflected("qt"), point(0));
        } else if (type === "a") {
          const end = point(5);
          commands.push(
            ...arcToCurves(
              current,
              args[0] ?? 0,
              args[1] ?? 0,
              args[2] ?? 0,
              args[3] === 1,
              args[4] === 1,
              end,
            ),
          );
          current = end;
        }
        lastType = type;
        offset += size;
      } while (size > 0 && offset + size <= values.length);
    }
    return commands;
  }

  function getShapePath(shape: SVGGeometryElement): string {
    const read = (name: string) => Number(shape.getAttribute(name) ?? 0);
    const ellipse = (cx: number, cy: number, rx: number, ry: number) =>
      `M${cx - rx} ${cy}A${rx} ${ry} 0 1 1 ${cx + rx} ${cy}A${rx} ${ry} 0 1 1 ${cx - rx} ${cy}Z`;
    switch (shape.tagName) {
      case "path":
        return shape.getAttribute("d") ?? "";
      case "circle":
        return ellipse(read("cx"), read("cy"), read("r"), read("r"));
      case "ellipse":
        return ellipse(read("cx"), read("cy"), read("rx"), read("ry"));
      case "line":
        return `M${read("x1")} ${read("y1")}L${read("x2")} ${read("y2")}`;
      case "polyline":
      case "polygon":
        return `M${shape.getAttribute("points") ?? ""}${shape.tagName === "polygon" ? "Z" : ""}`;
      case "rect": {
        const [x, y, width, height] = [
          read("x"),
          read("y"),
          read("width"),
          read("height"),
        ];
        const rx = Math.min(
          width / 2,
          read(shape.hasAttribute("rx") ? "rx" : "ry"),
        );
        const ry = Math.min(
          height / 2,
          read(shape.hasAttribute("ry") ? "ry" : "rx"),
        );
        if (!rx || !ry) {
          return `M${x} ${y}H${x + width}V${y + height}H${x}Z`;
        }
        return `M${x + rx} ${y}H${x + width - rx}A${rx} ${ry} 0 0 1 ${x + width} ${y + ry}V${y + height - ry}A${rx} ${ry} 0 0 1 ${x + width - rx} ${y + height}H${x + rx}A${rx} ${ry} 0 0 1 ${x} ${y + height - ry}V${y + ry}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z`;
      }
      default:
        return "";
    }
  }

  function getDashedPath(shape: SVGGeometryElement, dashes: number[]): string {
    const total = shape.getTotalLength();
    const pattern = dashes.length % 2 ? [...dashes, ...dashes] : dashes;
    let path = "";
    let position = 0;
    let index = 0;
    while (position < total) {
      const length = pattern[index % pattern.length] ?? total;
      if (index % 2 === 0) {
        const end = Math.min(total, position + length);
        const steps = Math.max(1, Math.ceil((end - position) / 2));
        for (let step = 0; step <= steps; step++) {
          const point = shape.getPointAtLength(
            position + ((end - position) * step) / steps,
          );
          path += `${step ? "L" : "M"}${point.x} ${point.y}`;
        }
      }
      position += Math.max(length, 0.01);
      index++;
    }
    return path;
  }

  function flatten(commands: PathCommand[]): Point[][] {
    const polygons: Point[][] = [];
    let polygon: Point[] = [];
    for (const command of commands) {
      const last = polygon.at(-1);
      if (command.type === "M") {
        polygon = [...command.points];
        polygons.push(polygon);
      } else if (command.type === "L") {
        polygon.push(...command.points);
      } else if (command.type === "C" && last) {
        const [a, b, c] = command.points as [Point, Point, Point];
        for (let step = 1; step <= 16; step++) {
          const t = step / 16;
          const u = 1 - t;
          const at = (p0: number, p1: number, p2: number, p3: number) =>
            u ** 3 * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t ** 3 * p3;
          polygon.push({
            x: at(last.x, a.x, b.x, c.x),
            y: at(last.y, a.y, b.y, c.y),
          });
        }
      }
    }
    return polygons;
  }

  function clipPolygon(subject: Point[], clip: Point[]): Point[] {
    const area = clip.reduce((sum, point, index) => {
      const next = clip[(index + 1) % clip.length] ?? point;
      return sum + point.x * next.y - next.x * point.y;
    }, 0);
    let output = subject;
    clip.forEach((from, index) => {
      const to = clip[(index + 1) % clip.length] ?? from;
      const side = (point: Point) =>
        ((to.x - from.x) * (point.y - from.y) -
          (to.y - from.y) * (point.x - from.x)) *
        Math.sign(area);
      const input = output;
      output = [];
      input.forEach((point, pointIndex) => {
        const previous = input.at(pointIndex - 1) ?? point;
        const a = side(previous);
        const b = side(point);
        if (a >= 0 !== b >= 0) {
          const ratio = a / (a - b);
          output.push({
            x: previous.x + ratio * (point.x - previous.x),
            y: previous.y + ratio * (point.y - previous.y),
          });
        }
        if (b >= 0) {
          output.push(point);
        }
      });
    });
    return output;
  }

  function serialize(commands: PathCommand[], origin: Point): string {
    const format = (value: number) => String(Number(value.toFixed(3)));
    return commands
      .map(
        (command) =>
          command.type +
          command.points
            .map(
              (point) =>
                `${format(point.x - origin.x)} ${format(point.y - origin.y)}`,
            )
            .join(" "),
      )
      .join("");
  }

  function readGradient(
    svg: SVGSVGElement,
    shape: SVGGeometryElement,
    reference: string,
    matrix: DOMMatrix,
    box: Box,
    opacity: number,
  ): CapturedGradient | undefined {
    const gradient = svg.querySelector(`#${CSS.escape(reference)}`);
    if (!gradient) {
      return undefined;
    }
    const isRadial = gradient.tagName === "radialGradient";
    const isBoundingBox =
      gradient.getAttribute("gradientUnits") !== "userSpaceOnUse";
    const read = (name: string, fallback: number) => {
      const value = gradient.getAttribute(name);
      return value === null
        ? fallback
        : value.endsWith("%")
          ? Number.parseFloat(value) / 100
          : Number(value);
    };
    const start = isRadial
      ? { x: read("cx", 0.5), y: read("cy", 0.5) }
      : { x: read("x1", 0), y: read("y1", 0) };
    const radius = read("r", 0.5);
    const end = isRadial
      ? { x: start.x + radius, y: start.y }
      : { x: read("x2", 1), y: read("y2", 0) };
    const side = isRadial
      ? { x: start.x, y: start.y + radius }
      : { x: start.x - (end.y - start.y), y: start.y + (end.x - start.x) };
    const transform = new DOMMatrix(
      gradient.getAttribute("gradientTransform") ?? "",
    );
    const bounds = shape.getBBox();
    const toNode = (point: Point): Point => {
      let result = multiply(transform, point);
      if (isBoundingBox) {
        result = {
          x: bounds.x + result.x * bounds.width,
          y: bounds.y + result.y * bounds.height,
        };
      }
      result = multiply(matrix, result);
      return {
        x: (result.x - box.x) / box.width,
        y: (result.y - box.y) / box.height,
      };
    };
    return {
      type: isRadial ? "GRADIENT_RADIAL" : "GRADIENT_LINEAR",
      handles: [toNode(start), toNode(end), toNode(side)],
      stops: [...gradient.querySelectorAll("stop")].map((stop) => {
        const style = getComputedStyle(stop);
        const [red, green, blue, alpha] = toRgba(style.stopColor);
        const offset = stop.getAttribute("offset") ?? "0";
        return {
          position: offset.endsWith("%")
            ? Number.parseFloat(offset) / 100
            : Number(offset),
          color: {
            rgba: [
              red,
              green,
              blue,
              alpha * Number(style.stopOpacity) * opacity,
            ],
            hint: "",
            isStatic: true,
          },
        };
      }),
    };
  }

  function captureShapes(
    svg: SVGSVGElement,
    toPage: (shape: SVGGeometryElement) => DOMMatrix,
    isStatic: boolean,
    clip?: Point[],
  ): CapturedVector[] {
    const vectors: CapturedVector[] = [];
    for (const shape of svg.querySelectorAll<SVGGeometryElement>(
      SHAPE_SELECTOR,
    )) {
      if (shape.closest("defs,clipPath,mask,symbol,pattern")) {
        continue;
      }
      const style = getComputedStyle(shape);
      const matrix = toPage(shape);
      const dashes = (style.strokeDasharray.match(/[\d.]+/g) ?? []).map(Number);
      let commands = parsePath(
        dashes.length ? getDashedPath(shape, dashes) : getShapePath(shape),
      ).map((command) => ({
        type: command.type,
        points: command.points.map((point) => multiply(matrix, point)),
      }));
      if (clip) {
        commands = flatten(commands).flatMap((polygon) => {
          const clipped = clipPolygon(polygon, clip);
          return clipped.length < 3
            ? []
            : [
                ...clipped.map((point, index) => ({
                  type: index ? ("L" as const) : ("M" as const),
                  points: [point],
                })),
                { type: "Z" as const, points: [] },
              ];
        });
      }
      const points = flatten(commands).flat();
      if (!points.length) {
        continue;
      }
      const xs = points.map((point) => point.x);
      const ys = points.map((point) => point.y);
      const box: Box = {
        x: Math.min(...xs),
        y: Math.min(...ys),
        width: 0,
        height: 0,
      };
      box.width = Math.max(0.01, Math.max(...xs) - box.x);
      box.height = Math.max(0.01, Math.max(...ys) - box.y);

      let opacity = 1;
      for (
        let current: Element | null = shape;
        current && current !== svg;
        current = current.parentElement
      ) {
        opacity *= Number(getComputedStyle(current).opacity);
      }
      const toPaint = (
        value: string,
        paintOpacity: string,
      ): CapturedPaint | undefined => {
        const alphaFactor = Number(paintOpacity) * opacity;
        if (value === "none") {
          return undefined;
        }
        const reference = value.match(/url\("?#([^")]+)"?\)/)?.[1];
        if (reference) {
          return readGradient(svg, shape, reference, matrix, box, alphaFactor);
        }
        const [red, green, blue, alpha] = toRgba(value);
        return {
          rgba: [red, green, blue, alpha * alphaFactor],
          hint: findColorHint(shape, "text"),
          isStatic,
        };
      };
      const fill = toPaint(style.fill, style.fillOpacity);
      const stroke = toPaint(style.stroke, style.strokeOpacity);
      const scale = Math.sqrt(
        Math.abs(matrix.a * matrix.d - matrix.b * matrix.c),
      );
      if (!fill && !stroke) {
        continue;
      }
      vectors.push({
        kind: "vector",
        name: shape.id || "Vector",
        box,
        order: 0,
        opacity: 1,
        path: serialize(commands, box),
        isEvenOdd: style.fillRule === "evenodd",
        fill,
        stroke: stroke && "rgba" in stroke ? stroke : undefined,
        strokeWidth: stroke ? Number.parseFloat(style.strokeWidth) * scale : 0,
      });
    }
    return vectors;
  }

  function expandUses(svg: SVGSVGElement): void {
    for (const use of svg.querySelectorAll("use")) {
      const target = svg.querySelector(use.getAttribute("href") ?? "");
      if (!target) {
        continue;
      }
      const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
      for (const attribute of use.attributes) {
        if (!["href", "x", "y", "transform"].includes(attribute.name)) {
          group.setAttribute(attribute.name, attribute.value);
        }
      }
      const x = use.getAttribute("x") ?? "0";
      const y = use.getAttribute("y") ?? "0";
      group.setAttribute(
        "transform",
        `${use.getAttribute("transform") ?? ""} translate(${x} ${y})`,
      );
      const copy = target.cloneNode(true) as Element;
      copy.removeAttribute("id");
      group.append(copy);
      use.replaceWith(group);
    }
  }

  function parseLength(value: string, total: number): number {
    const percent = Number(value.match(/(-?[\d.]+)%/)?.[1] ?? 0);
    const pixels = value.match(/([+-]?)\s*([\d.]+)px/);
    const offset = pixels
      ? Number(pixels[2]) * (pixels[1] === "-" ? -1 : 1)
      : 0;
    return (percent / 100) * total + offset;
  }

  function getContentBox(element: Element): Box {
    const box = getPageBox(element);
    const style = getComputedStyle(element);
    const inset = (side: string) =>
      Number.parseFloat(style.getPropertyValue(`padding-${side}`)) +
      Number.parseFloat(style.getPropertyValue(`border-${side}-width`));
    return {
      x: box.x + inset("left"),
      y: box.y + inset("top"),
      width: Math.max(0, box.width - inset("left") - inset("right")),
      height: Math.max(0, box.height - inset("top") - inset("bottom")),
    };
  }

  async function captureSvgImage(
    source: string,
    target: Box,
    fit: string,
    position: string,
    clip?: Point[],
  ): Promise<{ vectors: CapturedVector[]; isCropped: boolean }> {
    const markup = await fetch(source).then((response) => response.text());
    const parsed = new DOMParser().parseFromString(markup, "image/svg+xml");
    const svg = document.importNode(
      parsed.documentElement,
      true,
    ) as unknown as SVGSVGElement;
    expandUses(svg);
    const viewBox = (svg.getAttribute("viewBox") ?? "").split(/[\s,]+/);
    const width = Number.parseFloat(
      svg.getAttribute("width") ?? viewBox[2] ?? "0",
    );
    const height = Number.parseFloat(
      svg.getAttribute("height") ?? viewBox[3] ?? "0",
    );
    svg.setAttribute(
      "style",
      `position:fixed;left:0;top:0;width:${width}px;height:${height}px;max-width:none;pointer-events:none`,
    );
    document.body.append(svg);
    const ratios = [target.width / width, target.height / height] as const;
    const uniform =
      fit === "cover"
        ? Math.max(...ratios)
        : fit === "contain"
          ? Math.min(...ratios)
          : undefined;
    const scaleX = uniform ?? ratios[0];
    const scaleY = uniform ?? ratios[1];
    const [positionX = "50%", positionY = "50%"] = position.split(" ");
    const freeX = target.width - width * scaleX;
    const freeY = target.height - height * scaleY;
    const placement = new DOMMatrix([
      scaleX,
      0,
      0,
      scaleY,
      target.x + parseLength(positionX, freeX),
      target.y + parseLength(positionY, freeY),
    ]);
    const vectors = captureShapes(
      svg,
      (shape) =>
        placement.multiply(DOMMatrix.fromMatrix(shape.getScreenCTM() ?? {})),
      true,
      clip,
    );
    svg.remove();
    return { vectors, isCropped: freeX < -0.5 || freeY < -0.5 };
  }

  function getCornerRadii(
    style: CSSStyleDeclaration,
    box: Box,
  ): [number, number, number, number] {
    const radii = [
      style.borderTopLeftRadius,
      style.borderTopRightRadius,
      style.borderBottomRightRadius,
      style.borderBottomLeftRadius,
    ].map((value) => {
      const first = value.split(" ")[0] ?? "0";
      return first.endsWith("%")
        ? (Number.parseFloat(first) / 100) * Math.min(box.width, box.height)
        : Number.parseFloat(first);
    }) as [number, number, number, number];
    const [topLeft, topRight, bottomRight, bottomLeft] = radii;
    const factor = Math.min(
      1,
      box.width / (topLeft + topRight || 1),
      box.width / (bottomLeft + bottomRight || 1),
      box.height / (topLeft + bottomLeft || 1),
      box.height / (topRight + bottomRight || 1),
    );
    return radii.map((radius) => Number((radius * factor).toFixed(2))) as [
      number,
      number,
      number,
      number,
    ];
  }

  function getShadows(
    element: Element,
    style: CSSStyleDeclaration,
  ): CapturedShadow[] {
    if (style.boxShadow === "none") {
      return [];
    }
    return style.boxShadow.split(/,(?![^(]*\))/).map((shadow) => {
      const color = shadow.match(/[a-z]+\([^)]*\)/)?.[0] ?? "transparent";
      const [x = 0, y = 0, blur = 0, spread = 0] = (
        shadow.replace(color, "").match(/-?[\d.]+px/g) ?? []
      ).map(Number.parseFloat);
      return {
        isInset: shadow.includes("inset"),
        x,
        y,
        blur,
        spread,
        color: readColor(element, color, "ring"),
      };
    });
  }

  function getMaskFades(element: Element, target: Box): CapturedFade[] {
    const mask = getComputedStyle(element).maskImage;
    const fades: CapturedFade[] = [];
    let backdrop: Element | null = element.parentElement;
    while (
      backdrop &&
      toRgba(getComputedStyle(backdrop).backgroundColor)[3] < 1
    ) {
      backdrop = backdrop.parentElement;
    }
    const surface = readColor(
      backdrop ?? document.body,
      getComputedStyle(backdrop ?? document.body).backgroundColor,
      "bg",
    );
    for (const match of mask.matchAll(
      /linear-gradient\(to (left|right), ((?:[^()]|\((?:[^()]|\([^()]*\))*\))+)\)/g,
    )) {
      const isLeft = match[1] === "left";
      const stops = [
        ...(match[2] ?? "").matchAll(
          /(rgba?\([^)]*\))\s+(calc\([^)]*\)|[\d.]+(?:%|px))/g,
        ),
      ].map((stop) => ({
        position:
          parseLength(stop[2] ?? "", target.width) / (target.width || 1),
        alpha: toRgba(stop[1] ?? "")[3],
      }));
      if (stops.every((stop) => stop.alpha === 1)) {
        continue;
      }
      fades.push({
        kind: "fade",
        name: "Mask fade",
        box: target,
        order: Number.MAX_SAFE_INTEGER,
        opacity: 1,
        gradient: {
          type: "GRADIENT_LINEAR",
          handles: isLeft
            ? [
                { x: 1, y: 0.5 },
                { x: 0, y: 0.5 },
                { x: 1, y: 0 },
              ]
            : [
                { x: 0, y: 0.5 },
                { x: 1, y: 0.5 },
                { x: 0, y: 1 },
              ],
          stops: stops.map((stop) => ({
            position: Math.min(1, Math.max(0, stop.position)),
            color: {
              rgba: [
                surface.rgba[0],
                surface.rgba[1],
                surface.rgba[2],
                1 - stop.alpha,
              ],
              hint: `${surface.hint}-fade`,
            },
          })),
        },
      });
    }
    return fades;
  }

  function createElement(
    element: Element,
    name: string,
    children: CapturedNode[],
  ): CapturedElement {
    const box = getPageBox(element);
    const style = getComputedStyle(element);
    const pixels = (value: string) => Number.parseFloat(value) || 0;
    const widths = [
      style.borderTopStyle === "none" ? 0 : pixels(style.borderTopWidth),
      style.borderRightStyle === "none" ? 0 : pixels(style.borderRightWidth),
      style.borderBottomStyle === "none" ? 0 : pixels(style.borderBottomWidth),
      style.borderLeftStyle === "none" ? 0 : pixels(style.borderLeftWidth),
    ] as [number, number, number, number];
    const visibleSide =
      (["Top", "Right", "Bottom", "Left"] as const)[
        widths.findIndex((width) => width > 0)
      ] ?? "Top";
    const zIndex = Number(style.zIndex);
    const isLayered =
      style.position !== "static" ||
      style.zIndex !== "auto" ||
      Number(style.opacity) < 1 ||
      style.transform !== "none" ||
      style.scale !== "none" ||
      style.rotate !== "none" ||
      style.translate !== "none";
    const blurOf = (value: string) =>
      Number(value.match(/blur\(([\d.]+)px\)/)?.[1] ?? 0);
    const isFlex =
      (style.display === "flex" || style.display === "inline-flex") &&
      style.flexWrap === "nowrap" &&
      !style.flexDirection.endsWith("reverse");
    const isRow = style.flexDirection === "row";
    const layout: CapturedLayout | undefined = isFlex
      ? {
          isRow,
          gap: pixels(isRow ? style.columnGap : style.rowGap),
          padding: [
            pixels(style.paddingTop) + widths[0],
            pixels(style.paddingRight) + widths[1],
            pixels(style.paddingBottom) + widths[2],
            pixels(style.paddingLeft) + widths[3],
          ],
          justify: style.justifyContent,
          align: style.alignItems,
        }
      : undefined;
    const attributes: Record<string, string> = {};
    for (const attribute of [
      "aria-invalid",
      "aria-checked",
      "aria-current",
      "aria-expanded",
      "aria-pressed",
      "aria-busy",
      "aria-disabled",
      "aria-label",
      "data-active",
      "data-slot",
      "disabled",
    ]) {
      const value = element.getAttribute(attribute);
      if (value !== null) {
        attributes[attribute] = value;
      }
    }
    return {
      kind: "element",
      name,
      tag: element.tagName.toLowerCase(),
      components: getComponents(element),
      className: element.getAttribute("class") ?? "",
      state: element.getAttribute("data-design-state") ?? "",
      attributes,
      box,
      order: isLayered ? (zIndex < 0 ? -1 : 1 + (zIndex || 0)) : 0,
      opacity: Number(style.opacity),
      background: readColor(element, style.backgroundColor, "bg"),
      isBackgroundInset: style.backgroundClip === "padding-box",
      border: {
        widths,
        color: readColor(element, style[`border${visibleSide}Color`], "border"),
        isDashed: style[`border${visibleSide}Style`] === "dashed",
      },
      radii: getCornerRadii(style, box),
      shadows: getShadows(element, style),
      blur: blurOf(style.filter),
      backdropBlur: blurOf(style.backdropFilter),
      isClipping:
        style.overflowX !== "visible" || style.overflowY !== "visible",
      isIcon: false,
      mode:
        (element.getAttribute("data-design-mode") as "light" | "dark" | null) ??
        undefined,
      layout,
      children,
    };
  }

  function getTextStyle(element: Element, color?: string): CapturedTextStyle {
    const style = getComputedStyle(element);
    const fontSize = Number.parseFloat(style.fontSize);
    const decoration = style.textDecorationLine;
    return {
      fontFamily: (style.fontFamily.split(",")[0] ?? "").replace(/["']/g, ""),
      fontWeight: Number(style.fontWeight),
      fontSize,
      lineHeight: Number.parseFloat(style.lineHeight) || fontSize * 1.25,
      letterSpacing: Number.parseFloat(style.letterSpacing) || 0,
      isItalic: style.fontStyle === "italic",
      isTabular: style.fontVariantNumeric.includes("tabular-nums"),
      decoration: decoration.includes("underline")
        ? "UNDERLINE"
        : decoration.includes("line-through")
          ? "STRIKETHROUGH"
          : "NONE",
      color: readColor(element, color ?? style.color, "text"),
    };
  }

  function isScreenReaderOnly(element: Element): boolean {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return (
      (style.position === "absolute" || style.position === "fixed") &&
      rect.width <= 1 &&
      rect.height <= 1
    );
  }

  function isIgnored(element: Element): boolean {
    if (element === probe || element.matches(IGNORED_SELECTOR)) {
      return true;
    }
    const style = getComputedStyle(element);
    return (
      style.display === "none" ||
      style.visibility === "hidden" ||
      Number(style.opacity) === 0 ||
      isScreenReaderOnly(element)
    );
  }

  function isInlineText(node: Node): boolean {
    if (node instanceof Text) {
      return true;
    }
    if (!(node instanceof HTMLElement) || isIgnored(node)) {
      return false;
    }
    const style = getComputedStyle(node);
    return (
      style.display === "inline" &&
      !["IMG", "BR", "INPUT"].includes(node.tagName) &&
      toRgba(style.backgroundColor)[3] === 0 &&
      [...node.childNodes].every(isInlineText)
    );
  }

  function transformText(text: string, element: Element): string {
    const transform = getComputedStyle(element).textTransform;
    if (transform === "uppercase") {
      return text.toUpperCase();
    }
    if (transform === "lowercase") {
      return text.toLowerCase();
    }
    if (transform === "capitalize") {
      return text.replace(
        /(^|\s)(\S)/g,
        (_, space: string, letter: string) => space + letter.toUpperCase(),
      );
    }
    return text;
  }

  function collectGlyphs(nodes: Node[]): TextGlyph[] {
    const glyphs: TextGlyph[] = [];
    const range = document.createRange();
    const visit = (node: Node) => {
      if (!(node instanceof Text)) {
        node.childNodes.forEach(visit);
        return;
      }
      const parent = node.parentElement;
      if (!parent) {
        return;
      }
      const style = getTextStyle(parent);
      const text = transformText(node.data, parent);
      let offset = 0;
      for (const character of node.data) {
        const end = offset + character.length;
        range.setStart(node, offset);
        range.setEnd(node, end);
        const rect = [...range.getClientRects()].at(-1);
        const isSpace = /[ \t\n\r]/.test(character);
        const previous = glyphs.at(-1);
        if (rect && (rect.width > 0 || !isSpace)) {
          glyphs.push({
            text: isSpace ? " " : text.slice(offset, end),
            style,
            left: rect.left + window.scrollX,
            right: rect.right + window.scrollX,
            middle: rect.top + rect.height / 2 + window.scrollY,
          });
        } else if (rect && isSpace && previous && previous.text !== " ") {
          glyphs.push({
            text: " ",
            style,
            left: previous.right,
            right: previous.right,
            middle: previous.middle,
          });
        }
        offset = end;
      }
    };
    nodes.forEach(visit);
    while (glyphs.at(-1)?.text === " ") {
      glyphs.pop();
    }
    while (glyphs[0]?.text === " ") {
      glyphs.shift();
    }
    return glyphs;
  }

  function truncate(glyphs: TextGlyph[], container: Element): boolean {
    const style = getComputedStyle(container);
    if (
      style.textOverflow !== "ellipsis" ||
      container.scrollWidth <= container.clientWidth
    ) {
      return false;
    }
    const limit = getContentBox(container);
    const last = glyphs[0];
    if (!last) {
      return false;
    }
    const ellipsisWidth = last.style.fontSize * 0.75;
    while (
      glyphs.length &&
      (glyphs.at(-1)?.right ?? 0) > limit.x + limit.width - ellipsisWidth
    ) {
      glyphs.pop();
    }
    const end = glyphs.at(-1);
    if (end) {
      glyphs.push({
        ...end,
        text: "…",
        left: end.right,
        right: end.right + ellipsisWidth,
      });
    }
    return true;
  }

  function captureText(nodes: Node[], container: Element): CapturedNode[] {
    const glyphs = collectGlyphs(nodes);
    const first = glyphs[0];
    if (!first) {
      return [];
    }
    const isTruncated = truncate(glyphs, container);
    const containerStyle = getComputedStyle(container);
    const lineHeight =
      Number.parseFloat(containerStyle.lineHeight) || first.style.lineHeight;
    const lines: TextGlyph[][] = [];
    let lineMiddle = Number.NEGATIVE_INFINITY;
    for (const glyph of glyphs) {
      if (glyph.middle > lineMiddle + lineHeight / 2) {
        lines.push([]);
        lineMiddle = glyph.middle;
      }
      lines.at(-1)?.push(glyph);
    }
    const isManualWrap =
      containerStyle.textWrapStyle === "balance" || lines.length > 1;
    const runs: { length: number; style: CapturedTextStyle }[] = [];
    let characters = "";
    lines.forEach((line, index) => {
      if (index > 0 && line[0]?.text === " ") {
        line.shift();
      }
      if (index < lines.length - 1 && line.at(-1)?.text === " ") {
        line.pop();
      }
      if (index < lines.length - 1 && isManualWrap) {
        const end = line.at(-1);
        if (end) {
          line.push({ ...end, text: "\n" });
        }
      }
      for (const glyph of line) {
        const run = runs.at(-1);
        characters += glyph.text;
        if (run && run.style === glyph.style) {
          run.length += glyph.text.length;
        } else {
          runs.push({ length: glyph.text.length, style: glyph.style });
        }
      }
    });
    const left = Math.min(...glyphs.map((glyph) => glyph.left));
    const right = Math.max(...glyphs.map((glyph) => glyph.right));
    const align = containerStyle.textAlign;
    return [
      {
        kind: "text",
        name: characters.replaceAll("\n", " "),
        box: {
          x: left,
          y: first.middle - lineHeight / 2,
          width: right - left,
          height: lines.length * lineHeight,
        },
        order: 0,
        opacity: 1,
        characters,
        runs: runs.map((run) => ({
          length: run.length,
          style: { ...run.style, lineHeight },
        })),
        align:
          align === "center"
            ? "CENTER"
            : align === "right" || align === "end"
              ? "RIGHT"
              : "LEFT",
        lineCount: lines.length,
        isTruncated,
      },
    ];
  }

  function captureInputText(
    element: HTMLInputElement | HTMLTextAreaElement,
  ): CapturedNode[] {
    const value =
      element.type === "password"
        ? "•".repeat(element.value.length)
        : element.value;
    const text = value || element.placeholder;
    if (!text) {
      return [];
    }
    const style = getTextStyle(
      element,
      value ? undefined : getComputedStyle(element, "::placeholder").color,
    );
    const content = getContentBox(element);
    return [
      {
        kind: "text",
        name: text,
        box: {
          x: content.x,
          y: content.y + (content.height - style.lineHeight) / 2,
          width: content.width,
          height: style.lineHeight,
        },
        order: 0,
        opacity: 1,
        characters: text,
        runs: [
          {
            length: text.length,
            style: value
              ? style
              : { ...style, color: { ...style.color, hint: "" } },
          },
        ],
        align: "LEFT",
        lineCount: 1,
        isTruncated: false,
      },
    ];
  }

  function getClipPolygon(element: Element, box: Box): Point[] | undefined {
    const polygon =
      getComputedStyle(element).clipPath.match(/polygon\((.*)\)/)?.[1];
    return polygon?.split(",").map((pair) => {
      const [x = "0", y = "0"] = pair.trim().split(/\s+(?![^(]*\))/);
      return {
        x: box.x + parseLength(x, box.width),
        y: box.y + parseLength(y, box.height),
      };
    });
  }

  function getImageName(source: string): string {
    const url = new URL(source, location.href);
    const path = decodeURIComponent(
      url.searchParams.get("url") ?? url.pathname,
    );
    return (path.split("/").at(-1) ?? "Image").split(".")[0] ?? "Image";
  }

  async function captureImage(
    element: HTMLImageElement,
  ): Promise<CapturedNode[]> {
    const source = element.currentSrc || element.src;
    const style = getComputedStyle(element);
    const content = getContentBox(element);
    const url = new URL(source, location.href);
    const isSvg = (url.searchParams.get("url") ?? url.pathname).endsWith(
      ".svg",
    );
    if (!isSvg) {
      return [
        {
          kind: "image",
          name: element.alt || getImageName(source),
          box: content,
          order: 0,
          opacity: Number(style.opacity),
          source,
          fit:
            style.objectFit === "contain"
              ? "FIT"
              : style.objectFit === "cover"
                ? "FILL"
                : "STRETCH",
          radii: getCornerRadii(style, getPageBox(element)),
        },
      ];
    }
    const { vectors, isCropped } = await captureSvgImage(
      url.searchParams.get("url") ?? source,
      content,
      style.objectFit,
      style.objectPosition,
      getClipPolygon(element, content),
    );
    const wrapper = createElement(element, getImageName(source), [
      ...vectors,
      ...getMaskFades(element, content),
    ]);
    wrapper.isClipping =
      isCropped || wrapper.radii.some((radius) => radius > 0);
    wrapper.layout = undefined;
    return [wrapper];
  }

  async function captureBackgroundImage(
    element: Element,
  ): Promise<CapturedNode[]> {
    const style = getComputedStyle(element);
    const source = style.backgroundImage.match(/^url\("(.*)"\)$/)?.[1];
    if (!source || !/svg/.test(source)) {
      return [];
    }
    const box = getContentBox(element);
    const { vectors } = await captureSvgImage(
      source.replaceAll('\\"', '"'),
      box,
      style.backgroundSize === "cover" ? "cover" : "contain",
      style.backgroundPosition,
    );
    return vectors;
  }

  async function captureChildren(element: Element): Promise<CapturedNode[]> {
    const children: CapturedNode[] = [];
    let textRun: Node[] = [];
    const flush = () => {
      if (textRun.some((node) => node.textContent?.trim())) {
        children.push(...captureText(textRun, element));
      }
      textRun = [];
    };
    for (const node of element.childNodes) {
      if (isInlineText(node)) {
        textRun.push(node);
        continue;
      }
      if (!(node instanceof Element)) {
        continue;
      }
      flush();
      children.push(...(await capture(node)));
    }
    flush();
    return children;
  }

  async function capture(element: Element): Promise<CapturedNode[]> {
    if (isIgnored(element)) {
      return [];
    }
    if (getComputedStyle(element).display === "contents") {
      return captureChildren(element);
    }
    if (element instanceof HTMLImageElement) {
      return captureImage(element);
    }
    if (element instanceof SVGSVGElement) {
      const scroll = new DOMMatrix([
        1,
        0,
        0,
        1,
        window.scrollX,
        window.scrollY,
      ]);
      const icon = createElement(
        element,
        "Icon",
        captureShapes(
          element,
          (shape) =>
            scroll.multiply(DOMMatrix.fromMatrix(shape.getScreenCTM() ?? {})),
          false,
        ),
      );
      icon.isClipping = false;
      icon.isIcon = true;
      icon.layout = undefined;
      return [icon];
    }
    const children =
      element instanceof HTMLInputElement ||
      element instanceof HTMLTextAreaElement
        ? captureInputText(element)
        : await captureChildren(element);
    children.unshift(...(await captureBackgroundImage(element)));
    const name =
      element.getAttribute("data-design-name") ??
      element.getAttribute("aria-label") ??
      element.getAttribute("data-slot") ??
      element.tagName.toLowerCase();
    const captured = createElement(element, name, children);
    captured.children.push(...getMaskFades(element, captured.box));
    return [captured];
  }

  function materializePseudoElements(): void {
    for (const element of document.body.querySelectorAll("*")) {
      if (element.closest("svg") || element.closest(IGNORED_SELECTOR)) {
        continue;
      }
      for (const pseudo of ["::before", "::after"] as const) {
        const style = getComputedStyle(element, pseudo);
        const isPainted =
          style.content !== "none" &&
          style.display !== "none" &&
          Number(style.opacity) > 0 &&
          Number.parseFloat(style.width) > 0 &&
          Number.parseFloat(style.height) > 0 &&
          toRgba(style.backgroundColor)[3] > 0;
        if (!isPainted) {
          continue;
        }
        const replacement = document.createElement("span");
        const classNames = (element.getAttribute("class") ?? "")
          .split(/\s+/)
          .flatMap((className) => {
            const prefix = `${pseudo.slice(2)}:`;
            return className.startsWith(prefix)
              ? [className.slice(prefix.length)]
              : [];
          });
        replacement.className = classNames.join(" ");
        replacement.setAttribute("data-design-name", pseudo.slice(2));
        replacement.style.cssText = `display:${style.display};position:${style.position};width:${style.width};height:${style.height};flex-shrink:${style.flexShrink};border-radius:${style.borderRadius};inset:${style.position === "static" ? "auto" : style.inset};background-color:${style.backgroundColor}`;
        if (
          classNames
            .find((name) => name.startsWith("bg-"))
            ?.endsWith("background")
        ) {
          replacement.style.backgroundColor = "var(--background)";
        }
        if (pseudo === "::before") {
          element.prepend(replacement);
        } else {
          element.append(replacement);
        }
        element.setAttribute(`data-design-no-${pseudo.slice(2)}`, "");
      }
    }
    const style = document.createElement("style");
    style.textContent =
      "[data-design-no-before]::before,[data-design-no-after]::after{display:none!important}";
    document.head.append(style);
  }

  if (!document.documentElement.hasAttribute("data-design-ready")) {
    document.documentElement.setAttribute("data-design-ready", "");
    materializePseudoElements();
  }

  const tokens: CaptureResult["tokens"] = {};
  for (const name of new Set(
    [...document.styleSheets].flatMap((sheet) =>
      [...sheet.cssRules].flatMap((rule) =>
        rule instanceof CSSStyleRule && rule.selectorText === ".dark"
          ? [...rule.style].filter((property) => property.startsWith("--"))
          : [],
      ),
    ),
  )) {
    tokens[name.slice(2)] = toRgba(`var(${name})`);
  }

  const root = createElement(
    document.body,
    "Page",
    await captureChildren(document.body),
  );
  root.box = {
    x: 0,
    y: 0,
    width: window.innerWidth,
    height: Math.max(document.documentElement.scrollHeight, window.innerHeight),
  };
  root.components = [];
  root.layout = undefined;
  probe.remove();
  return { root, tokens };
}
