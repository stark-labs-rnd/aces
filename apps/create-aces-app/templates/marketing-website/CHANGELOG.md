# Changelog

## [1.0.1] - 2026-12-02

### Added
- READMEs for `create-aces-app`, `@aces-core/core`, `@aces-core/contentful` and `@aces-core/cli`, so their npm pages describe them.

### Fixed
- `aces --version` printed 0.2.0; it now prints the installed version.
- `aces component add-optimization --help` described the old registry wrapper; it now says it edits the component's query and render.

## [1.0.0] - 2026-12-01

### Fixed
- A visitor cookie from another space (another Optimization site on the same host, or a stale profile) made the Experience API return 404 and failed the page ("may not be retried"). The proxy now checks unknown visitor ids once and drops foreign ones.
- Layout jump on load: the header (desktop/mobile navigation), Hero (mobile layout), Accordions (hide on desktop), article filters and list cards chose their layout with a JS media query that is false on the server, so the first HTML had the wrong layout. They render both and use CSS breakpoints now (desktop CLS 0.0275 → 0).
- Root layout reads the locale from a middleware header (no sync `params` on the root layout).
- Middleware remembers the locale in a cookie, forwards it as `x-aces-locale`, keeps the query string on `/en-US` redirects, and skips static files.
- Fonts are referenced through CSS variables to avoid Emotion hydration mismatches.
- Draft routes redirect with the locale prefix.
- Live Preview re-fetches the page on save so new Page Body blocks appear.
- SEO social image handles the GraphQL asset shape.
- `/api/draft/entries` no longer echoes the preview secret.
- `vite.config.ts` only inlines `NEXT_PUBLIC_*` vars into public scripts.
- Added missing `@mui/system` and `@types/react-transition-group`.

### Removed
- `NEXT_PUBLIC_SITE_URL` and the Site URL setup prompt. Live Preview uses `site.url` (aces.config.ts) or `--site-url`, default http://localhost:3000; metadata and share links use `site.url` or the request host.
- Google Tag Manager and `@next/third-parties` (`--gtm-id`); add tags per project.

### Changed (content model, Layered Content Modeling)
- Menu Item merged into 🔷 Hyperlink (hide on desktop/mobile removed).
- 🌐 Image: no Mobile Image or Native Image Size fields.
- Video Embed (embed code) → 🌐 Video: title, URL (YouTube/Vimeo/file) or uploaded file, poster image, transcript. Component `Video` in `cf-video`.
- Modal is 🔷 (it holds components).
- Page/Article `searchKeywords` removed; search uses Metadata `keywords`.
- Banner theme: Primary / Secondary / Neutral; Rich Text Section background: None / Neutral / Primary.
- `gridUpdated` → `grid`; Lockup subhead is long text; Author → 🌐 Person.
- UI label "News & PR" → "Articles".
- 🔷 Callout removed (Lockup covers text + media). Hyperlink `externalLinkIcon` removed: the icon shows for External Links that open in a new tab. 25 content types.
- 🌐 Testimonial → 🌐 Quote (quote text, → Person, source). 🔷 Testimonials lists `quotes` with a `layout` (Carousel / Grid / Single). New `Quote` component (`cf-quote`) for page body blocks and pull quotes in Article / Rich Text Section body copy.
- `aces sync` writes page body components, Internal Link targets and Specialty Pages into `contentful/models.json`.

### Fixed
- Optimization used the Personalization app's Client ID / environment, which the v2 SDK's Experience API rejects (404), failing the server render (and causing a client re-render flash). It now uses the site's Contentful space and environment; the Client ID prompts and env vars are gone.

### Cleanup
- Removed `src/libs/features/config.ts`: features read `aces.config.ts` directly (`acesConfig.features.*`, `acesConfig.ui.paginationParam`).
- Removed unused code: `LogoServer` / `SocialsServer` and their queries and skeletons (header and footer use the fragments), the unused "default" mobile navigation variant, `CfButtonListing`, `BaseLink`, `AppQuery`, `fetchPageSysData`, `useTheme`, `useCustomMediaQuery`, `darken`, unused types, and MUI-compatibility UI leftovers nothing used (`Badge`, `Paper`, `Stack`, `TransitionGroup`, `HTMLVideo`, `Collapse`, `AvatarGroup`, `TextButton`, `LinkButton`, `FormGroup`, `FormLabel`, `FormControlLabel`, `OutlinedInput`, `InputLabel`, `TabPanel`).
- Every content type in `contentful/models.json` has a one-line description; `component add` / `page add` set one on new types and `aces sync` warns when one is missing.

