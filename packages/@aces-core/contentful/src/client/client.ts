import gqlTag from "graphql-tag";
import { print, visit, type DocumentNode } from "graphql";

/**
 * Minimal Contentful GraphQL client (replaces Apollo).
 *
 * - `gql` builds DocumentNodes and dedupes interpolated fragments.
 * - `__typename` is added to every selection set, as Apollo did; page bodies
 *   and nav menus switch on it.
 * - Like Apollo's `errorPolicy: "all"`, partial data is returned when the
 *   response also has errors (Contentful reports unresolvable links, such as
 *   unpublished entries, as errors next to valid data).
 * - Works on the server and in the browser (preview components fetch
 *   client-side).
 */
export const gql = gqlTag;

export type QueryOptions = {
  query: DocumentNode;
  variables?: Record<string, unknown>;
  /** Next.js fetch cache options. Defaults to no caching. */
  next?: { revalidate?: number | false; tags?: string[] };
  signal?: AbortSignal;
};

export type QueryResult<T> = {
  data: T;
  errors?: { message: string; path?: (string | number)[] }[];
};

export class ContentfulGraphQLError extends Error {
  constructor(
    message: string,
    public status?: number,
    public errors?: QueryResult<unknown>["errors"],
  ) {
    super(message);
    this.name = "ContentfulGraphQLError";
  }
}

const printed = new WeakMap<DocumentNode, string>();

const withTypename = (doc: DocumentNode): string => {
  const cached = printed.get(doc);
  if (cached) return cached;

  const result = print(
    visit(doc, {
      SelectionSet(node, _key, parent) {
        // Operation roots (query { ... }) don't take __typename.
        if (
          parent &&
          !Array.isArray(parent) &&
          (parent as { kind?: string }).kind === "OperationDefinition"
        ) {
          return;
        }
        const hasTypename = node.selections.some(
          (s) => s.kind === "Field" && s.name.value === "__typename",
        );
        if (hasTypename) return;
        return {
          ...node,
          selections: [
            ...node.selections,
            { kind: "Field", name: { kind: "Name", value: "__typename" } },
          ],
        };
      },
    }),
  );

  printed.set(doc, result);
  return result;
};

const endpoint = () =>
  `${process.env.NEXT_PUBLIC_CF_GRAPHQL_URL}/${process.env.NEXT_PUBLIC_CF_SPACE}/environments/${process.env.NEXT_PUBLIC_CF_ENVIRONMENT || "master"}`;

const createClient = (preview: boolean) => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async query<T = any>({
    query,
    variables = {},
    next,
    signal,
  }: QueryOptions): Promise<QueryResult<T>> {
    const accessToken = preview
      ? process.env.NEXT_PUBLIC_CF_PREVIEW_ACCESS_TOKEN
      : process.env.NEXT_PUBLIC_CF_ACCESS_TOKEN;

    const res = await fetch(endpoint(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ query: withTypename(query), variables }),
      signal,
      ...(next ? { next } : { cache: "no-store" }),
    } as RequestInit);

    let json: { data?: T; errors?: QueryResult<T>["errors"] } = {};
    try {
      json = (await res.json()) ?? {};
    } catch {
      // Non-JSON body (e.g. gateway error); handled below.
    }

    if (!res.ok && !json.data) {
      throw new ContentfulGraphQLError(
        `Contentful GraphQL request failed: ${res.status} ${json.errors?.[0]?.message ?? res.statusText}`,
        res.status,
        json.errors,
      );
    }

    if (!json.data) {
      throw new ContentfulGraphQLError(
        `Contentful GraphQL returned no data: ${json.errors?.[0]?.message ?? "unknown error"}`,
        res.status,
        json.errors,
      );
    }

    if (json.errors?.length && process.env.NODE_ENV !== "production") {
      console.warn(
        `[contentful] ${json.errors.length} GraphQL error(s) alongside data:`,
        json.errors.map((e) => e.message).slice(0, 3),
      );
    }

    return { data: json.data, errors: json.errors };
  },
});

export const cfClient = createClient(false);
export const cfPreviewClient = createClient(true);
