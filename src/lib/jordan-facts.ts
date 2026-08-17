/**
 * Curated "Fact of the Day" (معلومة اليوم) library — Jordanian culture, history,
 * geography and landmarks. Facts are factual and deliberately non-generic.
 */
export type Bi = { en: string; ar: string };

export type JordanFact = {
  id: string;
  icon: "landmark" | "mountain" | "waves" | "utensils" | "scroll" | "star";
  topic: Bi;
  text: Bi;
};

export const jordanFacts: JordanFact[] = [
  {
    id: "petra-unexcavated",
    icon: "landmark",
    topic: { en: "Petra", ar: "البتراء" },
    text: {
      en: "Archaeologists estimate only about 15% of Petra has been excavated — the other 85% is still buried under sand and rock.",
      ar: "يُقدّر علماء الآثار أن ما تم التنقيب عنه في البتراء لا يزيد عن 15% فقط، وأن 85% منها ما زال مدفوناً تحت الرمل والصخر.",
    },
  },
  {
    id: "dead-sea-lowest",
    icon: "waves",
    topic: { en: "The Dead Sea", ar: "البحر الميت" },
    text: {
      en: "The Dead Sea shore sits roughly 430 metres below sea level — the lowest dry land on Earth, and it keeps dropping about a metre every year.",
      ar: "يقع شاطئ البحر الميت على نحو 430 متراً تحت مستوى سطح البحر — أوطأ نقطة يابسة على الأرض، ومستواه ينخفض حوالي متر كل عام.",
    },
  },
  {
    id: "wadi-rum-mars",
    icon: "mountain",
    topic: { en: "Wadi Rum", ar: "وادي رم" },
    text: {
      en: "Wadi Rum's red sandstone has doubled as Mars in films like The Martian, Dune and Rogue One — locals call it \"Hollywood's desert\".",
      ar: "صحراء وادي رم الحمراء مثّلت كوكب المريخ في أفلام مثل The Martian وDune وRogue One، ويسميها الأهالي «صحراء هوليوود».",
    },
  },
  {
    id: "jerash-decapolis",
    icon: "scroll",
    topic: { en: "Jerash", ar: "جرش" },
    text: {
      en: "Jerash (ancient Gerasa) is one of the best-preserved Roman provincial cities in the world, and its Oval Plaza drainage system still works after nineteen centuries.",
      ar: "جرش (جراسا القديمة) من أفضل المدن الرومانية المحفوظة في العالم، ونظام تصريف الساحة البيضاوية فيها ما زال يعمل بعد تسعة عشر قرناً.",
    },
  },
  {
    id: "citadel-layers",
    icon: "landmark",
    topic: { en: "Amman Citadel", ar: "جبل القلعة" },
    text: {
      en: "Amman Citadel has been continuously occupied for over 7,000 years — Bronze Age, Ammonite, Roman, Byzantine and Umayyad layers all sit on one hill.",
      ar: "جبل القلعة في عمّان مأهول منذ أكثر من 7000 سنة — طبقات من العصر البرونزي والعمونيين والرومان والبيزنطيين والأمويين على تلة واحدة.",
    },
  },
  {
    id: "amman-philadelphia",
    icon: "scroll",
    topic: { en: "Amman", ar: "عمّان" },
    text: {
      en: "Amman was called Philadelphia in Roman times, after Ptolemy II Philadelphus — before that it was the Ammonite capital Rabbath Ammon.",
      ar: "كانت عمّان تُسمّى فيلادلفيا في العهد الروماني نسبةً لبطليموس الثاني، وقبل ذلك كانت ربة عمّون عاصمة العمونيين.",
    },
  },
  {
    id: "mansaf",
    icon: "utensils",
    topic: { en: "Food", ar: "المطبخ" },
    text: {
      en: "Mansaf — lamb cooked in fermented dried yoghurt (jameed) over rice and shrak bread — is Jordan's national dish, and it is traditionally eaten with the right hand while standing.",
      ar: "المنسف — لحم الخروف المطبوخ بالجميد فوق الأرز وخبز الشراك — هو الطبق الوطني الأردني، ويؤكل تقليدياً باليد اليمنى وقوفاً.",
    },
  },
  {
    id: "madaba-map",
    icon: "scroll",
    topic: { en: "Madaba", ar: "مأدبا" },
    text: {
      en: "The 6th-century mosaic floor in Madaba's St George's Church holds the oldest surviving map of the Holy Land, made from more than two million tesserae.",
      ar: "أرضية الفسيفساء في كنيسة القديس جورج بمأدبا من القرن السادس تحمل أقدم خريطة باقية للأرض المقدسة، وصُنعت من أكثر من مليوني قطعة فسيفساء.",
    },
  },
  {
    id: "aqaba-coral",
    icon: "waves",
    topic: { en: "Aqaba", ar: "العقبة" },
    text: {
      en: "Aqaba's 27 km of Red Sea coastline hosts over 500 coral species — and one of the world's few underwater military museums, with tanks sunk as artificial reefs.",
      ar: "27 كم من ساحل العقبة على البحر الأحمر تضم أكثر من 500 نوع من الشعاب المرجانية، وأحد المتاحف العسكرية الغارقة النادرة في العالم بمدرعات أُغرقت كشعاب صناعية.",
    },
  },
  {
    id: "jordan-pass",
    icon: "star",
    topic: { en: "Travel tip", ar: "نصيحة سفر" },
    text: {
      en: "The Jordan Pass bundles the tourist visa fee with entry to Petra and 40+ other sites — buy it before you fly and it usually pays for itself on day one.",
      ar: "الأردن باس يجمع رسوم تأشيرة السياحة مع دخول البتراء وأكثر من 40 موقعاً — اشتره قبل السفر وغالباً يوفّر ثمنه من أول يوم.",
    },
  },
  {
    id: "ajloun-pigeons",
    icon: "landmark",
    topic: { en: "Ajloun Castle", ar: "قلعة عجلون" },
    text: {
      en: "Ajloun Castle was a link in a pigeon-post signal chain that could carry a message from the Euphrates to Cairo in a single day.",
      ar: "كانت قلعة عجلون حلقة في سلسلة بريد الحمام التي كانت تنقل الرسالة من الفرات إلى القاهرة في يوم واحد.",
    },
  },
  {
    id: "rainbow-street",
    icon: "star",
    topic: { en: "Rainbow Street", ar: "شارع الرينبو" },
    text: {
      en: "Rainbow Street in Jabal Amman is named after the old Rainbow Cinema, and every Friday morning in summer it hosts Souk Jara's craft market.",
      ar: "شارع الرينبو في جبل عمّان اسمه من سينما الرينبو القديمة، وكل جمعة صيفاً يستضيف سوق جارا للحرف اليدوية.",
    },
  },
  {
    id: "dana",
    icon: "mountain",
    topic: { en: "Dana Reserve", ar: "محمية ضانا" },
    text: {
      en: "Dana Biosphere Reserve spans four bio-geographical zones in one hike, dropping from 1,500 m mountains to 50 m below sea level in the Rift Valley.",
      ar: "محمية ضانا للمحيط الحيوي تمتد على أربع مناطق حيوية في مسار واحد، تنزل من جبال بعلو 1500 م إلى 50 م تحت سطح البحر في الأغوار.",
    },
  },
  {
    id: "bedouin-coffee",
    icon: "utensils",
    topic: { en: "Bedouin custom", ar: "عادات بدوية" },
    text: {
      en: "In a Bedouin tent, coffee is poured in a small amount on purpose: shaking the cup means you're done, while holding it out means \"one more\".",
      ar: "في بيت الشعر البدوي تُصبّ القهوة بكمية قليلة عن قصد: تحريك الفنجان يعني أنك اكتفيت، ومدّه يعني «زدني».",
    },
  },
  {
    id: "petra-treasury-height",
    icon: "landmark",
    topic: { en: "Al-Khazneh", ar: "الخزنة" },
    text: {
      en: "The Treasury's facade is about 39 m tall and was carved top-down from solid rock, so the Nabataeans never needed scaffolding.",
      ar: "واجهة الخزنة بارتفاع نحو 39 متراً ونُحتت من الأعلى إلى الأسفل في الصخر الصلب، فلم يحتج النبطيون إلى سقالات.",
    },
  },
  {
    id: "baptism-site",
    icon: "scroll",
    topic: { en: "Al-Maghtas", ar: "المغطس" },
    text: {
      en: "Bethany Beyond the Jordan (Al-Maghtas) is recognised by UNESCO as the site where Jesus was baptised — and it's only 9 km from Jericho.",
      ar: "المغطس (بيت عنيا عبر الأردن) موقع مسجّل في اليونسكو كمكان معمودية السيد المسيح، ويبعد 9 كم فقط عن أريحا.",
    },
  },
  {
    id: "umm-qais",
    icon: "mountain",
    topic: { en: "Umm Qais", ar: "أم قيس" },
    text: {
      en: "From Umm Qais (Roman Gadara) you can see the Sea of Galilee, the Golan Heights and Mount Hermon in a single panorama.",
      ar: "من أم قيس (جدارا الرومانية) يمكنك رؤية بحيرة طبريا وهضبة الجولان وجبل الشيخ في مشهد واحد.",
    },
  },
  {
    id: "knafeh",
    icon: "utensils",
    topic: { en: "Sweets", ar: "الحلويات" },
    text: {
      en: "Knafeh Nabulsieh is served by weight in downtown Amman: you order a kilo, it's cut in front of you, and it's meant to be eaten hot within minutes.",
      ar: "الكنافة النابلسية تُبَاع بالوزن في وسط بلد عمّان: تطلب كيلو، تُقطع أمامك، والمفروض تأكلها ساخنة بدقائق.",
    },
  },
  {
    id: "qasr-amra",
    icon: "landmark",
    topic: { en: "Qusayr 'Amra", ar: "قصير عمرة" },
    text: {
      en: "Qusayr 'Amra, an 8th-century Umayyad bathhouse in the eastern desert, has one of the earliest known paintings of the night sky on a dome.",
      ar: "قصير عمرة، حمّام أموي من القرن الثامن في البادية الشرقية، يحتوي أحد أقدم رسوم السماء الليلية المعروفة على قبة.",
    },
  },
  {
    id: "hejaz-railway",
    icon: "scroll",
    topic: { en: "Hejaz Railway", ar: "سكة حديد الحجاز" },
    text: {
      en: "The Ottoman Hejaz Railway still runs steam charters out of Amman — the same line Lawrence of Arabia and Arab Revolt fighters raided in 1917.",
      ar: "سكة حديد الحجاز العثمانية ما زالت تسيّر قطارات بخارية من عمّان — الخط نفسه الذي هاجمه لورنس العرب وثوار الثورة العربية عام 1917.",
    },
  },
];

/** Deterministic fact for a given calendar day, so everyone sees the same one. */
export function factOfTheDay(date = new Date()): JordanFact {
  const dayIndex = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  );
  return jordanFacts[((dayIndex % jordanFacts.length) + jordanFacts.length) % jordanFacts.length];
}
