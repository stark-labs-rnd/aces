"use client";

import { useState, useEffect } from "react";

import { useUIState } from "@aces/store";
import { Icon, IconButton } from "@aces/ui";

export interface MobileNavigationsButtonProps {
  /** action: the action color; inherit: text color (default); muted. */
  tone?: "action" | "inherit" | "muted";
  defaultState?: "Close" | "Menu";
  noToggle?: boolean;
}

export const MobileNavigationsButton = ({
  tone = "inherit",
  defaultState = "Menu",
  noToggle = false,
}: MobileNavigationsButtonProps) => {
  const {
    mobileMenuOpen,
    mobileMenuSlide,
    setMobileMenuOpen,
    setMobileMenuSlide,
  } = useUIState();
  const [icon, setIcon] = useState(defaultState);
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    if (!hasInteracted || noToggle) return;

    const timeout = setTimeout(() => {
      setIcon(mobileMenuOpen ? "Close" : "Menu");
    }, 80);

    return () => clearTimeout(timeout);
  }, [mobileMenuOpen, hasInteracted, noToggle]);

  const handleDrawerToggle = () => {
    setMobileMenuOpen(!mobileMenuOpen);
    setMobileMenuSlide(mobileMenuOpen === false ? false : mobileMenuSlide);
    setHasInteracted(true);
  };

  return (
    <IconButton
      variant="standard"
      aria-expanded={mobileMenuOpen}
      aria-label={icon === "Close" ? "close menu" : "open menu"}
      tone={tone === "action" ? "action" : "inherit"}
      className={tone === "muted" ? "text-muted" : undefined}
      onClick={handleDrawerToggle}
    >
      <Icon icon={icon} />
    </IconButton>
  );
};
