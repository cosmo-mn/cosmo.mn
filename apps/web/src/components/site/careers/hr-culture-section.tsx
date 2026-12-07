import { getTranslations } from "next-intl/server";
import Image from "next/image";
import {
  CompassIcon,
  NetworkIcon,
  SustainabilityIcon,
} from "@/components/site/brand-icons";
import { Reveal } from "@/components/site/reveal";
import { SectionEyebrow } from "@/components/site/section-eyebrow";
import { imageFrameStyle } from "@/lib/image-frame";

const CULTURE_ITEMS = [
  { key: "team", icon: NetworkIcon },
  { key: "collaboration", icon: CompassIcon },
  { key: "balance", icon: SustainabilityIcon },
] as const;

interface HrCultureSectionProps {
  imageUrl: string;
}

export async function HrCultureSection({ imageUrl }: HrCultureSectionProps) {
  const t = await getTranslations("careers.culture");

  return (
    <section
      id="hr-culture"
      aria-labelledby="hr-culture-title"
      className="scroll-mt-28 pt-20 md:pt-32"
    >
      <div className="site-container grid gap-y-8 xl:grid-cols-2 xl:gap-x-16 xl:gap-y-0">
        <Reveal className="xl:col-start-2 xl:row-start-1">
          <SectionEyebrow
            as="h2"
            id="hr-culture-title"
            size="large"
            hasTrailingDash
          >
            {t("title")}
          </SectionEyebrow>
        </Reveal>

        <Reveal
          from="left"
          className="relative aspect-4/3 overflow-hidden rounded-card bg-surface md:aspect-video xl:col-start-1 xl:row-span-2 xl:row-start-1 xl:aspect-auto xl:min-h-120"
        >
          <Image
            src={imageUrl}
            style={imageFrameStyle(imageUrl)}
            alt={t("imageAlt")}
            fill
            unoptimized
            sizes="(min-width: 1280px) 50vw, 100vw"
            className="object-cover"
          />
        </Reveal>

        <Reveal
          from="right"
          delay={0.1}
          className="xl:col-start-2 xl:row-start-2"
        >
          <ul className="xl:mt-10">
            {CULTURE_ITEMS.map(({ key, icon: Icon }) => (
              <li
                key={key}
                className="flex flex-col gap-4 py-6 first:pt-0 last:pb-0 sm:flex-row md:gap-5"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-control bg-brand-100">
                  <Icon className="h-7 w-8" />
                </span>
                <div className="flex flex-col gap-1.5 pt-0.5">
                  <h3 className="type-h4 font-semibold text-ink">
                    {t(`items.${key}.title`)}
                  </h3>
                  <p className="text-[17px] leading-[1.7] text-pretty! text-ink-2">
                    {t(`items.${key}.text`)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
