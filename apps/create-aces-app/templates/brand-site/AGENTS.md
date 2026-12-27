# ACES project: guide for agents and developers

This is an **ACES** site: Next.js 16 (App Router) + Contentful, scaffolded by
`create-aces-app` from the ACES framework. Read this before changing code.
The human-facing overview is `README.md`.

## Ground rules

1. **`aces.config.ts` is the single source of truth.** Site, locales,
   features, UI options, and the registries for components, page bodies and
   page types all live there. Don't hard-code those values elsewhere.
2. **Use the CLI to add components and page types** (`aces component add`,
   `aces page-body add`, `aces page add`). It writes the code, the config and
   the Contentful model together. Hand-written code must follow the same shapes.
3. **Run `pnpm aces sync` after editing the registries** in `aces.config.ts`.
   Never edit `src/libs/cf/registry/server.ts` or `client.ts`; they are
   generated. `pnpm aces sync --check` must pass before you commit.
4. **UI comes from `@aces/ui` only.** Base UI, lucide-react, cva and
   tailwind-merge may only be imported inside `src/libs/ui` (ESLint enforces it).
5. **Look lives in tokens and the skin, never in markup.** Colors, radii,
   fonts and the type scale are tokens (`src/styles/tokens.css`; fonts in
   `src/libs/theme/lib/fonts.ts`). How each component works (fills, borders,
   states) is the structure (`src/styles/structure/`, always present); how it
   looks on top is the skin (`src/styles/skin/`, Base only) or your own CSS.
   Components carry layout and `data-slot` hooks.
   See **Restyling** below before changing how anything looks.
6. **Secrets stay in `.env.local`.** `CF_PREVIEW_SECRET` and
   `NEXT_CF_MANAGEMENT_TOKEN` are server/CLI only. Never prefix them with
   `NEXT_PUBLIC_`, log them, or commit them.
7. **Next.js 16 differs from older versions.** Middleware is `src/proxy.ts`,
   request APIs (`params`, `searchParams`, `headers()`, `draftMode()`) are
   async, and route types come from `next typegen`. When unsure, read the
   version-matched docs in `node_modules/next/dist/docs/`.
8. **Model in layers.** Follow Layered Content Modeling (below) for every
   content type you add or change.
9. **`"use client"` files import by path** (`@aces/cf/lib/cf-image/ui`,
   `@aces/features/lib/page-body/page-body-preview`), never from the
   `@aces/cf` or `@aces/features` barrels: they include server components,
   which must not reach the browser bundle. Each cf `index.tsx` (the entry point) and
   `server.tsx` start with `import "server-only"`, so a leak fails the build. Server components may
   then use `cookies()` / `headers()` freely.
10. **Responsive layout uses CSS breakpoints**, not `useMediaQuery`: the hook is
   `false` on the server, so anything it hides or swaps renders wrong in the
   first HTML and jumps after load. Render both and toggle with responsive
   classes (`hidden lg:flex`); keep the hook for things outside the layout
   (drawers, effects).
11. **Verify** with `pnpm typecheck && pnpm lint && pnpm build` before
   calling work done.

## Layered Content Modeling

Every content type belongs to one of three layers, and its name starts with
that layer's icon. `aces sync` and `aces doctor` warn when a name doesn't.

| Layer | Icon | What it holds | Examples | Feeds |
|---|---|---|---|---|
| Content (global / semantic) | 🌐 | What something **is**: content with no presentation fields, reusable anywhere | Internal Link, External Link, Apps, Metadata, Person, Quote, Image, Video | Search, LLMs/data lakes, any component |
| Component | 🔷 | How content is **shown**: maps 1:1 to a UI component (`cf-*`), holds layout/style options | Hero, Banner, Lockup, Button, Hyperlink, Accordion, Modal | Page bodies, other components, a UI library |
| Template (page type) | 📄 | A **routable page**: route, SEO, and the body that composes components | Page, Article, PDF Document, page types from `aces page add` | The website / apps |

Rules:

1. **Pick the layer by asking "what vs how".** Fields that describe the
   content (title, text, person, URL, date) belong in 🌐. Fields that only
   make sense on screen (alignment, theme, columns, hide on mobile) belong in
   🔷. A route + slug + SEO makes a 📄.
2. **References point down the layers:** 📄 → 🔷 → 🌐. A page type composes
   components; components present semantic content. Semantic types should
   not reference components (Internal Link → page types is the exception: a
   link's destination is content). A page body may place a 🌐 type directly
   when it renders as-is (Image, Video); register it in `components` like any
   other block.
3. **One semantic type, many presentations.** Before adding fields to a
   component, check whether they describe content that another component
   would also show; if so, model it as 🌐 and reference it. Example: a 🌐
   Quote links to a 🌐 Person (also an article's author); 🔷 Testimonials
   shows quotes as a carousel, grid or single feature, and the same Quote can
   be a page body block or a pull quote in rich text.
4. **Page types own routing and SEO only.** Slug, title, Specialty Page,
   `seo` (→ Metadata) and the body. Everything visual lives in components.
5. **Names:** `<icon> <Title Case Name>`, camelCase ids, and an
   `internalTitle` display field on every 🔷 (editors need to find entries
   by purpose).
6. **Descriptions:** every content type has a one-line description that tells
   editors what it is for ("Link to another site, an email address or a phone
   number."). `component add --description` / `page add --description` set it;
   `aces sync` and `aces doctor` warn when one is missing. The CLI applies the icons: `component add` creates 🔷,
   `page add` creates 📄.

## Optimization (Contentful Personalization)

Optional. Installed at scaffold time (`create-aces-app --optimization`), later
with `pnpm aces optimization add`, or by an agent with the bundled skill
`.claude/skills/aces-optimization` (handles modified builds). It uses the
Contentful Optimization SDK (`@contentful/optimization-nextjs`) and the
Optimization preview panel. **The framework never creates audiences or
experiences**; editors (or a harness) do that in Contentful.

- **Setup:** install the *Contentful Personalization* app on the space. No keys:
  the Optimization SDK uses the site's own space and environment
  (`NEXT_PUBLIC_CF_SPACE` / `NEXT_PUBLIC_CF_ENVIRONMENT`). The Client ID /
  `main` on the app's SDK keys screen are for the legacy Ninetailed API and
  return 404 from the SDK.
- **Publish to personalize:** the live site reads the Delivery API, so the
  experience *and* the entry it is attached to must be published. Draft Mode
  renders in the browser from the Preview API (variants appear once the SDK
  starts there); visitors never see that.
- **Config:** `features.optimization: { enabled, consent: "granted" | "required",
  previewPanel }`, and `optimization: true` on each optimized component.
  Always change it with `aces component add-optimization` /
  `remove-optimization`: they edit the config **and the component's code**.
- **App-owned, per component:** an optimized component fetches its own
  experiences in its own GraphQL query
  (`ntExperiencesCollection { ...NtExperience }` in `services.ts`) and wraps
  its render in `<OptimizedBlock data={data} …>` (`server.tsx`) /
  `<OptimizedBlockClient …>` (`client.tsx`). The SDK picks the visitor's
  variant from that data (`baselineEntry`); a variant renders through its own
  component by entry ID (variants may be another content type). One query per
  component, no extra request, no contentful.js on the live site. Added lines
  are marked `aces:optimization`; `aces doctor` checks code and config agree.
- **Missing fields fall back to baselines:** those queries select
  `ntExperiencesCollection`, which needs the content type's `nt_experiences`
  field (the CLI and `aces setup` add it once the Personalization app is
  installed). When the space lacks it (app not installed yet, a new
  environment), the GraphQL client retries without the Optimization fields and
  logs one warning, so pages render baselines instead of failing. It checks
  again every 5 minutes. `aces doctor` reports the missing fields.
- **Flicker-free by design:** the live site resolves variants on the server
  inside the first HTML (`RequestOptimizedEntry`, `preserve-server` hydration,
  no Suspense fallback around content), and the proxy forwards Optimization
  request context so the first visit is already personalized. Keep it that way:
  no client-side variant swaps on the live site.
- **Draft Mode:** a client root (Preview API, live updates) plus the preview
  panel to switch audiences and variants; Live Preview keeps working on the
  rendered variant. The panel's **Reset Profile** starts a new visitor (profile,
  stored state and cookies cleared, `utm_*` dropped from the URL first), so
  profile-based audiences (UTM campaign, page views) start over. With the panel
  off (`previewPanel: false`) a **Reset visitor** button does the same.
- **Visitor cookie:** the SDK's `ctfl-opt-aid` can't be renamed, so sites on the
  same host (two dev servers on localhost:3000 / :3001) share it. The proxy
  checks an unknown visitor id against this space (Experience API 404 =
  foreign or stale; a 404 is asked again once after a second, since a profile
  created moments ago can still 404) and drops it, so the page starts a fresh visitor instead
  of failing; a known id is remembered in `aces-opt-verified` together with
  the space/environment it was checked against. The SDK also keeps the id in
  localStorage: the Optimization root clears that stored state before the SDK
  starts when it was saved for another space/environment (e.g. the project was
  pointed at a new space on the same localhost port).
- **Dynamic Tags:** a Dynamic Tag (merge tag, `nt_mergetag`) embedded inline
  in rich text renders the visitor's value (`{{location.city}}`, a trait)
  resolved by the SDK from the request's profile, in the first HTML, or the
  tag's fallback text (always the fallback without Optimization). Tags only go
  in rich text: a headline that needs one is a rich text field.
- **Location:** `features.optimization.location` is `"ip"` (default: the
  Experience API geolocates the caller) or `"profile"` (never from the IP;
  only what the site sends). Server-rendered pages call the API from the
  server, so on a host such as Vercel `"ip"` locates the server: use
  `"profile"` and set the location in the visitor's profile yourself. Location
  audience rules look like
  `{ type: "location", key: "region", operator: "equal", value: "New Jersey" }`.
- **Consent:** `"granted"` personalizes and tracks immediately; `"required"`
  waits until the site sets the `aces-optimization-consent=granted` cookie
  (server) or calls `setConsent(true)` (client).
- **Files:** `src/libs/features/lib/optimization/` (stubs until installed; see
  its README). Hooks: `src/app/layout.tsx` (`OptimizationRoot`),
  `src/proxy.ts` (`withOptimization`), and the optimized components' own files.
- **Contentful field:** optimizing a component adds an `nt_experiences`
  field (Experiences, references to `nt_experience`) to its content type and
  sets its appearance to the Contentful Personalization app's editor, so
  editors attach experiences through the app. The CLI finds the app in the
  environment's installations.
- **Nested components:** Button and Hyperlink are listed in `components` with
  `nested: true` (rendered inside other components, never in a page body).
  Optimize them like any component (`aces component add-optimization Button
  Hyperlink`): their shared fragment (`Button` / `Hyperlink` in
  `component-queries.tsx`) then selects the experiences with the variants'
  fields inline (`...ButtonFields`), so every query that spreads it (blocks,
  navigation) carries them, and `CfButtonUI`, `CfHyperlinkUI` and the navigation
  lists swap in the variant with `useOptimizedNested` during render (first
  HTML, no request). Parents pass `ntExperiencesCollection` along with the other
  fields. Limits are 2 experiences × 3 variants: Contentful caps GraphQL query
  complexity at 11000 and the header query multiplies them. To make another
  nested component optimizable, split its fragment into `<Type>` +
  `<Type>Fields`, mark it `nested: true`, and call `useOptimizedNested` where it
  renders.
- **Scope:** every place an optimized component renders (page bodies,
  rich-text embeds, entry previews, custom pages), since the component
  resolves itself; nested Buttons / Hyperlinks wherever their fragment is used.

## How the site is built

```
aces.config.ts              the one config (see below)
src/proxy.ts                locale detection, cookie, x-aces-locale header, /en-US redirects
src/app/layout.tsx          root layout: header + footer from the Apps entry, Draft Mode bar
src/app/[lang]/             routes, all locale-prefixed
  page.tsx                  home (Page with specialtyPage = Homepage)
  [...slug]/page.tsx        every other Page (page type "page")
  articles/, search/        feature routes
src/app/api/draft/*         Live Preview entry points (secret-checked, enable Draft Mode)
src/styles/                 tokens.css, base.css, prose-base.css, structure/ (always), skin/ (Base look), custom/ (yours)
src/libs/                   imported through @aces/* aliases (tsconfig.json)
  cf/                       @aces/cf        Contentful components (cf-*) + generated registry
  clients/contentful/       @aces/contentful GraphQL client, shared queries and fragments
  features/                 @aces/features  app shell, navigation, articles, search, page body, draft mode, metadata
  ui/                       @aces/ui        UI primitives (Tailwind 4 + Base UI)
  theme/                    @aces/theme     fonts + breakpoints for JS (no palette: colors are CSS tokens)
  i18n/                     @aces/i18n      locales (from config) + UI strings in locale/<code>/
  types/ utils/ hooks/ store/
contentful/                 models.json (content model), content.json (demo), starter.json (minimal), assets/
```

Framework packages (versioned, don't copy their code in):
- `@aces-core/core`: `defineAcesConfig`, locale proxy, metadata builder, utils.
- `@aces-core/contentful`: fetch GraphQL client, `createDraftHandler`, `useRefetchOnSave`.
- `@aces-core/cli`: the `aces` command.

### Data flow

Every component fetches its own data by entry ID. A page query returns only
the body's `__typename` + `sys.id` list; the page body renderer looks each
`__typename` up in the registry and renders that component with the ID. Live
site uses server components (`server.tsx`); Draft Mode uses client components
(`client.tsx`) with `useContentfulLiveUpdates`, so edits show instantly in
Contentful's Live Preview. Both fetch, then render the same `ui.tsx`.

Outside the registry, use a component through its entry point and pick the
strategy with `render` (default `"server"`):

```tsx
import { CfHero } from "@aces/cf";

<CfHero id={id} preview={false} lang={lang} />                       // server
<CfHero render="client" id={id} preview lang={lang} />               // client
<CfHero render="ui" {...data} id={id} preview={false} lang={lang} /> // no fetch
<CfHero render="skeleton" />
```

The entry point is server-only; `"use client"` files import `./client` or
`./ui` by path (rule 9).

The **App ID** (`site.appId`) selects the **Apps** entry that holds the
navigation, logo, socials and footer. `create-aces-app` / `aces setup`
set it, and the content import stamps it into the Apps entry.

## `aces.config.ts`

| Section | What it controls |
|---|---|
| `site` | Name, App ID, public URL |
| `i18n` | Locales (must exist in the space) and the default |
| `seo` | Default social image |
| `features` | `articles` (on/off, filters, sort, page size, order, tags, share), `search`, `optimization` |
| `ui` | Sticky header, pagination query param |
| `components` | The cf component library, keyed by GraphQL `__typename` |
| `pageBodies` | Named component lists a page type's body allows; shareable |
| `pageTypes` | Routable content types: route, optional listing, body, Live Preview path |
| `contentful.previews` | Extra Live Preview URLs by content type (e.g. `apps`) |

A component entry:

```ts
StatStrip: {
  title: "Stat Strip",          // selector label
  description: "Row of numbers",
  contentType: "statStrip",     // Contentful content type id
  dir: "cf-stat-strip",         // src/libs/cf/lib/<dir>
  name: "StatStrip",            // optional export stem if ≠ key (CfStatStrip, CfStatStripServer/Client/UI)
  owns: ["stat"],               // optional child content types removed with it
  requires: ["Image"],          // optional components it renders
  core: false,                  // true = always installed
}
```

A page type entry:

```ts
caseStudy: {
  title: "Case Study",
  contentType: "caseStudy",
  route: "/case-studies/[slug]",   // under src/app/[lang]
  listing: "/case-studies",        // optional
  specialtyPage: "Case Studies Listing", // optional; needs listing
  body: "caseStudy",               // a pageBodies key, or "richText"
  bodyField: "pageBody",           // optional; default pageBody / body
  preview: "/api/draft/…",         // optional; default /api/draft/page-type?type=caseStudy…
}
```

**Specialty Pages.** A Page entry's Specialty Page field marks it as the
home page (`Homepage`) or as the Page that holds a listing's title and SEO
(`Articles Listing`, and one per page type listing, e.g. `Case Studies
Listing`). The field's options come from the config: `aces sync` writes them
to `contentful/models.json` and `--contentful` to the space. A Page with a
Specialty Page redirects to that path, and links to it resolve there.

The schema validates on import, so a bad reference (unknown component in a
page body, unknown body on a page type) fails `dev`/`build` with a clear
message.

## CLI (`pnpm exec aces <command>`)

| Command | Does |
|---|---|
| `setup` | Writes `.env.local`, sets the App ID, imports the model and demo/starter content, creates Live Preview URLs, runs doctor. `--yes` + flags for unattended runs |
| `sync` | Validates config vs code, regenerates the registry and the config-derived rules in `contentful/models.json` (page body components, Internal Link targets, Specialty Pages). `--check` (CI), `--contentful` (push page body rules + Live Preview URLs) |
| `component add <name>` | Scaffolds `src/libs/cf/lib/cf-<name>/`, adds it to `components` and a page body (`--body`, default `default`), creates the content type (`--no-model` to skip). With Optimization installed it asks whether to optimize it (`--optimization` / `--no-optimization`) |
| `page-body add <name>` | Adds a named page body; asks which components (or `--components a,b`) |
| `page add <name>` | Scaffolds `src/app/[lang]/<plural>/[slug]/` (+ `--listing`), adds it to `pageTypes`, creates the content type. `--body <pageBody|richText>`, `--path <segment>`, `--specialty-page <value>` (listing only; default `<Plural> Listing`) |
| `optimization add` | Installs Optimization: SDK + preview panel packages, implementation files, config, optimized components, `nt_experiences` fields. `--components` `--consent` `--no-model` `--yes` |
| `component add-optimization <names...>` | Optimizes existing components: config flag, the component's query + `OptimizedBlock` wrappers (or the nested fragment), `nt_experiences` field (`--no-model`) |
| `component remove-optimization <names...>` | Takes the Optimization code and flag out again (keeps the field in Contentful) |
| `component remove <name>` | Deletes the folder and exports, removes it from `components`, every page body and `contentful/*.json`. Refuses if other code uses it (`--force`). `--contentful` pushes the change; `--delete-content-type` also deletes the content type in the space (kept if it has entries); `--delete-entries` deletes its entries too |
| `page-body remove <key>` | Removes a page body that no page type uses |
| `page remove <key>` | Deletes the page type's routes and config entry and its content type from `contentful/*.json` (same Contentful flags: `--contentful`, `--delete-content-type`, `--delete-entries`). Page can't be removed; Article needs `--force` (prefer `features.articles: false`) |
| `models import\|export` | Content model ⇄ `contentful/models.json` |
| `models delete <id...>` | Deletes content types from the space and `contentful/*.json`, first removing them from other types' link rules. Keeps a type that has entries unless `--delete-entries`. Refuses types still in `aces.config.ts` (`--force`) |
| `content import\|export` | Entries/assets ⇄ `contentful/content.json` |
| `previews` | Recreates the Live Preview URLs (e.g. after deploying) |
| `doctor` | Checks env, tokens, the Apps entry, config vs code, and that every configured content type exists |

After a CLI command creates or changes content types, run
`aces models export` so `contentful/models.json` matches the space.

## Recipes

### Add a Contentful component

```bash
pnpm exec aces component add "Stat Strip" --description "Row of big numbers"
```

Then fill in the generated files in `src/libs/cf/lib/cf-stat-strip/`:

| File | Role |
|---|---|
| `services.ts` | GraphQL fragment + query by ID (`fetch<Name>Data`). Add fields here |
| `ui.tsx` | `"use client"` presentational component (`Cf<Name>UI`); never fetches. Add `ContentfulLivePreview.getProps({ entryId, fieldId, locale })` to editable elements |
| `server.tsx` | Server component (`Cf<Name>Server`): fetch, then render the UI (live site) |
| `client.tsx` | Client component (`Cf<Name>Client`): fetch + `useContentfulLiveUpdates` (Draft Mode) |
| `index.tsx` | Entry point (`Cf<Name>`): `render="server" \| "client" \| "ui" \| "skeleton"` picks one of the above. Don't edit |
| `skeleton.tsx` | Loading/fallback state |

Add the same fields to the content type in Contentful (or in
`contentful/models.json` and `aces models import`). Components that are
rendered inside other components (like Button, Link) don't need to be in
`components` or a page body; only components editors place in a body do.

### Create a page body and a page type

```bash
pnpm exec aces page-body add "Case Study" --components hero,richtextsection,"stat strip"
pnpm exec aces page add "Case Study" --body caseStudy --listing
```

This creates `src/app/[lang]/case-studies/[slug]/{page,preview,services}`,
`src/app/[lang]/case-studies/{page,services}`, the `caseStudy` content type
(title, slug, pageBody, seo) and its Live Preview URL, and lets Internal
Links point at it (links resolve to its `route` automatically). To let another page
type reuse a body, set its `body` to the same key and run
`aces sync --contentful`.

### Remove something

Use the CLI, not `rm -rf`: a component or page type is wired into the
barrel, the config, page bodies, the generated registry and the model files.

```bash
pnpm exec aces component remove "Stat Strip"   # --contentful / --delete-content-type for the space
pnpm exec aces page remove caseStudy
pnpm exec aces page-body remove caseStudy
```

What each level removes:

| Command | Code + config | `contentful/*.json` | Space: rules + previews | Space: content type | Space: entries |
|---|---|---|---|---|---|
| `component\|page remove` | ✓ | ✓ (`--keep-model` to keep) | with `--contentful` | with `--delete-content-type` (only if it has no entries) | with `--delete-entries` |
| `models delete <id>` | – | ✓ | link rules | ✓ (only if it has no entries) | with `--delete-entries` |

File changes show in `git diff` and `git checkout` undoes them. **Deleting
content types and entries in Contentful is permanent.** As an agent, use
`--delete-content-type`, `--delete-entries` or `models delete` only when the
user explicitly asked for that space to be changed, and never add `--yes` to
`--delete-entries` on your own; let the confirmation show the entry count.

To clean up a content type left behind by an earlier removal:

```bash
pnpm aces models delete caseStudy --delete-entries
```

### Change which components a page type allows

Edit the page body's `components` in `aces.config.ts`, then:

```bash
pnpm aces sync --contentful
```

### Redirect legacy URLs

Put migration redirects in `redirects()` in `next.config.ts`. They run
before `src/proxy.ts`, so they also catch `.html` and other paths with a file
extension (the locale proxy skips those):

```ts
{ source: "/:path*/:id(\\d+).html", destination: "/:path*/:id", permanent: true }
```

### Toggle or tune a feature

Edit `features` / `ui` in `aces.config.ts` (e.g. `search: false`,
`articles.filters: "select"`). No other file needs to change.

### Add a language

Add the locale in Contentful, add it to `i18n.locales`, and add UI strings in
`src/libs/i18n/locale/<code>/`.

### Rebrand

Edit `src/styles/tokens.css` (surfaces, action/link colors, radii, type
scale) and the fonts in `src/libs/theme/lib/fonts.ts`. See **Restyling**.

## Restyling

The site's look has four layers, lowest first. Anything a project adds
(Tailwind classes, its own CSS) beats all of them without `!important`.

| Layer | File(s) | Holds | Present |
|---|---|---|---|
| Tokens | `src/styles/tokens.css`, `src/libs/theme/lib/fonts.ts` | Brand + semantic values: surfaces, action, link, radii, fonts, type scale | Always |
| Base | `src/styles/base.css`, `prose-base.css` | Surfaces (`data-surface`), reset, `typo-*` classes, readable rich text | Always |
| Structure | `src/styles/structure/*.css` | How each component works, keyed on `[data-slot]` / `[data-variant]`: fills, borders, spacing, hover/focus/selected states, scrims, elevation of floating panels. Tokens only, no look of its own (radii from `--radius-*`, so square tokens give a square site) | Always (Base and Unstyled) |
| Skin | `src/styles/skin/*.css` | The ACES look on top (matches the ACES docs): the type scale and heading tracking, button proportions, hairline cards, bullets | Base skin only (`ui.skin: "base"`) |

**Surfaces.** A section with its own background sets
`data-surface="page | alt | inverse | accent | overlay"`. That sets its
background and text color and remaps `surface`, `on-surface`, `muted`,
`border`, `action` and `link` inside it, so text, buttons and rich text
follow without color props. A light article panel on a dark site is just
`data-surface="page"` on the panel.

**Order of moves** (stop at the first that does the job):

1. **Tokens**: change `tokens.css` values (e.g. `--color-page`, `--color-action`,
   `--radius-control`) and fonts.
2. **Surfaces**: set `data-surface` on the sections that need a different band.
3. **Skin**: Base: edit the component's file in `src/styles/skin/` (target its
   `data-slot` hooks; inspect the DOM to find them), or run
   `pnpm aces skin eject <name>` to move it to `src/styles/custom/` (yours;
   `skin add/remove` never touch it). Unstyled: write the brand's look in
   `src/styles/custom/<component>.css` (import it from `src/app/styles.css`
   into `layer(aces-skin)`). The structure already makes every component
   work; you only add the look. Leave `src/styles/structure/` alone.
4. **Markup**: edit the component's `ui.tsx` (the project owns it). Keep
   `services.ts`, `index.tsx`, `server.tsx` and `client.tsx` (data, Live Preview,
   Optimization) as they are.
5. **Chrome**: a different header/footer layout takes `render` on
   `HeaderServer` / `FooterServer` in `src/app/layout.tsx`, which gets the
   Apps entry data (`getAppShell`: logos, navigations, socials, copyright).
   Don't query the Apps entry again.
6. **New component**: only for new content (`aces component add`), not to
   restyle an existing one.

Rules: no hex/rgb values or brand palette classes (`bg-primary`, `text-white`)
in TSX: use semantic utilities (`bg-surface`, `text-muted`, `border-border`)
or the skin. No parallel class systems (`.brand-button`): restyle
`[data-slot="button"]` instead. Build new UI from `@aces/ui` primitives, and
give new parts `data-slot` hooks the same way.

**Base skin or Unstyled.** `aces.config.ts` `ui.skin` records which one the
project uses. Both have the structure, so components always work; Unstyled
just has no look of its own (neutral tokens, square, system fonts): the
starting point for a brand. `pnpm aces skin remove` (`--tokens` to also reset
tokens to neutral) deletes the Base look; `pnpm aces skin add base`
(`--tokens` for the ACES colors and fonts) brings it back. Both keep
`src/styles/structure/` and `src/styles/custom/`. A project from before 1.3
gets the structure with `pnpm aces skin add structure`.

## Conventions

- Imports go through the `@aces/*` aliases, not deep relative paths across libs.
- GraphQL documents use `gql` from `@aces/contentful`; `__typename` is added
  automatically. Interpolate shared fragments (`MetadataFragment`,
  `ImageFragment`…) instead of repeating fields.
- Components accept `{ id, preview, lang }` (`CfFetchById`) plus optional
  `nested` and `alignment`, and render a skeleton when data is missing.
- Server components must not import client-only code. Anything with hooks or
  Live Preview subscriptions lives in a `"use client"` file.
- Content type ids are camelCase; GraphQL type names are their PascalCase.
- Third-party tags (analytics, GTM) are not part of the framework; add them in
  `src/app/layout.tsx` when a project needs them.
