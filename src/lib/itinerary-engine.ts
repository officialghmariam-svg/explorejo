import type { Itinerary } from "@/lib/app-state";

export type Bi = { en: string; ar: string };
export type Tier = "shoestring" | "value" | "comfort" | "luxury";

export function tierFor(budgetPerDay: number): Tier {
  if (budgetPerDay < 45) return "shoestring";
  if (budgetPerDay < 95) return "value";
  if (budgetPerDay < 170) return "comfort";
  return "luxury";
}

export const tierLabel: Record<Tier, Bi> = {
  shoestring: { en: "Shoestring", ar: "اقتصادي جداً" },
  value: { en: "Smart value", ar: "قيمة ذكية" },
  comfort: { en: "Comfort", ar: "مريح" },
  luxury: { en: "Luxury", ar: "فاخر" },
};

type Dest = {
  id: string;
  city: Bi;
  place: string;
  coords: string;
  tags: string[];
  /** Minimum realistic daily spend to include this destination. */
  floor: number;
  core: Bi[];
  byTier: Record<Tier, Bi[]>;
};

const destinations: Dest[] = [
  {
    id: "amman",
    city: { en: "Amman", ar: "عمّان" },
    place: "Amman",
    coords: "31.9539° N, 35.9106° E",
    tags: ["history", "food", "culture"],
    floor: 0,
    core: [
      { en: "Amman Citadel and the Temple of Hercules", ar: "جبل القلعة ومعبد هرقل" },
      { en: "Roman Theater and the folklore museums", ar: "المدرج الروماني ومتاحف التراث" },
      { en: "Downtown souk, spice alleys and Duke's Diwan", ar: "سوق وسط البلد وأزقة البهارات وديوان الدوق" },
    ],
    byTier: {
      shoestring: [
        { en: "Ride Amman Bus 25 and BRT 101 all day for under 2 JOD", ar: "تنقل بباص عمّان 25 والسريع 101 طوال اليوم بأقل من ديناريْن" },
        { en: "Free-entry street art walk in Jabal Al-Weibdeh", ar: "جولة مجانية لفن الشارع في جبل اللويبدة" },
      ],
      value: [
        { en: "Jordan Museum ticket, then Rainbow Street on foot", ar: "متحف الأردن ثم شارع الرينبو مشياً" },
        { en: "Careem hops between the hills instead of walking the stairs", ar: "تنقل بكريم بين الجبال بدل صعود الدرج" },
      ],
      comfort: [
        { en: "Guided old-town walking tour with a licensed Amman guide", ar: "جولة مع دليل مرخّص في المدينة القديمة" },
        { en: "Rooftop dinner over the Citadel with reserved seating", ar: "عشاء على سطح يطل على القلعة بحجز مسبق" },
      ],
      luxury: [
        { en: "Private car and English/Arabic guide for the full day", ar: "سيارة خاصة ودليل بالعربية والإنجليزية طوال اليوم" },
        { en: "Chef's tasting menu of modern Levantine cuisine in Abdoun", ar: "قائمة تذوق شامية معاصرة في عبدون" },
      ],
    },
  },
  {
    id: "jerash",
    city: { en: "Jerash & Ajloun", ar: "جرش وعجلون" },
    place: "Jerash",
    coords: "32.2808° N, 35.8917° E",
    tags: ["history", "nature"],
    floor: 0,
    core: [
      { en: "Hadrian's Arch, the Oval Forum and the Cardo", ar: "قوس هادريان والساحة البيضاوية وشارع الأعمدة" },
      { en: "Ajloun Castle ramparts at golden hour", ar: "أسوار قلعة عجلون وقت الغروب" },
    ],
    byTier: {
      shoestring: [
        { en: "Coaster from Tabarbour (about 1 JOD each way)", ar: "كوستر من طبربور بنحو دينار للاتجاه" },
        { en: "Picnic lunch of shrak bread, labneh and tomatoes", ar: "غداء خفيف: خبز شراك ولبنة وبندورة" },
      ],
      value: [
        { en: "Roman Army & Chariot Experience show", ar: "عرض الجيش الروماني وسباق العربات" },
        { en: "Biscuit workshop with the Ajloun women's co-op", ar: "ورشة حلويات مع جمعية سيدات عجلون" },
      ],
      comfort: [
        { en: "Half-day driver covering both sites without waiting", ar: "سائق نصف يوم يغطي الموقعين بلا انتظار" },
        { en: "Ajloun Forest Reserve cabin lunch among the oaks", ar: "غداء في أكواخ محمية عجلون بين أشجار البلوط" },
      ],
      luxury: [
        { en: "Private archaeologist-led tour of ancient Gerasa", ar: "جولة خاصة مع عالم آثار في جراسا القديمة" },
        { en: "Sunset zipline and eco-lodge dinner in Ajloun Forest", ar: "زيبلاين عند الغروب وعشاء في النزل البيئي بعجلون" },
      ],
    },
  },
  {
    id: "petra",
    city: { en: "Petra", ar: "البتراء" },
    place: "Petra",
    coords: "30.3285° N, 35.4444° E",
    tags: ["history", "adventure"],
    floor: 0,
    core: [
      { en: "Enter the Siq at 06:30, before the tour groups", ar: "ادخل السيق ٦:٣٠ قبل المجموعات" },
      { en: "Al-Khazneh, Street of Facades and the Royal Tombs", ar: "الخزنة وشارع الواجهات والمقابر الملكية" },
    ],
    byTier: {
      shoestring: [
        { en: "Walk the full 850 steps to the Monastery — no donkey fee", ar: "اصعد ٨٥٠ درجة للدير مشياً بلا أجرة حمار" },
        { en: "Refill water at the Basin taps and skip the buffet", ar: "املأ الماء من صنابير الباسن وتجاوز البوفيه" },
      ],
      value: [
        { en: "Al-Khubtha trail to the Treasury viewpoint", ar: "مسار الخبثة لإطلالة الخزنة من الأعلى" },
        { en: "Petra by Night candles (Mon/Wed/Thu)", ar: "ليالي البتراء بالشموع (الاثنين والأربعاء والخميس)" },
      ],
      comfort: [
        { en: "Licensed guide for the first three hours of the site", ar: "دليل مرخّص لأول ثلاث ساعات في الموقع" },
        { en: "Back-door hike from Little Petra with a local Bdoul guide", ar: "مسار الباب الخلفي من البتراء الصغيرة مع دليل بدول" },
      ],
      luxury: [
        { en: "Private guide, porter and reserved cave-terrace lunch", ar: "دليل خاص وحمّال وغداء محجوز على شرفة الكهف" },
        { en: "Helicopter-view spa evening at a Wadi Musa five-star", ar: "أمسية سبا في فندق خمس نجوم بوادي موسى" },
      ],
    },
  },
  {
    id: "wadi-rum",
    city: { en: "Wadi Rum", ar: "وادي رم" },
    place: "Wadi Rum",
    coords: "29.5765° N, 35.4200° E",
    tags: ["adventure", "nature", "relax"],
    floor: 0,
    core: [
      { en: "Lawrence Spring, Khazali Canyon and the red dunes", ar: "عين لورنس وسيق خزعلي والكثبان الحمراء" },
    ],
    byTier: {
      shoestring: [
        { en: "Shared 2-hour jeep tour with other travellers", ar: "جولة جيب مشتركة لساعتين مع مسافرين آخرين" },
        { en: "Basic goat-hair tent, mattress and shared mezze", ar: "خيمة شعر ماعز بسيطة وفرشة ومقبلات مشتركة" },
      ],
      value: [
        { en: "Half-day jeep circuit plus sandboarding", ar: "جولة جيب نصف يوم وتزلج على الرمال" },
        { en: "Zarb dinner baked under the sand at camp", ar: "عشاء زرب مطهو تحت الرمال في المخيم" },
      ],
      comfort: [
        { en: "Full-day jeep, Burdah arch scramble and camel sunset", ar: "جيب يوم كامل وتسلق قوس البردة وجمال عند الغروب" },
        { en: "Private-bathroom tent with heating", ar: "خيمة بحمام خاص وتدفئة" },
      ],
      luxury: [
        { en: "Hot-air balloon at dawn over the valley", ar: "منطاد عند الفجر فوق الوادي" },
        { en: "Martian bubble suite with skylight and private chef", ar: "جناح فقاعي بسقف زجاجي وطاهٍ خاص" },
      ],
    },
  },
  {
    id: "dead-sea",
    city: { en: "Dead Sea", ar: "البحر الميت" },
    place: "Dead Sea",
    coords: "31.5590° N, 35.4732° E",
    tags: ["relax", "nature"],
    floor: 0,
    core: [{ en: "Float at 430 m below sea level", ar: "اطفُ على عمق ٤٣٠ م تحت سطح البحر" }],
    byTier: {
      shoestring: [
        { en: "Public Amman Beach entry with showers (~25 JOD)", ar: "دخول شاطئ عمّان العام مع دُشات (~٢٥ ديناراً)" },
        { en: "Coaster back to the South Terminal before 15:00", ar: "كوستر العودة للمجمع الجنوبي قبل الثالثة" },
      ],
      value: [
        { en: "Black mineral mud wrap on the shore", ar: "جلسة طين معدني أسود على الشاطئ" },
        { en: "Wadi Mujib Siq Trail canyon wade (Apr–Oct)", ar: "مسار سيق وادي الموجب (نيسان–تشرين الأول)" },
      ],
      comfort: [
        { en: "Resort day pass with pools and towel service", ar: "تذكرة يوم في منتجع مع مسابح وخدمة مناشف" },
        { en: "Hammamat Ma'in hot waterfall stop on the way", ar: "توقف في شلالات حمامات ماعين الساخنة" },
      ],
      luxury: [
        { en: "Overnight suite with private beach access", ar: "جناح بمبيت وإطلالة وشاطئ خاص" },
        { en: "90-minute salt-and-mineral spa ritual", ar: "طقس سبا بالملح والمعادن لتسعين دقيقة" },
      ],
    },
  },
  {
    id: "aqaba",
    city: { en: "Aqaba", ar: "العقبة" },
    place: "Aqaba",
    coords: "29.5320° N, 35.0063° E",
    tags: ["relax", "adventure", "food"],
    floor: 0,
    core: [{ en: "Red Sea reefs and the old souk in the evening", ar: "شعاب البحر الأحمر والسوق القديم مساءً" }],
    byTier: {
      shoestring: [
        { en: "Free public beach snorkelling at the South Beach", ar: "غطس مجاني في الشاطئ الجنوبي العام" },
        { en: "Street sayadieh and fresh juice on the corniche", ar: "صيادية من بسطة وعصير طازج على الكورنيش" },
      ],
      value: [
        { en: "Glass-bottom boat over the C-130 wreck", ar: "قارب زجاجي فوق حطام سي-130" },
        { en: "Japanese Garden reef snorkel with gear rental", ar: "غطس شعاب الحديقة اليابانية مع تأجير معدات" },
      ],
      comfort: [
        { en: "Two-tank dive with a PADI centre", ar: "غطستان مع مركز غوص PADI" },
        { en: "Sunset catamaran with dinner on board", ar: "إبحار كتماران عند الغروب مع عشاء" },
      ],
      luxury: [
        { en: "Private yacht charter to the Tala Bay reefs", ar: "استئجار يخت خاص إلى شعاب تالا باي" },
        { en: "Beachfront resort seafood tasting menu", ar: "قائمة تذوق بحرية في منتجع على الشاطئ" },
      ],
    },
  },
  {
    id: "dana",
    city: { en: "Dana & Shobak", ar: "ضانا والشوبك" },
    place: "Dana",
    coords: "30.6833° N, 35.6083° E",
    tags: ["nature", "adventure"],
    floor: 0,
    core: [{ en: "Wadi Dana trail through four bio-zones", ar: "مسار وادي ضانا عبر أربع مناطق حيوية" }],
    byTier: {
      shoestring: [
        { en: "Self-guided village loop and Shobak Castle ruins", ar: "جولة ذاتية في القرية وأطلال قلعة الشوبك" },
        { en: "Dorm bed in the village guesthouse", ar: "سرير في بيت ضيافة القرية" },
      ],
      value: [
        { en: "Silversmith workshop in Dana village", ar: "ورشة صياغة الفضة في قرية ضانا" },
        { en: "Guided half-day reserve hike", ar: "مسار نصف يوم في المحمية مع دليل" },
      ],
      comfort: [
        { en: "Feynan Ecolodge candlelit night and Bedouin tea ritual", ar: "ليلة على ضوء الشموع في فينان وطقس شاي بدوي" },
        { en: "Shuttle transfer instead of the switchback drive", ar: "توصيلة بدل قيادة المنعطفات الجبلية" },
      ],
      luxury: [
        { en: "Private naturalist guide and packed gourmet trail lunch", ar: "دليل طبيعة خاص وغداء فاخر على المسار" },
        { en: "Stargazing dinner set on the reserve escarpment", ar: "عشاء ورصد نجوم على حافة المحمية" },
      ],
    },
  },
  {
    id: "madaba",
    city: { en: "Madaba & Mount Nebo", ar: "مأدبا وجبل نيبو" },
    place: "Madaba",
    coords: "31.7160° N, 35.7930° E",
    tags: ["history", "food", "culture"],
    floor: 0,
    core: [
      { en: "The 6th-century Madaba mosaic map", ar: "خريطة مأدبا الفسيفسائية من القرن السادس" },
      { en: "Moses' viewpoint at Mount Nebo", ar: "إطلالة موسى من جبل نيبو" },
    ],
    byTier: {
      shoestring: [
        { en: "Coaster from the South Terminal (0.75 JOD)", ar: "كوستر من المجمع الجنوبي بـ٠.٧٥ دينار" },
        { en: "Free wander through the Byzantine church lanes", ar: "تجول مجاني في أزقة الكنائس البيزنطية" },
      ],
      value: [
        { en: "Mosaic workshop with local artisans", ar: "ورشة فسيفساء مع حرفيين محليين" },
        { en: "Umm ar-Rasas stylite tower detour", ar: "تعريجة إلى برج الناسك في أم الرصاص" },
      ],
      comfort: [
        { en: "Madaba–Nebo–Baptism Site driver loop", ar: "جولة بسائق: مأدبا ونيبو والمغطس" },
        { en: "Courtyard mansaf lunch at a heritage house", ar: "غداء منسف في بيت تراثي بفناء" },
      ],
      luxury: [
        { en: "Private curator visit to the Archaeological Park", ar: "زيارة خاصة مع أمين المتحف للحديقة الأثرية" },
        { en: "Cooking class with a Madaba family, then dinner", ar: "درس طبخ مع عائلة مأدباوية ثم العشاء" },
      ],
    },
  },
  {
    id: "umm-qais",
    city: { en: "Umm Qais & the North", ar: "أم قيس والشمال" },
    place: "Umm Qais",
    coords: "32.6531° N, 35.6811° E",
    tags: ["history", "nature", "culture"],
    floor: 0,
    core: [{ en: "Black basalt Gadara overlooking the Sea of Galilee", ar: "جدارا البازلتية المطلة على بحيرة طبريا" }],
    byTier: {
      shoestring: [
        { en: "Irbid coaster and a shared taxi up to the ruins", ar: "كوستر إربد وسيارة مشتركة حتى الأطلال" },
        { en: "Village bakery lunch of taboon bread and zaatar", ar: "غداء من مخبز القرية: خبز طابون وزعتر" },
      ],
      value: [
        { en: "Beit Al Baraka community cycling loop", ar: "جولة دراجات مع مبادرة بيت البركة" },
        { en: "Olive-press visit in the surrounding groves", ar: "زيارة معصرة زيتون في البساتين المحيطة" },
      ],
      comfort: [
        { en: "Guided Decapolis morning and terrace lunch", ar: "صباح مع دليل في الديكابوليس وغداء على الشرفة" },
        { en: "Himmeh hot springs soak in the afternoon", ar: "استرخاء في حمّة الشونة بعد الظهر" },
      ],
      luxury: [
        { en: "Private heritage-house stay above the valley", ar: "إقامة في بيت تراثي خاص يطل على الوادي" },
        { en: "Farm-to-table northern tasting dinner", ar: "عشاء تذوق شمالي من المزرعة إلى المائدة" },
      ],
    },
  },
  {
    id: "salt",
    city: { en: "As-Salt & the Jordan Valley", ar: "السلط وغور الأردن" },
    place: "As-Salt",
    coords: "32.0392° N, 35.7272° E",
    tags: ["culture", "history", "food"],
    floor: 0,
    core: [{ en: "Ottoman yellow-stone staircases and the Harmony Trail", ar: "أدراج السلط الحجرية العثمانية ودرب التسامح" }],
    byTier: {
      shoestring: [
        { en: "Free Harmony Trail walk with the town map", ar: "درب التسامح مجاناً مع خريطة البلدة" },
        { en: "Kunafa and tea in Al-Hammam Street", ar: "كنافة وشاي في شارع الحمام" },
      ],
      value: [
        { en: "Abu Jaber Museum and the soap-making house", ar: "متحف أبو جابر وبيت صناعة الصابون" },
        { en: "Baptism Site (Bethany) afternoon visit", ar: "زيارة المغطس بعد الظهر" },
      ],
      comfort: [
        { en: "Host-family lunch in a restored Ottoman house", ar: "غداء عائلي في بيت عثماني مرمم" },
        { en: "Driver loop down to the valley farms", ar: "جولة بسائق نزولاً إلى مزارع الغور" },
      ],
      luxury: [
        { en: "Private heritage curator tour of the old town", ar: "جولة خاصة مع أمين تراث في البلدة القديمة" },
        { en: "Valley estate dinner with citrus-farm produce", ar: "عشاء في مزرعة الغور من إنتاج الحمضيات" },
      ],
    },
  },
];

