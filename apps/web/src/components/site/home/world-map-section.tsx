import type { CountryCode } from "@cosmo/shared";
import { getTranslations } from "next-intl/server";
import { SectionEyebrow } from "@/components/site/section-eyebrow";
import type { Locale } from "@/lib/types";
import { buildWorldMapLayout } from "@/lib/world-map";
import { WorldMapInteractive } from "./world-map-interactive";

const MONGOLIA_REGION = "MN";

interface WorldMapSectionProps {
  countries: CountryCode[];
  locale: Locale;
}

export async function WorldMapSection({
  countries,
  locale,
}: WorldMapSectionProps) {
  const t = await getTranslations("home");
  const displayNames = new Intl.DisplayNames([locale], { type: "region" });
  const countryName = (code: string) => displayNames.of(code) ?? code;
  const collator = new Intl.Collator(locale);
  const alphabeticalCountries = [...countries].sort((first, second) =>
    collator.compare(countryName(first), countryName(second)),
  );
  const layout = buildWorldMapLayout(alphabeticalCountries);

  if (!layout || layout.origins.length === 0) {
    return null;
  }

  const countryNames = Object.fromEntries(
    layout.origins.map(({ code }) => [code, countryName(code)]),
  );

  return (
    <section
      aria-labelledby="world-map-title"
      className="world-map-section overflow-hidden text-white"
    >
      <WorldMapInteractive
        layout={layout}
        countryNames={countryNames}
        mongoliaName={displayNames.of(MONGOLIA_REGION) ?? MONGOLIA_REGION}
      >
        <SectionEyebrow
          as="h2"
          id="world-map-title"
          tone="white"
          size="large"
          hasTrailingDash
        >
          {t("mapTitle")}
        </SectionEyebrow>
      </WorldMapInteractive>
    </section>
  );
}
