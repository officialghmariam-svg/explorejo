import { useCallback, useEffect, useMemo, useState } from "react";

import { useApp } from "@/lib/app-state";
import { myReviewCount } from "@/lib/feedback";
import { useReviewStore } from "@/lib/review-store";
import { loadPart, savePart } from "@/lib/firebase";
import { buildNotifications, readIds, writeReadIds, type AppNotification } from "@/lib/notifications";

/**
 * Derives notifications from the traveller's own ExploreJO data and keeps
 * read/unread state in localStorage.
 */
export function useNotifications() {
  const { activeItinerary, savedItineraries, scans, user } = useApp();
  const live = useReviewStore("feedback", "placeReviews", "reviews");
  const [read, setRead] = useState<string[]>([]);
  const [reviewCount, setReviewCount] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setRead(readIds());
    setHydrated(true);
  }, []);

  // Signed-in users keep read/unread state in Firebase, so it follows them across devices.
  const uid = user?.uid;
  const [cloudLoaded, setCloudLoaded] = useState<string | null>(null);
  useEffect(() => {
    if (!uid) return;
    let alive = true;
    loadPart<{ readIds?: string[] }>(uid, "notifications")
      .then((d) => {
        if (!alive) return;
        if (d?.readIds) {
          setRead((prev) => {
            const merged = Array.from(new Set([...prev, ...d.readIds!])).slice(-200);
            writeReadIds(merged);
            return merged;
          });
        }
        setCloudLoaded(uid);
      })
      .catch(() => alive && setCloudLoaded(uid));
    return () => {
      alive = false;
    };
  }, [uid]);
  useEffect(() => {
    if (!uid || cloudLoaded !== uid) return;
    const id = window.setTimeout(() => {
      savePart(uid, "notifications", { readIds: read.slice(-200) }).catch(() => undefined);
    }, 800);
    return () => window.clearTimeout(id);
  }, [uid, cloudLoaded, read]);

  useEffect(() => {
    setReviewCount(myReviewCount(user?.uid));
  }, [live, user?.uid]);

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
