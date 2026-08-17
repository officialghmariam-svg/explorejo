import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  Bus,
  CalendarRange,
  Compass,
  Home,
  Info,
  MessageCircle,
  MessageSquareText,
  ScanLine,
  Settings,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

import { useNotifications } from "@/hooks/useNotifications";
import { useApp } from "@/lib/app-state";

type Item = { to: string; icon: LucideIcon; label: { en: string; ar: string } };
type Group = { label: { en: string; ar: string }; items: Item[] };

export const sidebarGroups: Group[] = [
  {
    label: { en: "Main", ar: "الرئيسي" },
    items: [
      { to: "/", icon: Home, label: { en: "Home", ar: "الرئيسية" } },
      { to: "/explore", icon: Compass, label: { en: "Explore Jordan", ar: "استكشف الأردن" } },
      { to: "/planner", icon: CalendarRange, label: { en: "Trip Planner", ar: "مخطط الرحلات" } },
      { to: "/scan", icon: ScanLine, label: { en: "Smart Scan", ar: "المسح الذكي" } },
      { to: "/transit", icon: Bus, label: { en: "Transit", ar: "التنقل والباصات" } },
      { to: "/assistant", icon: MessageSquareText, label: { en: "AI Travel Guide", ar: "المرشد الذكي" } },
    ],
  },
  {
    label: { en: "Travel & Safety", ar: "السفر والسلامة" },
    items: [
      { to: "/safety", icon: ShieldCheck, label: { en: "Safety & Emergency", ar: "السلامة والطوارئ" } },
      { to: "/notifications", icon: Bell, label: { en: "Notifications", ar: "الإشعارات" } },
      { to: "/feedback", icon: MessageCircle, label: { en: "Feedback & Reviews", ar: "الملاحظات والتقييمات" } },
    ],
  },
  {
    label: { en: "More", ar: "المزيد" },
    items: [
      { to: "/about", icon: Info, label: { en: "About Us", ar: "من نحن" } },
      { to: "/profile", icon: Settings, label: { en: "Settings", ar: "الإعدادات" } },
    ],
  },
];

export function SidebarNav({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const { tr } = useApp();
  const { unreadCount } = useNotifications();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (to: string) => (to === "/" ? pathname === "/" : pathname.startsWith(to));

  return (
    <nav className="space-y-5" aria-label={tr({ en: "Sidebar navigation", ar: "قائمة التنقل الجانبية" })}>
      {sidebarGroups.map((group) => (
        <div key={group.label.en} className="space-y-1">
          {!collapsed && (
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              {tr(group.label)}
            </p>
          )}
          <ul className="space-y-1">
            {group.items.map((item) => {
              const active = isActive(item.to);
              const showBadge = item.to === "/notifications" && unreadCount > 0;
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    onClick={onNavigate}
                    title={collapsed ? tr(item.label) : undefined}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                      collapsed ? "justify-center" : ""
                    } ${active ? "bg-secondary text-accent" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"}`}
                  >
                    <span className="relative">
                      <item.icon className="size-[18px] shrink-0" />
                      {showBadge && collapsed && (
                        <span className="absolute -end-1.5 -top-1.5 size-2 rounded-full bg-accent" />
                      )}
                    </span>
                    {!collapsed && <span className="truncate">{tr(item.label)}</span>}
                    {!collapsed && showBadge && (
                      <span className="ms-auto rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-accent-foreground">
                        {unreadCount}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Persistent desktop sidebar; collapses to an icon rail. */
export function AppSidebar({ collapsed }: { collapsed: boolean }) {
  return (
    <aside
      className={`sticky top-[57px] hidden h-[calc(100vh-57px)] shrink-0 overflow-y-auto border-e border-border bg-background/70 px-2 py-4 transition-[width] duration-300 ease-in-out lg:block ${
        collapsed ? "w-[68px]" : "w-60"
      }`}
    >
      <SidebarNav collapsed={collapsed} />
    </aside>
  );
}
