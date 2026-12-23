import {
  BarChart3,
  Bell,
  Briefcase,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  ClipboardList,
  LayoutDashboard,
  ListChecks,
  MessageSquareText,
  Settings,
  Sparkles,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Extra words the command palette should match on. */
  keywords?: string;
};

export type NavSection = {
  id: string;
  label: string;
  items: NavItem[];
};

/** Single source of truth for admin navigation (sidebar + command palette). */
export const adminNavSections: NavSection[] = [
  {
    id: "overview",
    label: "نمای کلی",
    items: [
      { href: "/admin", label: "داشبورد", icon: LayoutDashboard, keywords: "dashboard خانه" },
    ],
  },
  {
    id: "operations",
    label: "عملیات",
    items: [
      {
        href: "/admin/appointments",
        label: "نوبت‌ها",
        icon: CalendarDays,
        keywords: "تقویم رزرو",
      },
      {
        href: "/admin/tasks",
        label: "وظایف روزانه",
        icon: ListChecks,
        keywords: "وظیفه کارشناس ارسال تسک",
      },
      {
        href: "/admin/visits",
        label: "خدمات انجام‌شده",
        icon: ClipboardList,
        keywords: "ویزیت خدمات هزینه مصرفی مواد",
      },
      {
        href: "/admin/scheduling",
        label: "برنامه کاری",
        icon: CalendarClock,
        keywords: "ساعات کاری تعطیلات شیفت",
      },
      { href: "/admin/services", label: "سرویس‌ها", icon: Sparkles, keywords: "لاین قیمت" },
    ],
  },
  {
    id: "people",
    label: "افراد",
    items: [
      {
        href: "/admin/personnel",
        label: "پرسنل",
        icon: Briefcase,
        keywords: "منشی اوپراتور دکتر کارشناس فیشیال لاغری ضامن حقوق",
      },
      { href: "/admin/customers", label: "مشتریان", icon: UserRound, keywords: "پرونده مشتری" },
      { href: "/admin/users", label: "کاربران", icon: Users, keywords: "نقش دسترسی" },
    ],
  },
  {
    id: "inbox",
    label: "دریافتی‌ها",
    items: [
      {
        href: "/admin/inbox",
        label: "پیام‌های تماس",
        icon: MessageSquareText,
        keywords: "تماس صندوق پیام contact فرم",
      },
      {
        href: "/admin/inbox/bookings",
        label: "درخواست‌های رزرو",
        icon: CalendarPlus,
        keywords: "رزرو نوبت booking صندوق",
      },
    ],
  },
  {
    id: "system",
    label: "تحلیل و سیستم",
    items: [
      { href: "/admin/reports", label: "گزارش‌ها", icon: BarChart3, keywords: "درآمد آمار" },
      { href: "/admin/notifications", label: "اعلان‌ها", icon: Bell, keywords: "notification زنگ" },
      { href: "/admin/settings", label: "تنظیمات", icon: Settings, keywords: "پیکربندی" },
    ],
  },
];

export const adminNavItems: NavItem[] = adminNavSections.flatMap((section) => section.items);

export function isNavItemActive(pathname: string, href: string): boolean {
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

/** Resolve a breadcrumb trail for a pathname using the nav config. */
export function breadcrumbsForPath(pathname: string): { label: string; href?: string }[] {
  const crumbs: { label: string; href?: string }[] = [{ label: "پنل مدیریت", href: "/admin" }];

  const match = adminNavItems
    .filter((item) => item.href !== "/admin" && pathname.startsWith(item.href))
    .sort((a, b) => b.href.length - a.href.length)[0];

  if (!match) return crumbs;

  crumbs.push({ label: match.label, href: match.href });

  const sub = pathname.slice(match.href.length).split("/").filter(Boolean);
  if (sub.length) {
    const last = sub[sub.length - 1];
    const labels: Record<string, string> = { new: "ایجاد" };
    crumbs.push({ label: labels[last] ?? "ویرایش" });
  }

  return crumbs;
}
