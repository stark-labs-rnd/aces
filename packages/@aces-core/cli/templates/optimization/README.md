# Optimization (Contentful Personalization)

Installed by `pnpm aces optimization add`. Optimization is app-owned and per
component: an optimized component (`optimization: true` in aces.config.ts)
selects its experiences in its own GraphQL query and wraps its own render.
`aces component add-optimization` writes that code (lines marked
`aces:optimization`) and `remove-optimization` takes it out.

| File | Role |
|---|---|
| `config.ts` | Space / environment (the site's own), consent mode, preview panel switch |
| `fragments.ts` | `NtExperienceFragment`: the experiences selection optimized queries spread |
| `entry.ts` | GraphQL data → the entry shape the SDK resolves (`baselineEntry`) |
| `block-server.tsx` | `OptimizedBlock`: wraps a component's server render; resolves the variant during the server render and renders a variant through its own component |
| `block-client.tsx` | `OptimizedBlockClient`: the same for client components (Draft Mode, preview panel, Live Preview) |
| `nested.tsx` | `useOptimizedNested` / `useOptimizedNestedList`: Button / Hyperlink variants from their fragment's inline variant data |
| `server.ts` | Server binding: request root, page tracker, `RequestOptimizedEntry` |
| `client.tsx` | Client binding for Draft Mode (live updates) |
| `root.tsx` | Root used by `src/app/layout.tsx` (live: request root; Draft Mode: preview root) |
| `preview-root.tsx` | Draft Mode root, preview panel, Reset Profile → new visitor |
| `sdk-guard.tsx` | Clears a leftover browser SDK instance before a remounted root starts (one SDK per page) |
| `dynamic-tag.tsx` / `dynamic-tag-client.tsx` | Dynamic Tags in rich text: the visitor's value from the profile (server: in the first HTML), else the tag's fallback |
| `contentful.ts` | Preview API client for the preview panel's audience / experience lists |
| `proxy.ts` | Adds Optimization request context to the app proxy (`src/proxy.ts`); drops foreign visitor ids |
| `visitor-check.ts` | Checks a visitor id with the Experience API, asking a 404 again once after `VISITOR_RECHECK_DELAY_MS` (a profile created moments ago) before the proxy drops it |

Flicker-free by design: on the live site variants are resolved on the server
and kept by the browser (`preserve-server`), and there is no Suspense fallback
around content, so the first HTML already contains the visitor's variant.
