import { redirect } from "next/navigation";

import { RouteDirectory, SpecialtyPages } from "../../types/page-types";

export const SpecialtyPageRedirect = (specialtyPage: string) => {
  if (specialtyPage) {
    switch (specialtyPage) {
      case SpecialtyPages.Homepage:
        redirect(RouteDirectory.Homepage);
      case SpecialtyPages.Articles:
        redirect(RouteDirectory.Articles);
      default:
        break;
    }
  }
};
