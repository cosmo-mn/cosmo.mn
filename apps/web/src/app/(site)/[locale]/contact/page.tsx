import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContactDetails } from "@/components/site/contact/contact-details";
import { ContactForm } from "@/components/site/contact/contact-form";
import { LogoMark } from "@/components/site/logo-mark";
import { Reveal } from "@/components/site/reveal";
import { getPageLocale } from "@/i18n/locale";
import {
  fetchDepartments,
  fetchSiteSetting,
  fetchWhatsappContacts,
} from "@/lib/public-api";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

const WIDE_CONTAINER_CLASS = "mx-auto w-full max-w-384 px-4 md:px-6 xl:px-12";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const locale = await getPageLocale(params);
  const t = await getTranslations({ locale });
  const setting = await fetchSiteSetting(locale);

  const description =
    setting?.address && setting.phone
      ? t("seo.contactDescription", {
          address: setting.address.replace(/\s*\n\s*/g, ", "),
          phone: setting.phone,
        })
      : t("contact.description");

  return pageMetadata({
    locale,
    path: "/contact",
    title: t("nav.contact"),
    description,
  });
}

export default async function ContactPage({
  params,
}: PageProps<"/[locale]/contact">) {
  const locale = await getPageLocale(params);
  const t = await getTranslations();
  const [setting, departments, whatsappContacts] = await Promise.all([
    fetchSiteSetting(locale),
    fetchDepartments(locale),
    fetchWhatsappContacts(locale),
  ]);

  return (
    <>
      {setting?.mapEmbedUrl && (
        <div className={cn(WIDE_CONTAINER_CLASS, "pt-8 md:pt-14")}>
          <div className="relative h-72 overflow-hidden rounded-card bg-brand-100 md:h-[clamp(320px,56vh,600px)]">
            <iframe
              src={setting.mapEmbedUrl}
              title={t("contact.mapTitle")}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              className="absolute inset-0 size-full border-0"
            />
          </div>
        </div>
      )}

      <div
        className={cn(
          WIDE_CONTAINER_CLASS,
          setting?.mapEmbedUrl ? "pt-6" : "pt-8 md:pt-14",
        )}
      >
        <Reveal>
          <div className="grid gap-6 xl:grid-cols-2">
            <section
              aria-labelledby="contact-title"
              className="ceo-card relative isolate flex flex-col overflow-hidden rounded-card px-5.5 py-8 text-white [--focus-ring:var(--color-white)] sm:p-10 xl:p-12"
            >
              <LogoMark className="absolute -right-12 -bottom-16 -z-10 w-60 text-white/6 xl:-right-10 xl:-bottom-14 xl:w-75" />
              <h1
                id="contact-title"
                className="type-h3 font-semibold text-balance text-white"
              >
                {t("nav.contact")}
              </h1>
              <div className="mt-7 flex w-full flex-1 flex-col">
                <ContactDetails
                  setting={setting}
                  whatsappContacts={whatsappContacts}
                />
              </div>
            </section>

            <section
              aria-labelledby="contact-form-title"
              className="ceo-card flex flex-col gap-7 rounded-card px-5.5 py-8 text-white [--focus-ring:var(--color-white)] sm:p-10 xl:p-12"
            >
              <h2
                id="contact-form-title"
                className="type-h3 font-semibold text-balance text-white"
              >
                {t("contact.formTitle")}
              </h2>
              <ContactForm departments={departments} />
            </section>
          </div>
        </Reveal>
      </div>
    </>
  );
}
