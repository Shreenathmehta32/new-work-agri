import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

export type Lang = 'en' | 'hi';

const en = {
  appName: 'Krishi Mitra', tagline: 'Your farming companion',
  home: 'Home', mandi: 'Mandi', scan: 'Scan Crop', doctor: 'Doctor', weather: 'Weather', more: 'More',
  namaste: 'Namaste, Kisan Bhai 🙏', homeSub: 'Weather, mandi bhav and crop help — all in one place.',
  todayWeather: "Today's weather", mandiHighlight: 'Mandi bhav highlight', seeAll: 'See all',
  quickActions: 'Quick help', scanTile: 'Photo of sick leaf', doctorTile: 'Ask crop doctor',
  mandiTile: 'Today’s mandi rates', weatherTile: '5-day weather',
  loading: 'Loading…', retry: 'Try again', somethingWrong: 'Could not load this.',
  defaultLocation: 'Default city (location not allowed)', yourLocation: 'Your location',
  humidity: 'Humidity', wind: 'Wind', farmingTip: 'Farming advice for today',
  forecast: 'Next days', useMyLocation: 'Use my location',
  allIndia: 'All India', searchCrop: 'Search crop, variety or mandi…',
  perQuintal: '₹ / quintal', min: 'Min', max: 'Max', modal: 'Modal (common rate)',
  source: 'Source: AGMARKNET / data.gov.in', updated: 'Data date', noPrices: 'No prices found for this search.',
  pricesNote: 'Mandi prices are updated once a day by the government — this is the latest data available, not a live ticker.',
  scanTitle: 'Scan your crop', scanSub: 'Take a clear photo of the affected leaf. AI will tell the possible problem and treatment.',
  takePhoto: '📸  Take photo', fromGallery: 'Choose from gallery', retake: 'Retake',
  usePhoto: 'Use this photo — check crop', analyzing: 'AI is checking your crop photo… this can take up to a minute.',
  cameraNeeded: 'Camera permission needed',
  cameraNeededSub: 'Krishi Mitra needs the camera so you can photograph a leaf right inside the app. The photo is sent only for diagnosis.',
  allowCamera: 'Allow camera', openSettings: 'Open phone settings',
  cameraTip: 'Keep the leaf inside the box, in good light',
  possibleProblems: 'Possible problems', organic: '🌿 Organic solutions', chemical: '🧪 Chemical solutions',
  scanAgain: 'Scan another photo', noIssues: 'AI could not identify a clear problem from this photo. Try a closer, clearer photo of the affected leaf.',
  aiDisclaimer: 'AI advice can be wrong. For serious crop loss, please also ask your local agriculture officer / KVK.',
  doctorTitle: 'Crop Doctor', doctorSub: 'Write your farming problem in simple words.',
  cropOptional: 'Crop name (optional) — e.g. Tomato', questionPlaceholder: 'e.g. Yellow spots are coming on tomato leaves, what should I do?',
  ask: 'Ask Crop Doctor', asking: 'Crop Doctor is thinking…', answer: 'Doctor’s advice',
  askAnother: 'Ask another question',
  schemes: 'Govt schemes', faq: 'Questions & answers', diary: 'Farm diary',
  diarySub: 'Your own notes, saved on this phone only.', diaryPlaceholder: 'e.g. Sprayed neem oil on tomato today',
  addNote: 'Add note', noNotes: 'No notes yet. Write your first farm note above.', delete: 'Delete',
  staticNote: 'Information list (check the official website for latest rules).',
  officialSite: 'Official website', eligibility: 'For',
  selectRegion: 'Select your state / UT', searchRegion: 'Search state or UT…',
  schemesFor: 'Schemes for', nationalProgrammes: 'National programmes — same list for every state and UT.',
  schemeDisclaimer: 'Selecting a state does not make you eligible. Rules, application windows and local implementation can change — confirm current details on the official website or at your local agriculture office before applying.',
  viewSource: 'View source (PIB)', allRegions: 'All 36 states & UTs', noRegions: 'No state or UT matches that search.',
  tapToOpen: 'Tap a question to see the answer.',
};
export type Strings = typeof en;

