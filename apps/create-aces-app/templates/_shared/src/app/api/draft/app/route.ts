import { createDraftHandler } from "@aces-core/contentful/draft";

/** Live Preview for the Apps entry (header/footer): /api/draft/app?secret&locale */
export const GET = createDraftHandler({ resolve: () => "/draft/app" });
