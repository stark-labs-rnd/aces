import { draftMode } from "next/headers";

import acesConfig from "@aces/config";
import { getAppShell } from "@aces/features";

/**
 * Starter page. Replace it with your own "/" (or delete it and add a page
 * type whose route covers "/"). It reads the Apps entry to show the
 * Contentful connection works.
 */
export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  const { isEnabled } = await draftMode();
  const { appId } = acesConfig.site;
  // The real error, not a guess: a missing Apps entry, a bad token, or a
  // content type the queries reference that isn't in Contentful yet (e.g.
  // after `aces page add --no-model`, until `aces models import`).
  const shell = await getAppShell(appId, isEnabled, lang).catch((error: Error) => error);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 p-8">
      <h1>{acesConfig.site.name}</h1>
      <p>
        {shell instanceof Error
          ? `Couldn't read the Apps entry "${appId}": ${shell.message} (\`aces doctor\` checks the setup).`
          : `Connected to Contentful: the Apps entry "${appId}" has ${shell.navigations.main.length} main navigation item(s).`}
      </p>
      <ul className="flex list-disc flex-col gap-2 pl-6">
        <li>
          <code>pnpm aces page add &quot;Landing Page&quot;</code> adds a page
          type: content type, route and Live Preview.
        </li>
        <li>
          <code>pnpm aces component add &quot;Card&quot;</code> adds a cf
          component.
        </li>
        <li>
          <code>getAppShell()</code> in <code>@aces/features</code> returns
          the Apps entry (logos, navigations) to build your header and footer.
        </li>
      </ul>
    </div>
  );
}
