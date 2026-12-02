import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/site/reveal";
import { DeliveryTruck } from "@/components/site/home/delivery-truck";

const REASON_KEYS = ["experience", "brands", "network", "products"] as const;

export async function WhyCosmoSection() {
  const t = await getTranslations("about.why");

  return (
    <section
      aria-labelledby="why-title"
      className="relative overflow-hidden bg-white pb-20 md:pb-30"
    >
      <div className="site-container grid gap-10 lg:grid-cols-[5fr_6fr] lg:grid-rows-[auto_1fr] lg:gap-x-24 lg:gap-y-0">
        <Reveal className="max-w-130 lg:col-start-1 lg:row-start-1">
          <h2 id="why-title" className="type-section text-balance text-ink">
            {t("title")}
          </h2>
        </Reveal>

        <ol className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          {REASON_KEYS.map((key, index) => (
            <li
              key={key}
              className="border-b border-rule py-6 first:pt-1 md:py-8 md:first:pt-1"
            >
              <Reveal
                from="right"
                index={index}
                className="grid grid-cols-[44px_1fr] items-center gap-2 md:grid-cols-[64px_1fr]"
              >
                <span
                  aria-hidden
                  className="font-sans text-[38px] leading-none font-normal tracking-[-0.02em] text-brand md:text-[52px]"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="mb-2.5 type-h4 font-semibold text-ink">
                    {t(`reasons.${key}.title`)}
                  </h3>
                  <p className="text-base leading-relaxed text-balance text-ink-2">
                    {t(`reasons.${key}.text`)}
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal
          from="left"
          className="lg:col-start-1 lg:row-start-2 lg:self-center"
        >
          <svg
            viewBox="440 200 480 170"
            aria-hidden
            className="block h-auto w-full max-w-130 [mask-image:linear-gradient(90deg,transparent,black_30%,black_90%,transparent)]"
          >
            <rect
              className="fill-brand-100"
              x="440"
              y="342"
              width="480"
              height="22"
            />
            <line
              className="supply-dash stroke-white"
              x1="440"
              y1="353"
              x2="920"
              y2="353"
              strokeWidth="3"
              strokeDasharray="16 14"
            />
            <g
              className="stroke-brand-300"
              strokeWidth="3"
              strokeLinecap="round"
            >
              <line
                className="supply-whoosh"
                x1="560"
                y1="240"
                x2="586"
                y2="240"
              />
              <line
                className="supply-whoosh"
                x1="548"
                y1="264"
                x2="584"
                y2="264"
              />
              <line
                className="supply-whoosh"
                x1="562"
                y1="288"
                x2="588"
                y2="288"
              />
            </g>
            <DeliveryTruck />
          </svg>
        </Reveal>
      </div>
    </section>
  );
}
