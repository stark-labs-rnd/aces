import { theme, type ThemeType } from "@aces/theme";

/** Theme is static (CSS variables); this hook exists for API compatibility. */
export const useTheme = <T extends ThemeType = ThemeType>(): T => theme as T;
