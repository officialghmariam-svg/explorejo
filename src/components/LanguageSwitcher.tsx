import { Check, Languages } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useApp } from "@/lib/app-state";
import { LANGUAGES, langDef } from "@/lib/languages";

/**
 * Picker for every supported UI language. `compact` is the header pill
 * (flag + short code); the default shows the full language name.
 */
export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { t, uiLang, setLang } = useApp();
  const current = langDef(uiLang);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {compact ? (
          <Button
            variant="outline"
            size="sm"
            className="h-9 gap-1 rounded-full px-2.5 text-xs font-semibold"
            aria-label={t("chooseLanguage")}
          >
            <span aria-hidden>{current.flag}</span>
            <span className="uppercase">{current.code === "fr-GN" ? "GN" : current.code}</span>
          </Button>
        ) : (
          <Button variant="outline" size="sm" className="gap-2 rounded-full">
            <Languages className="size-4" />
            <span aria-hidden>{current.flag}</span>
            {current.label}
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-[70vh] w-56 overflow-y-auto">
        <DropdownMenuLabel>{t("chooseLanguage")}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {LANGUAGES.map((l) => (
          <DropdownMenuItem key={l.code} onSelect={() => setLang(l.code)} className="gap-2">
            <span aria-hidden className="text-base">
              {l.flag}
            </span>
            <span className="flex-1" dir={l.dir}>
              {l.label}
            </span>
            {l.code === uiLang && <Check className="size-4 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
