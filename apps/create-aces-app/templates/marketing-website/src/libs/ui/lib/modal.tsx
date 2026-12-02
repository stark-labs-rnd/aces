"use client";

import React from "react";
import { Dialog } from "@base-ui/react/dialog";

import type { Size } from "@aces/types";

import { IconButton } from "./icon-button";
import { Icon } from "./icons";
import { cn } from "./system";

const MAX_WIDTH: Record<Size, string> = {
  small: "max-w-[32rem]",
  medium: "max-w-[56rem]",
  large: "max-w-[68rem]",
};

interface ModalProps {
  open: boolean;
  onClose?: (
    event: Event | React.SyntheticEvent | undefined,
    reason?: string,
  ) => void;
  maxWidth?: Size;
  /** Classes / styles for the dialog panel. */
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactElement;
  setOpen: (open: boolean) => void;
}

/**
 * Centered dialog on Base UI Dialog. Outside press / Esc / close button
 * close it. The panel is a page surface (data-surface="page"), so it reads
 * the same whatever section opened it.
 * Hooks: modal-backdrop, modal (data-size), modal-close, modal-header,
 * modal-content. Looks: skin/overlays.css.
 */
export const Modal = ({
  open,
  maxWidth = "medium",
  className,
  style,
  children,
  onClose,
  setOpen,
}: ModalProps) => (
  <Dialog.Root
    open={open}
    onOpenChange={(next, details) => {
      if (!next) {
        setOpen(false);
        onClose?.(details.event, details.reason);
      }
    }}
  >
    <Dialog.Portal>
      <Dialog.Backdrop
        data-slot="modal-backdrop"
        className="fixed inset-0 z-[1300] transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0"
      />
      <Dialog.Viewport className="fixed inset-0 z-[1300] overflow-y-auto transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0">
        <div className="flex min-h-full items-center justify-center p-4 md:p-0">
          <Dialog.Popup
            data-slot="modal"
            data-size={maxWidth}
            data-surface="page"
            className={cn(
              "relative my-0 w-full overflow-hidden md:my-8",
              MAX_WIDTH[maxWidth],
              className,
            )}
            style={style}
          >
            <div data-slot="modal-close" className="flex justify-end">
              <IconButton
                size="small"
                aria-label="close window"
                className="mt-1 mr-1"
                onClick={() => setOpen(false)}
              >
                <Icon icon="Close" size={24} />
              </IconButton>
            </div>
            {children}
          </Dialog.Popup>
        </div>
      </Dialog.Viewport>
    </Dialog.Portal>
  </Dialog.Root>
);

Modal.displayName = "Modal";

interface ModalContentProps {
  className?: string;
  children: React.ReactElement;
}

export const ModalContent = ({ className, children }: ModalContentProps) => (
  <div data-slot="modal-content" className={cn("w-full p-8", className)}>
    <div>{children}</div>
  </div>
);

Modal.Content = ModalContent;

interface ModalHeaderProps {
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactElement;
}

export const ModalHeader = ({
  className,
  style,
  children,
}: ModalHeaderProps) => (
  <div data-slot="modal-header" className={cn("p-8", className)} style={style}>
    {children}
  </div>
);

Modal.Header = ModalHeader;
