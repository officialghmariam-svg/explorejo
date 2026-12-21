import { createFileRoute } from "@tanstack/react-router";
import { Compass, Heart, Linkedin, Mail, ShieldCheck, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/app-state";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About the ExploreJO Team — Waood Al-Khazaleh, Mariam Ghazzawi & Hala Abushendi" },
      {
        name: "description",
        content:
          "Meet the team behind ExploreJO, the AI travel companion for Jordan: our mission, our values and how to reach us.",
      },
      { property: "og:title", content: "About the ExploreJO Team" },
      {
        property: "og:description",
        content: "The people building ExploreJO — an AI companion for exploring Jordan safely and authentically.",
      },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: About,
});

const team: {
  name: { en: string; ar: string };
  role: { en: string; ar: string };
  email: string;
  linkedin?: string;
}[] = [
  {
    name: { en: "Waood Al-Khazaleh", ar: "وعود الخزاعلة" },
    role: { en: "Founder & AI Engineer", ar: "مؤسِّسة ومهندسة ذكاء اصطناعي" },
    email: "waoodalkhazaleh@gmail.com",
    linkedin:
      "https://www.linkedin.com/in/waood-al-khazaleh-84780432b?utm_source=share_via&utm_content=profile&utm_medium=member_android",
  },
  {
    name: { en: "Mariam Ghazzawi", ar: "مريم الغزاوي" },
    role: { en: "Founder & AI Engineer", ar: "مؤسِّسة ومهندسة ذكاء اصطناعي" },
    email: "Officialghmariam@gmail.com",
    linkedin:
      "https://www.linkedin.com/in/mariam-ghazzwi-693521355?utm_source=share_via&utm_content=profile&utm_medium=member_android",
  },
  {
    name: { en: "Hala Saad Abushendi", ar: "هالة سعد أبوشندي" },
    role: { en: "Co-Founder & AI Engineer", ar: "شريكة مؤسِّسة ومهندسة ذكاء اصطناعي" },
    email: "halasaad906@gmail.com",
  },
];


const values = [
  {
    icon: Compass,
    title: { en: "Authentic Jordan", ar: "أردن أصيل" },
    body: {
      en: "We highlight local artisans, family kitchens and lesser-known sites, not just the postcard stops.",
      ar: "نُبرز الحرفيين المحليين والمطابخ العائلية والمواقع الأقل شهرة، لا المحطات السياحية فقط.",
    },
  },
  {
    icon: ShieldCheck,
    title: { en: "Safety first", ar: "السلامة أولاً" },
    body: {
      en: "Verified emergency numbers, clear guidance and offline essentials — we never publish unverified contacts.",
      ar: "أرقام طوارئ موثّقة وإرشادات واضحة وأساسيات دون إنترنت — ولا ننشر أي بيانات غير موثّقة.",
    },
  },
  {
    icon: Sparkles,
    title: { en: "AI with context", ar: "ذكاء اصطناعي واعٍ" },
    body: {
      en: "Our assistant speaks Arabic and English and answers with Jordan-specific context, not generic travel advice.",
      ar: "مساعدنا يتحدث العربية والإنجليزية ويجيب بسياق أردني، لا نصائح سفر عامة.",
    },
  },
];

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("");
}

function About() {
  const { tr } = useApp();

  return (
    <div className="space-y-8 pb-10">
      <section className="px-5 pt-6">
        <div className="glass-panel gold-line-top space-y-4 rounded-3xl p-6">
          <Badge className="bg-accent-gradient text-accent-foreground">
            {tr({ en: "About Us", ar: "من نحن" })}
          </Badge>
          <h1 className="text-2xl font-bold tracking-tight">
            {tr({ en: "The team behind ExploreJO", ar: "الفريق خلف ExploreJO" })}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {tr({
              en: "ExploreJO is an AI travel companion for Jordan — planning trips, recognizing landmarks, connecting travelers with local makers and keeping safety information one tap away.",
              ar: "ExploreJO رفيق سفر ذكي في الأردن — يخطط الرحلات، يتعرّف على المعالم، يربط المسافرين بالحرفيين المحليين، ويُبقي معلومات السلامة بلمسة واحدة.",
            })}
          </p>
        </div>
      </section>

      <section className="space-y-3 px-5" aria-labelledby="team-title">
        <h2 id="team-title" className="text-lg font-semibold">
          {tr({ en: "Meet the team", ar: "تعرّف على الفريق" })}
        </h2>
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {team.map((m) => (
            <li key={m.name.en} className="glass-panel rounded-2xl p-5">
              <div className="flex items-center gap-3">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-accent-gradient text-lg font-bold text-accent-foreground">
                  {initials(m.name.en)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-base font-semibold">{tr(m.name)}</p>
                  <p className="text-xs font-medium text-accent">{tr(m.role)}</p>
                </div>
              </div>
              <div className="mt-3 space-y-2 text-sm">
                <a
                  href={`mailto:${m.email}`}
                  className="flex items-center gap-2 break-all text-muted-foreground hover:text-accent"
                >
                  <Mail className="size-4 shrink-0 text-accent" aria-hidden="true" />
                  {m.email}
                </a>
                {m.linkedin && (
                  <Button asChild variant="outline" size="sm" className="h-10 gap-2 rounded-full">
                    <a href={m.linkedin} target="_blank" rel="noopener noreferrer">
                      <Linkedin className="size-4" aria-hidden="true" />
                      LinkedIn
                    </a>
                  </Button>
                )}
              </div>

            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3 px-5" aria-labelledby="values-title">
        <h2 id="values-title" className="text-lg font-semibold">
          {tr({ en: "What we stand for", ar: "ما نؤمن به" })}
        </h2>
        <ul className="grid gap-3 md:grid-cols-3">
          {values.map((v) => (
            <li key={v.title.en} className="glass-panel rounded-2xl p-4">
              <v.icon className="size-5 text-accent" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold">{tr(v.title)}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{tr(v.body)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="px-5" aria-labelledby="contact-title">
        <div className="glass-panel space-y-3 rounded-2xl p-5">
          <h2 id="contact-title" className="flex items-center gap-2 text-lg font-semibold">
            <Mail className="size-5 text-accent" aria-hidden="true" />
            {tr({ en: "Get in touch", ar: "تواصل معنا" })}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {tr({
              en: "Feedback, partnership ideas or a correction to our data? We read everything.",
              ar: "ملاحظات أو أفكار شراكة أو تصحيح لبياناتنا؟ نقرأ كل رسالة.",
            })}
          </p>
          <p className="text-xs text-muted-foreground">
            {tr({
              en: "Team contact address is not published yet — add it here to make this button live.",
              ar: "لم يُنشر عنوان تواصل الفريق بعد — أضِفه هنا لتفعيل هذا الزر.",
            })}
          </p>
          <Button variant="outline" className="h-11 gap-2 rounded-full" disabled>
            <Heart className="size-4" aria-hidden="true" />
            {tr({ en: "Contact the team", ar: "تواصل مع الفريق" })}
          </Button>
        </div>
      </section>
    </div>
  );
}
