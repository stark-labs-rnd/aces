import { draftMode } from "next/headers";
import { notFound } from "next/navigation";

import acesConfig from "@aces/config";
import { getAppShell, type AppShellButton, type AppShellLink } from "@aces/features";
import type { CfImageProps } from "@aces/types";
import { resolveLink } from "@aces/utils";

/**
 * Live Preview for the Apps entry (/api/draft/app). None has no header or
 * footer to show it in, so this page lists what the entry holds: logos,
 * navigations, socials and copyright, from the Preview API. Replace it once
 * you build your own chrome from getAppShell(). Reload the preview to see an
 * edit (None ships without the Live Preview SDK).
 */
export default async function DraftApp({ params }: PageProps<"/[lang]/draft/app">) {
  const { isEnabled } = await draftMode();
  if (!isEnabled) notFound();

  const { lang } = await params;
  const { appId } = acesConfig.site;
  const shell = await getAppShell(appId, true, lang).catch((error: Error) => error);

  if (shell instanceof Error) {
    return (
      <div className="mx-auto w-full max-w-3xl p-8">
        <h1>Apps entry &quot;{appId}&quot;</h1>
        <p>Couldn&apos;t load it from the Preview API: {shell.message}</p>
      </div>
    );
  }

  const { logos, navigations, socials, copyrightText } = shell;
  const socialLinks = Object.entries(socials).filter(([, url]) => url);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-8">
      <h1>Apps entry &quot;{appId}&quot;</h1>

      <section className="flex flex-col gap-3">
        <h2>Logos</h2>
        <div className="flex flex-wrap gap-6">
          <Logo label="Full color" image={logos.fullColorLogo} />
          <Logo label="Knockout" image={logos.knockoutLogo} dark />
        </div>
      </section>

      <Navigation title="Main navigation" items={navigations.main} />
      <Navigation title="Secondary navigation" items={navigations.secondary} />
      <Navigation title="Footer navigation" items={navigations.footer} />
      <Navigation title="Privacy navigation" items={navigations.privacy} />

      <section className="flex flex-col gap-3">
        <h2>Socials</h2>
        {socialLinks.length ? (
          <ul className="flex list-disc flex-col gap-1 pl-6">
            {socialLinks.map(([name, url]) => (
              <li key={name}>
                {name}: <a href={url}>{url}</a>
              </li>
            ))}
          </ul>
        ) : (
          <p>None set.</p>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2>Copyright</h2>
        <p>{copyrightText || "Not set."}</p>
      </section>
    </div>
  );
}

const Logo = ({ label, image, dark }: { label: string; image?: CfImageProps; dark?: boolean }) => (
  <figure className="flex flex-col gap-2">
    <div className={`flex h-20 items-center p-3 ${dark ? "bg-black" : "border"}`}>
      {image?.image?.url ? (
        // A plain img: None has no image component; this page is for editors only.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image.image.url} alt={image.altText ?? label} className="max-h-full w-auto" />
      ) : (
        <span>No image</span>
      )}
    </div>
    <figcaption>{label}</figcaption>
  </figure>
);

const Navigation = ({ title, items }: { title: string; items: (AppShellLink | AppShellButton)[] }) => (
  <section className="flex flex-col gap-3">
    <h2>{title}</h2>
    {items.length ? (
      <ul className="flex list-disc flex-col gap-1 pl-6">
        {items.map((item, i) => {
          const { href } = resolveLink(item.link);
          return (
            <li key={item.sys?.id ?? i}>
              {item.title} <code>{href}</code>
              {item.__typename === "Button" ? " (button)" : ""}
            </li>
          );
        })}
      </ul>
    ) : (
      <p>Empty.</p>
    )}
  </section>
);
