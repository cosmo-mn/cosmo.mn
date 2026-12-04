import { getTranslations } from "next-intl/server";
import {
  BusIcon,
  CalendarCheckIcon,
  FuelIcon,
  GiftIcon,
  GrowthIcon,
  HealthIcon,
  PhoneIcon,
  SoupIcon,
  TrophyIcon,
} from "@/components/site/brand-icons";
import { Reveal } from "@/components/site/reveal";
import { SectionEyebrow } from "@/components/site/section-eyebrow";

const BENEFITS = [
  { key: "holidays", icon: GiftIcon },
  { key: "longService", icon: TrophyIcon },
  { key: "grade", icon: GrowthIcon },
  { key: "paidLeave", icon: CalendarCheckIcon },
  { key: "phone", icon: PhoneIcon },
  { key: "transport", icon: BusIcon },
  { key: "meals", icon: SoupIcon },
  { key: "fuel", icon: FuelIcon },
  { key: "health", icon: HealthIcon },
] as const;

export async function HrBenefitsSection() {
  const t = await getTranslations("careers.benefits");

  return (
    <section aria-labelledby="hr-benefits-title" className="pt-20 md:pt-32">
      <div className="site-container">
        <div className="mx-auto max-w-5xl rounded-[32px] bg-brand-100 px-4 pt-7 pb-4 sm:px-6 sm:pt-8 sm:pb-6 lg:px-10 lg:py-9">
          <Reveal className="mb-6 flex justify-center px-2 md:mb-8">
            <SectionEyebrow
              as="h2"
              id="hr-benefits-title"
              size="large"
              hasTrailingDash
              className="text-center text-balance max-sm:[&>span]:hidden"
            >
              {t("title")}
            </SectionEyebrow>
          </Reveal>

          <ul className="grid auto-rows-fr grid-cols-2 gap-0.5 bg-white sm:grid-cols-3">
            {BENEFITS.map(({ key, icon: Icon }, index) => (
              <li
                key={key}
                className="flex bg-brand-100 last:col-span-2 sm:last:col-span-1"
              >
                <Reveal
                  index={index}
                  className="flex w-full flex-col items-center justify-center gap-3 px-3 py-5 text-center md:px-6 md:py-6"
                >
                  <Icon className="size-10 shrink-0 md:size-11" />
                  <h3 className="max-w-75 text-[15px] leading-snug font-medium text-balance text-ink md:text-base">
                    {t(`items.${key}`)}
                  </h3>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
