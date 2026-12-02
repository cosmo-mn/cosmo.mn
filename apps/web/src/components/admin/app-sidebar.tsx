"use client";

import {
  ChevronsUpDown,
  Globe,
  KeyRound,
  LogOut,
  Monitor,
  Moon,
  Sun,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { LogoMark } from "@/components/site/logo-mark";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { initials } from "@/lib/format";
import { useLogout, useMe } from "@/lib/queries/auth";
import { isNavItemActive, NAV_GROUPS } from "./nav";

const SITE_LOCALES = [
  { path: "/mn", label: "Монгол" },
  { path: "/en", label: "English" },
  { path: "/zh", label: "中文" },
];

const THEMES = [
  { value: "light", label: "Цайвар", icon: Sun },
  { value: "dark", label: "Бараан", icon: Moon },
  { value: "system", label: "Компьютерийн тохиргоогоор", icon: Monitor },
];

function SiteMenu() {
  const { isMobile } = useSidebar();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <SidebarMenuButton
            size="lg"
            className="data-popup-open:bg-sidebar-accent"
          />
        }
      >
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand text-white">
          <LogoMark className="w-5" />
        </div>
        <div className="grid flex-1 text-left leading-tight">
          <span className="truncate font-semibold">Cosmo Trade</span>
          <span className="truncate text-xs text-muted-foreground">
            Админ панел
          </span>
        </div>
        <ChevronsUpDown className="ml-auto size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side={isMobile ? "bottom" : "right"}
        align="start"
        className="w-60"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel>Сайтыг шинэ цонхонд нээх</DropdownMenuLabel>
          {SITE_LOCALES.map((locale) => (
            <DropdownMenuItem
              key={locale.path}
              render={
                <a
                  href={locale.path}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              <Globe />
              {locale.label}
              <span className="ml-auto text-xs text-muted-foreground">
                {locale.path}
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SidebarNav() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return (
    <>
      {NAV_GROUPS.map((group) => (
        <SidebarGroup key={group.label}>
          <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {group.items.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    isActive={isNavItemActive(item, pathname)}
                    tooltip={item.title}
                    render={
                      <Link
                        href={item.href}
                        onClick={() => setOpenMobile(false)}
                      />
                    }
                  >
                    <item.icon />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      ))}
    </>
  );
}

function AccountMenu() {
  const router = useRouter();
  const me = useMe();
  const logout = useLogout();
  const { theme, setTheme } = useTheme();
  const { isMobile } = useSidebar();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => router.replace("/admin/login"),
    });
  };

  if (!me.data) {
    return <Skeleton className="h-12 w-full" />;
  }

  const avatar = (
    <Avatar className="size-8 rounded-lg">
      <AvatarFallback className="rounded-lg">
        {initials(me.data.name)}
      </AvatarFallback>
    </Avatar>
  );

  const nameAndEmail = (
    <div className="grid flex-1 text-left text-sm leading-tight">
      <span className="truncate font-medium">{me.data.name}</span>
      <span className="truncate text-xs text-muted-foreground">
        {me.data.email}
      </span>
    </div>
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <SidebarMenuButton
            size="lg"
            className="data-popup-open:bg-sidebar-accent"
          />
        }
      >
        {avatar}
        {nameAndEmail}
        <ChevronsUpDown className="ml-auto size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side={isMobile ? "top" : "right"}
        align="end"
        className="w-72"
      >
        <div className="flex items-center gap-2 px-2 py-1.5">
          {avatar}
          {nameAndEmail}
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Гадаад төрх</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
            {THEMES.map((option) => (
              <DropdownMenuRadioItem key={option.value} value={option.value}>
                <option.icon />
                {option.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href="/admin/admins#password" />}>
          <KeyRound />
          Нууц үг солих
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleLogout} disabled={logout.isPending}>
          <LogOut />
          Гарах
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AppSidebar() {
  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SiteMenu />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarNav />
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <AccountMenu />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
