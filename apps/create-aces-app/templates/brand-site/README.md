# ACES Brand Site

A Next.js 16 + Contentful marketing site built on the **ACES** framework.
Editors build pages from a library of components in Contentful and see every
change instantly in Live Preview; developers extend the site through one
config file and a CLI that scaffolds components and page types.

**What you get**

- **Page builder:** pages are a Page Body of components (Hero, Banner,
  Lockup, Grid, Accordions, Testimonials, Video, Code Embed, Rich
  Text, Image). Different page types can allow different component sets.
- **Page types:** Page (`/[...slug]`) and Article (`/articles/[slug]` + a
  filterable listing) out of the box; add more with `aces page add`.
- **Articles:** tag filters, sort, pagination, featured and related
  articles, authors, social share.
- **Search** across pages and articles.
- **Live Preview and Draft Mode** for every page type and component.
- **Localization:** locale-prefixed routes, detection and a remembered choice.
- **SEO:** metadata and social images from a Metadata entry per page.
- **Optimization (optional):** Contentful Personalization through the
  Optimization SDK, flicker-free (variants resolved on the server), with the
  preview panel in Live Preview.
- **UI:** structure-only components (`data-slot` hooks) styled by tokens and an optional skin; Tailwind 4 + Base UI primitives in `@aces/ui`. See *Restyling* in `AGENTS.md`.

Working on this codebase (or pointing an AI agent at it)? Read
[`AGENTS.md`](./AGENTS.md): architecture, conventions and step-by-step
recipes.

## Quick start

```bash
pnpm aces:setup     # App ID, .env.local, content model + demo (or starter) content, Live Preview URLs
pnpm dev            # http://localhost:3000
pnpm aces:doctor    # checks env, tokens and the Contentful space
```

`aces setup` prompts for anything missing. For CI or scripts pass everything as
flags and add `--yes`:

```bash
pnpm exec aces setup --yes --space <id> --delivery-token <cda> \
  --preview-token <cpa> --management-token <cma> --site-url https://example.com \
  --app-id my-site
```

## Where things live

| Path | What |
|---|---|
| `aces.config.ts` | **The one config:** site, locales, features (articles, search…), UI options, and the registries for components, page bodies and page types |
| `src/styles/tokens.css` | Brand + semantic tokens: surfaces, action/link colors, radii, fonts, type scale. **Rebrand here first** |
| `src/styles/skin/` | The Base skin: how each component looks, keyed on `data-slot` hooks. Edit, eject (`aces skin eject <name>`) or remove (`aces skin remove`) |
| `src/styles/base.css` | Surfaces (`data-surface`), reset, type scale classes (always on) |
| `src/libs/theme/lib/fonts.ts` | The fonts |
| `src/libs/cf/lib/cf-*` | Contentful components (`index` entry with a `render` prop, `server`, `client` preview, `ui`, `services`, `skeleton`) |
| `src/libs/cf/registry` | `server.ts` / `client.ts` are generated from `aces.config.ts` by `aces sync`; don't edit them |
| `src/libs/ui` | UI primitives (`@aces/ui`, Tailwind + Base UI). Import UI from here only |
| `src/libs/features` | App shell, navigation, articles, search, draft mode |
| `contentful/` | Content model (`models.json`), demo content (`content.json`), minimal starter (`starter.json`) and seed assets |

## The config and `aces sync`

`aces.config.ts` has three registries:

- **`components`**: the cf component library, keyed by GraphQL `__typename`.
- **`pageBodies`**: named lists of components. A page type's body field
  allows exactly the components in its page body; several page types can
  share one.
- **`pageTypes`**: routable content types (route, optional listing, body:
  a page body or `"richText"`, Live Preview path).

After editing any of them, run `pnpm aces sync`. It checks the config
against the code (folders, exports, routes) and regenerates the component
registry. `dev` and `build` run it first. `aces sync --check` changes
nothing and fails when anything is out of date (for CI). `aces sync
--contentful` also pushes each page type's allowed components and the Live
Preview URLs to Contentful.

## Tooling

### Project scripts (`pnpm <script>`)

| Script | What it does |
|---|---|
| `dev` | `aces sync`, then the Next.js dev server on http://localhost:3000 |
| `build` | `aces sync`, then a production build |
| `start` | Serve the production build |
| `lint` | ESLint (includes the "UI only from `@aces/ui`" rule) |
| `typecheck` | `next typegen` + `tsc --noEmit` |
| `aces <command>` | Run any ACES CLI command (below) |
| `aces:setup` / `aces:sync` / `aces:doctor` | Shortcuts for the most used ones |