type Eatery = { name: string; place: string; dish: Bi; price: number; tiers: Tier[] };

const eateries: Eatery[] = [
  { name: "Hashem Restaurant", place: "Amman", dish: { en: "falafel, ful and mint tea", ar: "فلافل وفول وشاي نعناع" }, price: 3, tiers: ["shoestring", "value"] },
  { name: "Habibah Sweets", place: "Amman", dish: { en: "knafeh nabulsieh by the slice", ar: "كنافة نابلسية بالقطعة" }, price: 2, tiers: ["shoestring", "value"] },
  { name: "Sufra", place: "Amman", dish: { en: "mansaf with jameed", ar: "منسف بالجميد" }, price: 19, tiers: ["comfort", "luxury"] },
  { name: "Fakhreldin", place: "Amman", dish: { en: "fine Levantine mezze tasting", ar: "تذوق مقبلات شامية راقية" }, price: 38, tiers: ["luxury"] },
  { name: "Beit Sitti", place: "Amman", dish: { en: "cook-and-eat maqluba class", ar: "درس طبخ مقلوبة ثم الغداء" }, price: 30, tiers: ["comfort", "luxury"] },
  { name: "Al-Quds Restaurant", place: "Amman", dish: { en: "mansaf by the plate", ar: "منسف بالصحن" }, price: 8, tiers: ["value"] },
  { name: "Al-Qantarah Restaurant", place: "Petra", dish: { en: "open buffet with mansaf and maqluba", ar: "بوفيه مفتوح فيه منسف ومقلوبة" }, price: 10, tiers: ["shoestring", "value"] },
  { name: "My Mom's Recipe", place: "Petra", dish: { en: "maqluba and mezze", ar: "مقلوبة ومقبلات" }, price: 11, tiers: ["value", "comfort"] },
  { name: "The Cave Bar", place: "Petra", dish: { en: "grill dinner in a Nabataean tomb", ar: "عشاء مشاوي داخل مدفن نبطي" }, price: 34, tiers: ["comfort", "luxury"] },
  { name: "Rum Stars Camp", place: "Wadi Rum", dish: { en: "zarb baked under the sand at the camp", ar: "زرب مطهو تحت الرمال بالمخيم" }, price: 14, tiers: ["shoestring", "value", "comfort"] },
  { name: "Memories Aicha Luxury Camp", place: "Wadi Rum", dish: { en: "private four-course desert dinner", ar: "عشاء صحراوي خاص من أربعة أطباق" }, price: 45, tiers: ["luxury"] },
  { name: "Beit Khairat Souf", place: "Jerash", dish: { en: "village mezze and freekeh", ar: "مقبلات قروية وفريكة" }, price: 11, tiers: ["value", "comfort"] },
  { name: "Jerash Rest House", place: "Jerash", dish: { en: "shawarma plate near the gate", ar: "صحن شاورما قرب البوابة" }, price: 5, tiers: ["shoestring"] },
  { name: "Dana Guest House (RSCN)", place: "Dana", dish: { en: "set dinner on the valley terrace", ar: "عشاء على تراس الوادي" }, price: 12, tiers: ["shoestring", "value"] },
  { name: "Feynan Ecolodge Table", place: "Dana", dish: { en: "vegetarian candlelit set menu", ar: "قائمة نباتية على ضوء الشموع" }, price: 26, tiers: ["comfort", "luxury"] },
  { name: "Ali Baba", place: "Aqaba", dish: { en: "sayadieh fish rice", ar: "أرز صيادية" }, price: 14, tiers: ["value", "comfort"] },
  { name: "Captain's Restaurant", place: "Aqaba", dish: { en: "Red Sea seafood platter", ar: "طبق مأكولات البحر الأحمر" }, price: 32, tiers: ["comfort", "luxury"] },
  { name: "Hashem Restaurant Aqaba", place: "Aqaba", dish: { en: "falafel, hummus and ful", ar: "فلافل وحمص وفول" }, price: 3, tiers: ["shoestring"] },
  { name: "Haret Jdoudna", place: "Madaba", dish: { en: "mixed grill and arayes", ar: "مشاوي وعرايس" }, price: 15, tiers: ["value", "comfort", "luxury"] },
  { name: "Ayola Café", place: "Madaba", dish: { en: "sage tea and manaqish", ar: "شاي ميرمية ومناقيش" }, price: 4, tiers: ["shoestring"] },
  { name: "Panorama Dead Sea", place: "Dead Sea", dish: { en: "grilled tilapia over the rift", ar: "مشاوي سمك بإطلالة الغور" }, price: 17, tiers: ["value", "comfort"] },
  { name: "Ma'in Resort Terrace", place: "Dead Sea", dish: { en: "spa lunch beside the hot falls", ar: "غداء سبا بجانب الشلالات الساخنة" }, price: 35, tiers: ["luxury"] },
  { name: "Umm Qais Beit Al Baraka", place: "Umm Qais", dish: { en: "farm-cooked galayet and taboon bread", ar: "قلاية من المزرعة وخبز طابون" }, price: 12, tiers: ["value", "comfort", "luxury"] },
  { name: "Al-Salt Kunafa House", place: "As-Salt", dish: { en: "hot kunafa and cardamom coffee", ar: "كنافة ساخنة وقهوة بالهيل" }, price: 3, tiers: ["shoestring", "value"] },
  { name: "Beit Aziz", place: "As-Salt", dish: { en: "Ottoman-house set lunch", ar: "غداء في بيت عثماني" }, price: 22, tiers: ["comfort", "luxury"] },
];

