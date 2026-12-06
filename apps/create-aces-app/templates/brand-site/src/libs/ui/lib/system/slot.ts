/**
 * Styling hooks. Every ACES component marks its parts with data-slot (and
 * options with data-variant / data-size / data-state), so the skin and a
 * project's own CSS can target them without touching the markup:
 *
 *   [data-slot="button"][data-variant="primary"] { ... }
 *   [data-slot="hero-title"] { ... }
 */
export type SlotProps = {
  "data-slot"?: string;
  "data-variant"?: string;
  "data-size"?: string;
  "data-surface"?: Surface;
};

/** Section backgrounds; see src/styles/base.css. */
export type Surface = "page" | "alt" | "inverse" | "accent" | "overlay";
