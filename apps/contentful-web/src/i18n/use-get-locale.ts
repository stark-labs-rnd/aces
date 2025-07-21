import { useEffect, useState } from "react";

import { Locale, Section } from "./types";
import { getLocale } from "./get-locale";

export const useGetLocale = (locale: Locale, section: Section) => {
  const [t, setT] = useState<Record<string, string> | null>(null);
  useEffect(() => {
    getLocale(locale, section).then(setT);
  }, [locale, section]);

  return { t };
};
