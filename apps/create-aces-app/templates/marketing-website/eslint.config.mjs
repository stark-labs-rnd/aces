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
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
