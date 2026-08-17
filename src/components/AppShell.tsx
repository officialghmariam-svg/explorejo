import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  Bus,
  CalendarRange,
  Home,
  Menu,
  MessageSquareText,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  ScanLine,
  ShieldCheck,
  Store,
  Sun,
  User,
  type LucideIcon,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { AppSidebar, SidebarNav, sidebarGroups } from "@/components/AppSidebar";
import { AuthDialog } from "@/components/AuthDialog";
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
import logo from "@/assets/explorejo-logo-clear.png.asset.json";
import { useNotifications } from "@/hooks/useNotifications";
import { useApp } from "@/lib/app-state";


type TabKey = "navHome" | "navPlanner" | "navScan" | "navTransit" | "navExplore" | "navAssistant" | "navSafety";

const tabs: { to: string; icon: LucideIcon; key: TabKey }[] = [
  { to: "/", icon: Home, key: "navHome" },
  { to: "/planner", icon: CalendarRange, key: "navPlanner" },
  { to: "/scan", icon: ScanLine, key: "navScan" },
  { to: "/transit", icon: Bus, key: "navTransit" },
  { to: "/explore", icon: Store, key: "navExplore" },
  { to: "/assistant", icon: MessageSquareText, key: "navAssistant" },
  { to: "/safety", icon: ShieldCheck, key: "navSafety" },
];

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2">
      <img src={logo.url} alt="ExploreJO" className="h-[38px] w-auto object-contain" height={38} />
      <span className="sr-only">ExploreJO</span>
    </Link>
  );
}

function NotificationsSheet() {
  const { t, tr } = useApp();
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
      <SheetContent side="right" className="w-[86%] max-w-sm overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{t("notifications")}</SheetTitle>
          <SheetDescription>
            {unreadCount > 0
              ? tr({ en: `${unreadCount} unread`, ar: `${unreadCount} غير مقروء` })
              : tr({ en: "You're all caught up", ar: "لا جديد حالياً" })}
          </SheetDescription>
        </SheetHeader>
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
  const { t, tr, lang, toggleLang, theme, toggleTheme } = useApp();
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
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-[520px] items-center justify-between gap-2 px-4 py-2.5 md:max-w-3xl lg:max-w-[100rem]">
          <div className="flex items-center gap-1.5">
            <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-9 rounded-full border border-border lg:hidden"
                  aria-label={tr({ en: "Open menu", ar: "افتح القائمة" })}
                >
                  <Menu className="size-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side={lang === "ar" ? "right" : "left"} className="w-[80%] max-w-[280px] overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>ExploreJO</SheetTitle>
                  <SheetDescription>{tr({ en: "Navigation", ar: "التنقل" })}</SheetDescription>
                </SheetHeader>
                <div className="px-2 pb-6">
                  <SidebarNav onNavigate={() => setDrawerOpen(false)} />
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
            <Button
              variant="outline"
              size="sm"
              className="h-9 rounded-full px-3 text-xs font-semibold"
              onClick={toggleLang}
            >
              {lang === "en" ? "ع" : "EN"}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-9 rounded-full border border-border"
              onClick={toggleTheme}
            >
              {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
              <span className="sr-only">{t("theme")}</span>
            </Button>
            <NotificationsSheet />
            <ProfileButton />
          </div>
        </div>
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

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 backdrop-blur-xl lg:hidden">
        <ul className="mx-auto flex w-full max-w-[520px] items-stretch justify-between px-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))] pt-1.5 md:max-w-3xl">
          {tabs.map(({ to, icon: Icon, key }) => {
            const active = isActive(to);
            return (
              <li key={to} className="flex-1">
                <Link
                  to={to}
                  className={`flex flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-medium transition-colors ${
                    active ? "bg-secondary text-accent" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className={`size-[18px] ${active ? "text-accent" : ""}`} />
                  {t(key)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
