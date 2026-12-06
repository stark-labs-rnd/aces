"use client";

import { useUIState } from "@aces/store";
import { Icon, IconButton } from "@aces/ui";

interface GlobalSearchButtonProps {
  /** action: the action color; inherit: the surface's text color. */
  tone?: "action" | "inherit";
  variant?: "standard" | "contained" | "outlined";
}

export const GlobalSearchButton = ({
  tone = "action",
  variant = "contained",
}: GlobalSearchButtonProps) => {
  const { searchOpen, setSearchOpen } = useUIState();

  const handleDrawerToggle = () => {
    setSearchOpen(!searchOpen);
  };

  return (
    <IconButton
      variant={variant}
      data-state={searchOpen ? "open" : "closed"}
      tone={tone}
      onClick={handleDrawerToggle}
    >
      <Icon icon="Search" aria-label="open search" role="img" />
    </IconButton>
  );
};
