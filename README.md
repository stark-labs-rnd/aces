# ACES

Framework for Contentful + Next.js sites.

**Docs:** [aces-core.dev](https://www.aces-core.dev/) · **npm:** [create-aces-app](https://www.npmjs.com/package/create-aces-app)

| Path | Package | Purpose |
|---|---|---|
| `apps/create-aces-app` | `create-aces-app` | Scaffolds a project from a template |
| `apps/create-aces-app/templates/_shared` | — | Files every template has (plumbing: Contentful client, locales, Draft Mode routes, config) |
| `apps/create-aces-app/templates/brand-site` | — | The Brand Site template on top of `_shared` (UI, components, features) |
| `apps/create-aces-app/templates/none` | — | The None template on top of `_shared` (plumbing only: no pages, components or UI) |
| `packages/@aces-core/core` | `@aces-core/core` | `defineAcesConfig`, locale proxy, metadata, utils |
| `packages/@aces-core/contentful` | `@aces-core/contentful` | GraphQL client, draft/preview route handlers, Live Preview hooks |
| `packages/@aces-core/cli` | `@aces-core/cli` | The `aces` command: setup, sync, models, content, previews, component/page-body/page add, doctor |

The packages hold the engine (versioned, identical in every project). The
templates hold what each project owns and edits (components and UI for Brand
Site; only the plumbing for None). Run a template while you work on it with
`pnpm dev:template <brand-site|none>`, and check them all with
`pnpm verify:templates` (see [Developing the templates](apps/create-aces-app/README.md#developing-the-templates)).
Each project is driven by one `aces.config.ts`; see the template's
[README](apps/create-aces-app/templates/brand-site/README.md) for
features and [AGENTS.md](apps/create-aces-app/templates/brand-site/AGENTS.md)
for architecture, conventions and recipes.

## Create a project

```bash
npx create-aces-app my-site                     # or: pnpm create aces-app my-site
CONTENTFUL_SPACE_ID=<id> CONTENTFUL_DELIVERY_TOKEN=<cda> CONTENTFUL_PREVIEW_TOKEN=<cpa> \
  CONTENTFUL_MANAGEMENT_TOKEN=<cma> npx create-aces-app my-site --yes   # unattended
```

It asks for the template, which page components to include (`--components
"Hero,Lockup"` or `all`), the App ID (`--app-id`, default: the folder name),
and whether to import demo content
(`--no-demo-content` imports only an Apps entry and an empty Home page). Then it
installs with the package manager you ran it with (`--pm` to override) and runs
`aces setup`. Image and Rich Text are always included; components that others
depend on are added automatically.

### `create-aces-app` options

| Option | |
|---|---|
| `--template <name>` | Template: `brand-site` or `none` (default: ask; `brand-site` with `--yes`) |
| `--components <list\|all>` | Page components to include (default: ask, all checked) |
| `--app-id <id>` | App ID for the Apps entry (default: ask / the folder name) |
| `--demo-content` / `--no-demo-content` | Demo pages and navigation, or a minimal starter |
| `--optimization` / `--no-optimization` | Add Contentful Optimization (default: ask) |
| `--optimization-components` | Components to optimize (keys or titles, `all` or `none`) |
| `--pm <npm\|pnpm\|yarn\|bun>` | Package manager (default: the one that ran it) |
| `--no-install` / `--no-git` / `--skip-setup` | Skip install, git init, or `aces setup` |
| `--skin <none\|base>` | Unstyled (default) or the ACES Base skin; switch later with `aces skin` |
| `--space` `--environment` `--delivery-token` `--preview-token` `--management-token` `--site-url` | Passed to `aces setup` (or `CONTENTFUL_*` env vars) |
| `-y, --yes` | Never prompt (CI / harness) |
| `--local <path>` | Use packages packed from a local ACES repo (framework testing) |

Inside a project, the `aces` CLI does the rest (setup, sync, add/remove
components, page bodies and page types, models, content, previews, doctor);
see the template README's **Tooling** section.

## Develop the framework

```bash
pnpm install
pnpm build                       # packages, CLI and template
pnpm dev                         # template dev server (packages from workspace)
pnpm typecheck && pnpm lint

# Test a scaffold against local, unpublished packages:
node apps/create-aces-app/dist/index.js /tmp/test-site --local . --skip-setup
```

Requires Node 22+ and pnpm 12 (`packageManager` pins it; pnpm 10+ switches automatically).

## Release

Bump the version in `packages/@aces-core/*` and `apps/create-aces-app` (they share one
version), merge to `main`, then publish from a clean `main`:

```bash
pnpm publish:all                  # build, then publish all four in dependency order
```

`publish:all` skips versions already on npm, so re-run it if one fails (e.g. an expired
2FA code). One package at a time (each builds first):

```bash
pnpm publish:core
pnpm publish:contentful
pnpm publish:cli
pnpm publish:create-aces-app      # last: it embeds the other versions
```

npm asks for a 2FA code; run these in an interactive terminal, or add `-- --otp=<code>`.
Then tag `vX.Y.Z`. Projects pin `@aces-core/*` versions in their package.json.

## License

MIT. See [LICENSE](https://github.com/stark-labs-rnd/aces/blob/main/LICENSE).
