# Changelog

## [Unreleased]

## [1.6.0] - 2026-12-27

Fixes from the LifeLabs demo build.

### Added
- **Query on links:** 🔗 Internal Link and 🔗 External Link have an optional **Query** field (a query string without the `?`, e.g. `test=abc&ref=email`). `resolveLink()` adds it with `withQuery()` from `@aces-core/core/utils`: a `?` only when there is a query (a typed leading `?` is ignored), before the `#anchor`, and joined with `&` when an External Link URL already has a query. A CTA can now deep-link into an app route with parameters (`/book?test=psa-test`).

### Fixed
- **Header and Banner render in the page's locale.** `cf-header/server.tsx` and `cf-banner/server.tsx` fetched without `lang`, so both showed en-US on localized pages. A test (`pnpm test` in create-aces-app) fails when a template cf `server.tsx` or `client.tsx` calls its fetch without `lang`.
- **Optimization keeps a visitor the site just created.** The proxy's visitor check asks a 404 again once, after `VISITOR_RECHECK_DELAY_MS` (1000 ms, in the new `visitor-check.ts`), before dropping the id. A profile created moments earlier (login, booking, location) can still answer 404, and dropping it lost the visitor's variant.
- **`aces doctor` proves the Experience API connection.** It sends one real page event (one anonymous `aces-doctor` probe profile) instead of an empty batch, whose 400 passed for an environment whose connection never went live. Only a 2xx is ok; 404 `ERR_CONFIG_NOT_FOUND` fails ("the connection isn't live yet": re-save it, then wait); any other 4xx is a warning (nothing proven).

### Upgrading
- Query on links: add the `query` field to `internalLink` and `externalLink` in `contentful/models.json` (copy them from the template, or run `scripts/migrations/2026-12-link-query.mjs <project>` from create-aces-app), then `aces models import`. Select `query` in the `InternalLink` / `ExternalLink` fragments, add `query?: string | null` to `CfInternalLink` / `CfExternalLink`, and wrap the hrefs in `resolveLink()` with `withQuery(…, link.query)` (needs `@aces-core/core` with `withQuery`).
- Header and Banner: pass `lang` as the third argument to `fetchHeaderData` / `fetchBannerData` in their `server.tsx`.
- Optimization: run `aces optimization add` again to pick up `visitor-check.ts` and the updated `proxy.ts`.

## [1.5.0] - 2026-12-06

Two templates: Brand Site (renamed) and None (plumbing only).

### Added
- **The None template** (`create-aces-app --template none`): a Next.js app with ACES's plumbing and nothing else. It has the Contentful client and shared fragments (links, buttons, hyperlinks, images), the Apps entry through `getAppShell()`, link resolution (`resolveLink`), the Draft Mode and revalidate routes, locales, and the Optimization stubs. It ships a starter page and a localized 404, and no pages, page types, cf components, UI library, skin or demo content. Its content model is the app shell's: Apps, Image, Hyperlink, Button, Internal/External Link and Metadata (for the SEO of page types you add). `create-aces-app` doesn't ask about components, styling or demo content for it; Optimization is still offered (root, proxy and SDK only).
- **`aces models export`** writes contentful/models.json in the same format as `aces sync`, so `aces sync --check` passes right after an export.
- **Names keep acronyms typed in capitals:** `aces component add "QA Card"` titles it "QA Card" (code names stay `QaCard`, `qaCard`).
- **Modules on demand** (`aces module list` / `aces module add <names…>`). The UI layer (`ui`), the cf layer (`cf`: registry, Link, Image, Button, Hyperlink, Modal, Rich Text, and Live Preview of single entries at `/api/draft/entries`), `metadata`, `page-body` and `pagination` are modules a project can lack. `aces page add`, `aces component add` and `aces skin add base` add the ones they need the first time, with their packages, exports, aliases, config entries and content types, and never overwrite a file. A Brand Site project already has them all, so nothing changes there.

