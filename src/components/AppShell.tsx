import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  Bus,
  CalendarRange,
  Compass,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  ScanLine,
  Sun,
  User,
  type LucideIcon,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { AppSidebar, SidebarNav, sidebarGroups } from "@/components/AppSidebar";
import { AuthDialog } from "@/components/AuthDialog";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ChatWidget } from "@/components/ChatWidget";
import { ProfileSheet } from "@/components/ProfileSheet";
import { SiteFooter } from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Logo } from "@/components/Logo";
import { useNotifications } from "@/hooks/useNotifications";
import { useApp } from "@/lib/app-state";


type TabKey = "navExplore" | "navPlanner" | "navScan" | "navTransit";

const tabs: { to: string; icon: LucideIcon; key: TabKey }[] = [
  { to: "/explore", icon: Compass, key: "navExplore" },
  { to: "/planner", icon: CalendarRange, key: "navPlanner" },
  { to: "/scan", icon: ScanLine, key: "navScan" },
  { to: "/transit", icon: Bus, key: "navTransit" },
];

function NotificationsSheet() {
  const { t, tr, dir } = useApp();
  const { notifications, unreadCount, isRead, markRead } = useNotifications();
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative size-9 rounded-full border border-border">
          <Bell className="size-4" />
          {unreadCount > 0 && (
            <span className="absolute -end-1 -top-1 grid min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[10px] font-bold leading-4 text-accent-foreground">
              {unreadCount}
            </span>
          )}
          <span className="sr-only">
            {t("notifications")}
            {unreadCount > 0 ? ` (${unreadCount})` : ""}
          </span>
        </Button>
      </SheetTrigger>
      <SheetContent side={dir === "rtl" ? "left" : "right"} className="w-[86%] max-w-sm overflow-y-auto">
        <SheetHeader className="pb-3">
          <SheetTitle>{t("notifications")}</SheetTitle>
          <SheetDescription>
            {unreadCount > 0
              ? tr({ en: `${unreadCount} unread`, ar: `${unreadCount} غير مقروء` })
              : tr({ en: "You're all caught up", ar: "لا جديد حالياً" })}
          </SheetDescription>
        </SheetHeader>
        <div className="gold-line mb-3 w-full" aria-hidden="true" />
        <ul className="space-y-2 px-4">
          {notifications.length === 0 && (
            <li className="rounded-xl border border-border bg-card p-3 text-sm text-muted-foreground">
              {tr({
                en: "Plan a trip or scan a landmark to get updates.",
                ar: "خطط رحلة أو امسح معلماً لتصلك التحديثات.",
              })}
            </li>
          )}
          {notifications.slice(0, 6).map((n) => (
            <li
              key={n.id}
              className={`rounded-xl border p-3 text-sm ${
                isRead(n.id) ? "border-border bg-card opacity-75" : "border-accent/40 bg-card"
              }`}
            >
              <p className="font-semibold">{tr(n.title)}</p>
              <p className="mt-1 text-xs text-muted-foreground">{tr(n.message)}</p>
              {n.action && (
                <Link
                  to={n.action.to}
                  onClick={() => markRead(n.id)}
                  className="mt-2 inline-block text-xs font-semibold text-accent"
                >
                  {tr(n.action.label)}
                </Link>
              )}
            </li>
          ))}
        </ul>
        <div className="px-4 pb-4">
          <Button asChild variant="outline" className="h-10 w-full rounded-full">
            <Link to="/notifications">{tr({ en: "Open notification center", ar: "افتح مركز الإشعارات" })}</Link>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}


