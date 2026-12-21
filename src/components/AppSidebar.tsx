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

export type SidebarItem = { to: string; icon: LucideIcon; label: { en: string; ar: string } };
export type SidebarGroup = { label: { en: string; ar: string }; items: SidebarItem[] };

/** The four primary routes shown in the mobile bottom navigation bar. */
export const PRIMARY_NAV_PATHS = new Set(["/explore", "/planner", "/scan", "/transit"]);

export const sidebarGroups: SidebarGroup[] = [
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
  includePrimary = true,
  onNavigate,
}: {
  collapsed?: boolean;
  /** Desktop shows all destinations; mobile drawer omits the 4 bottom-navbar items. */
  includePrimary?: boolean;
  onNavigate?: () => void;
}) {
  const { tr } = useApp();
  const { unreadCount } = useNotifications();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (to: string) => (to === "/" ? pathname === "/" : pathname.startsWith(to));

  const visibleGroups = includePrimary
    ? sidebarGroups
    : sidebarGroups
        .map((group) => ({
          ...group,
          items: group.items.filter((item) => !PRIMARY_NAV_PATHS.has(item.to)),
        }))
        .filter((group) => group.items.length > 0);

  return (
    <nav className="space-y-5" aria-label={tr({ en: "Sidebar navigation", ar: "قائمة التنقل الجانبية" })}>
      {visibleGroups.map((group) => (
        <div key={group.label.en} className="space-y-1.5">
          {!collapsed && (
            <p className="flex items-center gap-2 px-3 pb-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              <span>{tr(group.label)}</span>
              <span className="gold-rule opacity-55" aria-hidden="true" />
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
                    className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      collapsed ? "justify-center" : ""
                    } ${
                      active
                        ? "border border-gold-line bg-gold-soft font-semibold text-accent shadow-card"
                        : "border border-transparent font-medium text-muted-foreground hover:bg-secondary/75 hover:text-foreground"
                    }`}
                  >
                    {active && !collapsed && (
                      <span
                        className="absolute start-0 top-1/2 h-5 w-[2.5px] -translate-y-1/2 rounded-full bg-accent"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative">
                      <item.icon
                        className="size-[18px] shrink-0 transition-transform duration-200 group-hover:scale-105"
                        strokeWidth={active ? 2.2 : 1.75}
                      />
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
      className={`sticky top-[58px] hidden h-[calc(100vh-58px)] shrink-0 overflow-y-auto border-e border-border bg-sidebar/95 px-2.5 py-5 transition-[width] duration-300 ease-in-out lg:block ${
        collapsed ? "w-[70px]" : "w-64"
      }`}
    >
      <SidebarNav collapsed={collapsed} includePrimary />
    </aside>
  );
}
