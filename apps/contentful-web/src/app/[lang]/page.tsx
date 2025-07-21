import type { Metadata } from "next";
import Image from "next/image";
import styles from "../page.module.css";
import { hello, buildMetadata } from "@aces-core/core";
import { getLocale } from "@/i18n/get-locale";

export async function generateMetadata(): Promise<Metadata> {
  // const { isEnabled } = await draftMode();
  // const pageData = await fetchSpecialtyPageData(
  //   SpecialtyPages.Homepage,
  //   isEnabled,
  // );
  // const pageResponse = pageData.pageResponse.data.pageCollection.items[0];

  // if (!pageResponse) {
  //   notFound();
  // }

  // return await buildMetadata(pageResponse.seo, {});
  return await buildMetadata(
    {
      metaTitle: "home",
      metaDescription: "home page description",
    },
    {},
  );
}
export default async function Homepage({ params }: { params: any }) {
  const resolvedParams = await Promise.resolve(params);

  const { lang } = resolvedParams;
  const title = hello("Create Next App");

  const t = await getLocale(lang, "common");

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <h1>{title}</h1>
        <h2>{t.by}</h2>
        <Image
          className={styles.logo}
          src="/next.svg"
          alt="Next.js logo"
          width={180}
          height={38}
          priority
        />
        <ol>
          <li>
            Get started by editing <code>src/app/page.tsx</code>.
          </li>
          <li>Save and see your changes instantly.</li>
        </ol>

        <div className={styles.ctas}>
          <a
            className={styles.primary}
            href="https://vercel.com/new?utm_source=create-next-app&utm_medium=appdir-template&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image
              className={styles.logo}
              src="/vercel.svg"
              alt="Vercel logomark"
              width={20}
              height={20}
            />
            Deploy now
          </a>
          <a
            href="https://nextjs.org/docs?utm_source=create-next-app&utm_medium=appdir-template&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.secondary}
          >
            Read our docs
          </a>
        </div>
      </main>
      <footer className={styles.footer}>
        <a
          href="https://nextjs.org/learn?utm_source=create-next-app&utm_medium=appdir-template&utm_campaign=create-next-app"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Image
            aria-hidden
            src="/file.svg"
            alt="File icon"
            width={16}
            height={16}
          />
          Learn
        </a>
        <a
          href="https://vercel.com/templates?framework=next.js&utm_source=create-next-app&utm_medium=appdir-template&utm_campaign=create-next-app"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Image
            aria-hidden
            src="/window.svg"
            alt="Window icon"
            width={16}
            height={16}
          />
          Examples
        </a>
        <a
          href="https://nextjs.org?utm_source=create-next-app&utm_medium=appdir-template&utm_campaign=create-next-app"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Image
            aria-hidden
            src="/globe.svg"
            alt="Globe icon"
            width={16}
            height={16}
          />
          Go to nextjs.org →
        </a>
      </footer>
    </div>
  );
}
