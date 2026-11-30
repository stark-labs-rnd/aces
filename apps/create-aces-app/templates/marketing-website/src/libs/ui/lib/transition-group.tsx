import React from "react";

interface TransitionGroupProps {
  children?: React.ReactNode;
}

/**
 * Kept for API compatibility. Children (Fade/Slide/Collapse) manage their own
 * enter/exit transitions, so this is a passthrough.
 */
export const TransitionGroup = ({ children }: TransitionGroupProps) => (
  <>{children}</>
);
