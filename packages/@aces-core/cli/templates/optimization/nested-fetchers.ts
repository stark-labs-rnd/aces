import { fetchButton } from "../../../cf/lib/cf-button/services";
import { fetchHyperlinkData } from "../../../cf/lib/cf-hyperlink/services";

/**
 * GraphQL fetchers for nested components (aces.config.ts `nested: true`),
 * keyed by component key. Variant data is fetched with these so the parent
 * renders a variant exactly like the baseline. Add an entry when you mark
 * another nested component optimizable.
 */
export const nestedFetchers: Record<string, (id: string, preview: boolean, lang: string) => Promise<unknown>> = {
  Button: fetchButton,
  Hyperlink: fetchHyperlinkData,
};
