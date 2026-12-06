import React from "react";
import NextLink from "next/link";

import type { CfLinkProps } from "@aces/types";

import { resolveLink } from "./resolve";

export interface BaseLinkProps {
  children: React.ReactNode;
  /** Internal Link or External Link entry. */
  link?: CfLinkProps | null;
  /** Direct href (code-built links); ignored when `link` is set. */
  href?: string;
  className?: string;
  /** Plain inline style for truly dynamic values; use className for looks. */
  style?: React.CSSProperties;
  lang?: string;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

/**
 * Link for a Contentful Internal/External Link entry (or a plain href).
 * Color and decoration inherit (base.css `a` reset); looks come from the
 * caller's className or the skin.
 */
export const CfLink = ({
  link,
  href,
  className,
  style,
  children,
  lang,
  onMouseEnter,
  onMouseLeave,
}: BaseLinkProps) => {
  const resolved = link ? resolveLink(link) : { href: href ?? "#" };
  return (
    <NextLink
      data-slot="cf-link"
      href={resolved.href}
      hrefLang={lang}
      target={"target" in resolved ? resolved.target : undefined}
      rel={"rel" in resolved ? resolved.rel : undefined}
      className={className}
      style={style}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {children}
    </NextLink>
  );
};
