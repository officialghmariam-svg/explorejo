import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Bus,
  CalendarRange,
  Compass,
  MessageSquareText,
  ScanLine,
  type LucideIcon,
} from "lucide-react";

import quickAssistant from "@/assets/quick-assistant.jpg";
import quickExplore from "@/assets/quick-explore.jpg";
import quickPlanner from "@/assets/quick-planner.jpg";
import quickScan from "@/assets/quick-scan.jpg";
import quickTransit from "@/assets/quick-transit.jpg";
import { useApp } from "@/lib/app-state";

type QuickActionItem = {
  to: "/explore" | "/planner" | "/scan" | "/transit" | "/assistant";
  icon: LucideIcon;
  image: string;
  imageAlt: { en: string; ar: string };
  objectPosition: string;
  title: { en: string; ar: string };
  description: { en: string; ar: string };
  cta: { en: string; ar: string };
  featured?: boolean;
};

const quickActions: QuickActionItem[] = [
  {
    to: "/explore",
    icon: Compass,
    image: quickExplore,
    imageAlt: {
      en: "Sandstone archway overlooking ancient Jordanian columns, pottery and woven textile",
      ar: "قوس حجري يطل على أعمدة أردنية أثرية وفخار ونسيج تقليدي",
    },
    objectPosition: "object-center",
    title: { en: "Explore Jordan", ar: "استكشف الأردن" },
    description: {
      en: "Discover landmarks, local dishes, markets, and authentic artisan crafts.",
      ar: "اكتشف المعالم والأكلات المحلية والأسواق والحرف اليدوية الأصيلة.",
    },
    cta: { en: "Browse places", ar: "تصفح الأماكن" },
    featured: true,
  },
  {
    to: "/planner",
    icon: CalendarRange,
    image: quickPlanner,
    imageAlt: {
      en: "Topographic map of Jordan with brass pins, emerald notebook, compass and Arabic coffee",
      ar: "خريطة طوبوغرافية للأردن مع دبابيس نحاسية ودفتر وبوصلة وقهوة عربية",
    },
    objectPosition: "object-center",
    title: { en: "AI Trip Planner", ar: "مخطط الرحلات الذكي" },
    description: {
      en: "Build a tailored day-by-day itinerary around your dates, pace, and budget.",
      ar: "أنشئ برنامجاً يومياً مخصصاً حسب تواريخك وميزانيتك واهتماماتك.",
    },
    cta: { en: "Plan a trip", ar: "خطط رحلتك" },
    featured: true,
  },
  {
    to: "/scan",
    icon: ScanLine,
    image: quickScan,
    imageAlt: {
      en: "Traveler scanning Petra's rock-cut Treasury facade with a smartphone viewfinder",
      ar: "مسافر يمسح واجهة الخزنة في البتراء باستخدام كاميرا الهاتف",
    },
    objectPosition: "object-center",
    title: { en: "Smart Scan", ar: "المسح الذكي" },
    description: {
      en: "Identify monuments from a photo with instant history and audio narration.",
      ar: "تعرّف على المعالم من صورة مع التاريخ والشرح الصوتي الفوري.",
    },
    cta: { en: "Open scanner", ar: "افتح الماسح" },
  },
  {
    to: "/transit",
    icon: Bus,
    image: quickTransit,
    imageAlt: {
      en: "Modern white and emerald coach bus traveling a scenic Jordanian mountain highway",
      ar: "حافلة سياحية حديثة تسير على طريق جبلي خلاب في الأردن",
    },
    objectPosition: "object-[50%_62%]",
    title: { en: "Bus & Transit", ar: "الباصات والتنقل" },
    description: {
      en: "Compare buses, BRT, coaches, fares, and step-by-step routes across Jordan.",
      ar: "قارن الباصات والباص السريع والأجرة والمسارات خطوة بخطوة.",
    },
    cta: { en: "Find routes", ar: "ابحث عن مسار" },
  },
  {
    to: "/assistant",
    icon: MessageSquareText,
    image: quickAssistant,
    imageAlt: {
      en: "Smartphone showing a soft gold voice waveform beside mint tea on an Amman terrace at dusk",
      ar: "هاتف ذكي يعرض موجة صوتية ذهبية هادئة بجانب شاي بالنعناع على شرفة في عمّان",
    },
    objectPosition: "object-[50%_68%]",
    title: { en: "AI Assistant", ar: "المساعد الذكي" },
    description: {
      en: "Chat or speak with a local Jordan guide anytime in Arabic or English.",
      ar: "تحدث كتابةً أو صوتاً مع مرشدك الأردني الذكي بالعربية أو الإنجليزية.",
    },
    cta: { en: "Start chatting", ar: "ابدأ المحادثة" },
  },
];

