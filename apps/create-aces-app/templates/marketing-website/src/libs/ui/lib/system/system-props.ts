import type { Responsive, SxObject } from "./sx";

type V = Responsive<string | number>;

/** MUI-style system props accepted by layout primitives (Box, FlexBox, ...). */
export interface SystemProps {
  display?: Responsive<string>;
  position?: Responsive<string>;
  top?: V;
  right?: V;
  bottom?: V;
  left?: V;
  zIndex?: V;
  overflow?: Responsive<string>;
  color?: Responsive<string>;
  bgcolor?: Responsive<string>;
  textAlign?: Responsive<string>;
  width?: V;
  height?: V;
  minWidth?: V;
  minHeight?: V;
  maxWidth?: V;
  maxHeight?: V;
  border?: V;
  borderColor?: Responsive<string>;
  borderRadius?: V;
  boxShadow?: Responsive<string>;
  padding?: V;
  paddingTop?: V;
  paddingRight?: V;
  paddingBottom?: V;
  paddingLeft?: V;
  paddingX?: V;
  paddingY?: V;
  margin?: V;
  marginTop?: V;
  marginRight?: V;
  marginBottom?: V;
  marginLeft?: V;
  marginX?: V;
  marginY?: V;
  flex?: V;
  flexDirection?: Responsive<string>;
  flexGrow?: V;
  flexShrink?: V;
  flexBasis?: V;
  flexWrap?: Responsive<string>;
  justifyContent?: Responsive<string>;
  alignItems?: Responsive<string>;
  alignContent?: Responsive<string>;
  alignSelf?: Responsive<string>;
  gap?: V;
  rowGap?: V;
  columnGap?: V;
  fontWeight?: V;
  lineHeight?: V;
  letterSpacing?: V;
}

export const SYSTEM_PROP_KEYS = [
  "display",
  "position",
  "top",
  "right",
  "bottom",
  "left",
  "zIndex",
  "overflow",
  "color",
  "bgcolor",
  "textAlign",
  "width",
  "height",
  "minWidth",
  "minHeight",
  "maxWidth",
  "maxHeight",
  "border",
  "borderColor",
  "borderRadius",
  "boxShadow",
  "padding",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "paddingX",
  "paddingY",
  "margin",
  "marginTop",
  "marginRight",
  "marginBottom",
  "marginLeft",
  "marginX",
  "marginY",
  "flex",
  "flexDirection",
  "flexGrow",
  "flexShrink",
  "flexBasis",
  "flexWrap",
  "justifyContent",
  "alignItems",
  "alignContent",
  "alignSelf",
  "gap",
  "rowGap",
  "columnGap",
  "fontWeight",
  "lineHeight",
  "letterSpacing",
] as const satisfies readonly (keyof SystemProps)[];

const KEYS = new Set<string>(SYSTEM_PROP_KEYS);

/** Split system props (returned as an sx object) from everything else. */
export const splitSystemProps = <P extends object>(
  props: P,
): [SxObject, Omit<P, keyof SystemProps>] => {
  const sx: SxObject = {};
  const rest: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(props)) {
    if (KEYS.has(k)) {
      if (v !== undefined) sx[k] = v;
    } else rest[k] = v;
  }
  return [sx, rest as Omit<P, keyof SystemProps>];
};
