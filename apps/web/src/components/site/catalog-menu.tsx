"use client";

import { Menu } from "@base-ui/react/menu";
import { ArrowRight, BookOpen, ChevronDown, FileText } from "lucide-react";
import { useTranslations } from "next-intl";
import { formatBytes } from "@/lib/format";
import type { PublicCatalog } from "@/lib/public-api";
import { cn } from "@/lib/utils";
import { CatalogViewer, useCatalogViewer } from "./catalog/catalog-viewer";

const TRIGGER_TONE_CLASSES = {
  light:
    "text-ink hover:bg-brand-100 hover:text-brand-700 data-popup-open:bg-brand-100 data-popup-open:text-brand-700",
  dark: "text-white/85 hover:bg-white/10 hover:text-white data-popup-open:bg-white/10 data-popup-open:text-white",
} as const;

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
            "group hidden h-10 items-center gap-2 rounded-control px-3 text-sm font-semibold transition-colors duration-150 lg:flex",
            TRIGGER_TONE_CLASSES[tone],
          )}
        >
          <BookOpen aria-hidden className="size-4.5" />
          <span className="max-xl:sr-only">{t("catalogs")}</span>
          <ChevronDown
            aria-hidden
            className="size-3.5 transition-transform duration-200 ease-(--ease-out) group-data-popup-open:rotate-180"
          />
        </Menu.Trigger>

        <Menu.Portal>
          <Menu.Positioner align="end" sideOffset={8} className="z-50">
            <Menu.Popup className="w-76 origin-(--transform-origin) rounded-[14px] bg-white p-1.5 shadow-[0_0_0_1px_var(--color-rule),0_16px_40px_-16px_color-mix(in_srgb,var(--color-brand-night)_40%,transparent)] transition-[opacity,scale] duration-150 ease-(--ease-out) outline-none data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0 motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:scale-100">
              {catalogs.map((catalog) => (
                <Menu.Item
                  key={catalog.id}
                  onClick={() => viewer.openCatalog(catalog)}
                  className="group/item flex w-full cursor-pointer items-center gap-3 rounded-[10px] px-2.5 py-2.5 text-left text-ink outline-none data-highlighted:bg-brand-100"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-[8px] bg-brand-100 text-brand transition-colors duration-150 group-data-highlighted/item:bg-white">
                    <FileText aria-hidden className="size-5" />
                  </span>
                  <span className="grid min-w-0 flex-1 gap-0.5">
                    <span className="truncate text-sm font-semibold group-data-highlighted/item:text-brand-700">
                      {catalog.title}
                    </span>
                    <span className="text-xs text-ink-3">
                      PDF · {formatBytes(catalog.fileSize)}
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden
                    className="size-4 shrink-0 text-ink-3 transition-[color,translate] duration-150 ease-out group-data-highlighted/item:translate-x-0.5 group-data-highlighted/item:text-brand-700"
                  />
                </Menu.Item>
              ))}
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
      <CatalogViewer
        catalog={viewer.catalog}
        open={viewer.isOpen}
        onOpenChange={viewer.setIsOpen}
      />
    </>
  );
}
