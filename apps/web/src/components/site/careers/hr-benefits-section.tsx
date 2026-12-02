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
        <div className="rounded-[32px] bg-brand-100 px-4 pt-8 pb-4 sm:p-8 lg:p-10 xl:p-14">
          <Reveal className="mb-8 flex justify-center px-2 md:mb-12">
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
                  className="flex w-full flex-col items-center justify-center gap-4 px-3 py-7 text-center md:gap-5 md:px-8 md:py-10"
                >
                  <Icon className="size-12 shrink-0 md:size-14" />
                  <h3 className="max-w-75 text-[15px] leading-snug font-medium text-balance text-ink md:text-[17px]">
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
