/**
 * Real, well-known Jordanian accommodations grouped by area and price tier, used
 * by the planner to recommend where to sleep on each day of the itinerary.
 */
import { mapsSearchUrl } from "@/lib/maps";
import type { Tier } from "@/lib/itinerary-engine";

export type Bi = { en: string; ar: string };

export type Hotel = {
  name: string;
  area: string;
  tier: Tier;
  /** Typical price per night for a double room, in JOD. */
  pricePerNight: number;
  blurb: Bi;
};

const hotels: Hotel[] = [
  // ---- Amman
  { name: "Sydney Hostel Amman", area: "Amman", tier: "shoestring", pricePerNight: 14, blurb: { en: "Simple downtown hostel a 5-minute walk from the Roman Theatre, with rooftop breakfast.", ar: "هوستيل بسيط في وسط البلد على 5 دقائق مشي من المدرج الروماني، مع فطور على السطح." } },
  { name: "Jordan Tower Hotel", area: "Amman", tier: "value", pricePerNight: 32, blurb: { en: "Budget-friendly rooms facing the Roman Theatre — best value base for exploring Al-Balad on foot.", ar: "غرف اقتصادية مقابل المدرج الروماني — أفضل قيمة للتنقل في البلد مشياً." } },
  { name: "The House Boutique Suites", area: "Amman", tier: "comfort", pricePerNight: 78, blurb: { en: "Quiet Abdoun suites with kitchenettes, 10 minutes from Rainbow Street cafés.", ar: "أجنحة هادئة في عبدون مع مطبخ صغير، على 10 دقائق من مقاهي الرينبو." } },
  { name: "Fairmont Amman", area: "Amman", tier: "luxury", pricePerNight: 165, blurb: { en: "Five-star tower in the 5th Circle business district with spa, rooftop pool and airport transfers.", ar: "فندق خمس نجوم في الدوار الخامس مع سبا ومسبح على السطح ونقل من المطار." } },

  // ---- Petra / Wadi Musa
  { name: "Rocky Mountain Hotel", area: "Petra", tier: "shoestring", pricePerNight: 22, blurb: { en: "Backpacker favourite above Wadi Musa with valley views and free lifts to the Petra gate.", ar: "المفضّل للرحّالة فوق وادي موسى بإطلالة على الوادي وتوصيل مجاني لبوابة البتراء." } },
  { name: "Petra Moon Hotel", area: "Petra", tier: "value", pricePerNight: 55, blurb: { en: "Closest mid-range hotel to the Petra visitor centre — 3 minutes on foot to the Siq entrance.", ar: "أقرب فندق متوسط لمركز زوار البتراء — 3 دقائق مشي لمدخل السيق." } },
  { name: "Mövenpick Resort Petra", area: "Petra", tier: "comfort", pricePerNight: 120, blurb: { en: "Directly opposite the Petra gate, with a Damascene-style atrium and rooftop terrace.", ar: "مقابل بوابة البتراء تماماً، بصحن دمشقي وتراس على السطح." } },
  { name: "Old Village Resort & Spa", area: "Petra", tier: "luxury", pricePerNight: 180, blurb: { en: "Restored stone village with infinity pool and hammam, 10 minutes from the Siq.", ar: "قرية حجرية مُرمّمة مع مسبح لا نهائي وحمّام تركي، 10 دقائق من السيق." } },

  // ---- Wadi Rum
  { name: "Wadi Rum Bedouin Camp", area: "Wadi Rum", tier: "shoestring", pricePerNight: 25, blurb: { en: "Traditional goat-hair tents, zarb dinner and stargazing — shared bathrooms.", ar: "خيام شعر تقليدية مع عشاء زرب ومراقبة نجوم — حمامات مشتركة." } },
  { name: "Rum Stars Camp", area: "Wadi Rum", tier: "value", pricePerNight: 48, blurb: { en: "Private tents with beds and hot showers, jeep tour and Bedouin music included.", ar: "خيام خاصة بأسرّة وحمّام ساخن، مع جولة جيب وموسيقى بدوية." } },
  { name: "Memories Aicha Luxury Camp", area: "Wadi Rum", tier: "comfort", pricePerNight: 110, blurb: { en: "Transparent bubble domes for sleeping under the desert sky, en-suite bathrooms.", ar: "قباب شفافة للنوم تحت سماء الصحراء، مع حمّام خاص." } },
  { name: "Sun City Camp — Martian Domes", area: "Wadi Rum", tier: "luxury", pricePerNight: 190, blurb: { en: "Mars-style domes and luxury tents with fine Bedouin dining and private jeep guides.", ar: "قباب بأسلوب المريخ وخيام فاخرة مع طعام بدوي راقٍ ومرشدين بجيب خاص." } },

  // ---- Dead Sea
  { name: "Dead Sea Spa Hotel", area: "Dead Sea", tier: "value", pricePerNight: 70, blurb: { en: "Long-standing resort with private beach, mud station and medical spa.", ar: "منتجع معروف بشاطئ خاص ومحطة طين وسبا علاجي." } },
  { name: "Holiday Inn Resort Dead Sea", area: "Dead Sea", tier: "comfort", pricePerNight: 105, blurb: { en: "Family resort with terraced pools stepping down to the shore.", ar: "منتجع عائلي بمسابح متدرّجة تنزل حتى الشاطئ." } },
  { name: "Kempinski Hotel Ishtar", area: "Dead Sea", tier: "luxury", pricePerNight: 210, blurb: { en: "Babylon-inspired gardens, nine pools and the Anantara spa on the shoreline.", ar: "حدائق مستوحاة من بابل وتسعة مسابح وسبا أنانتارا على الشاطئ." } },

  // ---- Aqaba
  { name: "Bedouin Garden Village", area: "Aqaba", tier: "shoestring", pricePerNight: 28, blurb: { en: "Dive-friendly village on the south coast, walking distance to the Japanese Garden reef.", ar: "قرية مناسبة للغطس على الساحل الجنوبي، قريبة من شعاب الحديقة اليابانية." } },
  { name: "Captain's Hotel Aqaba", area: "Aqaba", tier: "value", pricePerNight: 52, blurb: { en: "Central Aqaba with a ship-themed restaurant, 5 minutes from the corniche.", ar: "وسط العقبة مع مطعم بتصميم سفينة، 5 دقائق عن الكورنيش." } },
  { name: "DoubleTree by Hilton Aqaba", area: "Aqaba", tier: "comfort", pricePerNight: 115, blurb: { en: "Rooftop pool overlooking the Gulf, opposite the Ayla lagoon promenade.", ar: "مسبح على السطح يطل على الخليج، مقابل كورنيش أيلا." } },
  { name: "Al Manara, a Luxury Collection Hotel", area: "Aqaba", tier: "luxury", pricePerNight: 200, blurb: { en: "Ayla marina landmark with private beach club and Red Sea diving desk.", ar: "علامة مارينا أيلا مع نادي شاطئ خاص ومكتب غطس للبحر الأحمر." } },

  // ---- North (Jerash / Ajloun / Irbid)
  { name: "Hadrian Gate Hotel", area: "Jerash", tier: "value", pricePerNight: 40, blurb: { en: "Small hotel a short walk from Hadrian's Arch, handy for an early ruins start.", ar: "فندق صغير على مشية قصيرة من قوس هادريان، مناسب لبداية مبكرة للآثار." } },
  { name: "Ajloun Forest Reserve Cabins (RSCN)", area: "Ajloun", tier: "comfort", pricePerNight: 85, blurb: { en: "Eco cabins inside the oak forest reserve, run by the RSCN with guided trails.", ar: "أكواخ بيئية داخل محمية غابات البلوط، تديرها الجمعية الملكية مع مسارات مرشدة." } },
  { name: "Ajloun Hotel", area: "Ajloun", tier: "shoestring", pricePerNight: 26, blurb: { en: "Basic rooms near the castle road with mountain air and simple breakfast.", ar: "غرف بسيطة قرب طريق القلعة بهواء جبلي وفطور بسيط." } },

  // ---- Madaba / Dana
  { name: "Mariam Hotel Madaba", area: "Madaba", tier: "value", pricePerNight: 45, blurb: { en: "Family-run hotel 10 minutes from the Mosaic Map, with a pool and airport shuttle.", ar: "فندق عائلي على 10 دقائق من خريطة الفسيفساء، مع مسبح ونقل للمطار." } },
  { name: "Feynan Ecolodge", area: "Dana", tier: "comfort", pricePerNight: 95, blurb: { en: "Candle-lit, solar-powered lodge in Dana Reserve run with the local Bedouin community.", ar: "نُزل بيئي يعمل بالطاقة الشمسية وإضاءة الشموع في محمية ضانا بإدارة مجتمع بدوي محلي." } },
  { name: "Dana Guest House (RSCN)", area: "Dana", tier: "value", pricePerNight: 60, blurb: { en: "Cliff-edge rooms above Wadi Dana with sunset terraces and hiking guides.", ar: "غرف على حرف الوادي فوق وادي ضانا مع تراسات غروب ومرشدي مشي." } },
];

