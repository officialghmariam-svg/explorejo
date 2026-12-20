import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  getAuth,
  EmailAuthProvider,
  GoogleAuthProvider,
  onAuthStateChanged,
  linkWithCredential,
  linkWithPopup,
  signInWithEmailAndPassword,
  signInAnonymously,
  signInWithPopup,
  signOut,
  updateProfile,
  type Auth,
  type User as FirebaseUser,
} from "firebase/auth";
import { doc, getDoc, getFirestore, setDoc, type Firestore } from "firebase/firestore";

/**
 * Firebase web config for the "explore-joo" project. These values are public by design
 * (they ship to every browser); the data is protected by firestore.rules.
 * VITE_FIREBASE_* environment variables override them, e.g. to point at another project.
 */
const env = import.meta.env as Record<string, string | undefined>;
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY || "AIzaSyCixopmZPeBQ__wL8kVDKTQsutdtYZf69w",
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || "explore-joo.firebaseapp.com",
  projectId: env.VITE_FIREBASE_PROJECT_ID || "explore-joo",
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || "explore-joo.firebasestorage.app",
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || "122005508316",
  appId: env.VITE_FIREBASE_APP_ID || "1:122005508316:web:40bbbd98f1769b5a036419",
};

/** True when the Firebase config is present. Without it the app keeps data on this device only. */
export const firebaseEnabled = Boolean(config.apiKey && config.projectId && config.appId);

let app: FirebaseApp | null = null;
function firebaseApp(): FirebaseApp {
  if (!firebaseEnabled) throw new Error("firebase_not_configured");
  if (!app) app = getApps().length ? getApp() : initializeApp(config);
  return app;
}

export function auth(): Auth {
  return getAuth(firebaseApp());
}

export function db(): Firestore {
  return getFirestore(firebaseApp());
}

export type CloudUser = { uid: string; name: string; email: string; guest: boolean };

function toCloudUser(u: FirebaseUser): CloudUser {
  return {
    uid: u.uid,
    name: u.displayName || u.email?.split("@")[0] || "Explorer",
    email: u.email ?? "",
    guest: u.isAnonymous,
  };
}

export function watchAuth(cb: (u: CloudUser | null) => void): () => void {
  return onAuthStateChanged(auth(), (u) => cb(u ? toCloudUser(u) : null));
}

export async function cloudGuest(): Promise<CloudUser> {
  const cred = await signInAnonymously(auth());
  return toCloudUser(cred.user);
}

export async function cloudLogin(email: string, password: string): Promise<CloudUser> {
  const cred = await signInWithEmailAndPassword(auth(), email, password);
  return toCloudUser(cred.user);
}

export async function cloudSignup(name: string, email: string, password: string): Promise<CloudUser> {
  const current = auth().currentUser;
  const credential = EmailAuthProvider.credential(email, password);
  const cred = current?.isAnonymous
    ? await linkWithCredential(current, credential)
    : await createUserWithEmailAndPassword(auth(), email, password);
  if (name) await updateProfile(cred.user, { displayName: name });
  return { ...toCloudUser(cred.user), name: name || toCloudUser(cred.user).name };
}

export async function cloudGoogleLogin(): Promise<CloudUser> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const current = auth().currentUser;
  const cred = current?.isAnonymous
    ? await linkWithPopup(current, provider)
    : await signInWithPopup(auth(), provider);
  return toCloudUser(cred.user);
}

export async function cloudLogout(): Promise<void> {
  await signOut(auth());
}

/** Friendly message key for a Firebase auth error code. */
export function authErrorMessage(err: unknown): { en: string; ar: string } {
  const code = (err as { code?: string })?.code ?? "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return { en: "Wrong email or password.", ar: "الإيميل أو كلمة السر غلط." };
    case "auth/email-already-in-use":
    case "auth/credential-already-in-use":
      return { en: "This email already has an account. Log in instead.", ar: "هاد الإيميل إله حساب، سجّل دخول." };
    case "auth/weak-password":
      return { en: "Password must be at least 6 characters.", ar: "كلمة السر لازم تكون 6 أحرف على الأقل." };
    case "auth/invalid-email":
      return { en: "Please enter a valid email.", ar: "اكتب إيميل صحيح." };
    case "auth/too-many-requests":
      return { en: "Too many tries. Please wait a bit.", ar: "محاولات كثير، استنى شوي وجرب." };
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return { en: "Google sign-in was cancelled.", ar: "تم إلغاء الدخول بحساب Google." };
    case "auth/popup-blocked":
      return { en: "The browser blocked the Google window. Allow pop-ups and try again.", ar: "المتصفح منع نافذة Google، اسمح بالنوافذ المنبثقة وجرب كمان مرة." };
    case "auth/unauthorized-domain":
      return { en: "This website address isn't allowed in Firebase yet.", ar: "عنوان الموقع هاد مش مضاف بـ Firebase لسا." };
    case "auth/account-exists-with-different-credential":
      return { en: "This email already signs in with a password.", ar: "هاد الإيميل بيدخل بكلمة سر، سجّل دخول فيها." };
    case "auth/network-request-failed":
      return { en: "No internet connection.", ar: "ما في اتصال بالإنترنت." };
    default:
      return { en: "Something went wrong. Please try again.", ar: "صار خطأ، جرب مرة ثانية." };
  }
}

/* ---------------- User data in Firestore ---------------- */
/*
 * Layout (one small document per kind, so no single document gets near the 1 MB limit):
 *   users/{uid}/data/prefs   → { lang, theme }
 *   users/{uid}/data/trips   → { savedItineraries, activeItinerary }
 *   users/{uid}/data/scans   → { scans }
 *   users/{uid}/data/chats   → { chatSessions }
 *   users/{uid}/data/notifications → { readIds }
 *   users/{uid}/data/searches → { searches }
 */
export type CloudPart = "prefs" | "trips" | "scans" | "chats" | "notifications" | "searches";

/** Firestore rejects `undefined`; a JSON round-trip drops those fields. */
function clean<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

export async function loadPart<T extends Record<string, unknown>>(uid: string, part: CloudPart): Promise<T | null> {
  const snap = await getDoc(doc(db(), "users", uid, "data", part));
  return snap.exists() ? (snap.data() as T) : null;
}

export async function savePart(uid: string, part: CloudPart, data: Record<string, unknown>): Promise<void> {
  await setDoc(doc(db(), "users", uid, "data", part), { ...clean(data), updatedAt: Date.now() });
}
