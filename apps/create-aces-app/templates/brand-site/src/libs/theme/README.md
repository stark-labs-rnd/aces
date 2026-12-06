# @aces/theme

JS access to the bits of the design that JS needs. Everything visual is CSS:

- **Tokens** (colors, surfaces, radii, type scale, spacing): `src/styles/tokens.css`
- **Base layer** (surfaces, reset, type classes): `src/styles/base.css`
- **Skin** (how each component looks): `src/styles/skin/` (optional)

This lib exports:

- `fontVariables`: next/font class names for `<html>` (`lib/fonts.ts`; swap the fonts per brand)
- `breakpoints` / `breakpointValues`: media queries for JS-only needs (drawers, carousels). Layout uses Tailwind breakpoints.

There is no JS palette on purpose: use token classes (`bg-surface`, `text-muted`, `border-border`) so colors follow the section's `data-surface`.