function ProfileButton() {
  const { t, user } = useApp();
  if (!user) {
    return (
      <AuthDialog>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("login")}
          className="size-9 overflow-hidden rounded-full border border-border"
        >
          <User className="size-4" />
          <span className="sr-only">{t("login")}</span>
        </Button>
      </AuthDialog>
    );
  }
  return (
    <ProfileSheet>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t("openProfile")}
        className="size-9 overflow-hidden rounded-full border border-accent/60 bg-accent-gradient text-accent-foreground hover:opacity-90"
      >
        <span className="text-xs font-bold">{user.name.slice(0, 1).toUpperCase()}</span>
        <span className="sr-only">{t("openProfile")}</span>
      </Button>
    </ProfileSheet>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { t, tr, dir, toggleTheme } = useApp();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (to: string) => (to === "/" ? pathname === "/" : pathname.startsWith(to));
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const currentItem = sidebarGroups
    .flatMap((g) => g.items)
    .filter((i) => (i.to === "/" ? pathname === "/" : pathname.startsWith(i.to)))
    .sort((a, b) => b.to.length - a.to.length)[0];
  const currentPageTitle = currentItem ? tr(currentItem.label) : "";


  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-surface-chrome backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-[520px] items-center justify-between gap-2 px-4 py-2.5 md:max-w-3xl lg:max-w-[100rem]">
          <div className="flex items-center gap-1.5">
            <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-9 rounded-full border border-border hover:border-gold-line hover:bg-gold-soft hover:text-accent lg:hidden"
                  aria-label={tr({ en: "Open menu", ar: "افتح القائمة" })}
                  aria-expanded={drawerOpen}
                >
                  <Menu className="size-4" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side={dir === "rtl" ? "right" : "left"}
                className="flex w-[84%] max-w-[300px] flex-col gap-0 overflow-y-auto bg-sidebar p-0"
              >
                <SheetHeader className="px-4 pb-3 pt-4 text-start">
                  <SheetTitle className="flex items-center">
                    <Logo asLink={false} imgClassName="h-[26px] translate-y-0" />
                  </SheetTitle>
                  <SheetDescription className="text-xs">
                    {tr({ en: "More destinations & settings", ar: "المزيد من الصفحات والإعدادات" })}
                  </SheetDescription>
                </SheetHeader>
                <div className="gold-line w-full" aria-hidden="true" />
                <div className="flex-1 overflow-y-auto px-3 py-5">
                  <SidebarNav includePrimary={false} onNavigate={() => setDrawerOpen(false)} />
                </div>
                <div className="gold-line w-full" aria-hidden="true" />
                <div className="px-4 py-3 text-[11px] text-muted-foreground">
                  {tr({
                    en: "Quick tabs below: Explore · Planner · Scan · Transit",
                    ar: "الشريط السفلي: استكشف · المخطط · المسح · المواصلات",
                  })}
                </div>
              </SheetContent>
            </Sheet>
            <Button
              variant="ghost"
              size="icon"
              className="hidden size-9 rounded-full border border-border lg:inline-flex"
              onClick={() => setRailCollapsed((p) => !p)}
              aria-label={tr({ en: "Toggle sidebar", ar: "إظهار/إخفاء الشريط الجانبي" })}
            >
              {railCollapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
            </Button>
            <Logo />
          </div>
          <p className="hidden min-w-0 flex-1 truncate text-center text-sm font-semibold md:block">
            {currentPageTitle}
          </p>

          <div className="flex items-center gap-1.5">
            <LanguageSwitcher compact />
            <Button
              variant="ghost"
              size="icon"
              className="size-9 rounded-full border border-border hover:border-gold-line"
              onClick={toggleTheme}
              aria-label={t("theme")}
            >
              <Sun className="hidden size-4 dark:block" />
              <Moon className="size-4 dark:hidden" />
              <span className="sr-only">{t("theme")}</span>
            </Button>
            <NotificationsSheet />
            <ProfileButton />
          </div>
        </div>
        <div className="gold-line w-full" aria-hidden="true" />
      </header>

      <div className="mx-auto flex w-full max-w-[520px] md:max-w-3xl lg:max-w-[100rem]">
        <AppSidebar collapsed={railCollapsed} />
        <div className="min-w-0 flex-1">
          <main className="mx-auto w-full max-w-[520px] pb-28 md:max-w-3xl lg:max-w-7xl lg:pb-10">
            {children}
          </main>
          <SiteFooter />
        </div>
      </div>



      <ChatWidget />

      <nav
        aria-label={tr({ en: "Primary navigation", ar: "التنقل الرئيسي" })}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface-chrome shadow-nav backdrop-blur-xl lg:hidden"
      >
        <div className="gold-line w-full" aria-hidden="true" />
        <ul className="mx-auto grid w-full max-w-[520px] grid-cols-4 gap-1.5 px-2.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 md:max-w-3xl">
          {tabs.map(({ to, icon: Icon, key }) => {
            const active = isActive(to);
            return (
              <li key={to} className="min-w-0">
                <Link
                  to={to}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-2xl px-1.5 pb-1.5 pt-2.5 text-[11px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    active
                      ? "border border-gold-line bg-gold-soft font-semibold text-accent"
                      : "border border-transparent font-medium text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                  }`}
                >
                  <span
                    className={`absolute top-[4px] h-[2px] w-6 rounded-full bg-accent transition-all duration-200 ${
                      active ? "scale-x-100 opacity-100" : "scale-x-50 opacity-0"
                    }`}
                    aria-hidden="true"
                  />
                  <Icon
                    className="size-[19px] transition-transform duration-200 group-hover:-translate-y-0.5"
                    strokeWidth={active ? 2.2 : 1.75}
                  />
                  <span className="max-w-full truncate leading-tight">{t(key)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
