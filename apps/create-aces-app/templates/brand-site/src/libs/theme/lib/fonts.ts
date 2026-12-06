import { Geist } from "next/font/google";

/*
 * Fonts (Base skin: Geist for headings and body, like the ACES docs). Swap
 * the Google fonts per brand. They feed --font-heading / --font-body in
 * tokens.css through the CSS variables below; put `fontVariables` on <html>.
 */

const heading = Geist({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-heading-face",
  display: "swap",
});

const body = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body-face",
  display: "swap",
});

/** Class names that define the font CSS variables (root layout <html>). */
export const fontVariables = `${heading.variable} ${body.variable}`;
