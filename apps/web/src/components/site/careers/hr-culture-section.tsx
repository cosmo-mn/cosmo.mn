import { getTranslations } from "next-intl/server";
import Image from "next/image";
import {
  CelebrationIcon,
  CompassIcon,
  NetworkIcon,
  OfficeIcon,
  SustainabilityIcon,
} from "@/components/site/brand-icons";
import { Reveal } from "@/components/site/reveal";
import { SectionEyebrow } from "@/components/site/section-eyebrow";
import { imageFrameStyle } from "@/lib/image-frame";

const CULTURE_ITEMS = [
  { key: "team", icon: NetworkIcon },
  { key: "collaboration", icon: CompassIcon },
  { key: "office", icon: OfficeIcon },
  { key: "balance", icon: SustainabilityIcon },
  { key: "events", icon: CelebrationIcon },
] as const;

const PHOTO_FRAME_CLASS = "relative overflow-hidden rounded-card bg-surface";

interface HrCultureSectionProps {
  imageUrls: [string, string, string];
}

export async function HrCultureSection({ imageUrls }: HrCultureSectionProps) {
  const t = await getTranslations("careers.culture");
  const [mainImageUrl, ...sideImageUrls] = imageUrls;

  return (
    <section
      id="hr-culture"
      aria-labelledby="hr-culture-title"
      className="scroll-mt-28 pt-20 md:pt-32"
    >
      <div className="site-container grid gap-y-8 lg:grid-cols-2 lg:gap-x-16 lg:gap-y-0">
        <Reveal className="lg:col-start-2 lg:row-start-1">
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
          className="grid h-104 grid-cols-2 grid-rows-[1.25fr_1fr] gap-3 sm:h-128 md:gap-4 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:h-auto"
        >
          <div className={`${PHOTO_FRAME_CLASS} col-span-2`}>
            <Image
              src={mainImageUrl}
              style={imageFrameStyle(mainImageUrl)}
              alt={t("imageAlt")}
              fill
              unoptimized
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          {sideImageUrls.map((url, index) => (
            <div key={index} className={PHOTO_FRAME_CLASS}>
              <Image
                src={url}
                style={imageFrameStyle(url)}
                alt={t("photoAlt")}
                fill
                unoptimized
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover"
              />
            </div>
          ))}
        </Reveal>

        <Reveal
          from="right"
          delay={0.1}
          className="lg:col-start-2 lg:row-start-2"
        >
          <ul className="lg:mt-10">
            {CULTURE_ITEMS.map(({ key, icon: Icon }) => (
              <li
                key={key}
                className="flex flex-col gap-4 border-t border-rule py-6 last:border-b sm:flex-row md:gap-5"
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
