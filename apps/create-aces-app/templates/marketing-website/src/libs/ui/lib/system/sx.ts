/**
 * Tiny `sx` compiler: the subset of MUI's sx/system props used by ACES,
 * compiled to plain CSS (no Emotion, no runtime theme provider).
 *
 * New code should prefer Tailwind classes (`className`). `sx` / `style`
 * objects remain supported so existing cf-* components keep working.
 *
 * Supported:
 * - responsive values: { xs, sm, md, lg, xl, xxl } -> min-width media queries
 * - spacing props (margin/padding/gap, incl. mx/py/marginY/paddingX...):
 *   numbers are multiplied by theme.spacing (4px)
 * - sizing (width/height/min/max): 0 < n <= 1 -> percent, otherwise px;
 *   maxWidth also accepts breakpoint keys ("md")
 * - borderRadius numbers are multiplied by theme.shape.borderRadius
 * - palette paths for color props ("primary.main", "grey.200")
 * - nested selectors ("&:hover", "& > p", ".child", "@media ...")
 */
import { breakpointValues, palette, shape, spacing } from "@aces/theme";

type Primitive = string | number | boolean | null | undefined;
export type Breakpoint = keyof typeof breakpointValues;
export type Responsive<T> = T | Partial<Record<Breakpoint, T>>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type SxObject = { [key: string]: any };
export type SxProps =
  | SxObject
  | false
  | null
  | undefined
  | ((theme: unknown) => SxObject)
  | SxProps[];

const BREAKPOINTS = Object.keys(breakpointValues) as Breakpoint[];

const ALIASES: Record<string, string[]> = {
  m: ["margin"],
  mt: ["marginTop"],
  mr: ["marginRight"],
  mb: ["marginBottom"],
  ml: ["marginLeft"],
  mx: ["marginLeft", "marginRight"],
  my: ["marginTop", "marginBottom"],
  marginX: ["marginLeft", "marginRight"],
  marginY: ["marginTop", "marginBottom"],
  p: ["padding"],
  pt: ["paddingTop"],
  pr: ["paddingRight"],
  pb: ["paddingBottom"],
  pl: ["paddingLeft"],
  px: ["paddingLeft", "paddingRight"],
  py: ["paddingTop", "paddingBottom"],
  paddingX: ["paddingLeft", "paddingRight"],
  paddingY: ["paddingTop", "paddingBottom"],
  bgcolor: ["backgroundColor"],
};

const SPACING = new Set([
  "margin",
  "marginTop",
  "marginRight",
  "marginBottom",
  "marginLeft",
  "marginInline",
  "marginBlock",
  "padding",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "paddingInline",
  "paddingBlock",
  "gap",
  "rowGap",
  "columnGap",
]);

const SIZING = new Set([
  "width",
  "height",
  "minWidth",
  "minHeight",
  "maxWidth",
  "maxHeight",
  "flexBasis",
]);

const COLOR = new Set([
  "color",
  "backgroundColor",
  "borderColor",
  "borderTopColor",
  "borderRightColor",
  "borderBottomColor",
  "borderLeftColor",
  "outlineColor",
  "fill",
  "stroke",
]);

const BORDER = new Set([
  "border",
  "borderTop",
  "borderRight",
  "borderBottom",
  "borderLeft",
]);

const UNITLESS = new Set([
  "zIndex",
  "opacity",
  "flex",
  "flexGrow",
  "flexShrink",
  "order",
  "fontWeight",
  "lineHeight",
  "aspectRatio",
  "gridRow",
  "gridColumn",
  "columnCount",
  "scale",
]);

const kebab = (key: string) =>
  key.startsWith("--")
    ? key
    : key
        .replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
        .replace(/^ms-/, "-ms-");

const isPlainObject = (v: unknown): v is SxObject =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const isResponsive = (
  v: unknown,
): v is Partial<Record<Breakpoint, Primitive>> =>
  isPlainObject(v) &&
  Object.keys(v).length > 0 &&
  Object.keys(v).every((k) => (BREAKPOINTS as string[]).includes(k));

const resolvePalette = (value: string): string => {
  if (!/^[a-z]+\.[a-zA-Z0-9]+$/.test(value)) return value;
  const [group, shade] = value.split(".");
  const found = (palette as unknown as Record<string, Record<string, string>>)[
    group
  ]?.[shade];
  return typeof found === "string" ? found : value;
};

