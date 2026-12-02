import { Inter, Montserrat } from "next/font/google";

/*
 * Fonts (Base skin: Montserrat headings, Inter body). Swap the two Google
 * fonts per brand. They feed --font-heading / --font-body in tokens.css
 * through the CSS variables below; put `fontVariables` on <html>.
 */

const heading = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-heading-face",
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-body-face",
  display: "swap",
});

/** Class names that define the font CSS variables (root layout <html>). */
export const fontVariables = `${heading.variable} ${body.variable}`;
