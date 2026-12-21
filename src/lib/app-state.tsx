import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { generatedTranslations } from "@/lib/i18n-generated";
import { isLangCode, langDef, setActiveUiLang, type LangCode } from "@/lib/languages";
import { loadSfxPreference, setSfxEnabled } from "@/lib/sfx";
import {
  cloudGoogleLogin,
  cloudGuest,
  cloudLogin,
  cloudLogout,
  cloudSignup,
  firebaseEnabled,
  loadPart,
  savePart,
  watchAuth,
  type CloudPart,
} from "@/lib/firebase";

export type Lang = "en" | "ar";
export type Theme = "dark" | "light";

type Dict = Record<string, { en: string; ar: string }>;


export const dict: Dict = {
  brandTagline: { en: "Discover Jordan Like Never Before", ar: "اكتشف الأردن كما لم تره من قبل" },
  navHome: { en: "Home", ar: "الرئيسية" },
  navPlanner: { en: "Planner", ar: "المخطط" },
  navScan: { en: "Scan", ar: "المسح" },
  navTransit: { en: "Transit", ar: "المواصلات" },
  navExplore: { en: "Explore", ar: "استكشف" },
  navProfile: { en: "Profile", ar: "حسابي" },
  noScans: { en: "No landmarks scanned yet.", ar: "لم تمسح أي معلم بعد." },
  remove: { en: "Remove", ar: "حذف" },
  searchStops: { en: "Type any place in Jordan…", ar: "اكتب أي مكان في الأردن…" },
  heroKicker: { en: "AI-powered smart tourism", ar: "سياحة ذكية بالذكاء الاصطناعي" },
  heroTitle: { en: "Your intelligent guide to the Kingdom", ar: "دليلك الذكي إلى المملكة" },
  heroBody: {
    en: "Plan trips, scan landmarks, ride the bus and chat with a local AI guide — all in one place.",
    ar: "خطط رحلتك، امسح المعالم، استخدم الباص، وتحدث مع مرشد ذكي محلي — كل ذلك في مكان واحد.",
  },
  ctaPlanTrip: { en: "Plan my trip", ar: "خطط رحلتي" },
  ctaScan: { en: "Scan a landmark", ar: "امسح معلماً" },
  discoverJordan: { en: "Discover Jordan", ar: "اكتشف الأردن" },
  historyHeritage: { en: "History & Heritage", ar: "التاريخ والتراث" },
  natureAdventure: { en: "Nature & Adventure", ar: "الطبيعة والمغامرة" },
  localFoodCulture: { en: "Local Food & Culture", ar: "الأكل والثقافة المحلية" },
  desertWonders: { en: "Desert Wonders", ar: "عجائب الصحراء" },
  googlePlacesUnavailable: { en: "Verified Google Places are unavailable right now", ar: "الأماكن الموثّقة من Google غير متاحة حالياً" },
  placesApiUnavailable: { en: "Google Places is not configured for this deployment. Add GOOGLE_PLACES_API_KEY to the Vercel server environment and redeploy to enable live place verification.", ar: "خدمة Google Places غير مهيأة لهذا النشر. أضيفي GOOGLE_PLACES_API_KEY إلى متغيرات بيئة الخادم في Vercel ثم أعيدي النشر لتفعيل التحقق المباشر من الأماكن." },
  placesSearchUnavailable: { en: "Google Places could not complete this search. Please try again.", ar: "تعذّر على Google Places إكمال البحث. جرّبي مرة ثانية." },
  placesNotFound: { en: "No matching Google Places listing with a verified Jordan address and coordinates was found.", ar: "ما لقينا نتيجة مطابقة في Google Places بعنوان وإحداثيات مؤكدة داخل الأردن." },
  searchPlacesHint: { en: "Search for a real place in Jordan. Results appear only when Google Places returns a listing with a Jordan address and real coordinates.", ar: "ابحثي عن مكان حقيقي في الأردن. النتائج بتظهر فقط لما ترجع Google Places عنواناً وإحداثيات فعلية داخل الأردن." },
  searchPlaces: { en: "Search places in Jordan…", ar: "ابحث عن أماكن في الأردن…" },
  search: { en: "Search", ar: "بحث" },
  showOnMap: { en: "Show on map", ar: "اعرض على الخريطة" },
  placeNotVerified: { en: "This stop has not been verified by Google Places. Its AI-provided coordinates are hidden.", ar: "لم يتم التحقق من هذه الوجهة عبر Google Places، لذلك أخفينا الإحداثيات التي اقترحها الذكاء الاصطناعي." },
  dayMainPlace: { en: "Main destination", ar: "الوجهة الرئيسية" },
  verifiedGoogleListing: { en: "Verified Google Places listing", ar: "موقع موثّق على Google Places" },
  checkingGooglePlace: { en: "Checking this place on Google Places…", ar: "نتحقق من المكان عبر Google Places…" },
  googlePlaceNotConfirmed: { en: "No matching Google Places listing was found. Treat this suggestion as unconfirmed.", ar: "لم نعثر على نتيجة مطابقة في Google Places. اعتبر هذا الاقتراح غير مؤكد." },
  googlePlacesNotConfigured: { en: "Google Places verification is unavailable. This suggestion is not verified.", ar: "التحقق من Google Places غير متاح. هذا الاقتراح غير موثّق." },
  visionNotVerified: { en: "We could not confidently match this image to a landmark in the ExploreJO catalogue. No history, location, visitor tips or audio guide are shown for an unconfirmed image.", ar: "ما قدرنا نطابق الصورة بثقة مع معلم في دليل ExploreJO. لذلك ما بنعرض تاريخ أو موقع أو نصائح زيارة أو دليل صوتي لصورة غير مؤكدة." },
  discoveryIntro: { en: "Choose a feeling. We’ll help you find the place.", ar: "اختَر التجربة، وإحنا بنساعدك تلاقي المكان." },
  discoveryHistorySubtitle: { en: "Walk through stories carved in stone", ar: "امشِ بين حكايات محفورة بالحجر" },
  discoveryNatureSubtitle: { en: "Find your next outdoor escape", ar: "اكتشف مغامرتك القادمة بالطبيعة" },
  discoveryFoodSubtitle: { en: "Taste the spirit of Jordan", ar: "تذوّق روح الأردن" },
  discoveryDesertSubtitle: { en: "A different kind of quiet", ar: "هدوء وتجربة من نوع مختلف" },
  discoverWithScan: { en: "Explore with Smart Scan", ar: "اكتشف بالمسح الذكي" },
  placesToRemember: { en: "Places to Remember", ar: "أماكن تستحق الزيارة" },
  suggestedTouristAttractions: { en: "Tourist attractions", ar: "معالم سياحية" },
  suggestedRestaurantsAmman: { en: "Restaurants in Amman", ar: "مطاعم في عمّان" },
  suggestedHotelsPetra: { en: "Hotels in Petra", ar: "فنادق في البتراء" },
  suggestedCafesAqaba: { en: "Cafes in Aqaba", ar: "كافيهات في العقبة" },
  transitAdviceEstimated: { en: "These are AI-assisted route suggestions and estimated fares/times, not live bus departures or guaranteed service. Confirm the route with the operator before travelling.", ar: "هذه اقتراحات مسارات بمساعدة الذكاء الاصطناعي وأوقات وأجور تقديرية، وليست مواعيد باصات مباشرة أو خدمة مضمونة. تأكد من المسار مع المشغّل قبل السفر." },
  placeVerificationUnavailable: { en: "Google Places verification is unavailable. Treat this stop as unconfirmed.", ar: "التحقق من Google Places غير متاح. اعتبر هذه الوجهة غير مؤكدة." },
  verifiedGooglePlace: { en: "Verified listing on Google Places", ar: "موقع موثّق على Google Places" },
  searchHistory: { en: "Recent searches", ar: "عمليات البحث الأخيرة" },
  noSearchHistory: { en: "No searches yet.", ar: "ما في عمليات بحث لحد الآن." },
  searchPlace: { en: "Place", ar: "مكان" },
  searchTrip: { en: "Trip plan", ar: "تخطيط رحلة" },
  searchTransit: { en: "Route", ar: "مسار" },
  searchAssistant: { en: "AI question", ar: "سؤال للمرشد" },
  quickActions: { en: "Quick actions", ar: "إجراءات سريعة" },
  trending: { en: "Trending in Jordan", ar: "الأكثر رواجاً في الأردن" },
  planTitle: { en: "AI Trip Planner", ar: "مخطط الرحلات الذكي" },
  planSub: { en: "Four steps to a tailor-made Jordan itinerary.", ar: "أربع خطوات لبرنامج أردني مخصص لك." },
  step: { en: "Step", ar: "خطوة" },
  of: { en: "of", ar: "من" },
  durationQ: { en: "How long is your trip?", ar: "كم مدة رحلتك؟" },
  budgetQ: { en: "What is your budget?", ar: "ما هي ميزانيتك؟" },
  interestsQ: { en: "What are you into?", ar: "ما الذي يهمك؟" },
  reviewQ: { en: "Ready to generate", ar: "جاهز للتوليد" },
  days: { en: "Days", ar: "أيام" },
  back: { en: "Back", ar: "رجوع" },
  next: { en: "Next", ar: "التالي" },
  generate: { en: "Generate Itinerary", ar: "أنشئ البرنامج" },
  regenerate: { en: "Start over", ar: "ابدأ من جديد" },
  generating: { en: "Crafting your Jordan journey…", ar: "نصمم رحلتك الأردنية…" },
  saveItinerary: { en: "Save Itinerary", ar: "حفظ البرنامج" },
  saved: { en: "Saved", ar: "تم الحفظ" },
  savedToast: { en: "Itinerary saved to your profile", ar: "تم حفظ البرنامج في ملفك" },
  estCost: { en: "Est. cost", ar: "التكلفة التقديرية" },
  totalEst: { en: "Total estimate", ar: "الإجمالي التقديري" },
  perPerson: { en: "per person", ar: "للشخص" },
  mapPreview: { en: "Map preview", ar: "معاينة الخريطة" },
  scanTitle: { en: "Smart Vision Scanning", ar: "المسح البصري الذكي" },
  scanSub: { en: "Point your camera at any monument for instant AI identification.", ar: "وجّه الكاميرا نحو أي معلم للتعرف الفوري عليه." },
  scanNow: { en: "Scan now", ar: "امسح الآن" },
  scanning: { en: "Analyzing frame…", ar: "تحليل الصورة…" },
  uploadImage: { en: "Upload image", ar: "تحميل صورة" },
  testSamples: { en: "Try a test photo", ar: "جرّب صورة تجريبية" },
  confidence: { en: "confidence", ar: "دقة التعرف" },
  audioGuide: { en: "Audio guide", ar: "الدليل الصوتي" },
  bestHours: { en: "Best visiting hours", ar: "أفضل أوقات الزيارة" },
  funFacts: { en: "Fun facts", ar: "حقائق ممتعة" },
  architecture: { en: "Architecture", ar: "العمارة" },
  history: { en: "History", ar: "التاريخ" },
  nearby: { en: "Nearby crafts & food", ar: "الحرف والمطاعم القريبة" },
  chatTitle: { en: "Smart Q&A Guide", ar: "المرشد الذكي" },
  chatSub: { en: "24/7 contextual assistant", ar: "مساعد ذكي على مدار الساعة" },
  chatPlaceholder: { en: "Ask anything about Jordan…", ar: "اسأل أي شيء عن الأردن…" },
  voiceInput: { en: "Voice input", ar: "الإدخال الصوتي" },
  voiceOutput: { en: "Voice output", ar: "الإخراج الصوتي" },
  listening: { en: "Listening…", ar: "أستمع…" },
  transitTitle: { en: "Smart Mobility", ar: "التنقل الذكي" },
  transitSub: { en: "Amman Bus, Fast Transit (BRT) and JETT coaches.", ar: "باص عمّان، الباص السريع (BRT)، وباصات JETT." },
  from: { en: "From", ar: "من" },
  to: { en: "To", ar: "إلى" },
  findRoute: { en: "Find route", ar: "ابحث عن المسار" },
  fare: { en: "Fare", ar: "الأجرة" },
  duration: { en: "Duration", ar: "المدة" },
  walk: { en: "Walk to stop", ar: "المشي للموقف" },
  routes: { en: "Popular routes", ar: "المسارات الشائعة" },
  noRoute: { en: "No direct service — try Tabarbour or Mujamma' Janoubi hubs.", ar: "لا توجد رحلة مباشرة — جرّب مجمع طبربور أو المجمع الجنوبي." },
  exploreTitle: { en: "Explore real places in Jordan", ar: "اكتشف أماكن حقيقية في الأردن" },
  exploreSub: { en: "Find verified places, real addresses and map coordinates — no made-up pins or unconfirmed listings.", ar: "اعثر على أماكن موثوقة وعناوين وإحداثيات حقيقية — بدون علامات خريطة وهمية أو نتائج غير مؤكدة." },
  filters: { en: "Filters", ar: "الفلاتر" },
  anyBudget: { en: "Any budget", ar: "أي ميزانية" },
  rating: { en: "Rating", ar: "التقييم" },
  proximity: { en: "Proximity", ar: "القرب" },
  gridView: { en: "Grid", ar: "شبكة" },
  mapView: { en: "Map", ar: "خريطة" },
  navAssistant: { en: "Assistant", ar: "المساعد" },
  navSafety: { en: "Safety", ar: "السلامة" },
  assistantTitle: { en: "Smart Travel Assistant", ar: "المساعد الذكي للسفر" },
  assistantSub: {
    en: "Ask anything about Jordan by text or voice — in English or Jordanian Arabic.",
    ar: "اسأل أي شيء عن الأردن كتابةً أو صوتاً — بالإنجليزية أو العربية الأردنية.",
  },
  clearChat: { en: "Clear chat", ar: "مسح المحادثة" },
  suggestions: { en: "Suggestions", ar: "اقتراحات" },
  holdToTalk: { en: "Tap the mic and speak", ar: "اضغط الميكروفون وتحدث" },
  searchLabel: { en: "Search dishes or crafts", ar: "ابحث عن طبق أو حرفة" },
  searchPlaceholder: { en: "Mansaf, Knafeh, Zarb, Mosaic, Bedouin rugs…", ar: "منسف، كنافة، زرب، فسيفساء، سجاد بدوي…" },
  noResults: { en: "Nothing matched that search — try another dish or craft.", ar: "لا نتائج لهذا البحث — جرّب طبقاً أو حرفة أخرى." },
  results: { en: "results", ar: "نتيجة" },
  daysLabel: { en: "Number of days", ar: "عدد الأيام" },
  dailyBudget: { en: "Daily budget per person (JOD)", ar: "الميزانية اليومية للشخص (دينار)" },
  addInterest: { en: "Add your own interest", ar: "أضف اهتماماً خاصاً" },
  add: { en: "Add", ar: "أضف" },
  openInMaps: { en: "Open route in Google Maps", ar: "افتح المسار في خرائط جوجل" },
  yourLocation: { en: "Your current location", ar: "موقعك الحالي" },
  destination: { en: "Your destination", ar: "وجهتك" },
  login: { en: "Log in", ar: "تسجيل الدخول" },
  signup: { en: "Create account", ar: "إنشاء حساب" },
  logout: { en: "Log out", ar: "تسجيل الخروج" },
  guest: { en: "Continue as guest", ar: "المتابعة كزائر" },
  fullName: { en: "Full name", ar: "الاسم الكامل" },
  email: { en: "Email", ar: "البريد الإلكتروني" },
  password: { en: "Password", ar: "كلمة المرور" },
  authSub: { en: "Save itineraries, scans and preferences.", ar: "احفظ برامجك ومسوحاتك وتفضيلاتك." },
  welcomeBack: { en: "Welcome back", ar: "أهلاً بعودتك" },
  accountSettings: { en: "Account settings", ar: "إعدادات الحساب" },
  scanHistory: { en: "Scanned landmarks", ar: "المعالم الممسوحة" },
  guestBadge: { en: "Guest", ar: "زائر" },
  member: { en: "Member", ar: "عضو" },
  restStop: { en: "Rest stop", ar: "محطة راحة" },
  eatHere: { en: "Where to eat", ar: "أين تأكل" },
  regenerateSame: { en: "Generate another version", ar: "أنشئ نسخة أخرى" },
  low: { en: "Low", ar: "منخفض" },
  moderate: { en: "Moderate", ar: "متوسط" },
  high: { en: "High", ar: "مرتفع" },
  bestTime: { en: "Best time to go", ar: "أفضل وقت للزيارة" },
  profile: { en: "Profile", ar: "الملف الشخصي" },
  notifications: { en: "Notifications", ar: "الإشعارات" },
  theme: { en: "Theme", ar: "المظهر" },
  language: { en: "Language", ar: "اللغة" },
  savedTrips: { en: "Saved itineraries", ar: "البرامج المحفوظة" },
  none: { en: "Nothing saved yet.", ar: "لا يوجد شيء محفوظ بعد." },
  jod: { en: "JOD", ar: "دينار" },
  min: { en: "min", ar: "دقيقة" },
  km: { en: "km", ar: "كم" },
  aiThinking: { en: "Your AI guide is thinking…", ar: "مرشدك الذكي يفكر…" },
  analyzing: { en: "Analyzing the landmark…", ar: "نحلل المعلم…" },
  buildingTrip: { en: "Building your personalized Jordan journey…", ar: "نبني رحلتك الأردنية المخصصة…" },
  identified: { en: "Landmark identified", ar: "تم التعرف على المعلم" },
  notIdentified: { en: "No landmark recognised", ar: "لم يتم التعرف على معلم" },
  aiTourGuide: { en: "Your AI tour guide", ar: "مرشدك الذكي" },
  listen: { en: "Listen", ar: "استمع" },
  stopAudio: { en: "Stop", ar: "إيقاف" },
  askAi: { en: "Ask the AI about this", ar: "اسأل الذكاء الاصطناعي عنه" },
  quickQuestions: { en: "Quick questions", ar: "أسئلة سريعة" },
  openCamera: { en: "Open camera", ar: "افتح الكاميرا" },
  closeCamera: { en: "Close camera", ar: "أغلق الكاميرا" },
  capture: { en: "Capture & scan", ar: "التقط وامسح" },
  retake: { en: "Retake", ar: "أعد التصوير" },
  switchCamera: { en: "Switch camera", ar: "تبديل الكاميرا" },
  dropHint: { en: "Drag & drop a photo here", ar: "اسحب صورة إلى هنا" },
  cameraDenied: { en: "Camera permission was denied. Allow camera access in your browser settings, or upload a photo instead.", ar: "تم رفض إذن الكاميرا. اسمح بالوصول من إعدادات المتصفح أو ارفع صورة بدلاً من ذلك." },
  cameraUnavailable: { en: "No camera is available on this device. You can still upload a photo.", ar: "لا تتوفر كاميرا على هذا الجهاز. يمكنك رفع صورة." },
  imageTooLarge: { en: "That image is too large — please use a photo under 6 MB.", ar: "الصورة كبيرة جداً — استخدم صورة أقل من ٦ ميغابايت." },
  imageUnsupported: { en: "Please choose a JPG, PNG or WebP image.", ar: "اختر صورة بصيغة JPG أو PNG أو WebP." },
  visionFailed: { en: "We couldn't analyse that photo. Please try again.", ar: "لم نتمكن من تحليل الصورة. حاول مرة أخرى." },
  offlineAnswer: { en: "Offline guide answer — AI service unavailable.", ar: "إجابة بدون اتصال — خدمة الذكاء غير متاحة." },
  micUnsupported: { en: "Voice input isn't supported in this browser. Please type your question.", ar: "الإدخال الصوتي غير مدعوم في هذا المتصفح. اكتب سؤالك." },
  micDenied: { en: "Microphone permission was denied.", ar: "تم رفض إذن الميكروفون." },
  ttsUnsupported: { en: "Speech playback isn't supported in this browser.", ar: "تشغيل الصوت غير مدعوم في هذا المتصفح." },
  emptyMessage: { en: "Type a question first.", ar: "اكتب سؤالاً أولاً." },
  tripContext: { en: "Trip context", ar: "سياق الرحلة" },
  useMyLocation: { en: "Use my location", ar: "استخدم موقعي" },
  locationOn: { en: "Location shared", ar: "تم مشاركة الموقع" },
  locationWhy: { en: "Share your location for nearby food, sites and transport tips. Optional — everything works without it.", ar: "شارك موقعك لاقتراح الأكل والمواقع والمواصلات القريبة. اختياري — كل شيء يعمل بدونه." },
  locationDenied: { en: "Location permission denied — nearby suggestions are disabled.", ar: "تم رفض إذن الموقع — اقتراحات القرب معطلة." },
  lastScanned: { en: "Last scanned", ar: "آخر مسح" },
  continueChat: { en: "Continue asking", ar: "تابع السؤال" },
  activePlan: { en: "Active itinerary", ar: "البرنامج الحالي" },
  noPlan: { en: "No itinerary yet — generate one in the planner.", ar: "لا يوجد برنامج بعد — أنشئ واحداً من المخطط." },
  poweredByAi: { en: "Live AI", ar: "ذكاء مباشر" },
  chatHistory: { en: "Chat history", ar: "سجل المحادثات" },
  newChat: { en: "New chat", ar: "محادثة جديدة" },
  noHistory: { en: "No past conversations yet.", ar: "لا توجد محادثات سابقة بعد." },
  deleteChat: { en: "Delete conversation", ar: "حذف المحادثة" },
  clearHistory: { en: "Clear all", ar: "حذف الكل" },
  arabicVoiceMissing: {
    en: "No Arabic voice is installed on this device, so playback may sound off. Add an Arabic voice in your system settings.",
    ar: "لا يوجد صوت عربي مثبّت على هذا الجهاز، لذا قد يكون النطق غير سليم. أضف صوتاً عربياً من إعدادات النظام.",
  },
  offlinePlan: { en: "Offline planner used — AI service unavailable.", ar: "تم استخدام المخطط بدون اتصال — خدمة الذكاء غير متاحة." },
  aiSearching: { en: "Searching Jordan…", ar: "نبحث في الأردن…" },
  aiResults: { en: "AI results", ar: "نتائج الذكاء الاصطناعي" },
  curatedResults: { en: "From our directory", ar: "من دليلنا" },
  distance: { en: "Distance", ar: "المسافة" },
  legs: { en: "Journey legs", ar: "مراحل الرحلة" },
  placeNotFound: {
    en: "We couldn't match that place in Jordan — pick a suggestion from the list.",
    ar: "لم نتعرف على هذا المكان في الأردن — اختر اقتراحاً من القائمة.",
  },
  regenerating: { en: "Building a different plan…", ar: "نبني خطة مختلفة…" },
  travelDates: { en: "Travel dates", ar: "تواريخ السفر" },
  pickDates: { en: "Pick your start and end dates", ar: "اختر تاريخ البداية والنهاية" },
  startDate: { en: "Start date", ar: "تاريخ البداية" },
  endDate: { en: "End date", ar: "تاريخ النهاية" },
  tripLength: { en: "Trip length", ar: "مدة الرحلة" },
  clearDates: { en: "Clear dates", ar: "مسح التواريخ" },
  weatherAware: { en: "Weather-aware plan", ar: "خطة تراعي الطقس" },
  forecast: { en: "Forecast", ar: "توقعات الطقس" },
  weatherTip: { en: "Weather tip", ar: "نصيحة الطقس" },
  addToCalendar: { en: "Add to calendar", ar: "أضف إلى التقويم" },
  calendarToast: {
    en: "Itinerary added to your calendar with smart trip reminders!",
    ar: "تمت إضافة البرنامج إلى تقويمك مع تذكيرات ذكية للرحلة!",
  },
  myProfile: { en: "My profile", ar: "ملفي" },
  viewOnMaps: { en: "View on Google Maps", ar: "شوفها على خرائط جوجل" },
  navigateThere: { en: "Navigate there", ar: "خذني لهناك" },
  openProfile: { en: "Open profile", ar: "افتح الملف" },
  fullProfile: { en: "Open full profile page", ar: "افتح صفحة الملف الكامل" },

  // Daily fact
  dailyFact: { en: "Fact of the day", ar: "معلومة اليوم" },
  dailyFactToday: { en: "Fresh insight, every single day", ar: "معلومة جديدة كل يوم" },
  dailyFactMore: { en: "From our Jordan archive", ar: "من أرشيفنا عن الأردن" },
  anotherFact: { en: "Another fact", ar: "معلومة ثانية" },
  share: { en: "Share", ar: "شارك" },

  // Reviews
  reviews: { en: "Reviews", ar: "التقييمات" },
  ratings: { en: "ratings", ar: "تقييم" },
  noReviewsYet: { en: "be the first to review", ar: "كن أول من يقيّم" },
  writeReview: { en: "Write a review", ar: "اكتب تقييماً" },
  postReview: { en: "Post review", ar: "انشر التقييم" },
  reviewPlaceholder: {
    en: "How was it? Food, service, prices, best time to go…",
    ar: "كيف كانت التجربة؟ الأكل، الخدمة، الأسعار، أفضل وقت للزيارة…",
  },
  reviewThanks: { en: "Thanks! Your review is saved on this device.", ar: "شكراً! تم حفظ تقييمك على هذا الجهاز." },
  yourName: { en: "Your name", ar: "اسمك" },
  travellerVoices: { en: "Traveller voices", ar: "أصوات المسافرين" },
  cancel: { en: "Cancel", ar: "إلغاء" },
  delete: { en: "Delete", ar: "حذف" },

  // Preferences
  sound: { en: "Sound effects", ar: "المؤثرات الصوتية" },
  soundOn: { en: "Sound on", ar: "الصوت مفعل" },
  soundOff: { en: "Sound off", ar: "الصوت مغلق" },
  chooseLanguage: { en: "Choose your language", ar: "اختر لغتك" },

  // Places / Explore
  searchPlaces: { en: "Search restaurants, cafés, crafts…", ar: "ابحث عن مطاعم ومقاهي وحرف…" },
  livePlaces: { en: "Live Google Places results", ar: "نتائج مباشرة من خرائط جوجل" },
  curatedPlaces: { en: "Curated ExploreJO picks", ar: "اختيارات ExploreJO المنسّقة" },
  openNow: { en: "Open now", ar: "مفتوح الآن" },
  closedNow: { en: "Closed", ar: "مغلق" },
  noPlaceResults: { en: "No matches — try a different search.", ar: "لا نتائج — جرب بحثاً آخر." },
  searching: { en: "Searching…", ar: "جاري البحث…" },
  callVenue: { en: "Call", ar: "اتصل" },
  website: { en: "Website", ar: "الموقع" },

  // Planner additions
  startingLocation: { en: "Starting location", ar: "نقطة الانطلاق" },
  startingLocationHint: {
    en: "Where does your trip begin? We plan the nearest stops first.",
    ar: "من أين تبدأ رحلتك؟ نرتّب أقرب المحطات أولاً.",
  },
  totalBudget: { en: "Total trip budget", ar: "ميزانية الرحلة الكاملة" },
  totalBudgetHint: {
    en: "Total for the whole trip — we split it across your days.",
    ar: "المبلغ الكلي للرحلة — نوزّعه على أيامك.",
  },
  perDayEquivalent: { en: "per day", ar: "لليوم" },
  proximityFirst: { en: "Prioritise nearby stops", ar: "أعطِ الأولوية للأماكن القريبة" },
  proximityHint: {
    en: "Reduce travel time by grouping stops close to your starting point.",
    ar: "قلّل وقت التنقل بجمع الأماكن القريبة من نقطة انطلاقك.",
  },
  whereToStay: { en: "Where to stay", ar: "أماكن الإقامة" },
  hotelPick: { en: "Recommended stay", ar: "إقامة مقترحة" },
  bookStay: { en: "Check availability", ar: "تحقق من التوفر" },
  perNight: { en: "per night", ar: "لليلة" },
  stepByStep: { en: "Step-by-step navigation", ar: "التنقل خطوة بخطوة" },
  howToGetThere: { en: "How to get there", ar: "كيف تصل" },
  routeUnknown: {
    en: "We can't verify a route for this place yet, so we won't guess times.",
    ar: "لا يمكننا التحقق من مسار لهذا المكان، ولن نخمّن الأوقات.",
  },
  cheapest: { en: "Cheapest", ar: "الأرخص" },
  fastest: { en: "Fastest", ar: "الأسرع" },
  minutesShort: { en: "min", ar: "دقيقة" },
  estimated: { en: "Estimated", ar: "تقديري" },
  transitUnavailable: {
    en: "Public transit information unavailable",
    ar: "معلومات النقل العام غير متوفرة حاليًا",
  },
  routeInfoUnavailable: { en: "Route information unavailable", ar: "معلومات المسار غير متوفرة" },
  transportEstimate: { en: "Transport (estimated)", ar: "التنقل (تقديري)" },
  budgetFits: { en: "Fits your total budget", ar: "ضمن ميزانيتك الإجمالية" },
  budgetOver: {
    en: "This plan is above your total budget — consider cheaper stays or more days.",
    ar: "هذه الخطة تتجاوز ميزانيتك الإجمالية — فكّر بإقامة أوفر أو مدة أطول.",
  },
  proximityFurther: { en: "Explore further away", ar: "استكشاف أماكن أبعد" },
  startingLocationPlaceholder: {
    en: "Hotel name, address or starting point…",
    ar: "اسم الفندق أو العنوان أو نقطة الانطلاق…",
  },
  estimatedPrices: {
    en: "Estimated prices — not live availability.",
    ar: "أسعار تقديرية — ليست توفراً مباشراً.",
  },
};


