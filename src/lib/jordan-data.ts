import petra from "@/assets/petra.jpg";
import jerash from "@/assets/jerash.jpg";
import ajloun from "@/assets/ajloun.jpg";
import romanTheater from "@/assets/roman-theater.jpg";
import monastery from "@/assets/monastery.jpg";
import citadel from "@/assets/citadel.jpg";
import kerak from "@/assets/kerak.jpg";
import wadirumBridge from "@/assets/wadirum-bridge.jpg";
import petraFallback from "@/assets/petra-fallback.jpg";
import jerashFallback from "@/assets/jerash-fallback.jpg";
import ajlounFallback from "@/assets/ajloun-fallback.jpg";
import kerakFallback from "@/assets/kerak-fallback.jpg";
import type { Itinerary } from "@/lib/app-state";

export type Bi = { en: string; ar: string };

export const landmarkImages = {
  petra,
  jerash,
  ajloun,
  romanTheater,
  monastery,
  citadel,
  kerak,
  wadirumBridge,
};

export type Landmark = {
  id: string;
  image: string;
  /** Alternate photograph of the SAME landmark, used if the primary image fails to load. */
  imageFallback?: string;
  name: Bi;
  site: Bi;
  confidence: number;
  history: Bi;
  architecture: Bi;
  bestHours: Bi;
  facts: Bi[];
  audioLength: number;
  coords: string;
  crowd: ("low" | "moderate" | "high")[];
};