const areaAliases: Record<string, string[]> = {
  Amman: ["amman", "citadel", "rainbow", "downtown", "balad", "abdali", "sweifieh", "عمان", "عمّان"],
  Petra: ["petra", "wadi musa", "treasury", "khazneh", "monastery", "البتراء", "وادي موسى"],
  "Wadi Rum": ["wadi rum", "rum", "burdah", "وادي رم"],
  "Dead Sea": ["dead sea", "sweimeh", "البحر الميت"],
  Aqaba: ["aqaba", "red sea", "ayla", "العقبة"],
  Jerash: ["jerash", "gerasa", "جرش"],
  Ajloun: ["ajloun", "ajlun", "عجلون"],
  Madaba: ["madaba", "nebo", "مأدبا", "نيبو"],
  Dana: ["dana", "feynan", "shobak", "tafileh", "ضانا"],
};

function areaFor(place: string): string {
  const p = place.toLowerCase();
  for (const [area, keys] of Object.entries(areaAliases)) {
    if (keys.some((k) => p.includes(k))) return area;
  }
  return "Amman";
}

const order: Tier[] = ["shoestring", "value", "comfort", "luxury"];

export type HotelPick = Hotel & { mapsUrl: string; bookingUrl: string };

/**
 * Best accommodation for a day of the plan: matches the area of the day's main
 * place, then the closest available tier to the traveller's budget level.
 */
export function recommendHotel(place: string, tier: Tier, seed = 0): HotelPick {
  const area = areaFor(place);
  const inArea = hotels.filter((h) => h.area === area);
  const pool = inArea.length ? inArea : hotels.filter((h) => h.area === "Amman");
  const idx = order.indexOf(tier);
  const ranked = [...pool].sort(
    (a, b) => Math.abs(order.indexOf(a.tier) - idx) - Math.abs(order.indexOf(b.tier) - idx),
  );
  const best = ranked.filter((h) => Math.abs(order.indexOf(h.tier) - idx) === Math.abs(order.indexOf(ranked[0].tier) - idx));
  const hotel = best[seed % best.length];
  const query = `${hotel.name}, ${hotel.area}`;
  return {
    ...hotel,
    mapsUrl: mapsSearchUrl(query),
    bookingUrl: `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(`${hotel.name} ${hotel.area} Jordan`)}`,
  };
}
