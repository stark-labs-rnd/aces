"use client";

import type { ComponentType } from "react";

import type { CfRegistryProps } from "../../../cf/registry/types";

/** Not installed: components render their own entry. */
export const optimizedClient = (
  Component: ComponentType<CfRegistryProps>,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _registry: () => Record<string, ComponentType<CfRegistryProps>>,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _block = true,
): ComponentType<CfRegistryProps> => Component;
