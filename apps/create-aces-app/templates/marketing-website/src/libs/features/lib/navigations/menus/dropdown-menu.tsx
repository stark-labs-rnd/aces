"use client";

import { type Locale } from "@aces/i18n";
import { CfBaseComponent, Size } from "@aces/types";
import { DropDownMenu, MenuItem, SubMenu } from "@aces/ui";
import { CfLink } from "@aces/cf/lib/cf-link/render";

import { CfDropDownMenuType, CfMenuItemType } from ".";
import { useOptimizedNestedList } from "@aces/optimization/nested";

export interface DropdownMenuProps {
  title: string;
  menu: CfMenuItemType[];
  size?: Size;
  lang?: Locale;
}

/**
 * Main navigation dropdown. The li / panel come from @aces/ui DropDownMenu +
 * SubMenu; hooks here: dropdown-menu-trigger, dropdown-menu-link.
 */
export const DropdownMenu = ({
  title,
  menu,
  size,
  lang,
}: DropdownMenuProps) => {
  const items = useOptimizedNestedList(menu);
  if (!menu) return null;

  return (
    <DropDownMenu>
      <span data-slot="dropdown-menu-trigger">{title}</span>
      <SubMenu position="center">
        {items.map((menuItem) => (
          <MenuItem key={menuItem.title} size={size} noPadding>
            <CfLink
              link={menuItem.link}
              lang={lang}
              className="block w-full py-1"
            >
              <span data-slot="dropdown-menu-link">{menuItem.title}</span>
            </CfLink>
          </MenuItem>
        ))}
      </SubMenu>
    </DropDownMenu>
  );
};

export interface MobileMenuItemProps extends Pick<CfBaseComponent, "lang"> {
  item: CfDropDownMenuType;
}
