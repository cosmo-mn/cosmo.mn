import { ArrowRight, BriefcaseBusiness } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ApplicationForm } from "@/components/site/careers/application-form";
import { ApplicationNotice } from "@/components/site/careers/application-notice";
import { LogoMark } from "@/components/site/logo-mark";
import { SectionEyebrow } from "@/components/site/section-eyebrow";
import { siteButtonClass } from "@/components/site/site-button";
import { getPageLocale } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { fetchJob, fetchSiteSetting } from "@/lib/public-api";
import { pageMetadata } from "@/lib/seo";
import { APPLICATION_PATH, JOBS_PATH } from "@/lib/site-links";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/human-resources/anket">): Promise<Metadata> {
  const locale = await getPageLocale(params);
  const t = await getTranslations({ locale });

  return {
    ...pageMetadata({
      locale,
      path: APPLICATION_PATH,
      title: t("careers.form.eyebrow"),
      description: t("careers.form.intro"),
    }),
    robots: { index: false, follow: true },
  };
}

async function findOpenJob(
  jobSlug: unknown,
  locale: Parameters<typeof fetchJob>[1],
) {
  if (typeof jobSlug !== "string" || jobSlug === "") {
    return null;
  }

  return fetchJob(jobSlug, locale);
}

export default async function ApplicationPage({
  params,
  searchParams,
}: PageProps<"/[locale]/human-resources/anket">) {
  const locale = await getPageLocale(params);
  const { job: jobSlug } = await searchParams;
  const t = await getTranslations();
  const [job, setting] = await Promise.all([
    findOpenJob(jobSlug, locale),
    fetchSiteSetting(locale),
  ]);
  const contactPhone = setting?.phone ?? null;

  if (!job) {
    return (
      <>
        <section
          aria-labelledby="anket-unavailable-title"
          className="site-container pt-8 md:pt-14"
        >
          <div className="relative isolate flex flex-col items-center gap-4.5 overflow-hidden rounded-card bg-brand-100 px-6 py-16 text-center md:py-24">
            <LogoMark className="absolute -right-30 -bottom-35 -z-10 w-130 text-brand/7" />
            <span className="flex size-18 items-center justify-center rounded-full bg-white text-brand shadow-[0_12px_30px_-18px_rgb(11_31_51/0.4)]">
              <BriefcaseBusiness className="size-7.5" strokeWidth={1.7} />
            </span>
            <h1
              id="anket-unavailable-title"
              className="mt-1.5 font-display text-[clamp(28px,3.2vw,40px)] leading-[1.15] font-semibold text-balance text-ink"
            >
              {t("careers.form.unavailableTitle")}
            </h1>
            <p className="max-w-135 text-[17px] leading-relaxed text-pretty text-ink-2">
              {t("careers.form.unavailableText")}
            </p>
            <Link
              href={JOBS_PATH}
              className={siteButtonClass("primary", "mt-2 px-7 text-base")}
            >
              {t("careers.jobs.heroButton")}
              <ArrowRight className="size-4.5" />
            </Link>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <section
        aria-labelledby="application-title"
        className="site-container pt-8 md:pt-14"
      >
        <div className="mx-auto grid max-w-220 gap-10">
          <header className="grid gap-4">
            <SectionEyebrow>{t("careers.form.eyebrow")}</SectionEyebrow>
            <h1
              id="application-title"
              className="type-h2 text-balance text-ink"
            >
              {job.title}
            </h1>
          </header>

          <ApplicationNotice contactPhone={contactPhone} />

          <ApplicationForm
            jobSlug={job.slug}
            jobTitle={job.title}
            contactPhone={contactPhone}
          />
        </div>
      </section>
    </>
  );
}
