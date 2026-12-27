/**
 * How long to wait before asking the Experience API about a visitor a second
 * time. A profile the site just created (a login, a booking, a location) can
 * still answer 404 for a moment (read-after-write lag); dropping it then
 * would replace the visitor and lose its personalization.
 */
export const VISITOR_RECHECK_DELAY_MS = 1000;

/** "missing" = the API answered 404; anything else (2xx, errors) = keep. */
export type VisitorLookup = (id: string) => Promise<"found" | "missing" | "unknown">;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Does this visitor id exist? Asks once; on a 404, waits and asks once more
 * before saying no. Network errors and other statuses count as "yes" (don't
 * drop a good visitor because the API is slow).
 */
export const visitorExists = async (
  id: string,
  lookup: VisitorLookup,
  { delayMs = VISITOR_RECHECK_DELAY_MS, sleep = wait }: { delayMs?: number; sleep?: (ms: number) => Promise<void> } = {},
): Promise<boolean> => {
  if ((await lookup(id)) !== "missing") return true;
  await sleep(delayMs);
  return (await lookup(id)) !== "missing";
};
