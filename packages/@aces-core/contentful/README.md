# @aces-core/contentful

The Contentful layer of the ACES framework for Next.js sites: a fetch-based GraphQL client, Draft Mode route handlers and Live Preview helpers.

Docs: [aces-core.dev](https://www.aces-core.dev/) · Source: [GitHub](https://github.com/stark-labs-rnd/aces)

You don't usually install this yourself. Projects created with [`create-aces-app`](https://www.npmjs.com/package/create-aces-app) depend on it already.

```bash
npx create-aces-app my-site
```

## Entry points

| Import | What it provides |
|---|---|
| `@aces-core/contentful/client` | The GraphQL client for the Delivery and Preview APIs, and the `gql` tag |
| `@aces-core/contentful/draft` | `createDraftHandler` and `createDisableDraftHandler`: route handlers that check the preview secret, then enable or leave Draft Mode |
| `@aces-core/contentful/preview` | Live Preview helpers, such as `useRefetchOnSave` |

A Live Preview entry point is a few lines:

```ts
// src/app/api/draft/entries/route.ts
import { createDraftHandler } from "@aces-core/contentful/draft";
import { fetchEntryData } from "@aces/contentful";

export const GET = createDraftHandler({
  required: ["id"],
  resolve: async ({ params, locale }) => {
    const id = params.get("id")!;
    const entry = await fetchEntryData(id, true, locale);
    return entry?.[0] ? `/draft/entries?id=${encodeURIComponent(id)}` : null;
  },
});
```

The handler compares the request's secret with the server-only `CF_PREVIEW_SECRET` and answers a wrong secret with a 401 that doesn't repeat the value.

`@aces-core/core`, `@aces-core/contentful` and `@aces-core/cli` are released together under one version number. Upgrade them together:

```bash
pnpm up "@aces-core/*"
```

## License

MIT. See [LICENSE](https://github.com/stark-labs-rnd/aces/blob/main/LICENSE).
