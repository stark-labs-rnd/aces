# @aces-core/core

The core of the ACES framework for Contentful + Next.js sites: the project config, the locale proxy, metadata and utilities.

Docs: [aces-core.dev](https://www.aces-core.dev/) · Source: [GitHub](https://github.com/stark-labs-rnd/aces)

You don't usually install this yourself. Projects created with [`create-aces-app`](https://www.npmjs.com/package/create-aces-app) depend on it already.

```bash
npx create-aces-app my-site
```

## Entry points

| Import | What it provides |
|---|---|
| `@aces-core/core/config` | `defineAcesConfig`: the typed, validated `aces.config.ts` (site, locales, features, and the component, page body and page type registries) |
| `@aces-core/core/i18n` | The locale proxy for `src/proxy.ts`: locale detection, the locale cookie, the `x-aces-locale` header and redirects |
| `@aces-core/core/metadata` | Builds Next.js `Metadata` from a Contentful Metadata entry |
| `@aces-core/core/utils` | Shared helpers |
| `@aces-core/core/codegen` | Generates the component registry (used by `aces sync`) |
| `@aces-core/core/model` | Content model helpers (used by the CLI) |
| `@aces-core/core/skin` | Add, remove and eject the project's skin (used by `create-aces-app` and `aces skin`) |

```ts
// aces.config.ts
import { defineAcesConfig } from "@aces-core/core/config";

export default defineAcesConfig({
  site: { name: "Northwind", appId: "northwind" },
  i18n: { defaultLocale: "en-US", locales: [{ locale: "en-US", label: "English", short: "EN" }] },
  components: { /* … */ },
  pageBodies: { /* … */ },
  pageTypes: { /* … */ },
});
```

`@aces-core/core`, `@aces-core/contentful` and `@aces-core/cli` are released together under one version number. Upgrade them together:

```bash
pnpm up "@aces-core/*"
```

## License

MIT. See [LICENSE](https://github.com/stark-labs-rnd/aces/blob/main/LICENSE).
