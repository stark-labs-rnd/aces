import { headers } from "next/headers";

import { getLocale, defaultLocale } from "@aces/i18n";
import { Container, FlexBox, Text } from "@aces/ui";

export default async function Custom404() {
  const headersList = await headers();
  const acceptLang = headersList.get("accept-language");
  const userLang = acceptLang?.split(",")[0] || defaultLocale;

  const t = await getLocale(userLang, "errors");

  return (
    <FlexBox data-slot="not-found" className="flex-1">
      <Container className="flex flex-1">
        <FlexBox className="flex-1 items-center justify-center">
          <Text data-slot="not-found-message">{t.notFound}</Text>
        </FlexBox>
      </Container>
    </FlexBox>
  );
}