export const landmarks: Landmark[] = [
  {
    id: "treasury",
    image: petra,
    imageFallback: petraFallback,
    name: { en: "Al-Khazneh — The Treasury", ar: "الخزنة — البتراء" },
    site: { en: "Petra, Ma'an Governorate", ar: "البتراء، محافظة معان" },
    confidence: 98.4,
    history: {
      en: "Carved directly into the rose-red sandstone cliff around the 1st century BCE, Al-Khazneh is believed to be the mausoleum of Nabataean king Aretas IV. Bedouin legend named it 'the Treasury' after tales that pharaonic gold was hidden in the urn crowning its facade — bullet marks from hopeful treasure hunters are still visible today.",
      ar: "نُحتت الخزنة مباشرة في الصخر الوردي حوالي القرن الأول قبل الميلاد، ويُعتقد أنها ضريح الملك النبطي الحارث الرابع. أطلق البدو عليها اسم «الخزنة» لاعتقادهم بوجود ذهب فرعوني داخل الجرة أعلى الواجهة، ولا تزال آثار الطلقات النارية ظاهرة عليها.",
    },
    architecture: {
      en: "A 39-metre Hellenistic facade with a broken pediment, a central tholos, and Corinthian capitals — Nabataean stonemasons cut it top-down so no scaffolding was needed.",
      ar: "واجهة هلنستية بارتفاع 39 متراً بجملون مكسور وقبة مركزية وتيجان كورنثية — نحتها النبطيون من الأعلى للأسفل دون حاجة لسقالات.",
    },
    bestHours: { en: "06:30 – 09:00 (soft light, low crowds)", ar: "٦:٣٠ – ٩:٠٠ صباحاً (إضاءة هادئة وزحام أقل)" },
    facts: [
      { en: "The Siq walk to reach it is 1.2 km of narrow canyon.", ar: "طريق السيق للوصول إليها يمتد 1.2 كم داخل وادٍ ضيق." },
      { en: "Only about 15% of Petra has been excavated.", ar: "لم يُنقّب سوى نحو 15% من البتراء." },
      { en: "Petra Night runs Mon/Wed/Thu with 1,500 candles.", ar: "ليالي البتراء أيام الاثنين والأربعاء والخميس بـ1500 شمعة." },
    ],
    audioLength: 214,
    coords: "30.3285° N, 35.4444° E",
    crowd: ["low", "low", "moderate", "high", "high", "moderate", "low"],
  },
  {
    id: "jerash",
    image: jerash,
    imageFallback: jerashFallback,
    name: { en: "Oval Forum — Jerash", ar: "الساحة البيضاوية — جرش" },
    site: { en: "Jerash Archaeological City", ar: "مدينة جرش الأثرية" },
    confidence: 96.1,
    history: {
      en: "Ancient Gerasa was one of the Decapolis cities and flourished under Roman rule from 63 BCE. The Oval Forum linked the sacred Temple of Zeus with the commercial Cardo Maximus, and its unusual elliptical shape solved the awkward angle between the two axes.",
      ar: "جرش القديمة (جراسا) إحدى مدن الديكابوليس، ازدهرت تحت الحكم الروماني منذ عام 63 ق.م. ربطت الساحة البيضاوية معبد زيوس المقدس بشارع الأعمدة التجاري، وحلّ شكلها البيضاوي الفريد مشكلة الزاوية بين المحورين.",
    },
    architecture: {
      en: "56 Ionic columns enclose a limestone-paved plaza 90 × 80 m, with a drainage system still functional after nineteen centuries.",
      ar: "56 عموداً أيونياً تحيط بساحة مرصوفة بالحجر الجيري 90 × 80 م، مع نظام تصريف ما زال يعمل بعد تسعة عشر قرناً.",
    },
    bestHours: { en: "08:00 – 10:30 or after 16:00", ar: "٨:٠٠ – ١٠:٣٠ أو بعد ٤:٠٠ عصراً" },
    facts: [
      { en: "The Jerash Festival fills the site with music each summer.", ar: "مهرجان جرش يملأ الموقع بالموسيقى كل صيف." },
      { en: "Chariot races are re-enacted in the Hippodrome.", ar: "تُعاد سباقات العربات في الهيبودروم." },
    ],
    audioLength: 188,
    coords: "32.2808° N, 35.8917° E",
    crowd: ["low", "moderate", "high", "moderate", "moderate", "low", "low"],
  },
  {
    id: "ajloun",
    image: ajloun,
    imageFallback: ajlounFallback,
    name: { en: "Ajloun Castle (Qal'at Ar-Rabad)", ar: "قلعة عجلون (قلعة الربض)" },
    site: { en: "Ajloun Governorate", ar: "محافظة عجلون" },
    confidence: 94.7,
    history: {
      en: "Built in 1184 CE by Izz ad-Din Usama, a commander of Salah ad-Din, the fortress guarded the iron mines of Ajloun and controlled the routes between Damascus and Egypt while countering Crusader expansion from Belvoir.",
      ar: "بناها عز الدين أسامة، أحد قادة صلاح الدين، عام 1184م لحماية مناجم الحديد في عجلون والتحكم بطرق دمشق ومصر ومواجهة توسع الصليبيين.",
    },
    architecture: {
      en: "Ayyubid military design: a dry moat, arrow slits, chutes for boiling liquid, and seven towers on a 1,250 m hilltop with views to the Jordan Valley.",
      ar: "عمارة عسكرية أيوبية: خندق جاف، فتحات سهام، مصبّات للسوائل المغلية، وسبعة أبراج على قمة بارتفاع 1250 م تطل على غور الأردن.",
    },
    bestHours: { en: "15:30 – 17:30 (sunset over the valley)", ar: "٣:٣٠ – ٥:٣٠ عصراً (الغروب فوق الوادي)" },
    facts: [
      { en: "It was part of a pigeon-post signal chain to Damascus.", ar: "كانت ضمن سلسلة بريد الحمام حتى دمشق." },
      { en: "On clear days you can see the Sea of Galilee.", ar: "في الأيام الصافية يمكن رؤية بحيرة طبريا." },
    ],
    audioLength: 165,
    coords: "32.3247° N, 35.7275° E",
    crowd: ["low", "low", "moderate", "moderate", "high", "moderate", "low"],
  },
  {
    id: "roman-theater",
    image: romanTheater,
    name: { en: "Roman Theater — Amman", ar: "المدرج الروماني — عمّان" },
    site: { en: "Downtown Amman (Al-Balad)", ar: "وسط البلد، عمّان" },
    confidence: 97.2,
    history: {
      en: "Cut into the hillside of ancient Philadelphia during the reign of Antoninus Pius (138–161 CE), the theater seated 6,000 people and faced north to shield spectators from the sun.",
      ar: "نُحت في سفح تل فيلادلفيا القديمة في عهد أنطونينوس بيوس (138–161م)، ويتسع لستة آلاف متفرج، ويتجه شمالاً لحماية الجمهور من الشمس.",
    },
    architecture: {
      en: "Three horizontal tiers, a shrine niche at the top of the cavea, and acoustics so precise a whisper on stage reaches the last row.",
      ar: "ثلاث مصاطب أفقية ومحراب في أعلى المدرج، وصوتيات دقيقة تنقل الهمس من المسرح إلى آخر صف.",
    },
    bestHours: { en: "16:00 – 18:00, then Rainbow Street for dinner", ar: "٤:٠٠ – ٦:٠٠ مساءً ثم شارع الرينبو للعشاء" },
    facts: [
      { en: "Two small museums of folklore sit in its wings.", ar: "متحفان صغيران للتراث الشعبي في جناحيه." },
      { en: "Still used for concerts and cultural nights.", ar: "لا يزال يُستخدم للحفلات والليالي الثقافية." },
    ],
    audioLength: 152,
    coords: "31.9515° N, 35.9394° E",
    crowd: ["moderate", "moderate", "low", "moderate", "high", "high", "moderate"],
  },
  {
    id: "monastery",
    image: monastery,
    name: { en: "Ad-Deir — The Monastery", ar: "الدير — البتراء" },
    site: { en: "Petra, Ma'an Governorate", ar: "البتراء، محافظة معان" },
    confidence: 95.8,
    history: {
      en: "Larger than the Treasury and far quieter, Ad-Deir was cut in the mid-1st century CE as a Nabataean temple honouring the deified king Obodas I. Crosses scratched inside by Byzantine hermits gave it the later name 'the Monastery'.",
      ar: "أكبر من الخزنة وأكثر هدوءاً، نُحت الدير في منتصف القرن الأول الميلادي كمعبد نبطي تخليداً للملك عبادة الأول. الصلبان المحفورة داخله من الرهبان البيزنطيين أعطته اسم «الدير».",
    },
    architecture: {
      en: "50 m wide and 45 m high with a nine-metre urn on top; the plain, monumental surfaces were meant to be read from a distance across the plateau.",
      ar: "عرضه ٥٠ م وارتفاعه ٤٥ م وتتوجه جرة بارتفاع ٩ أمتار؛ سطوحه البسيطة الضخمة صُممت لتُرى من مسافة بعيدة.",
    },
    bestHours: { en: "07:00 – 09:00 before the heat of the climb", ar: "٧:٠٠ – ٩:٠٠ قبل حرارة الصعود" },
    facts: [
      { en: "850 rock-cut steps lead up from the Basin.", ar: "٨٥٠ درجة منحوتة تصعد من الباسن." },
      { en: "The tea shop opposite has the best view in Petra.", ar: "مقهى الشاي المقابل يمتلك أجمل إطلالة في البتراء." },
    ],
    audioLength: 196,
    coords: "30.3389° N, 35.4319° E",
    crowd: ["low", "low", "moderate", "moderate", "moderate", "low", "low"],
  },
  {
    id: "citadel",
    image: citadel,
    name: { en: "Amman Citadel (Jabal al-Qal'a)", ar: "جبل القلعة — عمّان" },
    site: { en: "Amman", ar: "عمّان" },
    confidence: 96.9,
    history: {
      en: "Occupied for close to 7,000 years, the hill has been Ammonite Rabbath Ammon, Roman Philadelphia, Byzantine cathedral ground and an Umayyad governor's seat — all layered on one plateau above downtown.",
      ar: "سُكن التل قرابة سبعة آلاف عام: ربة عمون العمونية، وفيلادلفيا الرومانية، وكاتدرائية بيزنطية، ومقر الوالي الأموي — طبقات متراكمة فوق وسط البلد.",
    },
    architecture: {
      en: "Temple of Hercules columns, the domed Umayyad Palace audience hall, and a Byzantine church apse, wrapped by Bronze Age fortification walls.",
      ar: "أعمدة معبد هرقل، وقاعة الاستقبال الأموية المقببة، وحنية كنيسة بيزنطية، تحيط بها أسوار من العصر البرونزي.",
    },
    bestHours: { en: "16:30 – 18:30 for sunset over the city", ar: "٤:٣٠ – ٦:٣٠ لغروب فوق المدينة" },
    facts: [
      { en: "The Jordan Archaeological Museum sits on site.", ar: "متحف الأردن الأثري داخل الموقع." },
      { en: "You can hear the adhan echo across seven hills.", ar: "يمكنك سماع الأذان يتردد بين التلال السبع." },
    ],
    audioLength: 178,
    coords: "31.9548° N, 35.9345° E",
    crowd: ["low", "moderate", "moderate", "high", "high", "moderate", "low"],
  },
  {
    id: "kerak",
    image: kerak,
    imageFallback: kerakFallback,
    name: { en: "Kerak Castle", ar: "قلعة الكرك" },
    site: { en: "Al-Karak Governorate", ar: "محافظة الكرك" },
    confidence: 93.6,
    history: {
      en: "Begun in 1142 by Crusader lord Pagan the Butler as the seat of Oultrejordain, Kerak fell to Salah ad-Din's forces in 1189 after a long siege and was later expanded by the Mamluks.",
      ar: "بدأ بناؤها عام 1142 على يد الصليبي بايان الساقي لتكون مقر إمارة شرق الأردن، وسقطت بيد قوات صلاح الدين عام 1189 بعد حصار طويل ثم وسّعها المماليك.",
    },
    architecture: {
      en: "Dark basalt and pale limestone courses, vaulted Crusader galleries, a deep glacis, and Mamluk keep towers on a 900 m spur of the King's Highway.",
      ar: "مداميك من البازلت الأسود والحجر الجيري، وأقبية صليبية، وخندق منحدر، وأبراج مملوكية على نتوء بارتفاع ٩٠٠ م على طريق الملوك.",
    },
    bestHours: { en: "09:00 – 11:00, cool vaulted halls", ar: "٩:٠٠ – ١١:٠٠، القاعات المقبية باردة" },
    facts: [
      { en: "Bring a torch — the underground galleries are unlit.", ar: "اصطحب مصباحاً — الأقبية السفلية غير مضاءة." },
      { en: "It anchors the scenic King's Highway drive.", ar: "محطة رئيسية على طريق الملوك السياحي." },
    ],
    audioLength: 170,
    coords: "31.1808° N, 35.7014° E",
    crowd: ["low", "low", "moderate", "moderate", "low", "low", "low"],
  },
  {
    id: "burdah",
    image: wadirumBridge,
    name: { en: "Burdah Rock Bridge — Wadi Rum", ar: "جسر البردة الصخري — وادي رم" },
    site: { en: "Wadi Rum Protected Area", ar: "محمية وادي رم" },
    confidence: 92.4,
    history: {
      en: "Wadi Rum has been crossed by Thamudic, Nabataean and Bedouin caravans for millennia; Burdah's arch became famous after Lawrence of Arabia's campaigns drew explorers into the valley.",
      ar: "عبرت وادي رم قوافل ثمودية ونبطية وبدوية لآلاف السنين؛ اشتهر قوس البردة بعد أن جذبت حملات لورنس العرب المستكشفين إلى الوادي.",
    },
    architecture: {
      en: "A natural sandstone arch 35 m above the desert floor, sculpted by wind and thermal fracturing rather than any human hand.",
      ar: "قوس رملي طبيعي على ارتفاع ٣٥ م فوق أرض الصحراء، شكّلته الرياح والتشقق الحراري لا يد الإنسان.",
    },
    bestHours: { en: "06:30 – 09:00 or 16:00 – sunset", ar: "٦:٣٠ – ٩:٠٠ أو ٤:٠٠ حتى الغروب" },
    facts: [
      { en: "The scramble up is a guided grade-2 climb.", ar: "الصعود إليه تسلق من الدرجة الثانية مع دليل." },
      { en: "Umm Fruth arch nearby needs no climbing gear.", ar: "قوس أم فروث القريب لا يحتاج معدات تسلق." },
    ],
    audioLength: 158,
    coords: "29.4667° N, 35.4500° E",
    crowd: ["low", "low", "low", "moderate", "moderate", "low", "low"],
  },
];

