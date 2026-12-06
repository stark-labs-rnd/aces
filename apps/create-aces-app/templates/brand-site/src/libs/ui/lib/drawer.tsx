"use client";

import React from "react";
import { Dialog } from "@base-ui/react/dialog";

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
  /** The sliding panel. elevation 0 = no shadow (data-variant="flat"). */
  PaperProps?: {
    elevation?: number;
    style?: React.CSSProperties;
    className?: string;
  };
  /** Inline styles for the fixed layers (e.g. top offset under a header). */
  presentationStyles?: React.CSSProperties;
  /** Content width: px number or CSS length. */
  minWidth?: number | string;
  className?: string;
  style?: React.CSSProperties;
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

/**
 * Side sheet on Base UI Dialog. The panel is a page surface
 * (data-surface="page"), so it reads the same inside any section.
 * Hooks: drawer-backdrop, drawer (data-anchor, data-variant), drawer-content.
 */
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
  className,
  style,
}: DrawerProps) {
  const transitionDuration = `${open ? enterSpeed : exitSpeed}ms`;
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
            data-slot="drawer-backdrop"
            className="fixed inset-0 z-[1200] transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0"
            style={{ ...presentationStyles, transitionDuration }}
          />
        )}
        <Dialog.Popup
          data-slot="drawer"
          data-anchor={anchor}
          data-variant={PaperProps?.elevation === 0 ? "flat" : "raised"}
          data-surface="page"
          className={cn(
            "drawer fixed z-[1200] flex flex-col overflow-y-auto transition-transform ease-out",
            panelPosition[anchor],
            PaperProps?.className,
          )}
          style={{
            ...presentationStyles,
            ...PaperProps?.style,
            transitionDuration,
          }}
        >
          <div
            data-slot="drawer-content"
            className={className}
            style={{ width: minWidth, ...style }}
          >
            {children}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
