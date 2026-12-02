import { getTranslations } from "next-intl/server";
import { POLICY_KEYS } from "@/components/site/careers/policy-keys";
import { PolicyOrbit } from "@/components/site/careers/policy-orbit";
import { Reveal } from "@/components/site/reveal";
import { SectionEyebrow } from "@/components/site/section-eyebrow";

interface HrPolicySectionProps {
  imageUrl: string;
}

export async function HrPolicySection({ imageUrl }: HrPolicySectionProps) {
  const t = await getTranslations("careers.policy");
  const items = POLICY_KEYS.map((key) => ({
    key,
    title: t(`items.${key}.title`),
    text: t(`items.${key}.text`),
  }));

  return (
    <section
      id="hr-policy"
      aria-labelledby="hr-policy-title"
      className="scroll-mt-28 bg-paper py-14 md:py-20 xl:py-24"
    >
      <div className="site-container">
        <Reveal className="text-center">
          <SectionEyebrow
            as="h1"
            id="hr-policy-title"
            size="large"
            hasTrailingDash
          >
            {t("title")}
          </SectionEyebrow>
        </Reveal>

        <PolicyOrbit
          imageUrl={imageUrl}
          imageAlt={t("imageAlt")}
          items={items}
        />
      </div>
    </section>
  );
}
