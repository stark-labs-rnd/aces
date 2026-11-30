"use client";

import React from "react";
import { Collapsible } from "@base-ui/react/collapsible";

import type { CustomCssProps } from "@aces/types";
import { palette, shape } from "@aces/theme";

import { Box, FlexBox } from "./box";
import { Icon } from "./icons";
import { cn, renderSx } from "./system";
import { Text } from "./typography";

/*
 * Accordion items are independent Base UI Collapsibles (like MUI Accordion,
 * several can be open). Base styles mirror the old MUI theme overrides,
 * including their !important borders/padding.
 */

interface AccordionProps {
  style?: CustomCssProps;
  children: React.ReactNode;
  [dataAttr: `data-${string}`]: unknown;
}

export const Accordion = ({ style, children, ...props }: AccordionProps) => (
  <Box style={style} {...props}>
    {children}
  </Box>
);

interface AccordionItemProps {
  defaultExpanded?: boolean;
  expanded?: boolean;
  onChange?: (event: Event | undefined, expanded: boolean) => void;
  style?: CustomCssProps;
  children?: React.ReactNode;
}

export const AccordionItem = ({
  style,
  children,
  defaultExpanded = false,
  expanded,
  onChange,
}: AccordionItemProps) => {
  const { className, styles } = renderSx(style);
  return (
    <>
      {styles}
      <Collapsible.Root
        defaultOpen={defaultExpanded}
        open={expanded}
        onOpenChange={(open, details) => onChange?.(details.event, open)}
        className={cn("relative m-0 bg-transparent", className)}
      >
        {children}
      </Collapsible.Root>
    </>
  );
};

const triggerBase = {
  borderTop: `1px solid ${palette.border.default} !important`,
  borderBottom: `1px solid ${palette.border.default} !important`,
  borderRight: `1px solid ${palette.border.default} !important`,
  borderLeft: `1px solid ${palette.border.default} !important`,
  borderRadius: `${shape.borderRadius}px`,
  padding: "16px 20px !important",
  "&[data-panel-open]": { borderBottom: "none !important" },
};

interface AccordionItemTriggerProps {
  expandIconPosition?: "start" | "end";
  disableGutters?: boolean;
  style?: CustomCssProps;
  children?: React.ReactNode;
}

export const AccordionItemTrigger = ({
  expandIconPosition = "end",
  disableGutters = false,
  style,
  children,
}: AccordionItemTriggerProps) => {
  const base = renderSx(triggerBase);
  const custom = renderSx([
    disableGutters && { paddingLeft: 0, paddingRight: 0 },
    style,
  ]);
  return (
    <>
      {base.styles}
      {custom.styles}
      <Collapsible.Trigger
        className={cn(
          "group flex min-h-12 w-full cursor-pointer items-center bg-transparent text-left text-inherit focus-visible:bg-black/[0.12] focus-visible:outline-none",
          base.className,
          custom.className,
        )}
      >
        <FlexBox
          alignItems="center"
          flexDirection={expandIconPosition === "start" ? "row-reverse" : "row"}
          justifyContent={
            expandIconPosition === "start" ? "flex-start" : "space-between"
          }
          gap={expandIconPosition === "start" ? 4 : undefined}
          width="100%"
        >
          <Text.SubtitleSmall component="div">{children}</Text.SubtitleSmall>
          <Box>
            <Box className="hidden group-data-[panel-open]:block">
              <Icon icon="Remove" color={palette.primary.main} />
            </Box>
            <Box className="block group-data-[panel-open]:hidden">
              <Icon icon="Add" color={palette.primary.main} />
            </Box>
          </Box>
        </FlexBox>
      </Collapsible.Trigger>
    </>
  );
};

const contentBase = {
  background: `${palette.common.white} !important`,
  paddingRight: "20px !important",
  paddingLeft: "20px !important",
  borderBottom: `1px solid ${palette.border.default} !important`,
  borderRight: `1px solid ${palette.border.default} !important`,
  borderLeft: `1px solid ${palette.border.default} !important`,
};

interface AccordionItemContentProps {
  style?: CustomCssProps;
  children?: React.ReactNode;
}

export const AccordionItemContent = ({
  style,
  children,
}: AccordionItemContentProps) => {
  const base = renderSx(contentBase);
  const custom = renderSx([{ padding: "8px 16px 16px" }, style]);
  return (
    <>
      {base.styles}
      {custom.styles}
      <Collapsible.Panel className="h-[var(--collapsible-panel-height)] overflow-hidden transition-[height] duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] data-ending-style:h-0 data-starting-style:h-0">
        <div className={cn(base.className, custom.className)}>{children}</div>
      </Collapsible.Panel>
    </>
  );
};
