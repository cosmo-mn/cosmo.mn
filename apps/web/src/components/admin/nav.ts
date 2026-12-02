import {
  House,
  Info,
  Mail,
  Newspaper,
  Tags,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  title: string;
  href: string;
  sitePath: string;
  icon: LucideIcon;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const ADMIN_HOME_PATH = "/admin/home";

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Сайтын хуудсууд",
    items: [
      {
        title: "Нүүр хуудас",
        href: ADMIN_HOME_PATH,
        sitePath: "",
        icon: House,
      },
      {
        title: "Бидний тухай",
        href: "/admin/about",
        sitePath: "/about",
        icon: Info,
      },
      {
        title: "Брэндүүд",
        href: "/admin/brands",
        sitePath: "/brands",
        icon: Tags,
      },
      {
        title: "Хүний нөөц",
        href: "/admin/human-resources",
        sitePath: "/human-resources",
        icon: Users,
      },
      {
        title: "Медиа",
        href: "/admin/news",
        sitePath: "/media",
        icon: Newspaper,
      },
      {
        title: "Холбоо барих",
        href: "/admin/contact",
        sitePath: "/contact",
        icon: Mail,
      },
    ],
  },
  {
    label: "Ерөнхий",
    items: [
      {
        title: "Админууд",
        href: "/admin/admins",
        sitePath: "",
        icon: UserCog,
      },
    ],
  },
];

export function isNavItemActive(item: NavItem, pathname: string) {
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function findActiveNav(pathname: string) {
  for (const group of NAV_GROUPS) {
    const item = group.items.find((groupItem) =>
      isNavItemActive(groupItem, pathname),
    );

    if (item) {
      return { group, item };
    }
  }

  return null;
}
