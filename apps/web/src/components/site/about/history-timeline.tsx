import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/site/reveal";
import type { PublicMilestone } from "@/lib/public-api";
import { ColumnTimeline, RowsTimeline } from "./history-layouts";
import { columnPath, groupByYear, rowsPath } from "./history-path";

function highlight(chunks: React.ReactNode) {
  return <span className="text-brand">{chunks}</span>;
}

interface HistoryTimelineProps {
  milestones: PublicMilestone[];
}

export async function HistoryTimeline({ milestones }: HistoryTimelineProps) {
  const t = await getTranslations("about");
  const years = groupByYear(milestones);

  if (years.length === 0) {
    return null;
  }

  return (
    <section
      id="history"
      aria-labelledby="history-title"
      className="scroll-mt-24 overflow-x-clip pt-14 pb-16 md:pt-20 md:pb-22 lg:pt-24 lg:pb-26"
    >
      <div className="site-container">
        <Reveal className="mb-6 md:text-center lg:mb-9">
          <h2 id="history-title" className="type-section text-balance text-ink">
            {t.rich("historyHeading", { highlight })}
          </h2>
        </Reveal>
        <RowsTimeline path={rowsPath(years)} />
        <ColumnTimeline path={columnPath(years)} />
      </div>
    </section>
  );
}
