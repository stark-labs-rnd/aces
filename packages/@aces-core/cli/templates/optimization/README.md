# Optimization (Contentful Personalization)

Installed by `pnpm aces optimization add`. Optimized components are the ones
with `optimization: true` in aces.config.ts `components`; `aces sync` wraps
them in the generated registry.

| File | Role |
|---|---|
| `config.ts` | Space / environment (the site's own), consent mode, preview panel switch |
| `contentful.ts` | CDA + Preview contentful.js clients used to read entries and their `nt_experiences` |
| `server.ts` | Server binding: request root, page tracker, `RequestOptimizedEntry` |
| `client.tsx` | Client binding for Draft Mode (preview API, live updates, no tracking) |
| `root.tsx` | Root used by `src/app/layout.tsx` (live: request root; Draft Mode: preview root) |
| `preview-root.tsx` | Draft Mode root + preview panel |
| `wrap-server.tsx` / `wrap-client.tsx` | Registry wrappers: resolve a block to its variant, render the variant's component, and provide nested variants |
| `nested.tsx` / `nested-data.ts` / `nested-fetchers.ts` | Nested Optimization (Button, Hyperlink): baselines + prefetched variant data, `useOptimizedNested` hooks used by CfButton, CfTextLink and the navigation |
| `proxy.ts` | Adds Optimization request context to the app proxy (`src/proxy.ts`) |

Flicker-free by design: on the live site variants are resolved on the server
and kept by the browser (`preserve-server`), and there is no Suspense fallback
around content, so the first HTML already contains the visitor's variant.
