import { LogIn, UserPlus } from "lucide-react";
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

export function AuthDialog({ children }: { children: ReactNode }) {
  const { t, login, signup, continueAsGuest } = useApp();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const valid = /.+@.+\..+/.test(email.trim()) && password.length >= 6 && (mode === "login" || name.trim().length > 1);

  const submit = () => {
    if (!valid) return;
    if (mode === "login") login(email.trim(), password);
    else signup(name.trim(), email.trim(), password);
    setOpen(false);
    setPassword("");
    toast.success(t("welcomeBack"));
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
                mode === m ? "bg-secondary text-accent" : "text-muted-foreground"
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
            submit();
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
          <Button type="submit" disabled={!valid} className="w-full rounded-full">
            {mode === "login" ? <LogIn className="size-4" /> : <UserPlus className="size-4" />}
            {mode === "login" ? t("login") : t("signup")}
          </Button>
        </form>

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
