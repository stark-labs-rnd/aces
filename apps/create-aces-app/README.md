# create-aces-app

Create a Contentful + Next.js 16 marketing site with one command.

Docs: [aces-core.dev](https://www.aces-core.dev/) · Source: [GitHub](https://github.com/stark-labs-rnd/aces)

```bash
npx create-aces-app my-site
```

`create-aces-app` copies the ACES template into a new folder and installs it. Then it sets up the Contentful space behind it:

- imports the content model (25 described content types)
- seeds demo pages and navigation
- creates Live Preview URLs
- runs a health check

When it finishes you have a running site, and editors can start building pages in Contentful.

## Requirements

- **Node.js 22 or later.** npm, pnpm, yarn or bun all work.
- **A Contentful space you can write to.** Use a new or sandbox space or environment, because setup imports a content model and, by default, demo content.
- **Three tokens for that space:**
  - a Content Delivery API token
  - a Content Preview API token
  - a Content Management API token

  Create the first two under *Settings → API keys*, and the management token under *Settings → CMA tokens*.

## Usage

```bash
npx create-aces-app my-site        # or: pnpm create aces-app my-site
cd my-site
pnpm dev                           # http://localhost:3000
```

The CLI asks which template and page components to use, the styling (**Unstyled**, the default, or the **Base skin**), the App ID, whether to import demo content, and whether to add Contentful Optimization. Next it installs dependencies with the package manager you ran it with. Then it runs `aces setup`, which asks for the space ID and tokens and does the Contentful setup.

### Unattended (CI, scripts, agents)

Add `--yes`: nothing prompts, and a missing value fails the run. Put the space and tokens in the environment rather than in flags, so they don't show up in `ps` or shell history:

```bash
export CONTENTFUL_SPACE_ID=<space-id> CONTENTFUL_DELIVERY_TOKEN=<cda> \
  CONTENTFUL_PREVIEW_TOKEN=<cpa> CONTENTFUL_MANAGEMENT_TOKEN=<cma>
npx create-aces-app my-site --yes --components all --app-id my-site --no-optimization
```

The flags (`--space`, `--delivery-token`, `--preview-token`, `--management-token`, `--environment`) still work and win over the environment.

## Options

| Option | |
|---|---|
| `-t, --template <name>` | Template: `brand-site` or `none`. Default: ask (`brand-site` with `--yes`). `marketing-website` still works as an alias for `brand-site`. |
| `--skin <base\|none>` | Styling. `base`: the ACES Base skin (a styled starter). `none`: Unstyled, the same components and layout with neutral tokens and system fonts. Default: ask (`none` with `--yes`). Switch later with `aces skin add base` / `aces skin remove`. |
| `--components <list\|all>` | Page components to include, by key or title. Image and Rich Text are always included, and components others depend on are added for you. |
| `--app-id <id>` | App ID of the site's Apps entry in Contentful (navigation, logo, footer). Default: the folder name. |
| `--demo-content` / `--no-demo-content` | Demo pages and navigation, or a minimal starter (an Apps entry and an empty Home page). |
| `--optimization` / `--no-optimization` | Add Contentful Optimization (personalization). Default: ask. |
| `--optimization-components <list>` | Components to optimize: keys or titles, `all` or `none`. |
| `--pm <npm\|pnpm\|yarn\|bun>` | Package manager. Default: the one that ran the command. |
| `--no-install` | Don't install dependencies. This also skips setup. |
| `--no-git` | Don't run `git init`. |
| `--skip-setup` | Don't run `aces setup`. Run `pnpm aces:setup` later. |
| `--space` `--environment` `--delivery-token` `--preview-token` `--management-token` `--site-url` | Passed to `aces setup`. Or set `CONTENTFUL_SPACE_ID`, `CONTENTFUL_ENVIRONMENT`, `CONTENTFUL_DELIVERY_TOKEN`, `CONTENTFUL_PREVIEW_TOKEN`, `CONTENTFUL_MANAGEMENT_TOKEN`. |
| `-y, --yes` | Never prompt. |

The management token is used only by the CLI. It's written to `.env.local`, which the project's `.gitignore` excludes; don't add it to your host's environment.

## Templates

| Template | For | What it sets up |
|---|---|---|
| **Brand Site** (`brand-site`, the default) | A marketing or brand site | Pages, articles, search, a Page Body component library, UI primitives, the Base skin or Unstyled, demo content |
| **None** (`none`) | An app you build yourself on Contentful | Plumbing only: the Contentful client and shared fragments, the Apps entry (`getAppShell`), link resolution, Draft Mode routes, locales, optional Optimization. No pages, components, UI library or skin; it doesn't ask about components, styling or demo content |

A None project grows with the CLI: `aces page add`, `aces component add` and `aces skin add base` add the code they need (Metadata, the cf layer, the UI layer…) the first time, so the project only holds what it uses. `aces module list` shows what it has.

## What you get (Brand Site)

A Next.js 16 (App Router) project with:

- **A page builder.** Editors compose pages from components: Hero, Banner, Lockup, Grid, Accordions, Testimonials, Video, Code Embed, Rich Text, Image and more. Each page type can allow its own set.
- **Page types.** Page (`/[...slug]`) and Article (`/articles/[slug]`, with a filterable listing). Add your own with `aces page add`.
- **Live Preview and Draft Mode** for every page type and component.
- **Articles:** search, localization and SEO metadata.
- **Contentful Optimization (optional).** Variants are resolved on the server, so they're in the first HTML and the baseline never flashes.
- **UI that gets out of the way:** components carry structure and `data-slot` hooks; the look is semantic tokens (`src/styles/tokens.css`) plus an optional, editable skin (`src/styles/skin/`). Restyle a brand through tokens and the skin instead of rebuilding components. Tailwind 4 and Base UI primitives.
- **One config file**, `aces.config.ts`. The `aces` CLI scaffolds components and page types, keeps the config and the Contentful model in sync, and checks the project with `aces doctor`.

## After creating a project

```bash
pnpm aces component add "Logo Wall"            # a new component: code, config and content type
pnpm aces page add "Case Study" --listing      # a new routable page type
pnpm aces optimization add                     # add Contentful Optimization later
pnpm aces skin add base | remove               # switch between the Base skin and Unstyled
pnpm aces skin eject hero                      # take ownership of one component's skin CSS
pnpm aces doctor                               # check env, tokens and the Contentful space
pnpm aces --help                               # every command
```

Each project includes a `README.md` and an `AGENTS.md` (architecture, conventions and recipes, written for developers and AI agents).

## Developing the templates

Templates are composed from two layers in `templates/`: `_shared/` (files every template has, unchanged) and the template's own folder on top (`brand-site/`, `none/`). A file at the same path in the template wins; a template never removes a shared file. `src/compose.ts` composes them for `create-aces-app` and the scripts below. A template folder on its own isn't a runnable app.

From the repo root:

```bash
pnpm dev:template brand-site     # compose into apps/create-aces-app/dev/brand-site, watch the sources, next dev
pnpm dev:template none
pnpm build:template none         # compose, then aces sync --check, typecheck, lint and build
pnpm verify:templates            # scaffold every template like a user (+ None grown with the CLI) and check each
```

- **Edit the sources**, `templates/_shared/` or `templates/<name>/`. The composed copy in `dev/<name>/` is read-only and git-ignored; the watcher copies each change across and Next hot reloads.
- **A file both templates need unchanged** goes in `_shared/`; a file one template needs differently lives in each template's folder.
- **Generated files** (`aces sync`: the cf registry, `contentful/models.json`) are written back to their source.
- **Contentful:** put a `.env.local` in `templates/<name>/` (git-ignored); it's copied into the dev folder and used by `verify:templates`.
- **Dependencies** come from the template's workspace package (`templates/<name>/package.json`, installed by `pnpm install` at the root).
- **None's content model** is derived from Brand Site's: after changing Brand Site's model, run `node scripts/none-model.mjs` (`verify:templates` checks it).
- **Modules** the CLI adds to a None project are files of the composed Brand Site, listed in `packages/@aces-core/cli/modules.json` and copied at CLI build time.

## Packages

Projects depend on the ACES packages by version, so upgrading the framework doesn't touch your components:

| Package | |
|---|---|
| [`@aces-core/core`](https://www.npmjs.com/package/@aces-core/core) | Project config, locale proxy, metadata and utilities |
| [`@aces-core/contentful`](https://www.npmjs.com/package/@aces-core/contentful) | GraphQL client, Draft Mode handlers, Live Preview helpers |
| [`@aces-core/cli`](https://www.npmjs.com/package/@aces-core/cli) | The `aces` command |

## License

MIT. See [LICENSE](https://github.com/stark-labs-rnd/aces/blob/main/LICENSE).
