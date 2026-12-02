import type { CfBaseComponent } from "@aces/types";
import { generateId } from "@aces/utils";
import { componentSpacing } from "@aces/theme";
import { Box, Col, Container, FlexBox, H2, Row, Slider, SliderBtn } from "@aces/ui";

import { CfQuote, type CfQuoteProps } from "../cf-quote/render";

export type TestimonialsLayout = "Carousel" | "Grid" | "Single";

export interface CfTestimonialsProps extends CfBaseComponent {
  headline?: string;
  layout?: TestimonialsLayout | null;
  quotes: CfQuoteProps[];
}

/** 🔷 Testimonials: presents 🌐 Quotes (each linked to a 🌐 Person). */
export const CfTestimonials = ({
  internalTitle,
  headline,
  layout,
  quotes = [],
  __typename,
  id,
  lang,
  preview,
}: CfTestimonialsProps) => {
  const sliderId = `${generateId(internalTitle)}-slider`;
  const items = quotes.filter(Boolean);
  const mode: TestimonialsLayout = layout ?? "Carousel";
  const card = (q: CfQuoteProps, variant: "card" | "block" = "card") => (
    <CfQuote {...q} variant={variant} nested id={q.sys?.id ?? ""} lang={lang} preview={preview} />
  );

  return (
    <Box
      id={generateId(internalTitle)}
      data-component={__typename}
      data-entry={id}
      marginY={{ xs: componentSpacing.xs, md: componentSpacing.md }}
    >
      <Container>
        <FlexBox justifyContent={"space-between"} alignItems={"center"} paddingBottom={5}>
          {headline && <H2>{headline}</H2>}
          {mode === "Carousel" && items.length > 1 && (
            <FlexBox>
              <SliderBtn id={sliderId} direction="prev" />
              <SliderBtn id={sliderId} direction="next" />
            </FlexBox>
          )}
        </FlexBox>

        {mode === "Single" && items[0] && card(items[0], "block")}

        {mode === "Grid" && (
          <Row spacing={4}>
            {items.map((q, i) => (
              <Col key={q.sys?.id ?? i} size={{ xs: 12, md: 6, lg: 4 }}>
                {card(q)}
              </Col>
            ))}
          </Row>
        )}

        {mode === "Carousel" && (
          <Slider id={sliderId} slidesPerView={{ xs: 1, sm: 1, md: 3, lg: 3, xl: 3 }} loop offsetSlideBoxShadow>
            {items.map((q, i) => (
              <Box key={q.sys?.id ?? i}>{card(q)}</Box>
            ))}
          </Slider>
        )}
      </Container>
    </Box>
  );
};
