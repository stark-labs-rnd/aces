import { createDraftHandler } from "@aces-core/contentful/draft";

import { fetchEntryData } from "@aces/contentful";

/** Live Preview for a single component entry: /api/draft/entries?secret&id&locale */
export const GET = createDraftHandler({
  required: ["id"],
  resolve: async ({ params, locale }) => {
    const id = params.get("id")!;
    const entry = await fetchEntryData(id, true, locale);
    return entry?.[0] ? `/draft/entries?id=${encodeURIComponent(id)}` : null;
  },
});