const restStops: Record<Tier, Bi[]> = {
  shoestring: [
    { en: "Roadside kiosk stop: 0.30 JOD tea and shade", ar: "استراحة بسطة على الطريق: شاي بـ٠.٣٠ وظل" },
    { en: "Free water refill and rest at the site visitor centre", ar: "تعبئة ماء مجانية واستراحة في مركز الزوار" },
    { en: "Bakery break for warm ka'ak and zaatar", ar: "استراحة مخبز لكعك وزعتر ساخن" },
  ],
  value: [
    { en: "Cardamom qahwa at a roadside Bedouin tent", ar: "قهوة بالهيل في خيمة بدوية على الطريق" },
    { en: "Fresh pomegranate juice in the village square", ar: "عصير رمان طازج في ساحة القرية" },
    { en: "Shaded mint-lemon break before the next drive", ar: "استراحة ليمون بالنعناع قبل المرحلة التالية" },
  ],
  comfort: [
    { en: "Café stop with air-conditioning and strong Turkish coffee", ar: "استراحة مقهى مكيّف وقهوة تركية" },
    { en: "Hotel lobby rest and a cold towel before the evening", ar: "استراحة في لوبي الفندق ومنشفة باردة قبل المساء" },
    { en: "Sunset tea terrace above the valley", ar: "شاي الغروب على شرفة فوق الوادي" },
  ],
  luxury: [
    { en: "Chauffeur-served refreshments between stops", ar: "مرطبات يقدمها السائق الخاص بين المحطات" },
    { en: "Lounge break with dates, qahwa and cold towels", ar: "استراحة صالة مع تمر وقهوة ومناشف باردة" },
    { en: "Private spa half-hour before dinner", ar: "نصف ساعة سبا خاص قبل العشاء" },
  ],
};

