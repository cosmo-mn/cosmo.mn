"use client";

import { Menu } from "@base-ui/react/menu";
import { BookOpen, ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { formatBytes } from "@/lib/format";
import type { PublicCatalog } from "@/lib/public-api";
import { cn } from "@/lib/utils";
import { CatalogViewer, useCatalogViewer } from "./catalog/catalog-viewer";
import { LogoMark } from "./logo-mark";

const TRIGGER_TONE_CLASSES = {
  light:
    "text-ink hover:bg-brand-100 hover:text-brand-700 data-popup-open:bg-brand-100 data-popup-open:text-brand-700",
  dark: "text-white/85 hover:bg-white/10 hover:text-white data-popup-open:bg-white/10 data-popup-open:text-white",
} as const;

const DIVIDER_TONE_CLASSES = {
  light: "bg-rule",
  dark: "bg-white/30",
} as const;

const SHELF_COLUMN_CLASSES = {
  1: "grid-cols-[10.5rem]",
  2: "grid-cols-[repeat(2,10.5rem)]",
  3: "grid-cols-[repeat(3,10.5rem)]",
} as const;

function shelfColumns(count: number) {
  if (count <= 3) {
    return count as keyof typeof SHELF_COLUMN_CLASSES;
  }

  return count === 4 ? 2 : 3;
}

interface CatalogMenuProps {
  catalogs: PublicCatalog[];
  tone?: keyof typeof TRIGGER_TONE_CLASSES;
}

export function CatalogMenu({ catalogs, tone = "light" }: CatalogMenuProps) {
  const t = useTranslations("header");
  const viewer = useCatalogViewer();

  if (catalogs.length === 0) {
    return null;
  }

  return (
    <>
      <Menu.Root>
        <Menu.Trigger
          className={cn(
            "group hidden h-10 items-center gap-1.5 rounded-control px-3 text-sm font-semibold transition-colors duration-150 lg:flex",
            TRIGGER_TONE_CLASSES[tone],
          )}
        >
          <BookOpen aria-hidden className="size-4.5 xl:hidden" />
          <span className="max-xl:sr-only">{t("catalogs")}</span>
          <ChevronDown
            aria-hidden
            className="size-3 opacity-70 transition-transform duration-200 ease-(--ease-out) group-data-popup-open:rotate-180"
          />
        </Menu.Trigger>

        <Menu.Portal>
          <Menu.Positioner align="end" sideOffset={8} className="z-50">
            <Menu.Popup className="max-h-[min(40rem,calc(100svh-7rem))] origin-(--transform-origin) overflow-y-auto rounded-[20px] bg-white p-4 shadow-[0_0_0_1px_var(--color-rule),0_28px_64px_-24px_color-mix(in_srgb,var(--color-brand-night)_50%,transparent)] transition-[opacity,scale] duration-150 ease-(--ease-out) outline-none data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0 motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:scale-100">
              <p className="mx-1 mb-3 flex items-baseline justify-between gap-6 text-[13px] text-ink-3">
                <span className="font-display text-base font-semibold text-ink">
                  {t("catalogs")}
                </span>
                PDF
              </p>
              <div
                className={cn(
                  "grid gap-3",
                  SHELF_COLUMN_CLASSES[shelfColumns(catalogs.length)],
                )}
              >
                {catalogs.map((catalog) => (
                  <Menu.Item
                    key={catalog.id}
                    onClick={() => viewer.openCatalog(catalog)}
                    className="ceo-card relative isolate flex aspect-3/4 cursor-pointer flex-col justify-end overflow-hidden rounded-xl p-3.5 text-left text-white shadow-[inset_3px_0_0_rgb(255_255_255/0.16),0_1px_2px_color-mix(in_srgb,var(--color-brand-night)_12%,transparent)] transition-[translate,box-shadow,scale] duration-300 ease-(--ease-drawer) active:scale-[0.98] data-highlighted:-translate-y-1 data-highlighted:shadow-[inset_3px_0_0_rgb(255_255_255/0.16),0_16px_28px_-14px_color-mix(in_srgb,var(--color-brand-night)_55%,transparent)] motion-reduce:data-highlighted:translate-y-0"
                  >
                    <LogoMark className="absolute -top-4.5 -right-6.5 -z-10 w-30 text-white/8" />
                    <LogoMark className="absolute top-3.5 left-3.5 w-5.5 text-white" />
                    <span className="line-clamp-3 font-display text-lg leading-tight font-semibold">
                      {catalog.title}
                    </span>
                    <span className="mt-1 text-xs text-brand-300">
                      PDF · {formatBytes(catalog.fileSize)}
                    </span>
                  </Menu.Item>
                ))}
              </div>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
      <span
        aria-hidden
        className={cn(
          "mx-1.5 hidden h-5 w-px xl:block",
          DIVIDER_TONE_CLASSES[tone],
        )}
      />
      <CatalogViewer
        catalog={viewer.catalog}
        open={viewer.isOpen}
        onOpenChange={viewer.setIsOpen}
      />
    </>
  );
}