export type Itinerary = {
  id: string;
  days: number;
  budgetPerDay: number;
  interests: string[];
  total: number;
  /** ISO yyyy-mm-dd of day 1, when the traveller picked explicit dates. */
  startDate?: string;
  endDate?: string;
  summary: { en: string; ar: string };
  plan: {
    day: number;
    title: { en: string; ar: string };
    place: string;
    cost: number;
    coords: string;
    items: { en: string; ar: string }[];
    food: { name: string; dish: { en: string; ar: string }; price: number; area?: string };
    rest: { en: string; ar: string };
    hotel?: { name: string; area: string; pricePerNight: number; blurb: { en: string; ar: string } };
  }[];
};

export type ScanRecord = {
  id: string;
  landmarkId: string;
  name: string;
  site: string;
  at: number;
  confidence: number;
  summary: string;
  lang: Lang;
  thumb?: string;
};

export type ChatTurn = { id: string; role: "user" | "assistant"; content: string; fallback?: boolean };

export type ChatSession = { id: string; title: string; at: number; lang: Lang; messages: ChatTurn[] };
export type SearchRecord = { id: string; query: string; kind: "place" | "trip" | "transit" | "assistant"; at: number };

export type Coords = { lat: number; lng: number };
export type LocationStatus = "idle" | "granted" | "denied" | "unavailable";

