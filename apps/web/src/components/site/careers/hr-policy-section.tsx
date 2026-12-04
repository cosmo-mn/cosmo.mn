import { getTranslations } from "next-intl/server";
import Image from "next/image";
import {
  BanknoteIcon,
  BulletPointIcon,
  GraduationIcon,
  GrowthIcon,
  QualityIcon,
} from "@/components/site/brand-icons";
import { Reveal } from "@/components/site/reveal";
import { SectionEyebrow } from "@/components/site/section-eyebrow";
import { imageFrameStyle } from "@/lib/image-frame";

const POLICY_ITEMS = [
  { key: "open", icon: BulletPointIcon },
  { key: "salary", icon: BanknoteIcon },
  { key: "training", icon: GraduationIcon },
  { key: "career", icon: GrowthIcon },
  { key: "stability", icon: QualityIcon },
] as const;

interface HrPolicySectionProps {
  imageUrl: string;
}

export async function HrPolicySection({ imageUrl }: HrPolicySectionProps) {
  const t = await getTranslations("careers.policy");

  return (
    <section
      id="hr-policy"
      aria-labelledby="hr-policy-title"
      className="scroll-mt-28 pt-8 md:pt-14"
    >
      <div className="site-container grid gap-y-8 xl:grid-cols-2 xl:grid-rows-[auto_1fr] xl:gap-x-16 xl:gap-y-10">
        <Reveal className="xl:col-start-1 xl:row-start-1">
          <SectionEyebrow
            as="h1"
            id="hr-policy-title"
            size="large"
            hasTrailingDash
            className="max-sm:[&>span:last-child]:hidden"
          >
            {t("title")}
          </SectionEyebrow>
        </Reveal>

        <Reveal
          from="right"
          delay={0.1}
          className="relative aspect-4/3 overflow-hidden rounded-card bg-surface md:aspect-video xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:aspect-auto xl:min-h-120"
        >
          <Image
            src={imageUrl}
            style={imageFrameStyle(imageUrl)}
            alt={t("imageAlt")}
            fill
            priority
            unoptimized
            sizes="(min-width: 1280px) 50vw, 100vw"
            className="object-cover"
          />
        </Reveal>

        <Reveal delay={0.05} className="xl:col-start-1 xl:row-start-2">
          <ul>
            {POLICY_ITEMS.map(({ key, icon: Icon }) => (
              <li
                key={key}
                className="flex flex-col gap-4 border-t border-rule py-6 last:border-b sm:flex-row md:gap-5"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-control bg-brand-100">
                  <Icon className="h-7 w-8" />
                </span>
                <div className="flex flex-col gap-1.5 pt-0.5">
                  <h2 className="type-h4 font-semibold text-ink">
                    {t(`items.${key}.title`)}
                  </h2>
                  <p className="text-[17px] leading-[1.7] text-pretty! text-ink-2 xl:text-base xl:leading-[1.65]">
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