/* ---------------- Trip planner mock AI ---------------- */

export const durations = [3, 5, 7] as const;

export const budgets = [
  { id: "budget", label: { en: "Budget Traveler", ar: "ميزانية اقتصادية" }, range: { en: "35–60 JOD / day", ar: "٣٥–٦٠ دينار / يوم" }, perDay: 48 },
  { id: "moderate", label: { en: "Moderate", ar: "متوسطة" }, range: { en: "75–130 JOD / day", ar: "٧٥–١٣٠ دينار / يوم" }, perDay: 100 },
  { id: "luxury", label: { en: "Luxury", ar: "فاخرة" }, range: { en: "200+ JOD / day", ar: "٢٠٠+ دينار / يوم" }, perDay: 240 },
];

export const interests = [
  { id: "history", label: { en: "History & Culture", ar: "التاريخ والثقافة" }, icon: "Landmark" },
  { id: "adventure", label: { en: "Adventure", ar: "المغامرة" }, icon: "Mountain" },
  { id: "relax", label: { en: "Relaxation", ar: "الاسترخاء" }, icon: "Waves" },
  { id: "food", label: { en: "Foodie", ar: "الطعام" }, icon: "UtensilsCrossed" },
  { id: "nature", label: { en: "Nature", ar: "الطبيعة" }, icon: "Trees" },
];

type DayTemplate = {
  title: Bi;
  place: string;
  coords: string;
  base: number;
  tags: string[];
  items: Bi[];
};