export type User = { name: string; email: string; guest: boolean; uid?: string };

type AppState = {
  /** Content language used for bilingual data and AI replies. */
  lang: Lang;
  /** Full UI language, including the extra world languages. */
  uiLang: LangCode;
  dir: "rtl" | "ltr";
  setLang: (l: LangCode) => void;
  toggleLang: () => void;
  theme: Theme;
  toggleTheme: () => void;
  sfx: boolean;
  toggleSfx: () => void;
  t: (key: keyof typeof dict) => string;
  tr: (v: { en: string; ar: string }) => string;
  savedItineraries: Itinerary[];
  saveItinerary: (i: Itinerary) => void;
  removeItinerary: (id: string) => void;
  user: User | null;
  /** Rejects with the Firebase error when the sign-in fails. */
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  /** Sign in with a Google account (needs Firebase). */
  loginWithGoogle: () => Promise<void>;
  /** True when accounts and data are saved in the cloud (Firebase). */
  cloudEnabled: boolean;
  continueAsGuest: () => void;
  logout: () => void;
  scans: ScanRecord[];
  searches: SearchRecord[];
  recordSearch: (query: string, kind: SearchRecord["kind"]) => void;
  recordScan: (record: Omit<ScanRecord, "id" | "at">) => ScanRecord;
  activeScan: ScanRecord | null;
  setActiveScan: (s: ScanRecord | null) => void;
  activeItinerary: Itinerary | null;
  setActiveItinerary: (i: Itinerary | null) => void;
  chatSessions: ChatSession[];
  activeChatId: string | null;
  setActiveChatId: (id: string | null) => void;
  upsertChat: (session: ChatSession) => void;
  deleteChat: (id: string) => void;
  clearChats: () => void;
  coords: Coords | null;
  locationStatus: LocationStatus;
  setLocation: (c: Coords | null, status: LocationStatus) => void;
};

