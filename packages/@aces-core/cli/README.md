# @aces-core/cli

`aces`, the command-line tool for ACES projects (Contentful + Next.js). It sets up the Contentful space, scaffolds components and page types, keeps `aces.config.ts` and the content model in sync, and checks the project.

Docs: [aces-core.dev](https://www.aces-core.dev/) · Source: [GitHub](https://github.com/stark-labs-rnd/aces)

Projects created with [`create-aces-app`](https://www.npmjs.com/package/create-aces-app) include it. Run it with `pnpm aces <command>`, or `npx aces <command>` with npm.

```bash
npx create-aces-app my-site
```

## Commands

| Command | What it does |
|---|---|
| `setup` | Writes `.env.local`, sets the App ID, imports the content model and demo or starter content, creates Live Preview URLs, runs `doctor` |
| `doctor` | Checks the config against the code, the skin, the env vars and tokens, the Apps entry, the content types in the space, and Optimization |
| `sync` | Checks `aces.config.ts` against the code and regenerates the component registry. `--check` for CI; `--contentful` pushes rules and Live Preview URLs to the space |
| `previews` | Creates or updates the Live Preview URLs (for example after deploying) |
| `component add <name>` | Scaffolds a cf component, adds it to the config and a page body, and creates its content type |
| `component add-optimization <names...>` | Makes existing components personalizable |
| `component remove <name>` | Removes a component's code, config and model files |
| `page-body add <name>` / `page-body remove <key>` | Defines (or removes) a named list of components a page type allows |
| `page add <name>` / `page remove <key>` | Scaffolds (or removes) a routable page type, with an optional listing |
| `optimization add` | Installs Contentful Optimization and optimizes the components you pick |
| `skin add base` / `skin remove` / `skin eject <name>` | Switches between the ACES Base skin (`src/styles/skin/`) and Unstyled, or moves one skin file to `src/styles/custom/` so the project owns it. `--tokens` also swaps token values and fonts |
| `models import\|export\|delete` | Content model to or from `contentful/models.json` |
| `content import\|export` | Seed content to or from `contentful/content.json` |

`aces <command> --help` lists every option.

```bash
pnpm aces component add "Logo Wall" --description "A headline and a row of customer logos."
pnpm aces page-body add "Case Study" --components hero,richtextsection
pnpm aces page add "Case Study" --body caseStudy --listing
pnpm aces sync --contentful
pnpm aces doctor
```

Contentful commands use the space and tokens in `.env.local`. They need `NEXT_CF_MANAGEMENT_TOKEN` (or `CONTENTFUL_MANAGEMENT_TOKEN` in the environment), which is used only by the CLI. `setup` also reads `CONTENTFUL_SPACE_ID`, `CONTENTFUL_ENVIRONMENT`, `CONTENTFUL_DELIVERY_TOKEN` and `CONTENTFUL_PREVIEW_TOKEN`, so tokens don't have to be flags. By default, removing something changes only code, config and `contentful/*.json`. Deleting content types or entries in the space needs an explicit flag (`--delete-content-type`, `--delete-entries`) and a confirmation.

`@aces-core/core`, `@aces-core/contentful` and `@aces-core/cli` are released together under one version number. Upgrade them together:

```bash
pnpm up "@aces-core/*"
```

## License

MIT. See [LICENSE](https://github.com/stark-labs-rnd/aces/blob/main/LICENSE).
