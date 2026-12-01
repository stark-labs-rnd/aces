# Optimization (Contentful Personalization)

This folder is the integration point for the Contentful Optimization SDK.
Until `pnpm aces optimization add` runs, it holds pass-through stubs, so a
project without Optimization has no SDK code. The installer replaces these
files with the real implementation; don't rename them, they are imported by:

- `src/app/layout.tsx` → `OptimizationRoot`
- `src/proxy.ts` → `withOptimization`
- `src/libs/cf/registry/{server,client}.ts` (generated) → `optimizedServer` / `optimizedClient`