const formatValue = (prop: string, value: Primitive): string | null => {
  if (value === null || value === undefined || value === false) return null;
  if (typeof value === "boolean") return null;

  if (typeof value === "number") {
    if (SPACING.has(prop)) return `${value * spacing}px`;
    if (SIZING.has(prop))
      return value > 0 && value <= 1 ? `${value * 100}%` : `${value}px`;
    if (prop === "borderRadius") return `${value * shape.borderRadius}px`;
    if (BORDER.has(prop)) return `${value}px solid`;
    if (UNITLESS.has(prop) || prop.startsWith("--")) return String(value);
    return `${value}px`;
  }

  if (COLOR.has(prop)) return resolvePalette(value);
  if (prop === "maxWidth" && value in breakpointValues)
    return `${breakpointValues[value as Breakpoint]}px`;
  return value;
};

type Rules = Map<string, string[]>; // at-rule/selector key -> declarations

const push = (rules: Rules, key: string, decl: string) => {
  const list = rules.get(key);
  if (list) list.push(decl);
  else rules.set(key, [decl]);
};

const mediaFor = (bp: Breakpoint) =>
  breakpointValues[bp] === 0
    ? ""
    : `@media (min-width:${breakpointValues[bp]}px)`;

const walk = (sx: SxObject, selector: string, media: string, rules: Rules) => {
  for (const [rawKey, value] of Object.entries(sx)) {
    if (value === undefined || value === null) continue;

    // Nested selector / at-rule
    if (
      isPlainObject(value) &&
      !isResponsive(value) &&
      (rawKey.includes("&") ||
        rawKey.startsWith(":") ||
        rawKey.startsWith("@") ||
        rawKey.startsWith(".") ||
        rawKey.startsWith("[") ||
        /^[a-z]/.test(rawKey))
    ) {
      if (rawKey.startsWith("@")) {
        walk(value, selector, rawKey, rules);
      } else {
        const nested = rawKey.includes("&")
          ? rawKey
              .split(",")
              .map((part) => part.trim().replace(/&/g, selector))
              .join(", ")
          : rawKey.startsWith(":")
            ? `${selector}${rawKey}`
            : `${selector} ${rawKey}`;
        walk(value, nested, media, rules);
      }
      continue;
    }

    const props = ALIASES[rawKey] ?? [rawKey];

    if (isResponsive(value)) {
      for (const bp of BREAKPOINTS) {
        if (!(bp in value)) continue;
        for (const prop of props) {
          const out = formatValue(prop, value[bp]);
          if (out === null) continue;
          const bpMedia = mediaFor(bp);
          const key = `${bpMedia || media}\u0000${selector}`;
          push(rules, key, `${kebab(prop)}:${out}`);
        }
      }
      continue;
    }

    for (const prop of props) {
      const out = formatValue(prop, value as Primitive);
      if (out === null) continue;
      push(rules, `${media}\u0000${selector}`, `${kebab(prop)}:${out}`);
    }
  }
};

export const flattenSx = (sx: SxProps): SxObject => {
  if (!sx) return {};
  if (Array.isArray(sx))
    return sx.reduce<SxObject>((acc, s) => deepMerge(acc, flattenSx(s)), {});
  if (typeof sx === "function") return flattenSx(sx(undefined));
  return sx;
};

const deepMerge = (a: SxObject, b: SxObject): SxObject => {
  const out: SxObject = { ...a };
  for (const [k, v] of Object.entries(b)) {
    out[k] =
      isPlainObject(v) && isPlainObject(out[k]) ? deepMerge(out[k], v) : v;
  }
  return out;
};

export const mergeSx = (...parts: SxProps[]): SxObject =>
  parts.reduce<SxObject>((acc, p) => deepMerge(acc, flattenSx(p)), {});

const hash = (input: string) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
};

const mediaOrder = (key: string) => {
  const m = key.match(/min-width:(\d+)px/);
  return key.startsWith("\u0000") ? 0 : m ? Number(m[1]) + 1 : 1e9;
};

/** Compile an sx object to `{ className, css }`. Empty sx -> null. */
export const compileSx = (
  sx: SxProps,
): { className: string; css: string } | null => {
  const flat = flattenSx(sx);
  if (Object.keys(flat).length === 0) return null;

  const className = `sx-${hash(JSON.stringify(flat))}`;
  const rules: Rules = new Map();
  walk(flat, `.${className}`, "", rules);
  if (rules.size === 0) return null;

  const css = [...rules.entries()]
    .sort(([a], [b]) => mediaOrder(a) - mediaOrder(b))
    .map(([key, decls]) => {
      const [media, selector] = key.split("\u0000");
      const block = `${selector}{${decls.join(";")}}`;
      return media ? `${media}{${block}}` : block;
    })
    .join("");

  return { className, css };
};
