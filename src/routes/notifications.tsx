import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, BellOff, CheckCheck } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNotifications } from "@/hooks/useNotifications";
import { useApp } from "@/lib/app-state";

export const Route = createFileRoute("/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — ExploreJO Trip Updates" },
      {
        name: "description",
        content:
          "Smart notifications built from your ExploreJO trip: itinerary reminders, budget alerts, safety reviews and feedback requests.",
      },
      { property: "og:title", content: "Notifications — ExploreJO" },
      {
        property: "og:description",
        content: "Context-aware updates about your Jordan trip, itinerary and saved places.",
      },
      { property: "og:url", content: "/notifications" },
    ],
    links: [{ rel: "canonical", href: "/notifications" }],
  }),
  component: NotificationsPage,
});

type Filter = "all" | "unread" | "read";

function NotificationsPage() {
  const { tr, lang } = useApp();
  const { notifications, unreadCount, isRead, markRead, markAllRead } = useNotifications();
  const [filter, setFilter] = useState<Filter>("all");

  const visible = notifications.filter((n) =>
    filter === "all" ? true : filter === "unread" ? !isRead(n.id) : isRead(n.id),
  );

  return (
    <div className="space-y-5 px-5 pb-10 pt-6">
      <div className="glass-panel gold-line-top space-y-3 rounded-3xl p-6">
        <Badge className="bg-accent-gradient text-accent-foreground">
          {tr({ en: "Notifications", ar: "الإشعارات" })}
        </Badge>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <Bell className="size-6 text-accent" aria-hidden="true" />
          {tr({ en: "Your trip updates", ar: "تحديثات رحلتك" })}
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {tr({
            en: "Built only from what you already created in ExploreJO — your itinerary, budget, interests and saved places.",
            ar: "مبنية فقط على ما أنشأته في ExploreJO — برنامجك وميزانيتك واهتماماتك وأماكنك المحفوظة.",
          })}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
            <TabsList>
              <TabsTrigger value="all">{tr({ en: "All", ar: "الكل" })}</TabsTrigger>
              <TabsTrigger value="unread">
                {tr({ en: "Unread", ar: "غير مقروء" })}
                {unreadCount > 0 ? ` (${unreadCount})` : ""}
              </TabsTrigger>
              <TabsTrigger value="read">{tr({ en: "Read", ar: "مقروء" })}</TabsTrigger>
            </TabsList>
          </Tabs>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" className="h-9 gap-2 rounded-full" onClick={markAllRead}>
              <CheckCheck className="size-4" aria-hidden="true" />
              {tr({ en: "Mark all read", ar: "تحديد الكل كمقروء" })}
            </Button>
          )}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="glass-panel flex flex-col items-center gap-2 rounded-2xl p-8 text-center">
          <BellOff className="size-6 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">
            {tr({
              en: "Nothing here yet. Plan a trip or scan a landmark and your updates will appear.",
              ar: "لا يوجد شيء بعد. خطط رحلة أو امسح معلماً وستظهر تحديثاتك هنا.",
            })}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {visible.map((n) => {
            const unread = !isRead(n.id);
            return (
              <li
                key={n.id}
                className={`glass-panel rounded-2xl p-4 ${unread ? "border-gold-line" : "opacity-80"}`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-1.5 size-2 shrink-0 rounded-full ${unread ? "bg-accent" : "bg-muted-foreground/40"}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{tr(n.title)}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{tr(n.message)}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {new Date(n.at).toLocaleDateString(lang === "ar" ? "ar-JO" : "en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {n.action && (
                        <Button asChild size="sm" className="h-9 rounded-full" onClick={() => markRead(n.id)}>
                          <Link to={n.action.to}>{tr(n.action.label)}</Link>
                        </Button>
                      )}
                      {unread && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-9 rounded-full"
                          onClick={() => markRead(n.id)}
                        >
                          {tr({ en: "Mark as read", ar: "تحديد كمقروء" })}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