### Changed (Optimization)
- Optimization is now **app-owned and per component**, as the Optimization SDK recommends when the app owns its data layer. `aces component add-optimization` edits the component itself: its GraphQL query selects `ntExperiencesCollection { ...NtExperience }`, and `index.tsx` / `client.tsx` wrap the render in `OptimizedBlock` / `OptimizedBlockClient`, which pass that data to the SDK as `baselineEntry`. `remove-optimization` takes the marked (`aces:optimization`) lines out again. Replaces the registry wrappers, which read every optimized entry a second time through contentful.js (an extra, uncached request before the component's own query). Nested Button / Hyperlink variants come inline with their shared fragment (`Button` / `Hyperlink` + `<Type>Fields`), replacing the CDA prefetch; limits are 2 experiences × 3 variants to stay under Contentful's GraphQL complexity limit. contentful.js is now only used by the preview panel. `aces setup` adds the `nt_experiences` field to optimized content types; `aces doctor` checks component code against the config.

### Added
- Draft Mode visitor reset: the preview panel's **Reset Profile** now resets the Optimization profile like the legacy Ninetailed plugin did (by itself it only cleared overrides). It drops `utm_*` from the URL *before* the SDK reset (the reset re-sends the page event at once, which made the new profile requalify for UTM audiences), clears stored state and the `ctfl-opt-aid` / legacy `ntaid` cookies, and reloads. A "Reset visitor" button does the same when the panel is off.
- Nested Optimization: Button and Hyperlink (`nested: true` components) can be optimized inside blocks and in the header / footer navigation; variants are resolved during SSR (no flicker) and in Draft Mode with the preview panel. The Optimization root now wraps header and footer.
- Optimized components' Experiences (`nt_experiences`) field uses the Contentful Personalization app as its appearance.
- Contentful Optimization (Optimization SDK v2): `aces optimization add`, `create-aces-app --optimization`, `aces component add --optimization`, `component add-optimization` / `remove-optimization`, the `aces-optimization` skill. Server-side variant resolution (flicker-free), preview panel in Draft Mode, consent modes, doctor checks. Replaces `features.personalization`.
- Client components import cf components by path (no `@aces/cf` barrel in `"use client"` files).
- `--delete-entries` on `component remove` / `page remove` (deletes the content type and its entries, after a confirmation with the count), and `aces models delete <id...>` for content types left behind. Both first remove the type from other types' link rules in the space.
- Layered Content Modeling: content type names use 🌐 (global/semantic), 🔷 (component) or 📄 (page type); rules in AGENTS.md, warnings from `aces sync`/`doctor`, applied by `component add`/`page add`.
- Specialty Pages come from `aces.config.ts`: Homepage plus one per page type listing (`pageTypes[].specialtyPage`). "News & PR" is now "Articles Listing" (the code expected "Articles", so it never matched). `aces page add --listing` / `page remove` add and remove the value; redirects, links and Live Preview resolve them from the config.
- App ID is asked for by create-aces-app / `aces setup --app-id`, written to `aces.config.ts`, and stamped into the Apps entry on content import (no more `NEXT_PUBLIC_CF_APP_ID`).
- `AGENTS.md` is a full guide to the framework (architecture, config, CLI, recipes); `CLAUDE.md` points to it. `next dev` no longer injects its block (`agentRules: false`).
- `aces.config.ts` is the one config: `components`, `pageBodies` and `pageTypes` registries, plus article/search/UI options (moved from `package.json` `aces` and `src/libs/features/config.ts`).
- `aces sync` validates the config against the code and regenerates the component registry (`--check` for CI, `--contentful` to push page body rules and Live Preview URLs). `dev` and `build` run it.
- `aces page add` scaffolds a routable page type (detail route, optional `--listing`, Live Preview, content type); `aces page-body add` defines a reusable page body.
- Generic `/api/draft/page-type` Live Preview handler for scaffolded page types.
- CSP `frame-ancestors` for Contentful Live Preview.
