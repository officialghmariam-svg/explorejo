/**
 * Recognition catalog for the vision service. Kept separate from the rich
 * `landmarks` showcase data so the model can be constrained to a known,
 * factual list of Jordanian sites.
 */
export type CatalogEntry = {
  id: string;
  name: string;
  nameAr: string;
  category: string;
  location: string;
  period: string;
};

export const landmarkCatalog: CatalogEntry[] = [
  { id: "petra_treasury", name: "Al-Khazneh — The Treasury", nameAr: "الخزنة", category: "Archaeological Site", location: "Petra, Ma'an", period: "Nabataean, 1st century BCE" },
  { id: "petra_monastery", name: "Ad-Deir — The Monastery", nameAr: "الدير", category: "Archaeological Site", location: "Petra, Ma'an", period: "Nabataean, mid-1st century CE" },
  { id: "petra_siq", name: "The Siq", nameAr: "السيق", category: "Natural & Archaeological", location: "Petra, Ma'an", period: "Nabataean processional way" },
  { id: "petra_royal_tombs", name: "The Royal Tombs", nameAr: "المقابر الملكية", category: "Archaeological Site", location: "Petra, Ma'an", period: "Nabataean, 1st century CE" },
  { id: "petra_high_place", name: "High Place of Sacrifice", nameAr: "المرتفع المقدس", category: "Archaeological Site", location: "Petra, Ma'an", period: "Nabataean ritual platform" },
  { id: "petra_street_facades", name: "Street of Facades", nameAr: "شارع الواجهات", category: "Archaeological Site", location: "Petra, Ma'an", period: "Nabataean" },
  { id: "jerash_oval_plaza", name: "Oval Plaza — Jerash", nameAr: "الساحة البيضاوية — جرش", category: "Roman City", location: "Jerash", period: "Roman, 1st century CE" },
  { id: "jerash_artemis", name: "Temple of Artemis — Jerash", nameAr: "معبد أرتميس", category: "Roman Temple", location: "Jerash", period: "Roman, 2nd century CE" },
  { id: "jerash_zeus", name: "Temple of Zeus — Jerash", nameAr: "معبد زيوس", category: "Roman Temple", location: "Jerash", period: "Roman, 2nd century CE" },
  { id: "jerash_hadrian_arch", name: "Hadrian's Arch — Jerash", nameAr: "قوس هادريان", category: "Roman Monument", location: "Jerash", period: "Roman, 129–130 CE" },
  { id: "jerash_south_theater", name: "South Theatre — Jerash", nameAr: "المسرح الجنوبي — جرش", category: "Roman Theatre", location: "Jerash", period: "Roman, 1st century CE" },
  { id: "jerash_cardo", name: "Colonnaded Street (Cardo Maximus)", nameAr: "شارع الأعمدة", category: "Roman City", location: "Jerash", period: "Roman" },
  { id: "amman_roman_theater", name: "Roman Theatre — Amman", nameAr: "المدرج الروماني", category: "Roman Theatre", location: "Downtown Amman", period: "Roman, 138–161 CE" },
  { id: "amman_citadel", name: "Amman Citadel (Jabal al-Qal'a)", nameAr: "جبل القلعة", category: "Archaeological Site", location: "Amman", period: "Multi-period, Bronze Age to Umayyad" },
  { id: "amman_hercules", name: "Temple of Hercules", nameAr: "معبد هرقل", category: "Roman Temple", location: "Amman Citadel", period: "Roman, 162–166 CE" },
  { id: "amman_umayyad_palace", name: "Umayyad Palace", nameAr: "القصر الأموي", category: "Islamic Palace", location: "Amman Citadel", period: "Umayyad, c. 730 CE" },
  { id: "ajloun_castle", name: "Ajloun Castle (Qal'at Ar-Rabad)", nameAr: "قلعة عجلون", category: "Ayyubid Fortress", location: "Ajloun", period: "Ayyubid, 1184 CE" },
  { id: "kerak_castle", name: "Kerak Castle", nameAr: "قلعة الكرك", category: "Crusader Fortress", location: "Al-Karak", period: "Crusader/Mamluk, from 1142 CE" },
  { id: "shobak_castle", name: "Shobak Castle (Montreal)", nameAr: "قلعة الشوبك", category: "Crusader Fortress", location: "Shobak, Ma'an", period: "Crusader, 1115 CE" },
  { id: "wadirum_landscape", name: "Wadi Rum rock formations", nameAr: "تكوينات وادي رم الصخرية", category: "Protected Desert Landscape", location: "Wadi Rum", period: "Geological / Thamudic & Nabataean use" },
  { id: "wadirum_inscriptions", name: "Nabataean & Thamudic inscriptions — Wadi Rum", nameAr: "النقوش النبطية والثمودية", category: "Rock Art", location: "Wadi Rum", period: "Thamudic & Nabataean" },
  { id: "wadirum_burdah", name: "Burdah Rock Bridge", nameAr: "جسر البردة", category: "Natural Arch", location: "Wadi Rum", period: "Geological" },
  { id: "wadirum_umm_fruth", name: "Umm Fruth Rock Bridge", nameAr: "قوس أم فروث", category: "Natural Arch", location: "Wadi Rum", period: "Geological" },
  { id: "madaba_mosaic_map", name: "Madaba Mosaic Map (St George's Church)", nameAr: "خريطة مأدبا الفسيفسائية", category: "Byzantine Mosaic", location: "Madaba", period: "Byzantine, 6th century CE" },
  { id: "mount_nebo", name: "Mount Nebo", nameAr: "جبل نيبو", category: "Religious Site", location: "Madaba Governorate", period: "Byzantine church, 4th century CE" },
  { id: "umm_qais", name: "Umm Qais (Gadara)", nameAr: "أم قيس (جدارا)", category: "Roman City", location: "Irbid Governorate", period: "Hellenistic to Ottoman" },
  { id: "qasr_amra", name: "Qusayr 'Amra", nameAr: "قصير عمرة", category: "Umayyad Bathhouse", location: "Zarqa desert", period: "Umayyad, 8th century CE" },
  { id: "dead_sea", name: "The Dead Sea shore", nameAr: "البحر الميت", category: "Natural Wonder", location: "Jordan Rift Valley", period: "Geological" },
  { id: "dana_reserve", name: "Dana Biosphere Reserve", nameAr: "محمية ضانا", category: "Nature Reserve", location: "Tafileh Governorate", period: "Natural" },
  { id: "aqaba_red_sea", name: "Aqaba & the Red Sea", nameAr: "العقبة والبحر الأحمر", category: "Coastal City", location: "Aqaba", period: "Ancient port, Ayla" },
  { id: "baptism_site", name: "Bethany Beyond the Jordan (Al-Maghtas)", nameAr: "المغطس", category: "Religious Site", location: "Jordan Valley", period: "Roman/Byzantine" },
];

export function findCatalogEntry(id: string): CatalogEntry | undefined {
  return landmarkCatalog.find((l) => l.id === id);
}

/** Maps a recognition id onto the illustrated showcase landmark, when one exists. */
export const catalogToShowcase: Record<string, string> = {
  petra_treasury: "treasury",
  petra_siq: "treasury",
  petra_royal_tombs: "treasury",
  petra_street_facades: "treasury",
  petra_high_place: "treasury",
  petra_monastery: "monastery",
  jerash_oval_plaza: "jerash",
  jerash_artemis: "jerash",
  jerash_zeus: "jerash",
  jerash_hadrian_arch: "jerash",
  jerash_south_theater: "jerash",
  jerash_cardo: "jerash",
  amman_roman_theater: "roman-theater",
  amman_citadel: "citadel",
  amman_hercules: "citadel",
  amman_umayyad_palace: "citadel",
  ajloun_castle: "ajloun",
  kerak_castle: "kerak",
  shobak_castle: "kerak",
  wadirum_landscape: "burdah",
  wadirum_inscriptions: "burdah",
  wadirum_burdah: "burdah",
  wadirum_umm_fruth: "burdah",
};