### ACES CLI (`pnpm aces <command>`, or `pnpm exec aces`)

**Project and Contentful**

| Command | What it does | Options |
|---|---|---|
| `setup` | Sets the App ID, writes `.env.local`, imports the content model and demo or starter content, creates Live Preview URLs, runs `doctor` | `--space` `--environment` `--delivery-token` `--preview-token` `--management-token` `--site-url` `--app-id` `--yes` (no prompts) `--no-models` `--demo-content` / `--no-demo-content` `--no-content` `--no-previews` |
| `doctor` | Checks env vars, tokens, the Apps entry, config vs code, the skin (`ui.skin` vs `src/styles/skin/`), and that every configured content type exists | `--json` |
| `sync` | Validates `aces.config.ts` against the code and regenerates the component registry | `--check` (change nothing, fail if out of date; for CI) `--contentful` (also push page body rules, Internal Link targets, Live Preview URLs) `--site-url` |
| `previews` | Creates or updates the Live Preview URLs for every page type and component | `--site-url` |
| `models import` / `models export` | Content model ⇄ `contentful/models.json` | |
| `models delete <id...>` | Deletes content types from the space and `contentful/*.json` (and links to them); e.g. one left behind by a removal | `--delete-entries` `--keep-model` `--force` `--yes` |
| `content import` / `content export` | Entries and assets ⇄ `contentful/content.json` + `contentful/assets/` | |

`setup` and the Contentful commands also read `CONTENTFUL_SPACE_ID`,
`CONTENTFUL_ENVIRONMENT`, `CONTENTFUL_DELIVERY_TOKEN`, `CONTENTFUL_PREVIEW_TOKEN` and
`CONTENTFUL_MANAGEMENT_TOKEN` from the environment, so tokens needn't be flags.

**Look (skin)**

| Command | What it does | Options |
|---|---|---|
| `skin add base` | Adds the ACES Base skin to `src/styles/skin/` and imports it; sets `ui.skin: "base"` | `--tokens` (also write the Base colors and fonts) `--overwrite` |
| `skin remove` | Unstyled: deletes `src/styles/skin/` and its import; sets `ui.skin: "none"`. `src/styles/custom/` is kept | `--tokens` (also reset tokens and fonts to neutral) `--yes` |
| `skin eject <name>` | Moves one skin file (e.g. `button`) to `src/styles/custom/`, which the project owns | |

**Optimization**

| Command | What it does | Options |
|---|---|---|
| `optimization add` | Installs Contentful Optimization (SDK, preview panel, config) and optimizes the components you pick | `--components <list\|all\|none>` `--consent granted\|required` `--no-model` `--yes` |

**Components, page bodies, page types**

| Command | What it does | Options |
|---|---|---|
| `component add <name>` | Scaffolds `src/libs/cf/lib/cf-<name>/`, adds it to `components` and a page body, creates the content type; asks about Optimization when it is installed | `--body <key>` (repeatable; default `default`) `--title` `--description` `--optimization` / `--no-optimization` `--no-model` |
| `component add-optimization <names...>` | Optimizes existing components: adds the experiences to the component's query and wraps its render (lines marked `aces:optimization`) | `--no-model` |
| `component remove-optimization <names...>` | Takes that code out again | |
| `component remove <name>` (`rm`) | Deletes the folder and exports, removes it from the config, page bodies and `contentful/*.json` | `--force` `--keep-model` `--contentful` `--delete-content-type` `--delete-entries` `--yes` |
| `page-body add <name>` | Adds a named list of components to `pageBodies` (asks which) | `--components <list\|all>` `--title` `--yes` |
| `page-body remove <key>` (`rm`) | Removes a page body no page type uses | `--yes` |
| `page add <name>` | Scaffolds `/<plural>/[slug]` (+ listing with its own Specialty Page, e.g. "Case Studies Listing"), adds it to `pageTypes`, creates the content type and Live Preview URL, makes it linkable | `--body <key\|richText>` `--listing` `--specialty-page <value>` `--path <segment>` `--no-model` `--yes` |
| `page remove <key>` (`rm`) | Deletes the routes, config entry, model entry and its Specialty Page value | `--force` (Article only) `--keep-model` `--contentful` `--delete-content-type` `--delete-entries` `--yes` |

By default a remove only changes code, config and `contentful/*.json`. To
also delete the content type in Contentful, add `--delete-content-type`, or
`--delete-entries` to delete its entries as well (permanent; it asks first):

```bash
pnpm aces component remove "Stat Strip" --delete-entries
pnpm aces page remove caseStudy --delete-entries
pnpm aces models delete caseStudy --delete-entries   # a type left over from an earlier remove
```

