import type { CfAlignment, CfFetchById } from "@aces/types";

/** Props every registered component accepts (extras are optional). */
export type CfRegistryProps = CfFetchById & {
  nested?: boolean;
  alignment?: CfAlignment;
};

/** @deprecated use CfRegistryProps */
export type CfClientRegistryProps = CfRegistryProps;
