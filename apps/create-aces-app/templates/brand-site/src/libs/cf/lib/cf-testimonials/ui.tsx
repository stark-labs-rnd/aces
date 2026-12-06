import type { CfBaseComponent } from "@aces/types";
import { generateId } from "@aces/utils";
import { Box, Container, FlexBox, H2, Slider, SliderBtn } from "@aces/ui";

import { CfQuoteUI, type CfQuoteUIProps } from "../cf-quote/ui";

export type TestimonialsLayout = "Carousel" | "Grid" | "Single";

export interface CfTestimonialsUIProps extends CfBaseComponent {
  headline?: string;
  layout?: TestimonialsLayout | null;
  quotes: CfQuoteUIProps[];
}

/** 🔷 Testimonials: presents 🌐 Quotes (each linked to a 🌐 Person). */
export const CfTestimonialsUI = ({
  internalTitle,
  headline,
  layout,
  quotes = [],
  __typename,
  id,
  lang,
  preview,
}: CfTestimonialsUIProps) => {
  const sliderId = `${generateId(internalTitle)}-slider`;
  const items = quotes.filter(Boolean);
  const mode: TestimonialsLayout = layout ?? "Carousel";
  const card = (q: CfQuoteUIProps, variant: "card" | "block" = "card") => (
    <CfQuoteUI
      {...q}
      variant={variant}
      nested
      id={q.sys?.id ?? ""}
      lang={lang}
      preview={preview}
    />
  );

  return (
    <Box
      id={generateId(internalTitle)}
      data-component={__typename}
      data-entry={id}
      data-slot="testimonials"
      data-variant={mode.toLowerCase()}
      className="my-4 md:my-8"
    >
      <Container>
        <FlexBox
          data-slot="testimonials-header"
          className="items-center justify-between gap-4 pb-5"
        >
          {headline && (
            <H2 data-slot="testimonials-title" className="min-w-0">
              {headline}
            </H2>
          )}
          {mode === "Carousel" && items.length > 1 && (
            <FlexBox data-slot="testimonials-controls" className="shrink-0">
              <SliderBtn id={sliderId} direction="prev" />
              <SliderBtn id={sliderId} direction="next" />
            </FlexBox>
          )}
        </FlexBox>

        {mode === "Single" && items[0] && card(items[0], "block")}

        {mode === "Grid" && (
          <Box
            data-slot="testimonials-grid"
            className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
          >
            {items.map((q, i) => (
              <Box
                key={q.sys?.id ?? i}
                data-slot="testimonials-item"
                className="min-w-0"
              >
                {card(q)}
              </Box>
            ))}
          </Box>
        )}

        {mode === "Carousel" && (
          <Slider
            id={sliderId}
            slidesPerView={{ xs: 1, sm: 1, md: 3, lg: 3, xl: 3 }}
            loop
            offsetSlideBoxShadow
          >
            {items.map((q, i) => (
              <Box key={q.sys?.id ?? i} data-slot="testimonials-item">
                {card(q)}
              </Box>
            ))}
          </Slider>
        )}
      </Container>
    </Box>
  );
};