const transportNote: Record<Tier, Bi> = {
  shoestring: { en: "public coasters and Amman Bus", ar: "الكوسترات العامة وباص عمّان" },
  value: { en: "JETT coaches with occasional taxis", ar: "باصات جيت مع تكاسي أحياناً" },
  comfort: { en: "a shared driver for the long legs", ar: "سائق مشترك للمسافات الطويلة" },
  luxury: { en: "a private car with a licensed guide", ar: "سيارة خاصة مع دليل مرخّص" },
};

function shuffle<T>(arr: T[], rnd: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function mulberry(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministic-per-seed itinerary composer. Budget tier and duration change
 * which destinations, activities, restaurants and rest stops are eligible, so
 * a 20 JOD/day 2-day trip and a 220 JOD/day 10-day trip share nothing.
 */
export function composeItinerary(
  days: number,
  budgetPerDay: number,
  picked: string[],
  seed = Date.now() + Math.floor(Math.random() * 100000),
): Itinerary {
  const safeDays = Math.max(1, Math.min(21, Math.round(days) || 1));
  const budget = Math.max(10, Math.round(budgetPerDay) || 10);
  const tier = tierFor(budget);
  const rnd = mulberry(seed);

  // Long, low-budget trips stay north/central; short luxury trips fly south fast.
  const reach = safeDays >= 5 ? 1 : tier === "shoestring" ? 0.55 : 0.85;
  const ranked = shuffle(destinations, rnd)
    .map((d) => {
      const match = d.tags.filter((tg) => picked.some((p) => p.toLowerCase().includes(tg))).length;
      const far = ["petra", "wadi-rum", "aqaba", "dana"].includes(d.id) ? 1 : 0;
      return { d, s: match * 2 + rnd() * 1.4 - (far ? (1 - reach) * 3 : 0) };
    })
    .sort((a, b) => b.s - a.s)
    .map((x) => x.d);

  const chosen: Dest[] = [];
  for (let i = 0; i < safeDays; i += 1) chosen.push(ranked[i % ranked.length]);

  const stops = shuffle(restStops[tier], rnd);
  const plan = chosen.map((d, i) => {
    const pool = eateries.filter((e) => e.place === d.place && e.tiers.includes(tier));
    const wide = pool.length ? pool : eateries.filter((e) => e.tiers.includes(tier));
    const food = shuffle(wide, rnd)[0];
    const tierItems = shuffle(d.byTier[tier], rnd);
    const coreItems = shuffle(d.core, rnd);
    const items = [...coreItems.slice(0, tier === "shoestring" ? 1 : 2), ...tierItems.slice(0, 2)];
    const variance = 0.82 + rnd() * 0.36;
    const cost = Math.max(8, Math.round(budget * variance));
    return {
      day: i + 1,
      title: {
        en: `Day ${i + 1} · ${d.city.en}`,
        ar: `اليوم ${i + 1} · ${d.city.ar}`,
      },
      place: d.place,
      coords: d.coords,
      cost,
      items,
      food: { name: food.name, dish: food.dish, price: food.price, area: food.place },
      rest: stops[i % stops.length],
    };
  });

  const themes = picked.length ? picked.join(", ") : "a bit of everything";
  const total = plan.reduce((s, d) => s + d.cost, 0);
  return {
    id: `it-${seed}-${Math.floor(rnd() * 9999)}`,
    days: safeDays,
    budgetPerDay: budget,
    interests: picked,
    total,
    summary: {
      en: `A ${safeDays}-day ${tierLabel[tier].en.toLowerCase()} route across Jordan at ${budget} JOD/day, travelling by ${transportNote[tier].en}, built around ${themes}.`,
      ar: `مسار أردني ${tierLabel[tier].ar} لمدة ${safeDays} يوم بميزانية ${budget} دينار يومياً، بالتنقل عبر ${transportNote[tier].ar}، مبني على اهتماماتك.`,
    },
    plan,
  };
}
