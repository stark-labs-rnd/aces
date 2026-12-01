"use client";

import { type Locale } from "@aces/i18n";
import { CfBaseComponent, Size } from "@aces/types";
import { DropDownMenu, MenuItem, SubMenu } from "@aces/ui";
import { CfLink } from "@aces/cf/lib/cf-link/render";

import { CfDropDownMenuType, CfMenuItemType } from ".";
import { useOptimizedNestedList } from "@aces/optimization/nested";
import { palette } from "@aces/theme";

export interface DropdownMenuProps {
  title: string;
  menu: CfMenuItemType[];
  size?: Size;
  lang?: Locale;
}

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
      <>{title}</>
      <SubMenu position="center">
        {items.map((menuItem) => (
          <MenuItem
            key={menuItem.title}
            size={size}
            noPadding
            style={{
              display: "block",
              width: "100%",
              "&:hover": {
                background: palette.common.white,
                color: palette.primary.main,
              },
            }}
          >
            <CfLink
              link={menuItem.link}
              lang={lang}
              style={{
                display: "block",
                padding: "4px 0px",
              }}
            >
              {menuItem.title}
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

