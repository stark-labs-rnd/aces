import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // `interface CfFooProps extends CfBaseComponent {}` is a common pattern here.
      "@typescript-eslint/no-empty-object-type": [
        "error",
        { allowInterfaces: "with-single-extends" },
      ],
      // TODO(component round): GraphQL payloads are still untyped; tighten to
      // "error" once services return generated types.
      "@typescript-eslint/no-explicit-any": "warn",
      // TODO(component round): data-fetching effects (setLoading before fetch)
      // and the Collapse transition state machine trip these React Compiler
      // rules; keep them visible as warnings until fetching is reworked.
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
      // cf entry points drop `render` with `const { render, ...rest } = props`.
      "@typescript-eslint/no-unused-vars": ["warn", { ignoreRestSiblings: true }],
    },
  },
  {
    // UI libraries are an implementation detail of the ACES UI layer.
    // Everything else imports primitives from @aces/ui.
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/libs/ui/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@base-ui/*",
                "lucide-react",
                "class-variance-authority",
                "tailwind-merge",
                "@mui/*",
                "@emotion/*",
              ],
              message: "Import UI primitives from @aces/ui instead.",
            },
          ],
        },
      ],
    },
  },
  {
    // Looks belong to tokens + the skin (src/styles), not to markup. These
    // keep hard-coded colors out of components so a project can restyle
    // them. Warnings in your own code are fine to suppress when deliberate.
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "warn",
        {
          // className="... bg-[#123456] ..." / text-[rgb(...)] arbitrary colors
          selector:
            "JSXAttribute[name.name=/^(className|class)$/] Literal[value=/(^|\\s|:)[a-z-]+-\\[(#|rgb|hsl)/]",
          message:
            "Arbitrary color in a class. Use a token utility (bg-surface, text-muted, border-border) or the skin (src/styles/skin).",
        },
        {
          // bg-primary, text-white, border-grey-300: brand palette in markup
          selector:
            "JSXAttribute[name.name=/^(className|class)$/] Literal[value=/(^|\\s|:)(bg|text|border|from|to|via|fill|stroke|outline|ring)-(primary|secondary|white|black|grey-[0-9]+)(\\/|\\s|$)/]",
          message:
            "Brand palette class in markup. Use semantic tokens (bg-surface, text-on-surface, bg-action, text-muted) or the skin.",
        },
        {
          // style={{ color: "#fff" }} / style={{ background: "red" }}
          selector:
            "JSXAttribute[name.name=\"style\"] Property[key.name=/^(color|background|backgroundColor|borderColor|fill|stroke)$/]",
          message:
            "Inline color. Use data-surface, a token utility or the skin, so the color follows the section and can be restyled.",
        },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
