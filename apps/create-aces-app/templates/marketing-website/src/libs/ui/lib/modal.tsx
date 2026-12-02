"use client";

import React from "react";
import { Dialog } from "@base-ui/react/dialog";

import type { CustomCssProps, Size } from "@aces/types";

import { Box, FlexBox } from "./box";
import { IconButton } from "./icon-button";
import { Icon } from "./icons";
import { cn, renderSx } from "./system";

const maxWidthStyles: Record<Size, string> = {
  small: "32rem",
  medium: "56rem",
  large: "68rem",
};

interface ModalProps {
  open: boolean;
  onClose?: (
    event: Event | React.SyntheticEvent | undefined,
    reason?: string,
  ) => void;
  maxWidth?: Size;
  style?: CustomCssProps;
  children: React.ReactElement;
  setOpen: (open: boolean) => void;
}

/** Centered dialog on Base UI Dialog. Outside press / Esc / close button close it. */
export const Modal = ({
  open,
  maxWidth = "medium",
  style,
  children,
  onClose,
  setOpen,
}: ModalProps) => {
  const { className: sxClass, styles } = renderSx(style);

  return (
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
        {styles}
        <Dialog.Backdrop className="fixed inset-0 z-[1300] bg-black/30 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Viewport
          className={cn(
            "fixed inset-0 z-[1300] overflow-y-auto transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0",
            sxClass,
          )}
        >
          <div className="flex min-h-full items-center justify-center p-4 md:p-0">
            <Dialog.Popup
              className="relative my-0 w-full overflow-hidden rounded-[0.5rem] bg-white outline-none md:my-8"
              style={{ maxWidth: maxWidthStyles[maxWidth] }}
            >
              <FlexBox justifyContent="flex-end">
                <IconButton
                  color="primary"
                  size="small"
                  onClick={() => setOpen(false)}
                  style={{
                    marginTop: 4,
                    marginRight: 4,
                    "&:focus": {
                      outline: "1px solid -webkit-focus-ring-color",
                    },
                  }}
                >
                  <Icon
                    icon="Close"
                    size={24}
                    aria-label="close window"
                    role="img"
                    aria-hidden={false}
                  />
                </IconButton>
              </FlexBox>
              {children}
            </Dialog.Popup>
          </div>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

Modal.displayName = "Modal";

interface ModalContentProps {
  children: React.ReactElement;
}

export const ModalContent = ({ children }: ModalContentProps) => (
  <Box padding="2rem" style={{ width: "100%" }}>
    <Box>{children}</Box>
  </Box>
);

Modal.Content = ModalContent;

interface ModalHeaderProps {
  style?: CustomCssProps;
  children: React.ReactElement;
}

export const ModalHeader = ({ style, children }: ModalHeaderProps) => (
  <Box padding="2rem" style={style}>
    {children}
  </Box>
);

Modal.Header = ModalHeader;