### Changed
- **The marketing-website template is now Brand Site** (`brand-site`). `--template marketing-website` still works, with a note. With `--yes`, the default is `brand-site` by name.
- **Internal Link with no page types:** `aces setup` and `aces sync` switch its Page field off (not required, no link rule, since an empty rule isn't valid) and switch it back on with the first `aces page add`. The Specialty Page rule is skipped when the project has no Page type, and `aces sync` writes no registry when there is no cf layer.
- `aces optimization add` copies only the files a project can use: the block wrappers and nested hooks with the cf layer, and the Dynamic Tags with rich text. It doesn't prompt when nothing can be optimized, and `create-aces-app` offers only optimizable components (page body and nested ones).
- **Optimization falls back to default content.** When the Experience API can't serve the site (an environment not connected to a data bucket, a connection still going live, an outage), the root and optimized blocks render the baseline and log one warning, instead of a 500 on every page. `aces doctor` and `aces optimization add` check the connection (an "Experience API" check) and say how to connect it.
- **Live Preview starts with the first page type.** `aces setup` and `aces previews` write no Live Preview URLs for a project without page types (None), and `aces page add` says to run `aces previews`. None's Apps preview page lists the Apps entry's logos, navigations, socials and copyright.
- `aces doctor` checks the skin only when the project has a UI layer, so a None project no longer gets a "structure missing" warning.
- Projects created with npm, yarn or bun get commands for that package manager in the README, AGENTS.md, skills, `aces.config.ts` and the starter page.
- None's starter page shows the real error when it can't read the Apps entry.
- Link, image and entry data types moved from `cf-types.ts` to `src/libs/types/lib/content-types.ts`, and `MetadataFragment` moved from `page-queries.tsx` to `metadata-queries.tsx`. Both are still exported from the same barrels (`@aces/types`, `@aces/contentful`).

### Upgrading
- Optimization: run `aces optimization add` again to pick up the fallback (it copies `unavailable.ts` and the updated `root.tsx`, `block-server.tsx` and `client.tsx`).
- Nothing else to do for existing projects: the 1.5 CLI handles both layouts. To pick up the type split, move `CfTypeName`, `CfFetchById`, `CfBaseComponent`, `Nested`, `PageLinkProps`, the link types and `CfImageProps` into `content-types.ts` and export it from `src/libs/types/index.ts` (optional).

## [1.4.0] - 2026-12-05

One import per component; pick how it renders with `render`.

### Changed
- **New cf component layout.** Every component folder now has:
  - `index.tsx`: the entry point `Cf<Name>`. Its `render` prop picks the strategy: `"server"` (the default; fetch on the server, live site), `"client"` (fetch in the browser with Live Preview, Draft Mode), `"ui"` (render data you already have, no fetch) or `"skeleton"`. The props follow the mode (`CfRenderProps` in `@aces/types`), so `render="ui"` asks for the data and the other modes ask for `{ id, preview, lang }`.
  - `server.tsx`: the server component `Cf<Name>Server` (was `index.tsx`).
  - `client.tsx`: the client component `Cf<Name>Client` (unchanged).
  - `ui.tsx`: the markup, `Cf<Name>UI` / `Cf<Name>UIProps` (was `render.tsx`, `Cf<Name>` / `Cf<Name>Props`). It never fetches.
  - `services.ts` and `skeleton.tsx` are unchanged.
- The entry point imports the server component, so it is server-only. A `"use client"` file still imports `./client` or `./ui` by path, and the generated registry does too.
- `aces component add` scaffolds the new layout. All 15 template components moved to it. Button and Hyperlink gained a `client.tsx`; Modal gained `server.tsx` and `skeleton.tsx`.
- Renames: `CfTextLink` is now `CfHyperlinkUI` and Grid's `CfGridClientRender` is now `CfGridClientUI` (`ui-client.tsx`). `cf-link/render.tsx` is now `cf-link/ui.tsx`. `cf-rich-text-render` renders a document rather than an entry by ID, so it keeps its own shape.
- The registry imports server components from `<dir>/server`. `aces sync` checks for `server.tsx`, `client.tsx` and the `Cf<Name>` entry point. Optimization wraps the render in `server.tsx`.

### Upgrading
- Existing projects keep working: the 1.4 CLI detects the old layout per folder (no `server.tsx` means `index.tsx` is the server component), so `aces sync`, Optimization and `aces component remove` handle both layouts. New components scaffold in the new layout. If `@aces/types` lacks `CfRenderProps`, the scaffold adds it to `src/libs/types/lib/cf-types.ts`. A project can mix both layouts.
- To move an existing component: rename `index.tsx` to `server.tsx` and `render.tsx` to `ui.tsx`, rename `Cf<Name>` / `Cf<Name>Props` to `Cf<Name>UI` / `Cf<Name>UIProps`, add an `index.tsx` entry like the one `aces component add` writes, and export `./server` and `./ui` from `src/libs/cf/index.ts`. Then run `pnpm aces sync`.

## [1.3.0] - 2026-12-05

Unstyled is now naked, not broken, and Base matches the ACES docs.

### Changed
- **The Base skin is split into structure and look.** `src/styles/structure/` (new, in every project) holds how each component works: fills, borders, spacing, hover/focus/selected/disabled states, the hero scrim, the elevation of menus, popups and drawers. It's tokens only, with no look of its own (radii come from `--radius-*`, so square tokens give a square site). `src/styles/skin/` (Base only) is now just the ACES look on top: the type scale, button proportions, bullets and other details of the ACES look.
- **Unstyled (`--skin none`, `aces skin remove`) keeps the structure.** Before, it removed every component style, so buttons had no padding or border, dropdowns no panel and the mobile drawer no background; a brand theme meant rewriting the whole skin. Now an Unstyled site works out of the box: plain black, white and grey, square, system fonts. Theme it with tokens, fonts and your own CSS in `src/styles/custom/`.
- New layer `aces-structure` below `aces-skin` (`@layer theme, base, aces-structure, aces-skin, components, utilities`). Project CSS and Tailwind classes still win over both.

- **The Base skin now matches the ACES docs.** Geist for headings and body, semibold headings with tracking that tightens as they grow, and a clear step down per level (h1 72 → h2 44 → h3 28 → h4 22 → h5 19 → h6 13 px; h1–h4 scale fluidly on smaller screens, and the hero headline takes the h1 size). One electric blue (#2347ff) on paper white and ink (#0f1220), 10–12px radii, hairline borders instead of shadows, compact medium-weight buttons, sentence-case navigation, tabs and toggles, flat accent bands (no gradients). Before, h1 and h2 were 100 and 80px on the same line height, so the hierarchy collapsed. Projects that keep their own tokens (`aces skin add base` without `--tokens`) keep their colors and fonts; the type scale and button proportions come from the new look files.

### Added
- `aces skin add structure`: adds the structure layer to a project created before 1.3 (copies `src/styles/structure/`, adds the layer and its import). `aces skin add base` adds it too when missing, and `aces doctor` warns when it's missing.

### Upgrading
- Update `@aces-core/cli`, then run `pnpm aces skin add structure`. Base projects look the same. Unstyled projects gain working component styles; anything you wrote in `src/styles/custom/` still wins. If you had copied the Base skin into `custom/` to get working components, you can now delete the parts that only restored structure.

## [1.2.2] - 2026-12-02

### Fixed
- **Optimization falls back to baselines when the space has no Optimization fields.** A project with optimized components failed on first load (`Cannot query field "ntExperiencesCollection" on type "Hero"`) until the Personalization app was installed and `aces component add-optimization` had added the fields. The GraphQL client (`@aces-core/contentful`) now retries such a query without its Optimization parts (experience fields and fragments, nested variants, Dynamic Tag lookups), logs one warning, and remembers it for 5 minutes, so installing the app later picks personalization back up without a restart. No project code changes; update `@aces-core/contentful`.

## [1.2.1] - 2026-12-02

### Fixed
- **Content import: "The Content-Length header must be greater than 0" and "AssetProcessingTimeout".** When Contentful rate-limited an asset upload (429), the SDK retried with the file stream contentful-import had already read, so the retry was empty and the asset never processed. Setup now uploads the bundled asset files itself from memory (a retry re-sends the bytes) and imports the assets with those uploads. Intermittent, more likely on a busy space; re-running `aces setup` (or `aces content import`) after 1.2.0 usually also gets past it.

## [1.2.0] - 2026-12-02

Fixes from building a personalization demo on 1.1.

### Fixed
- **Inline rich text embeds hung the page.** An inline Button, Hyperlink or Dynamic Tag inside a paragraph made the server render suspend and re-fetch forever (the response never finished). Embed handlers now return an element; the lookup runs in its own server component. Embeds also pass `preview` and `lang` (draft-only embeds resolved to nothing in Draft Mode) and skip a missing entry instead of throwing.
- **Server components could not use `cookies()` / `headers()`.** The generated client registry imported the `@aces/cf` barrel, which pulled every server component into the browser graph. `aces sync` now imports each component by path (run it once after upgrading), cf `index.tsx` files start with `import "server-only"` so a leak fails the build, and preview clients import `@aces/features` by path (new `@aces/features/*` alias in `tsconfig.json`; add it to existing projects).
- **"ContentfulOptimization is already initialized".** A carousel whose title had an apostrophe built an invalid CSS selector; the crash remounted the Optimization root while the old SDK was still registered. Slider nav ids are now selector-safe, and the roots clear a leftover SDK before a remount (`sdk-guard.tsx`; run `aces optimization add` again to update installed files).
- Rich Text Section rendered the server rich text renderer in Draft Mode; it now uses the server renderer on the live site and the client renderer in Draft Mode.

### Added
- **Dynamic Tags** (Contentful Personalization merge tags) in rich text: resolved by the SDK from the visitor's profile, on the server in the first HTML and on the client as the profile changes. The tag's fallback text without Optimization.
- `features.optimization.location`: `"ip"` (default) or `"profile"`. `"profile"` stops the Experience API from geolocating the caller's IP, which on a server is the host, not the visitor. `aces optimization add` keeps existing `previewPanel` / `location` settings.
- `redirects()` in `next.config.ts` and an AGENTS.md recipe for legacy URLs (including `.html`, which the locale proxy skips).

## [1.1.2] - 2026-12-02

### Changed
- MIT license (was unlicensed). Each package ships a `LICENSE`, and its npm page links to the docs (https://www.aces-core.dev/) and the GitHub repo.
- Demo content navigation: ACES Docs, GitHub, npm and Next.js. The Service Docs dropdown (Contentful API, Vercel) is gone; Contentful Login stays in the secondary navigation.
- CHANGELOG: no client names.

## [1.1.1] - 2026-12-02

1.1.0 was published before these fixes were merged.

### Fixed
- `aces component add` / `aces page add` generated the removed 1.0 style API (`componentSpacing`, `marginY`, `paddingY`, `marginBottom`), so new components and page types didn't typecheck in a 1.1 project. They now scaffold `data-slot` hooks and layout classes, and the generated render points at `src/styles/skin/<name>.css` for looks.
- Optimization preview: the "Reset visitor" button uses surface tokens instead of `bg-white` (which the 1.1 lint rule flagged in every optimized project).

### Docs
- Template README: restyle guide, `aces skin` commands, `CONTENTFUL_*` env vars, doctor's skin check.
- `src/libs/cf/README.md` (was empty) and `src/libs/features/README.md` describe file roles, where looks live, and `getAppShell` / `render`.

## [1.1.0] - 2026-12-02

Theme: the ACES UI gets out of the way. Feedback from building demos on 1.0
showed projects rebuilding header, buttons, accordions and rich text next to
ACES instead of restyling them, because the look was baked into the markup.

### Added
- **Choose a look at creation:** `create-aces-app` asks **Unstyled** (the default: same components and layout, neutral tokens, system fonts) or **Base skin** (the ACES look). `--skin none|base`; `--yes` without `--skin` creates an Unstyled project. Recorded as `ui.skin` in `aces.config.ts`.
- **`aces skin add base` / `aces skin remove` / `aces skin eject <name>`** switch later or take ownership of one component's CSS (`src/styles/custom/`). `--tokens` also swaps token values. `aces doctor` checks config and files agree.
- **Semantic, cascading tokens** (`src/styles/tokens.css`): `surface`/`on-surface`, `action`, `link`, `muted`, `border`, `radius-control`/`radius-card`, `font-heading`/`font-body`. Sections set `data-surface="page|alt|inverse|accent|overlay"` and everything inside (text, rich text, buttons, links, borders) follows. No more `color` props for dark/light sections.
- **`data-slot` hooks** on every primitive, cf component and feature (`[data-slot="hero-title"]`, `[data-slot="button"][data-variant="primary"]`) for the skin and project CSS.
- **Custom chrome without re-querying:** `getAppShell(appId, preview, lang)` returns the Apps entry data (logos, navigations, socials, copyright); `HeaderServer`/`FooterServer` take `render={(shell) => …}` and `surface`.
- `--color-accent-soft` (gradient/hover tint, follows `--color-accent`) and `--color-surface-solid`, so skin gradients and tints follow a rebrand.
- 🔷 Button **Primary** (filled) style. Button variants: `primary`, `secondary`, `outline`, `ghost`, `link`.
- Any `locale/<code>/<name>.json` is a translation namespace (`getLocale(lang, "help")`).
- `aces setup` / `create-aces-app` read `CONTENTFUL_SPACE_ID`, `CONTENTFUL_ENVIRONMENT`, `CONTENTFUL_DELIVERY_TOKEN`, `CONTENTFUL_PREVIEW_TOKEN` and `CONTENTFUL_MANAGEMENT_TOKEN` from the environment, so tokens don't have to be flags (visible in `ps` and shell history). Other CLI commands fall back to `CONTENTFUL_MANAGEMENT_TOKEN`.
- ESLint warns on hex/arbitrary colors, brand palette classes and inline colors in markup.
- AGENTS.md: a **Restyling** section (tokens → surfaces → skin → render.tsx → chrome render → new component).

### Changed
- Styles are split into `src/styles/tokens.css`, `base.css`, `prose-base.css` (always on) and `skin/` (Base skin), layered `theme, base, aces-skin, components, utilities`: any Tailwind class or project CSS beats the skin without `!important`.
- Components carry structure only (layout classes); colors, radii, shadows, fonts and hover looks moved to the skin. Inline styles went from ~240 to a handful of dynamic sizes.
- `@aces/theme` exports only `fontVariables` and `breakpoints`; `palette`, `shape`, `typography`, `alpha` etc. are gone (use token utilities). Fonts moved to `src/libs/theme/lib/fonts.ts`.
- Primitive APIs: `Box`/`FlexBox` take `className` instead of MUI-style system props; `Container` takes `width="page|text|full"`; text components take no `color`; `Link` takes `tone`; `Icon` takes `className`; `Row`/`Col` are replaced by CSS grid classes.
- Search results and article links resolve through `pagePath()` (custom page type routes link correctly).

### Fixed
- `CfRichTextRender` forced `palette.text.primary` inline, so rich text on a light panel in a dark site needed a `color` prop; text now inherits the section's color.
- The `sx` compiler emitted unlayered CSS that beat every Tailwind class; it is removed.
- `models import` crashed on `locales` without `sys`; it now creates missing locales through the CMA (clear error when `code` is missing).
- `models import` failed with `Field "x" not found in "editorLayout"` for new fields on types with an editor layout; unknown fields are appended to the first group.
- `aces sync`/`doctor` no longer warn about the Personalization app's `nt_*` types missing layer icons.
- The locale proxy no longer catches `robots.txt`, `sitemap.xml`, `llms.txt` or `manifest.webmanifest`, and unknown first segments 404 (`app/[lang]/layout.tsx`) instead of failing a Contentful query.
- Optimization root: the foreign-visitor reset uses `next/script` (no React "script tag" warning on client-rendered pages such as not-found).

### Upgrading a 1.0 project
Template code is copied into projects, so 1.1 is not a drop-in package update for the UI layer. New projects get it from `create-aces-app`. For an existing project, take the framework fixes (`@aces-core/*` 1.1) and port the template changes selectively; `aces models import` adds the Button **Primary** style to the space.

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