`pnpm aces <command> --help` shows the details. With npm use `npx aces <command>`. After a command creates or
changes content types in Contentful, run `pnpm aces models export` so
`contentful/models.json` matches the space.

### Common tasks

```bash
pnpm aces component add "Stat Strip"                       # new component in the default page body
pnpm aces component add "Promo" --body caseStudy --no-model # code only, into another page body
pnpm aces page-body add "Case Study"                       # pick its components
pnpm aces page add "Case Study" --body caseStudy --listing # /case-studies/[slug] + /case-studies
pnpm aces page add "Press Release" --body richText
pnpm aces component remove "Stat Strip"                    # cleanly undo (also: page remove, page-body remove)
pnpm aces sync --contentful                                # push config changes to Contentful
pnpm aces models export                                    # save the space's model locally
```

To start a new project, use `npx create-aces-app <folder>` (see the [ACES docs](https://www.aces-core.dev/)).

**Feature options** (article filters, sort, page size, search on/off, sticky
header, pagination param) are under `features` and `ui` in `aces.config.ts`.

**Add a language:** add the locale to the Contentful space, add it to
`i18n.locales` in `aces.config.ts`, and add `src/libs/i18n/locale/<code>/*.json`.

**Rebrand / restyle:** edit the tokens in `src/styles/tokens.css` (surfaces,
action and link colors, radii, type scale) and the fonts in
`src/libs/theme/lib/fonts.ts`, then the component files in `src/styles/skin/`.
Sections switch background with `data-surface`. The full order of moves is
*Restyling* in `AGENTS.md`. Switch looks with `pnpm aces skin add base` /
`pnpm aces skin remove`.

## Optimization

Contentful Optimization (the Personalization product) is optional:

1. Install the **Contentful Personalization** app on the space (Marketplace).
2. `pnpm aces optimization add` (or `create-aces-app --optimization`): it asks
   which components to optimize. It uses the site's Contentful space and
   environment; no extra keys.
3. Create audiences and experiences in Contentful and attach them to entries of
   optimized components, then **publish** the experience and the entry (the
   live site reads published content). Preview them with the Optimization panel in Live
   Preview.

Each optimized component queries its own experiences (GraphQL) and resolves
its own variant on the server, so visitors get their variant in the first
HTML, with no flash of the baseline and no extra request. An agent can add Optimization later with
the bundled `aces-optimization` skill. Details: `AGENTS.md` → Optimization.

## App ID

The **Apps** entry in Contentful holds the site's navigation, logo, socials
and footer. The site finds it by `site.appId` in `aces.config.ts`.
`create-aces-app` asks for it (default: the project name), `aces setup
--app-id` changes it, and the content import writes it into the Apps entry,
so the two always match.

## Content model

The model follows **Layered Content Modeling**: 🌐 global/semantic content,
🔷 components, 📄 page types. Each content type's name starts with its layer's
icon; see `AGENTS.md` for the rules.

A Page's **Specialty Page** field marks the home page (`Homepage`) or the Page
that holds a listing's title and SEO (`Articles Listing`, plus one per page
type listing). The options come from `aces.config.ts`.

Pages are a single **Page Body**: Hero, Rich Text Section, Image and the other
components are blocks editors add and reorder. Navigation links are
**Hyperlink** entries; **Video** is a URL (YouTube, Vimeo, file) or an
uploaded file with a poster and transcript. Links are **Internal Link**
(page, article or PDF, optional #anchor) or **External Link** (URL, mailto:,
tel:). Both have an optional **Query** (`test=abc&ref=email`, without the `?`),
which `resolveLink()` adds to the URL before the #anchor. Buttons point at either kind of link or a **Modal**. Articles are
filtered by Contentful **tags**, and their author is a **Person** entry. **Testimonials** show **Quote** entries,
each linked to a Person; a Quote can also be a page body block or a pull quote
in rich text.

## After deploying

Live Preview URLs point at `http://localhost:3000` until you tell them where
the site lives. Set `site.url` in `aces.config.ts` (or pass `--site-url`), then:

```bash
pnpm aces previews                       # or: pnpm aces previews --site-url https://www.example.com
```

Nothing else needs the URL: metadata and share links use `site.url` when set,
otherwise the request host.

## Environment

See `.env.example`. `CF_PREVIEW_SECRET` is server-only and is generated by
`aces setup`. `NEXT_CF_MANAGEMENT_TOKEN` is only used by the CLI; keep it out of
deployed environments.

Analytics and tag managers are not included; add them in `src/app/layout.tsx` if a project needs them.
