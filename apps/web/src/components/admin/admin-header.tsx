"use client";

import { ArrowUpRight, ChevronRight } from "lucide-react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { findActiveNav } from "./nav";

const SITE_LOCALE_PATH = "/mn";

export function AdminHeader() {
  const pathname = usePathname();
  const active = findActiveNav(pathname);

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-1 h-4" />
      {active && (
        <nav
          aria-label="Хаана байна"
          className="flex min-w-0 items-center gap-1.5 text-sm"
        >
          <span className="truncate text-muted-foreground max-sm:hidden">
            {active.group.label}
          </span>
          <ChevronRight
            aria-hidden
            className="size-3.5 text-muted-foreground max-sm:hidden"
          />
          <span className="truncate font-medium">{active.item.title}</span>
        </nav>
      )}
      <Button
        variant="outline"
        size="sm"
        className="ml-auto"
        nativeButton={false}
        render={
          <a
            href={`${SITE_LOCALE_PATH}${active?.item.sitePath ?? ""}`}
            target="_blank"
            rel="noopener noreferrer"
          />
        }
      >
        Сайтыг харах
        <ArrowUpRight />
      </Button>
    </header>
  );
}
