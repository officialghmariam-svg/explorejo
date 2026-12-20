import { Link } from "@tanstack/react-router";
import { LifeBuoy, ShieldCheck } from "lucide-react";

import { SosDialog } from "@/components/SosDialog";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/app-state";

/** Compact "Explore Safely" entry point shown on the home page. */
export function SafetyCard() {
  const { tr } = useApp();

  return (
    <section className="px-5" aria-labelledby="safety-card-title">
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-hero-gradient p-5 text-white shadow-elegant md:p-7">
        <div className="bedouin-pattern pointer-events-none absolute inset-0 opacity-20" aria-hidden="true" />
        <div className="relative space-y-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-amber-200 backdrop-blur-md">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            {tr({ en: "Safety & Emergency", ar: "السلامة والطوارئ" })}
          </span>
          <h2 id="safety-card-title" className="text-lg font-semibold text-white md:text-xl">
            🛡️ {tr({ en: "Explore Safely", ar: "استكشف بأمان" })}
          </h2>
          <p className="max-w-2xl text-sm leading-7 text-white/80">
            {tr({
              en: "Your journey matters. Get instant access to emergency contacts, Tourist Police, medical assistance and safety guidance.",
              ar: "رحلتك تهمنا. وصول فوري لأرقام الطوارئ والشرطة السياحية والمساعدة الطبية وإرشادات السلامة.",
            })}
          </p>
          <div className="flex flex-wrap gap-2">
            <SosDialog>
              <Button className="h-11 gap-2 rounded-full bg-destructive px-5 text-destructive-foreground hover:bg-destructive/90">
                <LifeBuoy className="size-4" aria-hidden="true" />
                {tr({ en: "Emergency Help", ar: "مساعدة طارئة" })}
              </Button>
            </SosDialog>
            <Button asChild variant="outline" className="h-11 rounded-full border-white/30 bg-white/10 px-5 text-white hover:bg-white/20 hover:text-white">
              <Link to="/safety">{tr({ en: "Safety Guide", ar: "دليل السلامة" })}</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
