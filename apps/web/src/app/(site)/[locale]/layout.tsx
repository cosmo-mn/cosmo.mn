import type { Metadata } from "next";
import { IBM_Plex_Sans, Noto_Sans_SC, Roboto } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import "../../globals.css";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { getPageLocale } from "@/i18n/locale";
import { routing } from "@/i18n/routing";
import {
  fetchCatalogs,
  fetchSiteSetting,
  fetchWhatsappContacts,
} from "@/lib/public-api";
import { SITE_URL, siteNameFor } from "@/lib/seo";

const roboto = Roboto({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  variable: "--font-sans",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  variable: "--font-plex",
});

const notoSansSc = Noto_Sans_SC({
  variable: "--font-cjk",
  preload: false,
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const locale = await getPageLocale(params);
  const t = await getTranslations({ locale });

  const siteName = siteNameFor(locale);

  return {
    metadataBase: new URL(SITE_URL),
    applicationName: siteName,
    title: { default: t("seo.homeTitle"), template: `%s | ${siteName}` },
    description: t("seo.homeDescription"),
  };
}

export default async function SiteLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const locale = await getPageLocale(params);
  const t = await getTranslations({ locale, namespace: "notFound" });
  const [setting, catalogs, whatsappContacts] = await Promise.all([
    fetchSiteSetting(locale),
    fetchCatalogs(locale),
    fetchWhatsappContacts(locale),
  ]);

  return (
    <html
      lang={locale}
      className={`${roboto.variable} ${ibmPlexSans.variable} ${notoSansSc.variable} h-full antialiased`}
    >
      <body className="site flex min-h-full flex-col bg-white text-ink">
        <noscript>
          <style>
            {
              ".reveal { opacity: 1 !important; translate: none !important; scale: none !important; }"
            }
          </style>
        </noscript>
        <a
          href="#main"
          className="sr-only z-50 bg-brand px-5 py-3 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {t("skipToContent")}
        </a>
        <NextIntlClientProvider>
          <SiteHeader
            facebookUrl={setting?.facebookUrl ?? null}
            whatsappContacts={whatsappContacts}
            catalogs={catalogs}
          />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <SiteFooter locale={locale} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
