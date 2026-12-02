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
 * - Optimization falls back to baselines: when the space has no Optimization
 *   fields or types (the Personalization app isn't installed, or a component's
 *   nt_experiences field isn't added yet), the query is retried without them,
 *   so components render their baseline instead of failing.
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

/** An Optimization field (ntExperiencesCollection, ntMergetag…) or type (NtExperience…). */
const isNtField = (name: string) => /^nt[A-Z]/.test(name);
const isNtType = (name?: string) => Boolean(name && /^Nt[A-Z]/.test(name));

const OPTIMIZATION_ERROR = /Cannot query field "nt[A-Z]\w*"|Unknown type "Nt[A-Z]\w*"|Unknown fragment "Nt[A-Z]\w*"/;

const withoutOptimizationCache = new WeakMap<DocumentNode, DocumentNode | null>();

/**
 * The query without its Optimization parts: nt* fields, fragments and inline
 * fragments on Nt* types, spreads of those fragments, and fields left with an
 * empty selection. null when the query has none (nothing to retry).
 */
const withoutOptimization = (doc: DocumentNode): DocumentNode | null => {
  if (withoutOptimizationCache.has(doc)) return withoutOptimizationCache.get(doc)!;
  const ntFragments = new Set(
    doc.definitions.flatMap((d) =>
      d.kind === "FragmentDefinition" && isNtType(d.typeCondition.name.value) ? [d.name.value] : [],
    ),
  );
  let changed = false;
  const drop = () => {
    changed = true;
    return null;
  };
  const stripped = visit(doc, {
    FragmentDefinition: (node) => (ntFragments.has(node.name.value) ? drop() : undefined),
    FragmentSpread: (node) => (ntFragments.has(node.name.value) ? drop() : undefined),
    InlineFragment: (node) => (isNtType(node.typeCondition?.name.value) ? drop() : undefined),
    Field: {
      enter: (node) => (isNtField(node.name.value) ? drop() : undefined),
      leave: (node) => (node.selectionSet && node.selectionSet.selections.length === 0 ? drop() : undefined),
    },
  });
  const result = changed ? stripped : null;
  withoutOptimizationCache.set(doc, result);
  return result;
};

/** The space has no Optimization fields: send stripped queries until this time, then check again. */
let optimizationMissingUntil = 0;
const RECHECK_MS = 5 * 60 * 1000;

const markOptimizationMissing = (message: string) => {
  if (optimizationMissingUntil < Date.now()) {
    console.warn(
      `[contentful] Optimization fields are missing in this space (${message}); rendering baselines. ` +
        "Install the Contentful Personalization app, then run `aces component add-optimization <components>`.",
    );
  }
  optimizationMissingUntil = Date.now() + RECHECK_MS;
};

const isEmptyOperation = (doc: DocumentNode) =>
  doc.definitions.some((d) => d.kind === "OperationDefinition" && d.selectionSet.selections.length === 0);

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

    const send = async (doc: DocumentNode) => {
      // Only Optimization fields were asked for (e.g. a Dynamic Tag lookup).
      if (isEmptyOperation(doc)) {
        return { res: new Response(null, { status: 200 }), json: { data: {} as T } };
      }
      const res = await fetch(endpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ query: withTypename(doc), variables }),
        signal,
        ...(next ? { next } : { cache: "no-store" }),
      } as RequestInit);

      let json: { data?: T; errors?: QueryResult<T>["errors"] } = {};
      try {
        json = (await res.json()) ?? {};
      } catch {
        // Non-JSON body (e.g. gateway error); handled below.
      }
      return { res, json };
    };

    const stripped = withoutOptimization(query);
    const useStripped = stripped && optimizationMissingUntil > Date.now();
    let { res, json } = await send(useStripped ? stripped : query);

    const optimizationError = !json.data && json.errors?.find((e) => OPTIMIZATION_ERROR.test(e.message));
    if (stripped && !useStripped && optimizationError) {
      markOptimizationMissing(optimizationError.message);
      ({ res, json } = await send(stripped));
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
