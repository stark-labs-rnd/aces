# ACES Marketing Website

A Next.js 16 + Contentful marketing site built on the **ACES** framework.
Editors build pages from a library of components in Contentful and see every
change instantly in Live Preview; developers extend the site through one
config file and a CLI that scaffolds components and page types.

**What you get**

- **Page builder:** pages are a Page Body of components (Hero, Banner,
  Callout, Lockup, Grid, Accordions, Testimonials, Video, Code Embed, Rich
  Text, Image). Different page types can allow different component sets.
- **Page types:** Page (`/[...slug]`) and Article (`/articles/[slug]` + a
  filterable listing) out of the box; add more with `aces page add`.
- **Articles:** tag filters, sort, pagination, featured and related
  articles, authors, social share.
- **Search** across pages and articles.
- **Live Preview and Draft Mode** for every page type and component.
- **Localization:** locale-prefixed routes, detection and a remembered choice.
- **SEO:** metadata and social images from a Metadata entry per page.
- **UI:** Tailwind 4 tokens + Base UI primitives in `@aces/ui`.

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
| `src/app/styles.css` | Brand tokens (`@theme`): colors, fonts, spacing, type scale |
| `src/libs/theme/lib/config.ts` | The two Google fonts |
| `src/libs/cf/lib/cf-*` | Contentful components (`index` server, `client` preview, `render`, `services`, `skeleton`) |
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

## Common tasks

```bash
pnpm exec aces component add "Stat Strip"            # scaffold, add to config + default page body, create the content type
pnpm exec aces component add "Promo" --body caseStudy --no-model   # code only, into another page body
pnpm exec aces page-body add "Case Study"            # pick the components for a new page body
pnpm exec aces page add "Case Study" --listing       # /case-studies/[slug] + /case-studies, content type, Live Preview
pnpm exec aces page add "Press Release" --body richText
pnpm exec aces component remove "Stat Strip"         # cleanly undo any of the above (also: page remove, page-body remove)
pnpm exec aces sync --contentful                     # push page body rules, link targets, Live Preview URLs
pnpm exec aces models export                         # save the space's model to contentful/models.json
pnpm exec aces content export                        # save entries/assets to contentful/content.json
```

**Feature options** (article filters, sort, page size, search on/off, sticky
header, pagination param) are under `features` and `ui` in `aces.config.ts`.

**Add a language:** add the locale to the Contentful space, add it to
`i18n.locales` in `aces.config.ts`, and add `src/libs/i18n/locale/<code>/*.json`.

**Rebrand:** edit the `@theme` block in `src/app/styles.css` and the fonts in
`src/libs/theme/lib/config.ts`.

## App ID

The **Apps** entry in Contentful holds the site's navigation, logo, socials
and footer. The site finds it by `site.appId` in `aces.config.ts`.
`create-aces-app` asks for it (default: the project name), `aces setup
--app-id` changes it, and the content import writes it into the Apps entry,
so the two always match.

## Content model

Pages are a single **Page Body**: Hero, Rich Text Section, Image and the other
components are blocks editors add and reorder. Links are **Internal Link**
(page, article or PDF, optional #anchor) or **External Link** (URL, mailto:,
tel:). Buttons point at either kind of link or a **Modal**. Articles are
filtered by Contentful **tags**, and their author is an **Author** entry.

## Environment

See `.env.example`. `CF_PREVIEW_SECRET` is server-only and is generated by
`aces setup`. `NEXT_CF_MANAGEMENT_TOKEN` is only used by the CLI; keep it out of
deployed environments.

## Scripts

| Script | |
|---|---|
| `dev` / `build` / `start` | Next.js |
| `lint` / `typecheck` | ESLint / `next typegen && tsc` |
| `aces:setup` / `aces:sync` / `aces:doctor` | ACES CLI shortcuts (`pnpm exec aces --help` for all commands) |

Analytics and tag managers are not included; add them in `src/app/layout.tsx` if a project needs them.
