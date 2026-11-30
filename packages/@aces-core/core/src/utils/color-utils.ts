const brightness = (hex: string) => {
  const rgb = parseInt(hex.replace("#", ""), 16);
  const r = (rgb >> 16) & 0xff;
  const g = (rgb >> 8) & 0xff;
  const b = rgb & 0xff;
  return (r * 299 + g * 587 + b * 114) / 1000;
};

/** True when a hex color is light (perceived brightness above `tolerance`). */
export const isLight = (color: string, tolerance = 125): boolean =>
  brightness(color) > tolerance;

/** True when a hex color is dark (perceived brightness at or below `tolerance`). */
export const isDark = (color: string, tolerance = 125): boolean =>
  brightness(color) <= tolerance;
