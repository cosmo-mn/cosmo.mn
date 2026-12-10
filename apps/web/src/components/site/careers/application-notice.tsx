import { MessageSquareWarning } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { phoneHref } from "@/lib/site-links";

const NOTICE_KEYS = [
  "clear",
  "cyrillic",
  "photo",
  "required",
  "privacy",
  "obligation",
] as const;

interface ApplicationNoticeProps {
  contactPhone: string | null;
}

export async function ApplicationNotice({
  contactPhone,
}: ApplicationNoticeProps) {
  const t = await getTranslations("careers.form.notice");
  const items = NOTICE_KEYS.filter((key) => t.has(key)).map((key) =>
    t.rich(key, {
      mark: (chunks) => (
        <span className="font-bold text-danger">{chunks}</span>
      ),
    }),
  );

  if (contactPhone) {
    items.push(
      t.rich("call", {
        phone: contactPhone,
        link: (chunks) => (
          <a
            href={phoneHref(contactPhone)}
            className="font-medium whitespace-nowrap text-brand-700 underline decoration-brand-300 underline-offset-4 hover:decoration-brand-700"
          >
            {chunks}
          </a>
        ),
      }),
    );
  }

  return (
    <section
      aria-labelledby="anket-notice"
      className="grid gap-4.5 rounded-card bg-white p-6 shadow-[0_0_0_1px_var(--color-brand-200),0_28px_56px_-40px_rgb(11_31_51/0.35)] md:px-8 md:py-7"
    >
      <h2
        id="anket-notice"
        className="type-h4 flex items-center gap-2.5 font-semibold text-ink"
      >
        <MessageSquareWarning
          aria-hidden
          className="size-6 shrink-0 text-brand"
          strokeWidth={1.8}
        />
        {t("title")}
      </h2>
      <ol className="grid gap-3 [counter-reset:notice]">
        {items.map((item, index) => (
          <li
            key={index}
            className="flex gap-3.5 text-[15px] leading-relaxed text-ink-2 [counter-increment:notice] before:mt-px before:flex before:size-6 before:shrink-0 before:items-center before:justify-center before:rounded-full before:bg-brand before:font-display before:text-[13px] before:font-semibold before:text-white before:content-[counter(notice)]"
          >
            <span>{item}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
