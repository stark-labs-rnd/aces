"use client";

import { useEffect, useRef, useState } from "react";
import { Swiper as ReactSwiper, SwiperSlide, SwiperClass } from "swiper/react";
import { Autoplay, Pagination, Navigation, Thumbs } from "swiper/modules";

import { useMediaQuery } from "@aces/hooks";
import { breakpoints } from "@aces/theme";

import { IconButton, type IconButtonProps } from "./icon-button";
import { Icon } from "./icons";
import { cn } from "./system";

/*
 * Swiper carousel. Hooks: slider, slider-button (data-direction).
 * Swiper's own CSS is unlayered, so the skin styles the bullets through
 * Swiper's custom properties (--swiper-pagination-*) on [data-slot="slider"].
 */

interface SliderProps {
  id: string;
  pagination?: boolean;
  autoplay?: boolean;
  speed?: number;
  loop?: boolean;
  slidesPerView?: {
    xs?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
  spaceBetween?: number;
  /** Spacing via classes (mt-6, mb-10). */
  className?: string;
  offsetSlideBoxShadow?: boolean;
  buttonShape?: IconButtonProps["shape"];
  freeMode?: boolean;
  watchSlidesProgress?: boolean;
  setSlideHeightEqual?: boolean;
  slideHeightOffset?: number;
  thumbsSwiper?: SwiperClass;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setThumbsSwiper?: (swiper: any) => void;
  children: React.ReactNode[];
}

interface SliderBtnProps {
  id: string;
  direction: "next" | "prev";
  buttonShape?: IconButtonProps["shape"];
  size?: IconButtonProps["size"];
  tone?: IconButtonProps["tone"];
  variant?: IconButtonProps["variant"];
  className?: string;
}

const slidesPerViewDefault = {
  xs: 1,
  sm: 2,
  md: 3,
  lg: 3,
  xl: 3,
};

const paginationUI = {
  clickable: true,
  renderBullet: (_index: number, className: string) =>
    `<span class="${className}" data-slot="slider-bullet"></span>`,
};

export const Slider = ({
  id,
  pagination,
  autoplay,
  speed = 800,
  loop = false,
  slidesPerView = slidesPerViewDefault,
  spaceBetween = 24,
  className,
  offsetSlideBoxShadow = false,
  freeMode = false,
  watchSlidesProgress = false,
  setSlideHeightEqual = false,
  slideHeightOffset = 0,
  thumbsSwiper,
  setThumbsSwiper,
  children,
  buttonShape: _buttonShape,
  ...props
}: SliderProps) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sliderRef = useRef<any>(null);
  const [slideHeight, setSlideHeight] = useState<number>();
  const { isSmallerThanMd } = useMediaQuery();

  useEffect(() => {
    if (setSlideHeightEqual)
      setSlideHeight(sliderRef.current?.offsetHeight || 0);

    // eslint-disable-next-line
  }, [sliderRef, isSmallerThanMd]);

  return (
    <div data-slot="slider" className={className}>
      <ReactSwiper
        thumbs={{ swiper: thumbsSwiper }}
        modules={[Pagination, Autoplay, Navigation, Thumbs]}
        pagination={pagination ? paginationUI : false}
        autoplay={
          autoplay
            ? {
                delay: 4000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }
            : false
        }
        speed={speed}
        loop={loop}
        slidesPerView={slidesPerView.md}
        spaceBetween={spaceBetween}
        breakpoints={{
          [breakpoints.values.xs]: {
            slidesPerView: slidesPerView.xs,
            spaceBetween: spaceBetween,
          },
          [breakpoints.values.sm]: {
            slidesPerView: slidesPerView.sm,
            spaceBetween: spaceBetween,
          },
          [breakpoints.values.md]: {
            slidesPerView: slidesPerView.md,
            spaceBetween: spaceBetween,
          },
          [breakpoints.values.lg]: {
            slidesPerView: slidesPerView.lg,
            spaceBetween: spaceBetween,
          },
          [breakpoints.values.xl]: {
            slidesPerView: slidesPerView.xl,
            spaceBetween: spaceBetween,
          },
        }}
        // Inline on purpose: Swiper's unlayered CSS sets padding: 0.
        style={{
          padding: offsetSlideBoxShadow ? "0.25rem" : 0,
          paddingBottom: pagination ? "4rem" : "0.5rem",
        }}
        navigation={{
          nextEl: `#${navId(id, "next")}`,
          prevEl: `#${navId(id, "prev")}`,
        }}
        onSwiper={setThumbsSwiper}
        {...props}
        freeMode={freeMode}
        watchSlidesProgress={watchSlidesProgress}
        ref={sliderRef}
      >
        {children.map((child, index) => (
          <SwiperSlide
            key={index}
            // Inline on purpose: overrides Swiper's height: 100%; min-height is measured.
            style={{
              height: "auto",
              minHeight: slideHeight
                ? `${slideHeight - slideHeightOffset - (pagination ? 64 : 8)}px`
                : 0,
            }}
          >
            {child}
          </SwiperSlide>
        ))}
      </ReactSwiper>
    </div>
  );
};

/**
 * Id of a nav button. Swiper finds the buttons by CSS selector, and ids built
 * from entry titles can hold characters a selector can't (an apostrophe in
 * "What They're Saying"), so keep only selector-safe ones.
 */
const navId = (id: string, direction: "next" | "prev") =>
  `slider-${id.replace(/[^A-Za-z0-9_-]/g, "")}-${direction}`;

export const SliderBtn = ({
  id,
  direction,
  buttonShape,
  size,
  tone,
  variant,
  className,
}: SliderBtnProps) => (
  <div data-slot="slider-button" data-direction={direction}>
    <IconButton
      id={navId(id, direction)}
      shape={buttonShape}
      aria-label={direction === "next" ? "next" : "previous"}
      size={size}
      tone={tone}
      variant={variant}
      className={cn(className)}
    >
      {direction === "next" ? (
        <Icon icon="ChevronRight" />
      ) : (
        <Icon icon="ChevronLeft" />
      )}
    </IconButton>
  </div>
);
