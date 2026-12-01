"use client";

import { ArrowRight, FileText, Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Link, usePathname } from "@/i18n/navigation";
import { formatBytes } from "@/lib/format";
import type { PublicCatalog } from "@/lib/public-api";
import { cn } from "@/lib/utils";
import { CatalogViewer, useCatalogViewer } from "./catalog/catalog-viewer";
import { SITE_NAV, isNavItemActive } from "./site-nav";

const TRIGGER_TONE_CLASSES = {
  light: "text-ink hover:bg-brand-100",
  dark: "text-white hover:bg-white/10",
} as const;

interface MobileMenuProps {
  catalogs: PublicCatalog[];
  tone?: keyof typeof TRIGGER_TONE_CLASSES;
}

export function MobileMenu({ catalogs, tone = "light" }: MobileMenuProps) {
  const t = useTranslations();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const viewer = useCatalogViewer();

  const close = () => setIsOpen(false);

  const openCatalog = (catalog: PublicCatalog) => {
    close();
    viewer.openCatalog(catalog);
  };

  return (
    <>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger
          aria-label={t("header.openMenu")}
          className={cn(
            "flex size-11 items-center justify-center transition-colors duration-150 lg:hidden",
            TRIGGER_TONE_CLASSES[tone],
          )}
        >
          <Menu className="size-6" />
        </SheetTrigger>
        <SheetContent
          side="right"
          className="w-full gap-0 rounded-none border-l border-rule bg-white text-ink sm:max-w-sm"
        >
          <SheetHeader className="h-16 justify-center border-b border-rule px-4">
            <SheetTitle className="eyebrow text-ink-3">
              {t("header.menu")}
            </SheetTitle>
          </SheetHeader>

          <nav className="grid">
            {SITE_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={close}
                aria-current={
                  isNavItemActive(item.href, pathname) ? "page" : undefined
                }
                className="border-b border-rule px-4 py-5 text-2xl font-semibold tracking-heading transition-colors duration-150 hover:bg-brand-100 hover:text-brand-700 aria-[current=page]:text-brand-700"
              >
                {t(`nav.${item.key}`)}
              </Link>
            ))}
          </nav>

          {catalogs.length > 0 && (
            <section
              aria-labelledby="mobile-catalogs-title"
              className="px-4 pt-8"
            >
              <h2
                id="mobile-catalogs-title"
                className="eyebrow pb-2 text-ink-3"
              >
                {t("header.catalogs")}
              </h2>
              <ul className="grid">
                {catalogs.map((catalog) => (
                  <li key={catalog.id}>
                    <button
                      type="button"
                      onClick={() => openCatalog(catalog)}
                      className="flex w-full items-center gap-3 border-b border-rule py-4 text-left transition-colors duration-150 hover:text-brand-700"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-[8px] bg-brand-100 text-brand">
                        <FileText aria-hidden className="size-5" />
                      </span>
                      <span className="grid min-w-0 flex-1 gap-0.5">
                        <span className="text-base font-semibold">
                          {catalog.title}
                        </span>
                        <span className="text-xs text-ink-3">
                          PDF · {formatBytes(catalog.fileSize)}
                        </span>
                      </span>
                      <ArrowRight aria-hidden className="size-5 text-ink-3" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </SheetContent>
      </Sheet>
      <CatalogViewer
        catalog={viewer.catalog}
        open={viewer.isOpen}
        onOpenChange={viewer.setIsOpen}
      />
    </>
  );
}
