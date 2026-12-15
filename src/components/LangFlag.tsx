import cnFlag from "flag-icons/flags/4x3/cn.svg";
import deFlag from "flag-icons/flags/4x3/de.svg";
import esFlag from "flag-icons/flags/4x3/es.svg";
import frFlag from "flag-icons/flags/4x3/fr.svg";
import gbFlag from "flag-icons/flags/4x3/gb.svg";
import idFlag from "flag-icons/flags/4x3/id.svg";
import inFlag from "flag-icons/flags/4x3/in.svg";
import irFlag from "flag-icons/flags/4x3/ir.svg";
import itFlag from "flag-icons/flags/4x3/it.svg";
import joFlag from "flag-icons/flags/4x3/jo.svg";
import keFlag from "flag-icons/flags/4x3/ke.svg";
import myFlag from "flag-icons/flags/4x3/my.svg";
import pkFlag from "flag-icons/flags/4x3/pk.svg";
import ruFlag from "flag-icons/flags/4x3/ru.svg";
import trFlag from "flag-icons/flags/4x3/tr.svg";

import type { LangCode } from "@/lib/languages";
import { cn } from "@/lib/utils";

/** Flag images (emoji flags don't render on Windows). */
const FLAGS: Record<LangCode, string> = {
  en: gbFlag,
  ar: joFlag,
  es: esFlag,
  fr: frFlag,
  de: deFlag,
  it: itFlag,
  zh: cnFlag,
  ru: ruFlag,
  hi: inFlag,
  ur: pkFlag,
  ms: myFlag,
  id: idFlag,
  sw: keFlag,
  fa: irFlag,
  tr: trFlag,
};

export function LangFlag({ code, className }: { code: LangCode; className?: string }) {
  return (
    <img
      src={FLAGS[code]}
      alt=""
      aria-hidden
      className={cn("h-3.5 w-[18px] shrink-0 rounded-[3px] object-cover shadow-sm ring-1 ring-black/10", className)}
    />
  );
}
