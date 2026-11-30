"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";

import type { CustomCssProps } from "@aces/types";

import { cn, renderSx } from "./system";

/*
 * CSS-transition replacements for MUI Collapse / Fade / Grow / Slide / Zoom.
 * Same prop names (`in`, `timeout`, `mountOnEnter`, `unmountOnExit`).
 */

type Timeout = number | "auto" | { enter?: number; exit?: number };

interface TransitionBaseProps {
  in?: boolean;
  timeout?: Timeout;
  mountOnEnter?: boolean;
  unmountOnExit?: boolean;
  appear?: boolean;
  className?: string;
  style?: CustomCssProps | React.CSSProperties;
  children?: React.ReactNode;
}

const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

const duration = (timeout: Timeout | undefined, phase: "enter" | "exit") => {
  if (timeout === undefined || timeout === "auto") return 300;
  if (typeof timeout === "number") return timeout;
  return timeout[phase] ?? 300;
};

type Phase = "exited" | "entering" | "entered" | "exiting";

/** Drives mount/visibility state for a CSS transition. */
const useTransitionPhase = (
  inProp: boolean,
  timeout: Timeout | undefined,
  mountOnEnter?: boolean,
  unmountOnExit?: boolean,
) => {
  const [phase, setPhase] = useState<Phase>(inProp ? "entered" : "exited");
  const [mounted, setMounted] = useState(inProp || !mountOnEnter);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    clearTimeout(timer.current);
    if (inProp) {
      setMounted(true);
      // Next frame so the "exited" styles paint before transitioning.
      const raf = requestAnimationFrame(() => {
        setPhase("entering");
        timer.current = setTimeout(
          () => setPhase("entered"),
          duration(timeout, "enter"),
        );
      });
      return () => cancelAnimationFrame(raf);
    }
    setPhase((p) => (p === "exited" ? p : "exiting"));
    timer.current = setTimeout(
      () => {
        setPhase("exited");
        if (unmountOnExit) setMounted(false);
      },
      duration(timeout, "exit"),
    );
    return () => clearTimeout(timer.current);
  }, [inProp, timeout, unmountOnExit]);

  const visible = phase === "entering" || phase === "entered";
  return { phase, mounted, visible };
};

const styleProps = (style: TransitionBaseProps["style"]) => renderSx(style);

/** Generic opacity/transform transition wrapper. */
const makeTransition = (
  name: string,
  hidden: (props: { direction?: string }) => React.CSSProperties,
) => {
  const Component = ({
    in: inProp = false,
    timeout = 250,
    mountOnEnter,
    unmountOnExit,
    className,
    style,
    children,
    direction,
  }: TransitionBaseProps & {
    direction?: "up" | "down" | "left" | "right";
  }) => {
    const { mounted, visible, phase } = useTransitionPhase(
      inProp,
      timeout,
      mountOnEnter,
      unmountOnExit,
    );
    const { className: sxClass, styles } = styleProps(style);
    if (!mounted) return null;
    const ms = duration(timeout, visible ? "enter" : "exit");
    return (
      <>
        {styles}
        <div
          className={cn(sxClass, className)}
          style={{
            transition: `opacity ${ms}ms ease, transform ${ms}ms cubic-bezier(0, 0, 0.2, 1)`,
            ...(visible ? {} : hidden({ direction })),
            visibility: phase === "exited" && !inProp ? "hidden" : undefined,
          }}
        >
          {children}
        </div>
      </>
    );
  };
  Component.displayName = name;
  return Component;
};

export const Fade = makeTransition("Fade", () => ({ opacity: 0 }));

export const Grow = makeTransition("Grow", () => ({
  opacity: 0,
  transform: "scale(0.75, 0.5625)",
}));

export const Zoom = makeTransition("Zoom", () => ({ transform: "scale(0)" }));

const slideOffset: Record<string, string> = {
  up: "translateY(100%)",
  down: "translateY(-100%)",
  left: "translateX(100%)",
  right: "translateX(-100%)",
};

export const Slide = makeTransition("Slide", ({ direction = "up" }) => ({
  transform: slideOffset[direction] ?? slideOffset.up,
}));

interface CollapseProps extends TransitionBaseProps {
  collapsedSize?: number | string;
}

/** Height transition (MUI Collapse). `timeout="auto"` scales with height. */
export const Collapse = ({
  in: inProp = false,
  timeout = 300,
  mountOnEnter,
  unmountOnExit,
  collapsedSize = 0,
  className,
  style,
  children,
}: CollapseProps) => {
  const { mounted, visible, phase } = useTransitionPhase(
    inProp,
    timeout === "auto" ? 300 : timeout,
    mountOnEnter,
    unmountOnExit,
  );
  const inner = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<string>(
    inProp
      ? "auto"
      : typeof collapsedSize === "number"
        ? `${collapsedSize}px`
        : collapsedSize,
  );
  const collapsed =
    typeof collapsedSize === "number" ? `${collapsedSize}px` : collapsedSize;

  useIsoLayoutEffect(() => {
    const el = inner.current;
    const full = el ? `${el.scrollHeight}px` : "auto";
    if (phase === "entering") setHeight(full);
    else if (phase === "entered") setHeight("auto");
    else if (phase === "exiting") {
      // From auto -> measured px -> collapsed, so the transition runs.
      setHeight(full);
      requestAnimationFrame(() => setHeight(collapsed));
    } else setHeight(collapsed);
  }, [phase, collapsed]);

  const ms =
    timeout === "auto"
      ? autoDuration(inner.current?.scrollHeight ?? 0)
      : duration(timeout, visible ? "enter" : "exit");

  const { className: sxClass, styles } = styleProps(style);
  if (!mounted) return null;

  return (
    <>
      {styles}
      <div
        className={cn("overflow-hidden", sxClass, className)}
        style={{
          height,
          transition: `height ${ms}ms cubic-bezier(0.4, 0, 0.2, 1)`,
          visibility:
            phase === "exited" && !inProp && collapsed === "0px"
              ? "hidden"
              : undefined,
        }}
      >
        <div ref={inner}>{children}</div>
      </div>
    </>
  );
};

/** MUI's height-based duration for timeout="auto". */
const autoDuration = (height: number) => {
  if (!height) return 0;
  const constant = height / 36;
  return Math.round((4 + 15 * constant ** 0.25 + constant / 5) * 10);
};
