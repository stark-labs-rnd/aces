import { ContentfulLivePreview } from "@contentful/live-preview";

import { CfBaseComponent, RouteDirectory } from "@aces/types";
import { currentYear } from "@aces/utils";
import { Container, FlexBox, Link } from "@aces/ui";

import {
  CfMenuItemType,
  FooterNavigation,
  PrivacyNavigation,
} from "../../navigations";
import { Logo, LogosType, logoVariantFor, ShellSurface } from "../logo/render";
import { Socials, SocialsProps } from "../socials/render";

interface FooterProps extends Omit<
  CfBaseComponent,
  "internalTitle" | "__typename"
> {
  logos: LogosType;
  navigations: {
    footerNavigation: CfMenuItemType[];
    privacyNavigation: CfMenuItemType[];
  };
  copyright?: string;
  socials?: SocialsProps;
  /** Surface of the footer band (default "page"); picks the logo variant. */
  surface?: ShellSurface;
  className?: string;
}

/**
 * Site footer: its own band (data-surface), separated from the page by the
 * skin's top border. Hooks: site-footer, site-footer-logo, site-footer-nav,
 * site-footer-bottom, site-footer-copyright, site-footer-socials.
 */
export const Footer = ({
  logos,
  navigations,
  copyright,
  socials,
  surface = "page",
  className,
  id,
  preview,
  lang,
}: FooterProps) => {
  return (
    <FlexBox
      component="footer"
      data-slot="site-footer"
      data-surface={surface}
      className={["w-full py-8 md:py-10", className].filter(Boolean).join(" ")}
    >
      <Container>
        <div className="grid grid-cols-12 items-center">
          <div className="col-span-12 md:col-span-4">
            <FlexBox
              data-slot="site-footer-logo"
              className="mb-4 justify-center md:mb-0 md:justify-start"
            >
              <Link href={RouteDirectory.Homepage}>
                <Logo
                  logos={logos}
                  variant={logoVariantFor(surface)}
                  className="w-[175px] md:w-[190px]"
                  preview={preview}
                  lang={lang}
                />
              </Link>
            </FlexBox>
          </div>
          <div
            data-slot="site-footer-nav"
            className="col-span-12 md:col-span-8"
          >
            <FooterNavigation
              data={navigations.footerNavigation}
              id={id}
              lang={lang}
            />
            <PrivacyNavigation
              data={navigations.privacyNavigation}
              id={id}
              lang={lang}
            />
          </div>
        </div>
        <div
          data-slot="site-footer-bottom"
          className="mt-8 grid grid-cols-12 items-center"
        >
          <p
            data-slot="site-footer-copyright"
            className="order-last col-span-12 mt-4 mb-0 text-center md:order-none md:col-span-3 md:mt-0 md:text-left"
            {...ContentfulLivePreview.getProps({
              entryId: id,
              fieldId: "copyrightText",
              locale: lang,
            })}
          >{`© ${currentYear()} ${copyright ? copyright : ""}`}</p>
          <FlexBox
            data-slot="site-footer-socials"
            className="col-span-12 justify-center md:col-span-9 md:justify-end"
            {...ContentfulLivePreview.getProps({
              entryId: id,
              fieldId: "facebook",
              locale: lang,
            })}
          >
            <Socials
              facebook={socials?.facebook}
              xTwitter={socials?.xTwitter}
              instagram={socials?.instagram}
              linkedin={socials?.linkedin}
              youtube={socials?.youtube}
            />
          </FlexBox>
        </div>
      </Container>
    </FlexBox>
  );
};
