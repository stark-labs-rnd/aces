"use client";

import React from "react";
import { Dialog } from "@base-ui/react/dialog";

import type { CustomCssProps, ResponsiveSpacing } from "@aces/types";

import { Box } from "./box";
import { cn } from "./system";

type Anchor = "left" | "right" | "top" | "bottom";

interface DrawerProps {
  anchor?: Anchor;
  open: boolean;
  onClose?: (
    event: Event | React.SyntheticEvent | undefined,
    reason?: string,
  ) => void;
  hideBackdrop?: boolean;
  /** Styles for the sliding panel (legacy MUI PaperProps). */
  PaperProps?: {
    elevation?: number;
    style?: React.CSSProperties;
    className?: string;
  };
  /** Styles for the fixed layer (legacy MUI root `style`). */
  presentationStyles?: React.CSSProperties;
  style?: CustomCssProps;
  minWidth?: ResponsiveSpacing;
  enterSpeed?: number;
  exitSpeed?: number;
  children?: React.ReactNode;
}

const panelPosition: Record<Anchor, string> = {
  left: "top-0 bottom-0 left-0 h-full data-starting-style:-translate-x-full data-ending-style:-translate-x-full",
  right:
    "top-0 bottom-0 right-0 h-full data-starting-style:translate-x-full data-ending-style:translate-x-full",
  top: "top-0 left-0 right-0 data-starting-style:-translate-y-full data-ending-style:-translate-y-full",
  bottom:
    "bottom-0 left-0 right-0 data-starting-style:translate-y-full data-ending-style:translate-y-full",
};

/** Side sheet built on Base UI Dialog (replaces MUI Drawer). */
export function Drawer({
  anchor = "left",
  open,
  children,
  onClose,
  minWidth = 250,
  enterSpeed = 250,
  exitSpeed = 250,
  hideBackdrop,
  PaperProps,
  presentationStyles = {},
  style,
}: DrawerProps) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next, details) => {
        if (!next) onClose?.(details.event, details.reason);
      }}
    >
      <Dialog.Portal>
        {!hideBackdrop && (
          <Dialog.Backdrop
            className="fixed inset-0 z-[1200] bg-black/30 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0"
            style={{
              ...presentationStyles,
              transitionDuration: `${open ? enterSpeed : exitSpeed}ms`,
            }}
          />
        )}
        <Dialog.Popup
          className={cn(
            "drawer fixed z-[1200] flex flex-col overflow-y-auto bg-white outline-none transition-transform ease-out",
            PaperProps?.elevation === 0
              ? ""
              : "shadow-[0px_8px_10px_-5px_rgba(0,0,0,0.2),0px_16px_24px_2px_rgba(0,0,0,0.14),0px_6px_30px_5px_rgba(0,0,0,0.12)]",
            panelPosition[anchor],
            PaperProps?.className,
          )}
          style={{
            ...presentationStyles,
            ...PaperProps?.style,
            transitionDuration: `${open ? enterSpeed : exitSpeed}ms`,
          }}
        >
          <Box style={{ width: minWidth, ...(style as object) }}>
            {children}
          </Box>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
