"use client";

import React from "react";
import { Collapsible } from "@base-ui/react/collapsible";

import { Box } from "./box";
import { Icon } from "./icons";
import { cn } from "./system";
import { Text } from "./typography";

/*
 * Accordion items are independent Base UI Collapsibles (several can be open).
 * Hooks: accordion, accordion-item, accordion-trigger (data-panel-open,
 * data-icon-position), accordion-label, accordion-icon, accordion-panel,
 * accordion-content. Looks: src/styles/skin/accordion.css.
 */

interface AccordionProps {
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
  [dataAttr: `data-${string}`]: unknown;
}

export const Accordion = ({
  className,
  children,
  ...props
}: AccordionProps) => (
  <Box data-slot="accordion" className={className} {...props}>
    {children}
  </Box>
);

interface AccordionItemProps {
  defaultExpanded?: boolean;
  expanded?: boolean;
  onChange?: (event: Event | undefined, expanded: boolean) => void;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export const AccordionItem = ({
  className,
  style,
  children,
  defaultExpanded = false,
  expanded,
  onChange,
}: AccordionItemProps) => (
  <Collapsible.Root
    data-slot="accordion-item"
    defaultOpen={defaultExpanded}
    open={expanded}
    onOpenChange={(open, details) => onChange?.(details.event, open)}
    className={cn("relative m-0", className)}
    style={style}
  >
    {children}
  </Collapsible.Root>
);

interface AccordionItemTriggerProps {
  expandIconPosition?: "start" | "end";
  /** Remove the horizontal padding. */
  disableGutters?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export const AccordionItemTrigger = ({
  expandIconPosition = "end",
  disableGutters = false,
  className,
  style,
  children,
}: AccordionItemTriggerProps) => (
  <Collapsible.Trigger
    data-slot="accordion-trigger"
    data-icon-position={expandIconPosition}
    className={cn(
      "group flex min-h-12 w-full cursor-pointer items-center py-4 text-left text-inherit",
      disableGutters ? "px-0" : "px-5",
      className,
    )}
    style={style}
  >
    <span
      className={cn(
        "flex w-full items-center",
        expandIconPosition === "start"
          ? "flex-row-reverse justify-end gap-4"
          : "justify-between gap-2",
      )}
    >
      <Text.SubtitleSmall component="span" data-slot="accordion-label">
        {children}
      </Text.SubtitleSmall>
      <span data-slot="accordion-icon" className="inline-flex shrink-0">
        <span className="hidden group-data-[panel-open]:inline-flex">
          <Icon icon="Remove" />
        </span>
        <span className="inline-flex group-data-[panel-open]:hidden">
          <Icon icon="Add" />
        </span>
      </span>
    </span>
  </Collapsible.Trigger>
);

interface AccordionItemContentProps {
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export const AccordionItemContent = ({
  className,
  style,
  children,
}: AccordionItemContentProps) => (
  <Collapsible.Panel
    data-slot="accordion-panel"
    className="h-[var(--collapsible-panel-height)] overflow-hidden transition-[height] duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] data-ending-style:h-0 data-starting-style:h-0"
  >
    <div
      data-slot="accordion-content"
      className={cn("px-5 pt-2 pb-4", className)}
      style={style}
    >
      {children}
    </div>
  </Collapsible.Panel>
);
