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
  style?: React.CSSProperties;
  lang?: string;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

const inherit: React.CSSProperties = {
  fontSize: "inherit",
  color: "inherit",
  textDecoration: "inherit",
};

/** Link for a Contentful Internal/External Link entry (or a plain href). */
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
      href={resolved.href}
      hrefLang={lang}
      target={"target" in resolved ? resolved.target : undefined}
      rel={"rel" in resolved ? resolved.rel : undefined}
      className={className}
      style={{ ...inherit, ...style }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {children}
    </NextLink>
  );
};

/** @deprecated Use CfLink. */
export const BaseLink = CfLink;
