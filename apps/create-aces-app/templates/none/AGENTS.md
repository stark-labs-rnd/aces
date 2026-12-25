# ACES project (None template): guide for agents and developers

This is an **ACES** app: Next.js 16 (App Router) + Contentful, scaffolded by
`create-aces-app` from the **None** template. It has the plumbing only (data
fetching, Draft Mode, locales, optional Optimization) and no pages,
components or UI library. Read this before changing code. The human-facing
overview is `README.md`.

## Ground rules

1. **`aces.config.ts` is the single source of truth.** Site, locales,
   features and the registries for components, page bodies and page types
   live there (the registries start empty). Don't hard-code those values
   elsewhere.
2. **Grow the app with the CLI.** `aces page add`, `aces component add`,
   `aces skin add base` and `aces module add` write the code, the config and
   the Contentful model together, and add the code modules they depend on
   (Metadata, the cf layer, the UI layer, Page Body, Pagination). Hand-written
   code must follow the same shapes. `aces module list` shows what the project
   has.
3. **Run `pnpm aces sync` after editing the registries** in `aces.config.ts`;
   `pnpm aces sync --check` must pass before you commit. Once the project has
   cf components, never edit `src/libs/cf/registry/server.ts` or `client.ts`:
   they are generated.
4. **Server components first.** Fetch on the server (`getAppShell`, your
   page type services) and render HTML; add `"use client"` only where a
   component needs the browser (state, effects, event handlers).
5. **Look lives in tokens and CSS.** Colors, radii, fonts and the type scale
   are tokens (`src/styles/tokens.css`); keep hard-coded colors out of markup
   (ESLint warns).
6. **Secrets stay in `.env.local`.** `CF_PREVIEW_SECRET` and
   `NEXT_CF_MANAGEMENT_TOKEN` are server/CLI only. Never prefix them with
   `NEXT_PUBLIC_`, log them, or commit them.
7. **Next.js 16 differs from older versions.** Middleware is `src/proxy.ts`,
   request APIs (`params`, `searchParams`, `headers()`, `draftMode()`) are
   async, and route types come from `next typegen`. When unsure, read the
   version-matched docs in `node_modules/next/dist/docs/`.
8. **Model in layers.** Content type names start with their layer's icon:
   🌐 global (semantic content: Image, Apps, links), 🔷 component (how
   content is presented), 📄 page type (routable). Every content type has a
   one-line description for editors.
9. **Verify** with `pnpm typecheck && pnpm lint && pnpm build` before
   calling work done.

## How the app is built

| Layer | Where | Notes |
|---|---|---|
| Routes | `src/app/[lang]/…` | The root layout reads the locale from the proxy's header; `[lang]` only accepts configured locales. The starter page (`page.tsx`) and the catch-all (`[...slug]`, a 404) are yours to replace. |
| Data | `src/libs/clients/contentful` (`@aces/contentful`) | `cfClient` (published) and `cfPreviewClient` (Draft Mode), `gql`, and the shared fragments: `LinkFragment`, `ButtonFragment`, `HyperlinkFragment`, `ImageFragment`. |
| App shell | `src/libs/features/lib/app-shell` (`@aces/features`) | `getAppShell(appId, preview, lang)`: the Apps entry whose `appId` is `aces.config.ts` `site.appId`, cached per request. Build your header and footer from it. |
| Links | `src/libs/utils/lib/links.ts` (`@aces/utils`) | `resolveLink(link)` turns an Internal or External Link into `{ href, target, rel, external }`, adding the link's optional Query (`test=abc&ref=email`, no `?`) before any #anchor; `pagePath(entry)` uses each page type's `route`. |
| Locales | `src/libs/i18n` (`@aces/i18n`), `src/proxy.ts` | `locales`, `defaultLocale`, `getLocale(lang, namespace)` for UI strings in `locale/<locale>/<namespace>.json`. |
| Draft Mode | `src/app/api/draft/*`, `src/app/api/disable-draft` | `aces setup` / `aces previews` point Live Preview at these. Page types use `api/draft/page-type`. |
| Optimization | `src/libs/features/lib/optimization` | Pass-through stubs until `aces optimization add`. |

Read data on the server with `draftMode()` deciding the client:

```tsx
import { draftMode } from "next/headers";
import { getAppShell } from "@aces/features";
import acesConfig from "@aces/config";

const { isEnabled } = await draftMode();
const shell = await getAppShell(acesConfig.site.appId, isEnabled, lang);
```

## CLI (`pnpm exec aces <command>`)

| Command | Does |
|---|---|
| `setup` | App ID, `.env.local`, content model, starter content (the Apps entry). Live Preview URLs once there are page types |
| `sync [--check] [--contentful]` | Check the config against the code, regenerate what derives from it, push rules to Contentful |
| `page add <name>` | A page type: route, services, Live Preview, content type (adds Metadata + a body renderer) |
| `component add <name>` | A cf component (adds the cf and UI layers the first time) |
| `module list` / `module add <names…>` | Code modules: `ui`, `cf`, `metadata`, `page-body`, `pagination` |
| `skin add base` | The ACES Base skin (adds the UI layer) |
| `optimization add` | Contentful Optimization |
| `models import` / `models export` | The content model ↔ `contentful/models.json` |
| `previews [--site-url]` | Live Preview URLs (none until the first page type) |
| `doctor` | Checks env and the Contentful space |

## Conventions

- File names are kebab-case; components are PascalCase; one component per file.
- Import through the `@aces/*` aliases (`tsconfig.json`), not deep relative paths.
- Keep `contentful/models.json` in step with the space: `aces models export`
  after changing the model in Contentful.