const hi: Strings = {
  appName: 'कृषि मित्र', tagline: 'आपका खेती का साथी',
  home: 'होम', mandi: 'मंडी', scan: 'फसल स्कैन', doctor: 'डॉक्टर', weather: 'मौसम', more: 'और',
  namaste: 'नमस्ते, किसान भाई 🙏', homeSub: 'मौसम, मंडी भाव और फसल की मदद — सब एक जगह।',
  todayWeather: 'आज का मौसम', mandiHighlight: 'मंडी भाव की झलक', seeAll: 'सब देखें',
  quickActions: 'तुरंत मदद', scanTile: 'बीमार पत्ते की फोटो', doctorTile: 'फसल डॉक्टर से पूछें',
  mandiTile: 'आज के मंडी भाव', weatherTile: '5 दिन का मौसम',
  loading: 'लोड हो रहा है…', retry: 'फिर कोशिश करें', somethingWrong: 'यह लोड नहीं हो पाया।',
  defaultLocation: 'डिफ़ॉल्ट शहर (लोकेशन की अनुमति नहीं)', yourLocation: 'आपकी लोकेशन',
  humidity: 'नमी', wind: 'हवा', farmingTip: 'आज के लिए खेती की सलाह',
  forecast: 'आने वाले दिन', useMyLocation: 'मेरी लोकेशन इस्तेमाल करें',
  allIndia: 'पूरा भारत', searchCrop: 'फसल, किस्म या मंडी खोजें…',
  perQuintal: '₹ / क्विंटल', min: 'कम से कम', max: 'ज़्यादा से ज़्यादा', modal: 'मॉडल (आम भाव)',
  source: 'स्रोत: AGMARKNET / data.gov.in', updated: 'डेटा की तारीख', noPrices: 'इस खोज के लिए भाव नहीं मिले।',
  pricesNote: 'मंडी भाव सरकार द्वारा दिन में एक बार अपडेट होते हैं — यह सबसे ताज़ा उपलब्ध डेटा है, लाइव टिकर नहीं।',
  scanTitle: 'अपनी फसल स्कैन करें', scanSub: 'बीमार पत्ते की साफ फोटो खींचें। AI संभावित बीमारी और इलाज बताएगा।',
  takePhoto: '📸  फोटो खींचो', fromGallery: 'गैलरी से चुनें', retake: 'दोबारा खींचें',
  usePhoto: 'यही फोटो इस्तेमाल करें — फसल जांचें', analyzing: 'AI आपकी फसल की फोटो जांच रहा है… एक मिनट तक लग सकता है।',
  cameraNeeded: 'कैमरे की अनुमति चाहिए',
  cameraNeededSub: 'कृषि मित्र को कैमरा चाहिए ताकि आप ऐप के अंदर ही पत्ते की फोटो खींच सकें। फोटो सिर्फ जांच के लिए भेजी जाती है।',
  allowCamera: 'कैमरे की अनुमति दें', openSettings: 'फोन की सेटिंग खोलें',
  cameraTip: 'पत्ते को बॉक्स के अंदर, अच्छी रोशनी में रखें',
  possibleProblems: 'संभावित समस्याएँ', organic: '🌿 जैविक उपाय', chemical: '🧪 रासायनिक उपाय',
  scanAgain: 'दूसरी फोटो स्कैन करें', noIssues: 'इस फोटो से AI को साफ समस्या नहीं मिली। बीमार पत्ते की पास से, साफ फोटो फिर खींचें।',
  aiDisclaimer: 'AI की सलाह गलत भी हो सकती है। ज़्यादा नुकसान हो तो अपने कृषि अधिकारी / KVK से भी जरूर पूछें।',
  doctorTitle: 'फसल डॉक्टर', doctorSub: 'अपनी खेती की समस्या आसान शब्दों में लिखें।',
  cropOptional: 'फसल का नाम (वैकल्पिक) — जैसे टमाटर', questionPlaceholder: 'जैसे: टमाटर के पत्तों पर पीले धब्बे आ रहे हैं, क्या करूँ?',
  ask: 'फसल डॉक्टर से पूछें', asking: 'फसल डॉक्टर सोच रहे हैं…', answer: 'डॉक्टर की सलाह',
  askAnother: 'दूसरा सवाल पूछें',
  schemes: 'सरकारी योजनाएँ', faq: 'सवाल-जवाब', diary: 'खेत डायरी',
  diarySub: 'आपके अपने नोट, सिर्फ इस फोन पर सेव।', diaryPlaceholder: 'जैसे: आज टमाटर पर नीम तेल छिड़का',
  addNote: 'नोट जोड़ें', noNotes: 'अभी कोई नोट नहीं। ऊपर पहला नोट लिखें।', delete: 'हटाएँ',
  staticNote: 'जानकारी सूची (नवीनतम नियमों के लिए आधिकारिक वेबसाइट देखें)।',
  officialSite: 'आधिकारिक वेबसाइट', eligibility: 'किसके लिए',
  selectRegion: 'अपना राज्य / केंद्र शासित प्रदेश चुनें', searchRegion: 'राज्य या केंद्र शासित प्रदेश खोजें…',
  schemesFor: 'योजनाएँ —', nationalProgrammes: 'राष्ट्रीय योजनाएँ — हर राज्य और केंद्र शासित प्रदेश के लिए वही सूची।',
  schemeDisclaimer: 'राज्य चुनने से आप पात्र नहीं हो जाते। नियम, आवेदन की अवधि और स्थानीय व्यवस्था बदल सकती है — आवेदन से पहले आधिकारिक वेबसाइट या अपने स्थानीय कृषि कार्यालय से वर्तमान जानकारी ज़रूर जाँचें।',
  viewSource: 'स्रोत देखें (PIB)', allRegions: 'सभी 36 राज्य और केंद्र शासित प्रदेश', noRegions: 'इस खोज से कोई राज्य या केंद्र शासित प्रदेश नहीं मिला।',
  tapToOpen: 'जवाब देखने के लिए सवाल पर दबाएँ।',
};

const Ctx = createContext<{ lang: Lang; t: Strings; setLang: (l: Lang) => void }>({
  lang: 'en', t: en, setLang: () => {},
});
const KEY = 'krishi-mitra-language';

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => { if (v === 'hi' || v === 'en') setLangState(v); }).catch(() => {});
  }, []);
  const setLang = (l: Lang) => { setLangState(l); AsyncStorage.setItem(KEY, l).catch(() => {}); };
  return <Ctx.Provider value={{ lang, t: lang === 'hi' ? hi : en, setLang }}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);
/** Language code sent to the AI backend ('en' | 'hi'). */
export const aiLanguage = (l: Lang): Lang => l;
