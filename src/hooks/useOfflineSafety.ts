import { useEffect, useState } from "react";

import {
  emergencyContacts,
  offlineInstructions,
  type EmergencyContact,
  type Bi,
} from "@/lib/safety-data";

const KEY = "explorejo.safety.offline.v1";

type OfflineBundle = {
  savedAt: number;
  contacts: EmergencyContact[];
  instructions: Bi[];
};

/**
 * Keeps the essential emergency information on the device so it stays
 * readable with no connection. Only static, offline-safe data is cached —
 * live services still need internet and say so in the UI.
 */
export function useOfflineSafety() {
  const [online, setOnline] = useState(true);
  const [bundle, setBundle] = useState<OfflineBundle | null>(null);

  useEffect(() => {
    setOnline(navigator.onLine);
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);

    const fresh: OfflineBundle = {
      savedAt: Date.now(),
      contacts: emergencyContacts.filter((c) => c.availableOffline),
      instructions: offlineInstructions,
    };
    try {
      const raw = localStorage.getItem(KEY);
      setBundle(raw ? (JSON.parse(raw) as OfflineBundle) : fresh);
      localStorage.setItem(KEY, JSON.stringify(fresh));
    } catch {
      setBundle(fresh);
    }

    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);

  return {
    online,
    cachedAt: bundle?.savedAt ?? null,
    contacts: bundle?.contacts ?? emergencyContacts.filter((c) => c.availableOffline),
    instructions: bundle?.instructions ?? offlineInstructions,
  };
}