const dayPool: DayTemplate[] = [
  {
    title: { en: "Amman: Citadel & Old Town", ar: "عمّان: القلعة ووسط البلد" },
    place: "Amman",
    coords: "31.9539° N, 35.9106° E",
    base: 42,
    tags: ["history", "food"],
    items: [
      { en: "Morning at the Amman Citadel & Temple of Hercules", ar: "صباحاً في جبل القلعة ومعبد هرقل" },
      { en: "Roman Theater and the folklore museums", ar: "المدرج الروماني ومتاحف التراث" },
      { en: "Falafel at Hashem and knafeh at Habibah", ar: "فلافل هاشم وكنافة حبيبة" },
      { en: "Sunset stroll on Rainbow Street", ar: "غروب في شارع الرينبو" },
    ],
  },
  {
    title: { en: "Jerash & Ajloun day trip", ar: "رحلة إلى جرش وعجلون" },
    place: "Jerash",
    coords: "32.2808° N, 35.8917° E",
    base: 55,
    tags: ["history", "nature"],
    items: [
      { en: "Hadrian's Arch, Oval Forum and the Cardo", ar: "قوس هادريان والساحة البيضاوية وشارع الأعمدة" },
      { en: "Roman Army & Chariot Experience show", ar: "عرض الجيش الروماني وسباق العربات" },
      { en: "Ajloun Castle ramparts at golden hour", ar: "أسوار قلعة عجلون وقت الغروب" },
      { en: "Biscuit-making with the Ajloun women's co-op", ar: "ورشة حلويات مع جمعية سيدات عجلون" },
    ],
  },
  {
    title: { en: "Petra: the Siq to the Monastery", ar: "البتراء: من السيق إلى الدير" },
    place: "Petra",
    coords: "30.3285° N, 35.4444° E",
    base: 95,
    tags: ["history", "adventure"],
    items: [
      { en: "Enter the Siq at 06:30 before tour groups", ar: "ادخل السيق ٦:٣٠ قبل المجموعات" },
      { en: "Al-Khazneh, Street of Facades, Royal Tombs", ar: "الخزنة وشارع الواجهات والمقابر الملكية" },
      { en: "850 steps up to Ad-Deir (the Monastery)", ar: "٨٥٠ درجة صعوداً إلى الدير" },
      { en: "Bedouin mint tea at the Monastery viewpoint", ar: "شاي بدوي بالنعناع عند إطلالة الدير" },
    ],
  },
  {
    title: { en: "Wadi Rum: desert & Mars valley", ar: "وادي رم: الصحراء ووادي المريخ" },
    place: "Wadi Rum",
    coords: "29.5765° N, 35.4200° E",
    base: 85,
    tags: ["adventure", "nature", "relax"],
    items: [
      { en: "4×4 jeep tour: Lawrence Spring & Khazali Canyon", ar: "جولة جيب: عين لورنس وسيق خزعلي" },
      { en: "Sandboarding on the red dunes", ar: "تزلج على الكثبان الحمراء" },
      { en: "Zarb dinner cooked under the sand", ar: "عشاء زرب مطهو تحت الرمال" },
      { en: "Night in a bubble camp under the stars", ar: "مبيت في مخيم فقاعات تحت النجوم" },
    ],
  },
  {
    title: { en: "Dead Sea: float & mud spa", ar: "البحر الميت: الطفو وحمام الطين" },
    place: "Dead Sea",
    coords: "31.5590° N, 35.4732° E",
    base: 70,
    tags: ["relax", "nature"],
    items: [
      { en: "Float at 430 m below sea level", ar: "اطفُ على ارتفاع ٤٣٠ م تحت سطح البحر" },
      { en: "Black mineral mud wrap", ar: "جلسة طين معدني أسود" },
      { en: "Optional Wadi Mujib Siq Trail (Apr–Oct)", ar: "مسار سيق وادي الموجب (نيسان–تشرين الأول)" },
      { en: "Sunset over the Palestinian hills", ar: "غروب فوق التلال الفلسطينية" },
    ],
  },
  {
    title: { en: "Aqaba: Red Sea reefs", ar: "العقبة: شعاب البحر الأحمر" },
    place: "Aqaba",
    coords: "29.5320° N, 35.0063° E",
    base: 78,
    tags: ["adventure", "relax", "food"],
    items: [
      { en: "Snorkel the Japanese Garden reef", ar: "غطس في شعاب الحديقة اليابانية" },
      { en: "Glass-bottom boat over the C-130 wreck", ar: "قارب زجاجي فوق حطام سي-130" },
      { en: "Sayadieh fish lunch on the corniche", ar: "غداء صيادية على الكورنيش" },
      { en: "Evening in the old souk", ar: "أمسية في السوق القديم" },
    ],
  },
  {
    title: { en: "Dana Reserve & Shobak", ar: "محمية ضانا وقلعة الشوبك" },
    place: "Dana",
    coords: "30.6833° N, 35.6083° E",
    base: 60,
    tags: ["nature", "adventure"],
    items: [
      { en: "Wadi Dana trail through four bio-zones", ar: "مسار وادي ضانا عبر أربع مناطق حيوية" },
      { en: "Silversmith workshop in Dana village", ar: "ورشة صياغة الفضة في قرية ضانا" },
      { en: "Crusader ruins of Shobak Castle", ar: "أطلال قلعة الشوبك الصليبية" },
      { en: "Stargazing dinner at the eco-lodge", ar: "عشاء ورصد نجوم في النزل البيئي" },
    ],
  },
  {
    title: { en: "Madaba, Mount Nebo & Umm ar-Rasas", ar: "مأدبا وجبل نيبو وأم الرصاص" },
    place: "Madaba",
    coords: "31.7160° N, 35.7930° E",
    base: 45,
    tags: ["history", "food"],
    items: [
      { en: "The 6th-century Madaba mosaic map", ar: "خريطة مأدبا الفسيفسائية من القرن السادس" },
      { en: "Moses' viewpoint at Mount Nebo", ar: "إطلالة موسى من جبل نيبو" },
      { en: "Mosaic workshop with local artisans", ar: "ورشة فسيفساء مع حرفيين محليين" },
      { en: "Mansaf lunch, the national dish", ar: "غداء منسف، الطبق الوطني" },
    ],
  },
];

/* Local eateries and rest stops the mock "LLM" mixes into every generation */
const eateries: { name: string; place: string; dish: Bi; price: number }[] = [
  { name: "Hashem Restaurant", place: "Amman", dish: { en: "falafel, ful and mint tea", ar: "فلافل وفول وشاي نعناع" }, price: 4 },
  { name: "Sufra", place: "Amman", dish: { en: "mansaf with jameed", ar: "منسف بالجميد" }, price: 18 },
  { name: "Habibah Sweets", place: "Amman", dish: { en: "knafeh nabulsieh", ar: "كنافة نابلسية" }, price: 2 },
  { name: "Umm Sayyah Home Kitchen", place: "Petra", dish: { en: "galayet bandora", ar: "قلاية بندورة" }, price: 7 },
  { name: "My Mom's Recipe", place: "Petra", dish: { en: "maqluba and mezze", ar: "مقلوبة ومقبلات" }, price: 9 },
  { name: "Lehwa Camp Kitchen", place: "Wadi Rum", dish: { en: "zarb baked under the sand", ar: "زرب مطهو تحت الرمال" }, price: 15 },
  { name: "Beit Khairat Souf", place: "Jerash", dish: { en: "village mezze and freekeh", ar: "مقبلات قروية وفريكة" }, price: 11 },
  { name: "Galleria Dana", place: "Dana", dish: { en: "shrak bread and labneh", ar: "خبز شراك ولبنة" }, price: 8 },
  { name: "Ali Baba", place: "Aqaba", dish: { en: "sayadieh fish rice", ar: "أرز صيادية" }, price: 14 },
  { name: "Haret Jdoudna", place: "Madaba", dish: { en: "mixed grill and arayes", ar: "مشاوي وعرايس" }, price: 13 },
  { name: "Ajloun Forest Café", place: "Ajloun", dish: { en: "sage tea and olive-oil manaqish", ar: "شاي ميرمية ومناقيش" }, price: 5 },
  { name: "Panorama Dead Sea", place: "Dead Sea", dish: { en: "grilled tilapia over the rift", ar: "مشاوي سمك بإطلالة الغور" }, price: 16 },
];

