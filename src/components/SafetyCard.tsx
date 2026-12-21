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
      <div className="glass-panel gold-line-top relative overflow-hidden rounded-2xl p-5">
        <div className="absolute inset-0 bg-hero-gradient opacity-95" aria-hidden="true" />
        <div className="relative space-y-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-line bg-card/80 px-3 py-1 text-[11px] font-semibold text-accent backdrop-blur-xs">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            {tr({ en: "Safety & Emergency", ar: "السلامة والطوارئ" })}
          </span>
          <h2 id="safety-card-title" className="text-lg font-semibold">
            🛡️ {tr({ en: "Explore Safely", ar: "استكشف بأمان" })}
          </h2>
          <p className="text-sm text-muted-foreground">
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
            <Button asChild variant="outline" className="h-11 rounded-full px-5">
              <Link to="/safety">{tr({ en: "Safety Guide", ar: "دليل السلامة" })}</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