const AppContext = createContext<AppState | null>(null);

const STORAGE_KEY = "explorejo-state-v1";


export function AppProvider({ children }: { children: ReactNode }) {
  const [uiLang, setUiLang] = useState<LangCode>("en");
  const [sfx, setSfx] = useState(true);
  const lang: Lang = uiLang === "ar" ? "ar" : "en";

  const [theme, setTheme] = useState<Theme>("dark");
  const [savedItineraries, setSaved] = useState<Itinerary[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [searches, setSearches] = useState<SearchRecord[]>([]);
  const [activeScan, setActiveScan] = useState<ScanRecord | null>(null);
  const [activeItinerary, setActiveItinerary] = useState<Itinerary | null>(null);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [coords, setCoords] = useState<Coords | null>(null);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>("idle");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          lang?: string;
          sfx?: boolean;
          theme?: Theme;
          savedItineraries?: Itinerary[];
          user?: User | null;
          scans?: ScanRecord[];
          searches?: SearchRecord[];
          activeItinerary?: Itinerary | null;
          chatSessions?: ChatSession[];
        };
        if (parsed.lang && isLangCode(parsed.lang)) setUiLang(parsed.lang);
        if (parsed.theme) setTheme(parsed.theme);

        if (parsed.savedItineraries) setSaved(parsed.savedItineraries);
        if (parsed.user) setUser(parsed.user);
        if (parsed.scans) setScans(parsed.scans.filter((s) => s && s.landmarkId));
        if (parsed.searches) setSearches(parsed.searches.filter((s) => s && s.query).slice(0, 100));
        if (parsed.activeItinerary) setActiveItinerary(parsed.activeItinerary);
        if (parsed.chatSessions) setChatSessions(parsed.chatSessions.filter((c) => c && c.id));
      }
    } catch {
      /* ignore corrupted storage */
    }
    setSfx(loadSfxPreference());
    setHydrated(true);
  }, []);


  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          lang: uiLang,
          sfx,
          theme,
          savedItineraries,
          user,
          scans,
          searches,
          activeItinerary,
          chatSessions,
        }),
      );
    } catch {
      /* storage full or unavailable */
    }
  }, [hydrated, uiLang, sfx, theme, savedItineraries, user, scans, searches, activeItinerary, chatSessions]);

  /* ---------- Cloud sync (Firebase) ---------- */
  // uid whose cloud data has been loaded; saving starts only after that, so we never overwrite cloud data with an empty state.
  const [cloudUid, setCloudUid] = useState<string | null>(null);
  const latest = useRef({ uiLang, theme, savedItineraries, activeItinerary, scans, searches, chatSessions });
  latest.current = { uiLang, theme, savedItineraries, activeItinerary, scans, searches, chatSessions };

  useEffect(() => {
    if (!hydrated || !firebaseEnabled) return;
    return watchAuth(async (cu) => {
      if (!cu) {
        setCloudUid(null);
        setUser((prev) => (prev && !prev.guest ? null : prev));
        return;
      }
      setUser({ name: cu.name, email: cu.email, guest: cu.guest, uid: cu.uid });
      try {
        const [prefs, trips, scanDoc, chats, searchDoc] = await Promise.all([
          loadPart<{ lang?: string; theme?: Theme }>(cu.uid, "prefs"),
          loadPart<{ savedItineraries?: Itinerary[]; activeItinerary?: Itinerary | null }>(cu.uid, "trips"),
          loadPart<{ scans?: ScanRecord[] }>(cu.uid, "scans"),
          loadPart<{ chatSessions?: ChatSession[] }>(cu.uid, "chats"),
          loadPart<{ searches?: SearchRecord[] }>(cu.uid, "searches"),
        ]);
        if (prefs?.lang && isLangCode(prefs.lang)) setUiLang(prefs.lang);
        if (prefs?.theme) setTheme(prefs.theme);
        // A part that is not in the cloud yet keeps what is on this device (e.g. a guest's trips), and gets uploaded.
        if (trips) {
          setSaved(trips.savedItineraries ?? []);
          setActiveItinerary(trips.activeItinerary ?? null);
        }
        if (scanDoc) setScans((scanDoc.scans ?? []).filter((x) => x && x.landmarkId));
        if (chats) setChatSessions((chats.chatSessions ?? []).filter((c) => c && c.id));
        if (searchDoc) setSearches((searchDoc.searches ?? []).filter((s) => s && s.query).slice(0, 100));
      } catch (err) {
        console.error("[cloud] load failed", err);
      }
      setCloudUid(cu.uid);
    });
  }, [hydrated]);

  const useCloudSave = (part: CloudPart, data: () => Record<string, unknown>, deps: unknown[]) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useEffect(() => {
      if (!cloudUid) return;
      const id = window.setTimeout(() => {
        savePart(cloudUid, part, data()).catch((err) => console.error(`[cloud] save ${part} failed`, err));
      }, 800);
      return () => window.clearTimeout(id);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cloudUid, ...deps]);
  };
  useCloudSave("prefs", () => ({ lang: latest.current.uiLang, theme: latest.current.theme }), [uiLang, theme]);
  useCloudSave(
    "trips",
    () => ({
      savedItineraries: latest.current.savedItineraries,
      activeItinerary: latest.current.activeItinerary,
    }),
    [savedItineraries, activeItinerary],
  );
  useCloudSave(
    "scans",
    // Large photo thumbnails stay on the device to keep the cloud document small.
    () => ({
      scans: latest.current.scans.map((x) => (x.thumb && x.thumb.length > 60_000 ? { ...x, thumb: undefined } : x)),
    }),
    [scans],
  );
  useCloudSave("chats", () => ({ chatSessions: latest.current.chatSessions }), [chatSessions]);
  useCloudSave("searches", () => ({ searches: latest.current.searches }), [searches]);

  useEffect(() => {
    const el = document.documentElement;
    setActiveUiLang(uiLang);
    el.lang = uiLang;
    el.dir = langDef(uiLang).dir;
  }, [uiLang]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  /**
   * Translation lookup order: generated translation for the active UI language,
   * then the bilingual dictionary, then the raw key.
   */
  const t = useCallback(
    (key: keyof typeof dict) => {
      const generated = generatedTranslations[uiLang]?.[key as string];
      if (generated) return generated;
      return dict[key]?.[lang] ?? String(key);
    },
    [uiLang, lang],
  );
  const tr = useCallback(
    (v: { en: string; ar: string }) => {
      if (uiLang === "ar") return v.ar;
      if (uiLang === "en") return v.en;
      const translations = generatedTranslations[uiLang];
      if (!translations) return v.en;

      // Content records often pass bilingual objects directly rather than a
      // dictionary key. Match the complete pair first, then either locale,
      // so equivalent records are not left in English unnecessarily.
      const entries = Object.entries(dict) as [string, { en: string; ar: string }][];
      const match =
        entries.find(([key, value]) => Boolean(translations[key]) && value.en === v.en && value.ar === v.ar) ??
        entries.find(([key, value]) => Boolean(translations[key]) && value.en === v.en) ??
        entries.find(([key, value]) => Boolean(translations[key]) && value.ar === v.ar);
      return match ? translations[match[0]] ?? v.en : v.en;
    },
    [uiLang],
  );

  const value = useMemo<AppState>(
    () => ({
      lang,
      uiLang,
      dir: langDef(uiLang).dir,
      setLang: setUiLang,
      toggleLang: () => setUiLang((p) => (p === "en" ? "ar" : "en")),
      theme,
      toggleTheme: () => setTheme((p) => (p === "dark" ? "light" : "dark")),
      sfx,
      toggleSfx: () =>
        setSfx((p) => {
          setSfxEnabled(!p);
          return !p;
        }),
      t,

      tr,
      savedItineraries,
      saveItinerary: (i) => setSaved((prev) => (prev.some((x) => x.id === i.id) ? prev : [...prev, i])),
      removeItinerary: (id) => setSaved((prev) => prev.filter((x) => x.id !== id)),
      user,
      cloudEnabled: firebaseEnabled,
      login: async (email, password) => {
        if (!firebaseEnabled) {
          setUser({ name: email.split("@")[0] || "Explorer", email, guest: false });
          return;
        }
        const cu = await cloudLogin(email, password);
        setUser({ name: cu.name, email: cu.email, guest: false, uid: cu.uid });
      },
      signup: async (name, email, password) => {
        if (!firebaseEnabled) {
          setUser({ name: name || "Explorer", email, guest: false });
          return;
        }
        const cu = await cloudSignup(name, email, password);
        setUser({ name: cu.name, email: cu.email, guest: false, uid: cu.uid });
      },
      loginWithGoogle: async () => {
        const cu = await cloudGoogleLogin();
        setUser({ name: cu.name, email: cu.email, guest: false, uid: cu.uid });
      },
      continueAsGuest: () => {
        if (firebaseEnabled) {
          cloudGuest().then((cu) => setUser({ name: cu.name, email: cu.email, guest: true, uid: cu.uid }))
            .catch((err) => { console.error("[cloud] anonymous guest sign-in failed", err); setUser({ name: "Guest Explorer", email: "", guest: true }); });
        } else setUser({ name: "Guest Explorer", email: "", guest: true });
      },
      logout: () => {
        if (firebaseEnabled && user?.uid) {
          // Stop syncing first, then clear this account's data from the device.
          setCloudUid(null);
          setSaved([]);
          setScans([]);
          setSearches([]);
          setChatSessions([]);
          setActiveItinerary(null);
          setActiveScan(null);
          setActiveChatId(null);
          cloudLogout().catch((err) => console.error("[cloud] sign-out failed", err));
        }
        setUser(null);
      },
      scans,
      searches,
      recordSearch: (query, kind) => {
        const clean = query.trim();
        if (clean.length < 2) return;
        const entry: SearchRecord = { id: `${kind}-${Date.now()}`, query: clean.slice(0, 160), kind, at: Date.now() };
        setSearches((prev) => [entry, ...prev.filter((x) => !(x.kind === kind && x.query.toLowerCase() === clean.toLowerCase()))].slice(0, 100));
      },
      recordScan: (record) => {
        const entry: ScanRecord = {
          ...record,
          id: `${record.landmarkId}-${Date.now()}`,
          at: Date.now(),
        };
        setScans((prev) =>
          [entry, ...prev.filter((s) => s.landmarkId !== entry.landmarkId)].slice(0, 20),
        );
        setActiveScan(entry);
        return entry;
      },
      activeScan,
      setActiveScan,
      activeItinerary,
      setActiveItinerary,
      chatSessions,
      activeChatId,
      setActiveChatId,
      upsertChat: (session) =>
        setChatSessions((prev) => {
          const rest = prev.filter((c) => c.id !== session.id);
          return [session, ...rest].slice(0, 40);
        }),
      deleteChat: (id) => setChatSessions((prev) => prev.filter((c) => c.id !== id)),
      clearChats: () => setChatSessions([]),
      coords,
      locationStatus,
      setLocation: (c, status) => {
        setCoords(c);
        setLocationStatus(status);
      },
    }),
    [
      lang,
      uiLang,
      sfx,
      theme,

      t,
      tr,
      savedItineraries,
      user,
      scans,
      searches,
      activeScan,
      activeItinerary,
      chatSessions,
      activeChatId,
      coords,
      locationStatus,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}