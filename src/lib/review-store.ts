/**
 * Shared, live store for public reviews and feedback in Firestore.
 *
 * Collections (top level, readable by everyone, written only by signed-in users):
 *   reviews       → venue reviews (crafts & food spots)        — src/lib/reviews.ts
 *   placeReviews  → reviews of destinations                     — src/lib/feedback.ts
 *   feedback      → general "how was ExploreJO" feedback        — src/lib/feedback.ts
 *
 * Reads are synchronous from an in-memory cache that a Firestore listener keeps
 * up to date, so existing call sites keep their simple `list…()` API.
 * Components call `useReviewStore()` to re-render when new reviews arrive.
 */
import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
} from "firebase/firestore";

import { auth, db, firebaseEnabled } from "@/lib/firebase";

export type ReviewKind = "reviews" | "placeReviews" | "feedback";

type Row = Record<string, unknown> & { id: string; createdAt: number; userId?: string };

const cache: Record<ReviewKind, Row[]> = { reviews: [], placeReviews: [], feedback: [] };
const started = new Set<ReviewKind>();
const listeners = new Set<() => void>();
let version = 0;

function emit() {
  version += 1;
  listeners.forEach((l) => l());
}

/** True when reviews are shared through Firebase (otherwise they stay on this device). */
export const reviewsInCloud = firebaseEnabled;

function startLive(kind: ReviewKind) {
  if (!firebaseEnabled || typeof window === "undefined" || started.has(kind)) return;
  started.add(kind);
  const q = query(collection(db(), kind), orderBy("createdAt", "desc"), limit(500));
  onSnapshot(
    q,
    (snap) => {
      cache[kind] = snap.docs.map((d) => ({ ...d.data(), id: d.id }) as Row);
      emit();
    },
    (err) => {
      console.error(`[reviews] live ${kind} failed`, err);
      started.delete(kind);
    },
  );
}

/** Rows of one kind, newest first (empty until the first snapshot arrives). */
export function cloudRows<T>(kind: ReviewKind): T[] {
  startLive(kind);
  return cache[kind] as unknown as T[];
}

export class LoginRequiredError extends Error {
  constructor() {
    super("login_required");
  }
}

export function currentUid(): string | null {
  if (!firebaseEnabled || typeof window === "undefined") return null;
  return auth().currentUser?.uid ?? null;
}

/** Firestore rejects `undefined`; a JSON round-trip drops those fields. */
function clean<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

export async function cloudAdd<T extends Record<string, unknown>>(
  kind: ReviewKind,
  data: T,
): Promise<T & { id: string; createdAt: number; userId: string }> {
  const uid = currentUid();
  if (!uid) throw new LoginRequiredError();
  const row = { ...clean(data), userId: uid, createdAt: Date.now() };
  const ref = await addDoc(collection(db(), kind), row);
  return { ...row, id: ref.id };
}

export async function cloudRemove(kind: ReviewKind, id: string): Promise<void> {
  await deleteDoc(doc(db(), kind, id));
}

/** Re-render when any review list changes; starts the listeners it needs. */
export function useReviewStore(...kinds: ReviewKind[]): number {
  const [v, setV] = useState(version);
  useEffect(() => {
    kinds.forEach(startLive);
    const l = () => setV(version);
    listeners.add(l);
    l();
    return () => {
      listeners.delete(l);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kinds.join(",")]);
  return v;
}

export function reviewErrorMessage(err: unknown): { en: string; ar: string } {
  if (err instanceof LoginRequiredError) {
    return { en: "Please log in to post a review.", ar: "سجّل دخول عشان تنشر تقييمك." };
  }
  return { en: "Couldn't save your review. Please try again.", ar: "ما قدرنا نحفظ تقييمك، جرب مرة ثانية." };
}
