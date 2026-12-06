# Optimization (Contentful Personalization)

This folder is the integration point for the Contentful Optimization SDK.
Until `pnpm aces optimization add` runs, it holds pass-through stubs, so a
project without Optimization has no SDK code. The installer replaces these
files with the real implementation; don't rename them, they are imported by:

- `src/app/layout.tsx` → `OptimizationRoot`
- `src/proxy.ts` → `withOptimization`
- `CfButtonUI`, `CfHyperlinkUI` and the navigation lists → `useOptimizedNested` / `useOptimizedNestedList` (`nested.tsx`)
- the rich text renderers → `DynamicTag` / `DynamicTagClient` (`dynamic-tag.tsx`, `dynamic-tag-client.tsx`): the tag's fallback text until installed

Optimized components import `OptimizedBlock` / `OptimizedBlockClient` and
`NtExperienceFragment` from here; `aces component add-optimization` adds
those lines and `remove-optimization` takes them out.