export function QuickActionsSection() {
  const { t, tr } = useApp();

  return (
    <section className="space-y-4 px-5" aria-labelledby="quick-actions-heading">
      <div className="space-y-1">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-accent">
          <span className="gold-rule" aria-hidden="true" />
          {t("quickActions")}
        </p>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 id="quick-actions-heading" className="text-xl font-semibold tracking-tight text-foreground md:text-2xl">
            {tr({
              en: "Where would you like to start?",
              ar: "من أين تود أن تبدأ رحلتك؟",
            })}
          </h2>
          <p className="text-xs text-muted-foreground">
            {tr({
              en: "Every ExploreJO tool, one tap away.",
              ar: "كل أدوات ExploreJO في متناول يدك.",
            })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-6 lg:gap-4">
        {quickActions.map((item, i) => {
          const Icon = item.icon;
          const isExploreFeatured = i === 0;
          const spanClass = isExploreFeatured
            ? "sm:col-span-2 sm:flex-row lg:col-span-3 lg:flex-col"
            : item.featured
              ? "sm:flex-col lg:col-span-3 lg:flex-col"
              : "sm:flex-col lg:col-span-2 lg:flex-col";

          return (
            <Link
              key={item.to}
              to={item.to}
              style={{ animationDelay: `${i * 55}ms` }}
              className={`group flex animate-rise overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-gold-line hover:shadow-elegant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${spanClass}`}
            >
              {/* Crisp image frame — clean photo with no muddy overlay */}
              <div
                className={`relative min-h-[112px] shrink-0 overflow-hidden bg-muted ${
                  isExploreFeatured
                    ? "w-[126px] sm:w-[46%] sm:aspect-[3/2] sm:border-e sm:border-gold-line/60 lg:w-full lg:aspect-[16/9] lg:border-e-0"
                    : item.featured
                      ? "w-[126px] sm:w-full sm:aspect-[3/2] lg:aspect-[16/9]"
                      : "w-[126px] sm:w-full sm:aspect-[3/2] lg:aspect-[3/2]"
                }`}
              >
                <img
                  src={item.image}
                  alt={tr(item.imageAlt)}
                  width={1080}
                  height={720}
                  loading={i < 2 ? "eager" : "lazy"}
                  className={`size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] ${item.objectPosition}`}
                />
                <span
                  aria-hidden="true"
                  className="absolute start-2.5 top-2.5 flex size-8 items-center justify-center rounded-xl border border-border/70 bg-card/90 text-accent shadow-xs backdrop-blur-md transition-colors duration-200 group-hover:border-gold-line group-hover:bg-gold-soft"
                >
                  <Icon className="size-4" strokeWidth={2} />
                </span>
              </div>

              {/* Subtle gold hairline bridging image and card body on vertical layout */}
              <div
                className={`gold-line hidden w-full shrink-0 opacity-75 transition-opacity duration-300 group-hover:opacity-100 ${
                  isExploreFeatured ? "lg:block" : "sm:block"
                }`}
                aria-hidden="true"
              />

              {/* Structured card content */}
              <div
                className={`flex min-w-0 flex-1 flex-col justify-between gap-2.5 p-3.5 sm:p-4 ${
                  isExploreFeatured ? "sm:justify-center sm:gap-3 sm:p-6 lg:justify-between lg:gap-2.5 lg:p-4" : ""
                }`}
              >
                <div className="space-y-1">
                  <h3 className="text-[15px] font-semibold leading-snug tracking-tight text-card-foreground transition-colors group-hover:text-accent">
                    {tr(item.title)}
                  </h3>
                  <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {tr(item.description)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
                    {tr(item.cta)}
                    <ArrowRight
                      className="size-3.5 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
