import { defaultLocale } from "@aces/i18n";
import { CfImageProps } from "@aces/types";
import { Box } from "@aces/ui";
import { CfImageUI } from "@aces/cf/lib/cf-image/ui";

export type logoVariant = "fullColorLogo" | "knockoutLogo";

export type LogosType = {
  knockoutLogo: CfImageProps;
  fullColorLogo: CfImageProps;
};

/** Surfaces the header/footer band can sit on (see src/styles/base.css). */
export type ShellSurface = "page" | "alt" | "inverse" | "accent" | "overlay";

/** Full-color logo on light surfaces, knockout on dark/brand/image ones. */
export const logoVariantFor = (surface: ShellSurface = "page"): logoVariant =>
  surface === "inverse" || surface === "accent" || surface === "overlay"
    ? "knockoutLogo"
    : "fullColorLogo";

interface LogoProps {
  variant: logoVariant;
  logos: LogosType;
  /** Width via classes (default w-[180px]; replaced when given), e.g. "w-28 lg:w-41". */
  className?: string;
  lang: string;
  preview: boolean;
}

export const Logo = ({
  variant,
  logos,
  className,
  lang = defaultLocale,
  preview = false,
}: LogoProps) => {
  const logo =
    variant === "knockoutLogo" ? logos.knockoutLogo : logos.fullColorLogo;

  return (
    <Box
      data-slot="logo"
      data-variant={variant}
      className={className ?? "w-[180px]"}
    >
      <CfImageUI
        id={logo.sys?.id || ""}
        internalTitle={logo.internalTitle}
        nested={true}
        responsive={true}
        image={logo.image}
        altText={logo.altText}
        lang={lang}
        preview={preview}
        __typename={logo.__typename}
      />
    </Box>
  );
};
