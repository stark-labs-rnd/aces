"use client";

import { useUIState } from "@aces/store";
import { CfBaseComponent } from "@aces/types";
import { generateId } from "@aces/utils";
import { H4, Modal, ModalContent, ModalHeader } from "@aces/ui";

import {
  CfRichTextSectionUI,
  CfRichTextSectionUIProps,
} from "../cf-rich-text-section/ui";

export interface CfModalUIProps extends CfBaseComponent {
  modalHeader?: string;
  modalBodyCollection: {
    items: CfRichTextSectionUIProps[];
  };
}

export const CfModalUI = ({
  internalTitle,
  modalHeader,
  modalBodyCollection,
  id,
  lang,
  preview,
}: CfModalUIProps) => {
  const { activeModal, setActiveModal } = useUIState();

  const modalId = generateId(internalTitle);
  const isOpen = activeModal === modalId;

  const handleSetOpen = (open: boolean) => {
    if (!open) setActiveModal(null);
    else setActiveModal(modalId);
  };

  return (
    <Modal open={isOpen} setOpen={handleSetOpen}>
      <>
        {modalHeader && (
          <ModalHeader>
            <H4>{modalHeader}</H4>
          </ModalHeader>
        )}
        <ModalContent>
          <>
            {modalBodyCollection.items.map((item) => {
              const typename = item.__typename;

              if (!typename) {
                return null;
              }

              const isCfRichText = (
                item: any,
              ): item is CfRichTextSectionUIProps => {
                return "bodyCopy" in item;
              };

              switch (typename) {
                case "RichTextSection":
                  if (isCfRichText(item)) {
                    return (
                      <CfRichTextSectionUI
                        key={generateId(item.internalTitle)}
                        internalTitle={item.internalTitle}
                        alignment={item.alignment}
                        containerWidth={item.containerWidth}
                        backgroundColor={item.backgroundColor}
                        bodyCopy={item.bodyCopy}
                        border={item.border}
                        __typename={item.__typename}
                        nested={true}
                        id={id}
                        lang={lang}
                        preview={preview}
                      />
                    );
                  }
                default:
                  return null;
              }
            })}
          </>
        </ModalContent>
      </>
    </Modal>
  );
};
