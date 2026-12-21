import { Loader2, LogIn, UserPlus } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useApp } from "@/lib/app-state";
import { authErrorMessage } from "@/lib/firebase";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.4-1.7 4.1-5.5 4.1-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.07-1.1-.16-1.6H12z" />
    </svg>
  );
}

export function AuthDialog({ children }: { children: ReactNode }) {
  const { t, tr, login, signup, loginWithGoogle, cloudEnabled, continueAsGuest } = useApp();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const valid = /.+@.+\..+/.test(email.trim()) && password.length >= 6 && (mode === "login" || name.trim().length > 1);

  const submit = async () => {
    if (!valid || busy) return;
    setBusy(true);
    try {
      if (mode === "login") await login(email.trim(), password);
      else await signup(name.trim(), email.trim(), password);
      setOpen(false);
      setPassword("");
      toast.success(t("welcomeBack"));
    } catch (err) {
      toast.error(tr(authErrorMessage(err)));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-sm rounded-3xl">
        <DialogHeader>
          <DialogTitle>{mode === "login" ? t("login") : t("signup")}</DialogTitle>
          <DialogDescription>{t("authSub")}</DialogDescription>
        </DialogHeader>

        <div className="flex rounded-full border border-border p-1">
          {(["login", "signup"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 rounded-full py-1.5 text-xs font-medium transition-colors ${
                mode === m ? "bg-gold-soft text-accent" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {m === "login" ? t("login") : t("signup")}
            </button>
          ))}
        </div>

        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          {mode === "signup" && (
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("fullName")}
              className="h-11 rounded-xl"
            />
          )}
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("email")}
            className="h-11 rounded-xl"
          />
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t("password")}
            className="h-11 rounded-xl"
          />
          <Button type="submit" disabled={!valid || busy} className="w-full rounded-full">
            {busy ? (
              <Loader2 className="size-4 animate-spin" />
            ) : mode === "login" ? (
              <LogIn className="size-4" />
            ) : (
              <UserPlus className="size-4" />
            )}
            {mode === "login" ? t("login") : t("signup")}
          </Button>
        </form>

        {cloudEnabled && (
          <>
            <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              {tr({ en: "or", ar: "أو" })}
              <span className="h-px flex-1 bg-border" />
            </div>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              className="w-full rounded-full"
              onClick={async () => {
                setBusy(true);
                try {
                  await loginWithGoogle();
                  setOpen(false);
                  toast.success(t("welcomeBack"));
                } catch (err) {
                  toast.error(tr(authErrorMessage(err)));
                } finally {
                  setBusy(false);
                }
              }}
            >
              <GoogleIcon />
              {tr({ en: "Continue with Google", ar: "الدخول بحساب Google" })}
            </Button>
          </>
        )}

        <Button
          variant="ghost"
          className="w-full rounded-full text-xs"
          onClick={() => {
            continueAsGuest();
            setOpen(false);
          }}
        >
          {t("guest")}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
