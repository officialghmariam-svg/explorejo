import { useCallback, useEffect, useMemo, useState } from "react";

import { useApp } from "@/lib/app-state";
import { listGeneralFeedback } from "@/lib/feedback";
import { latestReviews } from "@/lib/reviews";
import { buildNotifications, readIds, writeReadIds, type AppNotification } from "@/lib/notifications";

/**
 * Derives notifications from the traveller's own ExploreJO data and keeps
 * read/unread state in localStorage.
 */
export function useNotifications() {
  const { activeItinerary, savedItineraries, scans } = useApp();
  const [read, setRead] = useState<string[]>([]);
  const [reviewCount, setReviewCount] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setRead(readIds());
    setReviewCount(latestReviews(1).length + listGeneralFeedback().length);
    setHydrated(true);
  }, []);

  const notifications = useMemo<AppNotification[]>(() => {
    if (!hydrated) return [];
    return buildNotifications({ activeItinerary, savedItineraries, scans, reviewCount });
  }, [hydrated, activeItinerary, savedItineraries, scans, reviewCount]);

  const isRead = useCallback((id: string) => read.includes(id), [read]);

  const markRead = useCallback((id: string) => {
    setRead((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      writeReadIds(next);
      return next;
    });
  }, []);

  const markAllRead = useCallback(() => {
    setRead((prev) => {
      const next = Array.from(new Set([...prev, ...notifications.map((n) => n.id)]));
      writeReadIds(next);
      return next;
    });
  }, [notifications]);

  const unreadCount = notifications.filter((n) => !read.includes(n.id)).length;

  return { notifications, unreadCount, isRead, markRead, markAllRead };
}
