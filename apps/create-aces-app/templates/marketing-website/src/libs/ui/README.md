# @aces/ui

The UI primitives every ACES component is built from: `Box`, `Container`,
`H1`…`Text`, `Button`, `Link`, `Card`, `Chip`, `Icon`, `IconButton`, `Modal`,
`Drawer`, `Menu`, `Select`, `Input`, `Tabs`, `Accordion`, `Slider`, and the
smaller pieces in `lib/`. Tailwind 4 for layout, Base UI for behavior
(dialogs, popups, tabs, switches, focus management). Base UI, lucide-react
and tailwind-merge may only be imported inside this folder.

## The model: structure here, look in the skin

| Where | Holds |
|---|---|
| `lib/*.tsx` (this folder) | Markup, behavior, accessibility, **layout**: display, flex/grid, gap, padding, sizes, position, z-index, overflow, responsive visibility. |
| `src/styles/skin/*.css` | **Look**: colors, backgrounds, borders, radii, shadows, fonts, letter-spacing, transitions, hover/active/focus visuals. |
| `src/styles/tokens.css` | The values both use: semantic colors, radii, fonts, type scale. |
| `src/styles/base.css` | Surfaces (`data-surface`), reset, `typo-*` classes. Always present. |

The skin is a removable layer (`layer(aces-skin)`, below Tailwind's
utilities). With it, the site has the ACES Base look; without it
(`aces skin remove`), every primitive still lays out, reads and shows focus,
on neutral tokens. Any class or CSS a project adds beats the skin without
`!important`.

There is no `sx`, no style objects, no JS palette, and no color props.
`style` is plain `React.CSSProperties`, kept for truly dynamic values
(a measured height, an image URL, a computed width).

## Hooks: `data-slot` and friends

Every primitive marks its root and parts with `data-slot`, and its options
with data attributes. Target those, not class names:

```css
[data-slot="button"][data-variant="primary"] { … }
[data-slot="icon-button"][data-variant="outlined"][data-tone="inherit"] { … }
[data-slot="modal"] { … }
[data-slot="select-item"][data-selected] { … }
[data-slot="tab"][data-active] { … }
```

Common attributes: `data-variant`, `data-size`, `data-tone`, `data-shape`,
`data-state` (`open` / `closed` / `active`), `data-orientation`, plus Base
UI's own state attributes (`data-checked`, `data-highlighted`,
`data-popup-open`, `data-panel-open`, `data-starting-style`…). Each file's
header comment lists its hooks; the browser inspector shows them too.

## Colors follow the surface

Components never take a color. A section sets
`data-surface="page | alt | inverse | accent | overlay"` and everything
inside (text, borders, muted copy, buttons, icon buttons, skeletons) follows,
because the semantic tokens are remapped there:

| Token | Use |
|---|---|
| `surface` / `on-surface` | Current background / text |
| `action` / `on-action` / `action-hover` | Filled controls, active states |
| `link`, `focus` | Links, focus rings |
| `muted`, `border`, `subtle` | Secondary text, hairlines, 5% tint |
| `page`, `alt`, `inverse`, `accent` (+ `on-*`) | The surfaces themselves |
| `danger`, `success` | Status |

Floating panels set their own surface so they read the same wherever they
open: `Modal`, `Drawer`, `SubMenu` and the `Select` popup are
`data-surface="page"`, `Tooltip` is `data-surface="inverse"`. Icon buttons
draw their icon in `currentColor`; `tone="inherit"` takes the surrounding
text color.

In TSX, use only semantic utilities (`text-muted`, `border-border`,
`bg-subtle`, `bg-surface`), and only where Unstyled needs them to stay usable.
Never brand classes (`bg-primary`, `text-white`, `bg-grey-100`) or hex/rgb.

## Restyling, in order

1. **Tokens**: change values in `src/styles/tokens.css` (`--color-action`,
   `--color-page`, `--radius-control`, fonts). Everything follows.
2. **Surfaces**: put `data-surface` on the sections that need another band.
3. **Skin**: edit the component's file in `src/styles/skin/` (or
   `aces skin eject <name>` to own it under `src/styles/custom/`).
4. **Classes**: a one-off override on an instance is a `className`.
5. **Markup**: change a primitive here only for structure or behavior.

### Retuning a token on one component

Where the markup uses a token utility so Unstyled stays usable
(`border-border`, `bg-subtle`), the skin restyles it by redefining the token
on that element instead of fighting the utility:

```css
/* Checkbox border: darker at rest, action color on hover/checked. */
[data-slot="checkbox"] { --color-border: color-mix(in srgb, var(--color-on-surface) 36%, transparent); }
[data-slot="checkbox"][data-checked] { --color-border: var(--color-action); }
```

A few primitives expose their own component tokens with a fallback:
`LinearProgress` (`--progress-bar`, `--progress-track`) and `Switch`
(`--switch-thumb`). Swiper's CSS is unlayered, so the slider skin uses
Swiper's `--swiper-pagination-*` properties.

## Rules for new primitives

- Root gets `data-slot="<name>"`, parts `data-slot="<name>-<part>"`, options
  as `data-*`. Accept and merge `className` (with `cn`).
- Layout classes only; put the look in a new `src/styles/skin/<name>.css`
  (plain CSS, no `@layer`; it's imported into `aces-skin`).
- Options that change color are a `tone`, never a color value.
- Keep focus visible without the skin (don't add `outline-none` in TSX;
  the skin may replace the outline with its own focus style).