const restStops: Bi[] = [
  { en: "Coffee break at a roadside Bedouin tent with cardamom qahwa", ar: "استراحة قهوة بالهيل في خيمة بدوية على الطريق" },
  { en: "Shaded rest at the local visitor centre before the next drive", ar: "استراحة في مركز الزوار قبل المرحلة التالية" },
  { en: "Fresh pomegranate juice stop in the village square", ar: "توقف لعصير رمان طازج في ساحة القرية" },
  { en: "Sunset tea break on a rock terrace above the valley", ar: "استراحة شاي عند الغروب على شرفة صخرية فوق الوادي" },
  { en: "Bakery stop for warm ka'ak and zaatar before the road", ar: "توقف في المخبز لكعك وزعتر ساخن قبل الطريق" },
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Dynamic itinerary generator (simulated LLM). Every call re-shuffles the day
 * pool, eateries and rest stops so no two generations are identical.
 */
export function generateItinerary(
  days: number,
  budgetPerDay: number,
  picked: string[],
): Itinerary {
  const safeDays = Math.max(1, Math.min(21, Math.round(days) || 1));
  const multiplier = Math.max(0.3, budgetPerDay / 100);

  const scored = shuffle(dayPool)
    .map((d) => ({
      d,
      score: d.tags.filter((t) => picked.includes(t)).length + Math.random() * 0.9,
    }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.d);

  const chosen: DayTemplate[] = [];
  for (let i = 0; i < safeDays; i++) chosen.push(scored[i % scored.length]);

  const stops = shuffle(restStops);
  const plan = chosen.map((d, i) => {
    const local = eateries.filter((e) => e.place === d.place);
    const pool = local.length ? local : eateries;
    const food = shuffle(pool)[0];
    const items = shuffle(d.items).slice(0, 3 + Math.floor(Math.random() * 2));
    return {
      day: i + 1,
      title: d.title,
      place: d.place,
      coords: d.coords,
      cost: Math.round(d.base * (0.6 + multiplier * 0.9) + food.price),
      items,
      food: { name: food.name, dish: food.dish, price: food.price },
      rest: stops[i % stops.length],
    };
  });

  const themes = picked.length ? picked.join(", ") : "a bit of everything";
  return {
    id: `it-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
    days: safeDays,
    budgetPerDay,
    interests: picked,
    total: plan.reduce((s, d) => s + d.cost, 0),
    summary: {
      en: `A ${safeDays}-day Jordan route tuned to ${budgetPerDay} JOD/day and ${themes}.`,
      ar: `مسار أردني لمدة ${safeDays} أيام بميزانية ${budgetPerDay} دينار يومياً حسب اهتماماتك.`,
    },
    plan,
  };
}

/* ---------------- Transit ---------------- */

export const transitStops = [
  "Amman — 7th Circle",
  "Amman — Abdali Bus Complex",
  "Amman — Downtown (Al-Balad)",
  "Amman — Tabarbour Terminal",
  "Amman — Mujamma' Janoubi (South)",
  "Queen Alia Airport",
  "Jerash",
  "Ajloun",
  "Madaba",
  "Dead Sea — Amman Beach",
  "Petra (Wadi Musa)",
  "Aqaba",
  "Wadi Rum Village",
];

export type TransitLeg = {
  operator: string;
  line: Bi;
  fare: number;
  minutes: number;
  walk: number;
  note: Bi;
};

const legTable: Record<string, TransitLeg[]> = {
  "Amman — 7th Circle|Amman — Downtown (Al-Balad)": [
    {
      operator: "Amman Bus",
      line: { en: "Route 97 · Sweifieh ⇄ Downtown", ar: "المسار 97 · الصويفية ⇄ وسط البلد" },
      fare: 0.65,
      minutes: 32,
      walk: 0.4,
      note: { en: "Pay by card or cash on board.", ar: "الدفع بالبطاقة أو نقداً داخل الباص." },
    },
  ],
  "Amman — Downtown (Al-Balad)|Amman — Tabarbour Terminal": [
    {
      operator: "Fast Transit (BRT)",
      line: { en: "BRT Line 1 · Mahatta ⇄ Sweileh", ar: "الباص السريع 1 · المحطة ⇄ صويلح" },
      fare: 0.75,
      minutes: 26,
      walk: 0.6,
      note: { en: "Dedicated lane, every 7 minutes.", ar: "مسار مخصص، كل ٧ دقائق." },
    },
  ],
  "Amman — Tabarbour Terminal|Jerash": [
    {
      operator: "Public Coaster",
      line: { en: "Tabarbour ⇄ Jerash minibus", ar: "كوستر طبربور ⇄ جرش" },
      fare: 1.0,
      minutes: 60,
      walk: 0.9,
      note: { en: "Departs when full, roughly every 30 min.", ar: "ينطلق عند الامتلاء، كل ٣٠ دقيقة تقريباً." },
    },
  ],
  "Amman — Tabarbour Terminal|Ajloun": [
    {
      operator: "Public Coaster",
      line: { en: "Tabarbour ⇄ Ajloun", ar: "كوستر طبربور ⇄ عجلون" },
      fare: 1.35,
      minutes: 95,
      walk: 1.1,
      note: { en: "Take a 1 JOD tuk-tuk up to the castle.", ar: "خذ توك توك بدينار حتى القلعة." },
    },
  ],
  "Amman — Abdali Bus Complex|Petra (Wadi Musa)": [
    {
      operator: "JETT",
      line: { en: "JETT Express · Abdali ⇄ Petra", ar: "جيت السريع · العبدلي ⇄ البتراء" },
      fare: 11.0,
      minutes: 240,
      walk: 0.3,
      note: { en: "One daily departure at 06:30, book ahead.", ar: "رحلة يومية ٦:٣٠ صباحاً، احجز مسبقاً." },
    },
  ],
  "Amman — Abdali Bus Complex|Aqaba": [
    {
      operator: "JETT",
      line: { en: "JETT Deluxe · Abdali ⇄ Aqaba", ar: "جيت ديلوكس · العبدلي ⇄ العقبة" },
      fare: 12.5,
      minutes: 270,
      walk: 0.3,
      note: { en: "Six departures daily on the Desert Highway.", ar: "ست رحلات يومياً عبر الطريق الصحراوي." },
    },
  ],
  "Amman — Mujamma' Janoubi (South)|Madaba": [
    {
      operator: "Public Coaster",
      line: { en: "South Complex ⇄ Madaba", ar: "المجمع الجنوبي ⇄ مأدبا" },
      fare: 0.75,
      minutes: 45,
      walk: 0.5,
      note: { en: "Stops 300 m from the mosaic map church.", ar: "يقف على بعد ٣٠٠ م من كنيسة الخريطة." },
    },
  ],
  "Amman — Mujamma' Janoubi (South)|Dead Sea — Amman Beach": [
    {
      operator: "Public Coaster",
      line: { en: "South Complex ⇄ Rame / Dead Sea", ar: "المجمع الجنوبي ⇄ الرامة / البحر الميت" },
      fare: 1.5,
      minutes: 75,
      walk: 1.4,
      note: { en: "Sparse after 15:00 — plan the return.", ar: "الرحلات قليلة بعد ٣:٠٠ — خطط للعودة." },
    },
  ],
  "Queen Alia Airport|Amman — Downtown (Al-Balad)": [
    {
      operator: "Airport Express",
      line: { en: "Sariyah Airport Express ⇄ 7th Circle / North Terminal", ar: "الاكسبرس ⇄ الدوار السابع / المجمع الشمالي" },
      fare: 3.3,
      minutes: 55,
      walk: 0.2,
      note: { en: "Runs every 30–60 minutes, 24/7.", ar: "كل ٣٠–٦٠ دقيقة على مدار الساعة." },
    },
  ],
  "Petra (Wadi Musa)|Wadi Rum Village": [
    {
      operator: "JETT",
      line: { en: "Petra ⇄ Wadi Rum shuttle", ar: "مكوك البتراء ⇄ وادي رم" },
      fare: 8.0,
      minutes: 120,
      walk: 0.4,
      note: { en: "Camp jeeps meet the bus at the visitor centre.", ar: "جيبات المخيمات تنتظر عند مركز الزوار." },
    },
  ],
};

export function findRoute(from: string, to: string): TransitLeg[] | null {
  if (!from || !to || from === to) return null;
  const direct = legTable[`${from}|${to}`] ?? legTable[`${to}|${from}`];
  if (direct) return direct;
  const hub = "Amman — Tabarbour Terminal";
  const a = legTable[`${from}|${hub}`] ?? legTable[`${hub}|${from}`];
  const b = legTable[`${hub}|${to}`] ?? legTable[`${to}|${hub}`];
  if (a && b) return [...a, ...b];
  return null;
}

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) % 100000;
  return h;
}

/** Fallback fare/duration estimator for any free-text origin/destination pair. */
export function estimateRoute(from: string, to: string): TransitLeg[] {
  const seed = hashString(from.toLowerCase().trim() + "|" + to.toLowerCase().trim());
  const minutes = 25 + (seed % 130);
  const fare = Number((0.45 + (seed % 55) / 10).toFixed(2));
  const walk = Number((0.2 + ((seed % 17) / 10) * 0.5).toFixed(1));
  const operator = minutes > 90 ? "JETT Coach" : seed % 2 === 0 ? "Amman Bus" : "Fast Transit (BRT)";
  return [
    {
      operator,
      line: {
        en: `${from} → ${to}`,
        ar: `${from} ← ${to}`,
      },
      fare,
      minutes,
      walk,
      note: {
        en: "Estimated service based on comparable Jordanian routes. Confirm departure times at the terminal kiosk.",
        ar: "خدمة تقديرية بناءً على مسارات أردنية مشابهة. أكد أوقات المغادرة من شباك المحطة.",
      },
    },
  ];
}

export const popularRoutes = [
  { from: "Amman — Abdali Bus Complex", to: "Petra (Wadi Musa)" },
  { from: "Amman — Tabarbour Terminal", to: "Jerash" },
  { from: "Queen Alia Airport", to: "Amman — Downtown (Al-Balad)" },
  { from: "Amman — Mujamma' Janoubi (South)", to: "Dead Sea — Amman Beach" },
];

/* ---------------- Merchants ---------------- */

export type Merchant = {
  id: string;
  name: Bi;
  type: Bi;
  category: "craft" | "food" | "market";
  city: string;
  rating: number;
  price: 1 | 2 | 3;
  distance: number;
  blurb: Bi;
  emoji: string;
};

export const merchants: Merchant[] = [
  { id: "m1", name: { en: "Bedouin Sand Bottles", ar: "زجاجات الرمل البدوية" }, type: { en: "Craft stall", ar: "بسطة حرفية" }, category: "craft", city: "Petra", rating: 4.8, price: 1, distance: 0.3, blurb: { en: "Fourth-generation artisan pouring coloured Wadi Rum sand into glass.", ar: "حرفي من الجيل الرابع يسكب رمل وادي رم الملون في الزجاج." }, emoji: "🏺" },
  { id: "m2", name: { en: "Umm Sayyah Home Kitchen", ar: "مطبخ أم صياح البيتي" }, type: { en: "Home restaurant", ar: "مطعم بيتي" }, category: "food", city: "Petra", rating: 4.9, price: 2, distance: 0.9, blurb: { en: "Galayet bandora and maqluba cooked by a Bdoul family.", ar: "قلاية بندورة ومقلوبة من مطبخ عائلة بدول." }, emoji: "🍲" },
  { id: "m3", name: { en: "Jerash Mosaic Atelier", ar: "مشغل فسيفساء جرش" }, type: { en: "Workshop", ar: "ورشة" }, category: "craft", city: "Jerash", rating: 4.6, price: 2, distance: 0.4, blurb: { en: "Cut your own tessera coaster in a 45-minute class.", ar: "اصنع قطعتك الفسيفسائية في ورشة ٤٥ دقيقة." }, emoji: "🎨" },
  { id: "m4", name: { en: "Hashem Restaurant", ar: "مطعم هاشم" }, type: { en: "Street legend", ar: "أسطورة الشارع" }, category: "food", city: "Amman", rating: 4.7, price: 1, distance: 0.2, blurb: { en: "Falafel, ful and mint tea since 1952 — open 24 hours.", ar: "فلافل وفول وشاي نعناع منذ 1952 — مفتوح ٢٤ ساعة." }, emoji: "🧆" },
  { id: "m5", name: { en: "Jara Farmers Market", ar: "سوق جارا" }, type: { en: "Weekend market", ar: "سوق نهاية الأسبوع" }, category: "market", city: "Amman", rating: 4.5, price: 1, distance: 1.1, blurb: { en: "Fridays on Rainbow Street: olive oil soap, zaatar, live oud.", ar: "الجمعة في شارع الرينبو: صابون زيت الزيتون والزعتر والعود الحي." }, emoji: "🛍️" },
  { id: "m6", name: { en: "Iraq Al-Amir Women's Co-op", ar: "جمعية سيدات عراق الأمير" }, type: { en: "Craft co-op", ar: "جمعية حرفية" }, category: "craft", city: "Amman", rating: 4.8, price: 2, distance: 3.4, blurb: { en: "Handmade paper, ceramics and soap by rural women.", ar: "ورق وسيراميك وصابون يدوي من صنع نساء الريف." }, emoji: "🧼" },
  { id: "m7", name: { en: "Ajloun Soap House", ar: "بيت صابون عجلون" }, type: { en: "Craft shop", ar: "متجر حرفي" }, category: "craft", city: "Ajloun", rating: 4.7, price: 1, distance: 0.6, blurb: { en: "Cold-pressed olive soap from the surrounding forest groves.", ar: "صابون زيتون معصور على البارد من بساتين الغابة." }, emoji: "🌿" },
  { id: "m8", name: { en: "Beit Sitti", ar: "بيت ستي" }, type: { en: "Cooking class", ar: "درس طبخ" }, category: "food", city: "Amman", rating: 4.9, price: 3, distance: 1.6, blurb: { en: "Cook mansaf in a Jabal Weibdeh family home, then eat together.", ar: "اطبخ المنسف في بيت عائلي بجبل اللويبدة ثم تناولوه معاً." }, emoji: "👩‍🍳" },
  { id: "m9", name: { en: "Aqaba Fishermen's Grill", ar: "مشاوي صيادي العقبة" }, type: { en: "Seafood shack", ar: "كشك بحري" }, category: "food", city: "Aqaba", rating: 4.4, price: 2, distance: 0.7, blurb: { en: "Sayadieh rice with the morning's Red Sea catch.", ar: "أرز صيادية مع صيد البحر الأحمر الطازج." }, emoji: "🐟" },
  { id: "m10", name: { en: "Wadi Rum Weaving Tent", ar: "خيمة نسيج وادي رم" }, type: { en: "Craft tent", ar: "خيمة حرفية" }, category: "craft", city: "Wadi Rum", rating: 4.6, price: 2, distance: 1.9, blurb: { en: "Goat-hair rugs woven on a ground loom by Zalabia women.", ar: "سجاد شعر الماعز المنسوج يدوياً من نساء الزلابية." }, emoji: "🧵" },
];

/* ---------------- Chatbot mock LLM ---------------- */

export const promptChips: Bi[] = [
  { en: "Best local food near Petra?", ar: "أفضل أكل محلي قرب البتراء؟" },
  { en: "How to get to Wadi Rum?", ar: "كيف أصل إلى وادي رم؟" },
  { en: "Jordan Pass details?", ar: "ما هو الأردن باس؟" },
  { en: "Is it safe for solo travelers?", ar: "هل الأردن آمن للمسافر المنفرد؟" },
  { en: "What should I pack?", ar: "ماذا أحزم في حقيبتي؟" },
];

type Answer = { keys: string[]; en: string; ar: string };

const answers: Answer[] = [
  {
    keys: ["food", "eat", "restaurant", "petra", "أكل", "مطعم", "طعام", "البتراء"],
    en: "**Eating around Petra 🍲**\n\n- **Umm Sayyah Home Kitchen** (Wadi Musa) — galayet bandora and maqluba cooked by a Bdoul family, ~7 JOD.\n- **My Mom's Recipe** — generous mezze plates and hot bread, ~9 JOD.\n- **The Basin** inside the park — buffet, pricey (~20 JOD) but the only sit-down option deep in the site.\n- Grab a **mint tea with sage** at any Bedouin stall on the way to the Monastery; 1 JOD and worth it.\n\nTip: eat before 19:00, most Wadi Musa kitchens close early.",
    ar: "**الأكل حول البتراء 🍲**\n\n- **مطبخ أم صياح** في وادي موسى — قلاية بندورة ومقلوبة من عائلة بدول، حوالي ٧ دنانير.\n- **My Mom's Recipe** — مقبلات كريمة وخبز ساخن، حوالي ٩ دنانير.\n- **مطعم الباسن** داخل الموقع — بوفيه غالي (٢٠ ديناراً) لكنه الخيار الوحيد داخل المدينة الأثرية.\n- لا تفوّت **شاي بالنعناع والميرمية** من بسطات البدو في طريق الدير، بدينار واحد.\n\nنصيحة: تعشّى قبل السابعة مساءً، أغلب مطاعم وادي موسى تغلق باكراً.",
  },
  {
    keys: ["wadi rum", "rum", "desert", "وادي رم", "صحراء"],
    en: "**Getting to Wadi Rum 🚌**\n\n- **From Amman:** JETT coach from Abdali to Aqaba (12.5 JOD, ~4.5 h) then a camp transfer, or the direct Petra ⇄ Wadi Rum shuttle (8 JOD, 2 h).\n- **From Petra:** shared minibus leaves Wadi Musa around 06:30, ~7–8 JOD.\n- Entrance to the protected area is **5 JOD**, free with the Jordan Pass.\n- Your camp meets you at the **visitor centre** — jeeps aren't allowed past it without a guide.\n\nStay overnight: the Milky Way over the dunes is the whole point.",
    ar: "**كيف تصل إلى وادي رم 🚌**\n\n- **من عمّان:** باص جيت من العبدلي إلى العقبة (١٢.٥ ديناراً، ٤.٥ ساعة) ثم توصيلة من المخيم، أو مكوك البتراء ⇄ وادي رم مباشرة (٨ دنانير، ساعتان).\n- **من البتراء:** ميني باص مشترك من وادي موسى حوالي ٦:٣٠ صباحاً بـ٧–٨ دنانير.\n- رسوم دخول المحمية **٥ دنانير**، مجانية مع الأردن باس.\n- المخيم يستقبلك في **مركز الزوار**؛ لا يُسمح بدخول السيارات بدون دليل.\n\nبِت ليلة هناك — درب التبانة فوق الكثبان يستحق كل شيء.",
  },
  {
    keys: ["jordan pass", "pass", "ticket", "الأردن باس", "تذكرة"],
    en: "**Jordan Pass 🎟️**\n\nBuy it **online before you fly** — it waives the 40 JOD tourist visa fee if you stay 3+ nights.\n\n| Tier | Price | Petra days |\n|---|---|---|\n| Wanderer | 70 JOD | 1 |\n| Explorer | 75 JOD | 2 |\n| Expert | 80 JOD | 3 |\n\nIt also covers **40+ sites** including Jerash, Ajloun, the Citadel, Umm Qais and Wadi Rum. Petra alone is 50 JOD, so it pays for itself on day one.",
    ar: "**الأردن باس 🎟️**\n\nاشترِه **إلكترونياً قبل السفر** — يعفيك من رسوم تأشيرة السياحة (٤٠ ديناراً) إذا بقيت ٣ ليالٍ أو أكثر.\n\n| الفئة | السعر | أيام البتراء |\n|---|---|---|\n| Wanderer | ٧٠ ديناراً | يوم |\n| Explorer | ٧٥ ديناراً | يومان |\n| Expert | ٨٠ ديناراً | ٣ أيام |\n\nيشمل أيضاً **أكثر من ٤٠ موقعاً** مثل جرش وعجلون والقلعة وأم قيس ووادي رم. تذكرة البتراء وحدها ٥٠ ديناراً، فيغطي نفسه من أول يوم.",
  },
  {
    keys: ["safe", "safety", "solo", "woman", "أمان", "آمن", "منفرد"],
    en: "**Safety 👍**\n\nJordan is one of the safest countries in the region and solo travel — including solo women — is very common. Practical notes:\n\n- Taxis: insist on the meter, or use **Careem / Uber**.\n- Dress modestly outside resorts (shoulders and knees covered).\n- Tourist Police: **911**, and most sites have a dedicated desk.\n- Hitchhiking is normal locally but agree the price first if a car stops.",
    ar: "**الأمان 👍**\n\nالأردن من أكثر دول المنطقة أماناً، والسفر المنفرد — بما فيه للنساء — شائع جداً. ملاحظات عملية:\n\n- التكاسي: أصرّ على العداد أو استخدم **كريم / أوبر**.\n- ارتدِ ملابس محتشمة خارج المنتجعات.\n- الشرطة السياحية: **٩١١**، ومعظم المواقع فيها مكتب مخصص.\n- إذا وقفت لك سيارة، اتفق على الأجرة أولاً.",
  },
  {
    keys: ["pack", "wear", "clothes", "weather", "حقيبة", "ملابس", "طقس"],
    en: "**Packing for Jordan 🎒**\n\n- **Shoes with grip** — Petra is 8+ km of uneven stone a day.\n- Layers: Wadi Rum nights drop near 5 °C in winter while noon hits 30 °C.\n- Reusable bottle + electrolyte tabs; refill stations exist at most sites.\n- Light scarf (shemagh) for sun and for mosque visits.\n- Reef-safe sunscreen for Aqaba, and flip-flops for the Dead Sea's sharp salt crust.",
    ar: "**ماذا تحزم للأردن 🎒**\n\n- **حذاء بقبضة جيدة** — تمشي أكثر من ٨ كم يومياً في البتراء.\n- طبقات ملابس: ليالي وادي رم تقارب ٥ درجات شتاءً بينما الظهيرة ٣٠ درجة.\n- قنينة ماء قابلة لإعادة التعبئة وأقراص أملاح.\n- شماغ أو وشاح خفيف للشمس ولزيارة المساجد.\n- واقٍ شمسي آمن للشعاب في العقبة، وشبشب للبحر الميت بسبب قشرة الملح الحادة.",
  },
  {
    keys: ["dead sea", "float", "البحر الميت"],
    en: "**Dead Sea 🌊**\n\nAt 430 m below sea level it's the lowest point on Earth. Public **Amman Beach** costs ~25 JOD with showers; resorts run 40–60 JOD for a day pass.\n\nRules of the float: no shaving for 24 h beforehand, keep water away from your eyes, 15 minutes max per dip, and always rinse the mud off with fresh water.",
    ar: "**البحر الميت 🌊**\n\nعلى عمق ٤٣٠ م تحت سطح البحر، وهو أخفض نقطة على الأرض. **شاطئ عمّان** العام حوالي ٢٥ ديناراً مع دُشات، والمنتجعات ٤٠–٦٠ ديناراً لليوم.\n\nقواعد الطفو: لا تحلق قبل ٢٤ ساعة، ابتعد عن ملامسة العينين، ١٥ دقيقة كحد أقصى لكل نزول، واشطف الطين بماء عذب.",
  },
  {
    keys: ["money", "cost", "budget", "cash", "فلوس", "ميزانية", "تكلفة"],
    en: "**Money 💵**\n\nCurrency is the **Jordanian Dinar (JOD)**, pegged at ~1 JOD = 1.41 USD. Budget travellers manage on 45–60 JOD/day, mid-range 90–130, luxury 200+.\n\nCards work in Amman and hotels; carry cash for coasters, village stalls and Bedouin camps. Tipping is ~10% in restaurants.",
    ar: "**النقود 💵**\n\nالعملة **الدينار الأردني**، وسعره ثابت تقريباً بـ١.٤١ دولار. المسافر الاقتصادي يحتاج ٤٥–٦٠ ديناراً يومياً، والمتوسط ٩٠–١٣٠، والفاخر ٢٠٠+.\n\nالبطاقات مقبولة في عمّان والفنادق، لكن احمل نقداً للكوسترات وبسطات القرى والمخيمات. البقشيش نحو ١٠٪ في المطاعم.",
  },
];

const fallback = {
  en: "**Here's what I know 🇯🇴**\n\nJordan packs Petra, Wadi Rum, the Dead Sea, Jerash, Aqaba's reefs and the Amman Citadel into a country you can cross in five hours.\n\nAsk me about itineraries, bus fares, opening hours, food, or the Jordan Pass — or open the **AI Trip Planner** and I'll build a full day-by-day plan for you.",
  ar: "**هذا ما أعرفه 🇯🇴**\n\nالأردن يجمع البتراء ووادي رم والبحر الميت وجرش وشعاب العقبة وقلعة عمّان في بلد تعبره خلال خمس ساعات.\n\nاسألني عن البرامج السياحية أو أجرة الباصات أو أوقات الزيارة أو الأكل أو الأردن باس — أو افتح **مخطط الرحلات الذكي** وسأبني لك برنامجاً يوماً بيوم.",
};

export function answerQuestion(q: string, lang: "en" | "ar"): string {
  const lower = q.toLowerCase();
  const hit = answers.find((a) => a.keys.some((k) => lower.includes(k)));
  return (hit ?? fallback)[lang];
}

/* ---------------- Crowd prediction ---------------- */

export const crowdHours = ["07:00", "09:00", "11:00", "13:00", "15:00", "17:00", "19:00"];
/** Extra searchable dish/craft keywords per merchant, used by the Explore search engine. */
export const merchantKeywords: Record<string, string> = {
  m1: "sand bottle art souvenir handicraft glass rimal",
  m2: "mansaf maqluba galayet bandora zarb home food maklouba منسف مقلوبة",
  m3: "mosaic tessera workshop fusayfisa فسيفساء",
  m4: "falafel hummus ful mutabbal knafeh downtown فلافل حمص",
  m5: "zaatar olive oil soap honey market souvenirs زعتر",
  m6: "ceramics pottery paper soap handicraft فخار",
  m7: "olive soap ajloun handmade صابون",
  m8: "mansaf cooking class knafeh maqluba warak enab منسف كنافة",
  m9: "sayadieh fish seafood grill samak سمك صيادية",
  m10: "bedouin rug weaving carpet goat hair kilim سجاد",
};
