import { headers } from "next/headers";

import { defaultLocale, getLocale } from "@aces/i18n";

export default async function NotFound() {
  const acceptLang = (await headers()).get("accept-language");
  const userLang = acceptLang?.split(",")[0] || defaultLocale;
  const t = await getLocale(userLang, "errors");

  return (
    <div
      data-slot="not-found"
      className="flex flex-1 items-center justify-center p-8"
    >
      <p data-slot="not-found-message">{t.notFound}</p>
    </div>
  );
}
