"use client";

import { useState, useMemo, useEffect } from "react";
import { Header } from "@/components/header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useLanguage } from "@/contexts/language-context";
import { Search, TriangleAlert } from "lucide-react";
import { CropPrice } from "@/lib/types";
import { MANDI_STATES } from "@/lib/mandi-prices";
import { getMarketPrices, type MarketPricesResult } from "@/services/market-prices-service";

const MAX_ROWS_SHOWN = 200;

export default function MarketPricesPage() {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedState, setSelectedState] = useState("all");
  const [prices, setPrices] = useState<CropPrice[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorReason, setErrorReason] = useState<Extract<MarketPricesResult, { ok: false }>["reason"] | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setErrorReason(null);
    getMarketPrices(selectedState)
      .then((result) => {
        if (cancelled) return;
        if (result.ok) {
          setPrices(result.prices);
          setLastUpdated(result.lastUpdated);
        } else {
          setPrices([]);
          setLastUpdated(null);
          setErrorReason(result.reason);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPrices([]);
          setLastUpdated(null);
          setErrorReason("api-error");
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedState]);

  const errorMessage =
    errorReason === "missing-key"
      ? t({ en: "Market prices are not configured yet. Add DATA_GOV_IN_API_KEY to .env.local (free key from data.gov.in) and restart the server.", hi: "बाजार मूल्य अभी सेट नहीं हैं। .env.local में DATA_GOV_IN_API_KEY जोड़ें (data.gov.in से मुफ़्त कुंजी) और सर्वर फिर से चालू करें।" })
      : errorReason === "empty"
        ? t({ en: "No mandi prices were published for this selection yet. Prices are updated once a day — try another state or check back later.", hi: "इस चयन के लिए अभी कोई मंडी मूल्य प्रकाशित नहीं हुआ है। कीमतें दिन में एक बार अपडेट होती हैं — दूसरा राज्य चुनें या बाद में देखें।" })
        : t({ en: "Could not load mandi prices from data.gov.in right now. Please try again in a little while.", hi: "अभी data.gov.in से मंडी मूल्य नहीं मिल पाए। कृपया थोड़ी देर में फिर प्रयास करें।" });

  const filteredPrices = useMemo(() => {
    if (!searchTerm) {
      return prices;
    }
    return prices.filter(
      (price) =>
        price.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        price.variety.toLowerCase().includes(searchTerm.toLowerCase()) ||
        price.mandi.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, prices]);

  return (
    <>
      <Header
        title={t({ en: "Market Prices", ml: "വിപണി വിലകൾ", hi: "बाजार मूल्य", ta: "சந்தை விலைகள்", te: "మార్కెట్ ధరలు", kn: "ಮಾರುಕಟ್ಟೆ ధరಗಳು", bn: "বাজারদর", mr: "बाजारभाव", gu: "બજારભાવ", pa: "ਬਾਜ਼ਾਰ ਦੀਆਂ ਕੀਮਤਾਂ" })}
        description={t({ en: "Daily mandi prices from AGMARKNET (data.gov.in), updated once a day.", ml: "AGMARKNET (data.gov.in) ൽ നിന്നുള്ള ദൈനംദിന മണ്ടി വിലകൾ, ദിവസത്തിൽ ഒരിക്കൽ അപ്ഡേറ്റ് ചെയ്യുന്നു.", hi: "AGMARKNET (data.gov.in) से दैनिक मंडी मूल्य, दिन में एक बार अपडेट होते हैं।", ta: "AGMARKNET (data.gov.in) இலிருந்து தினசரி மண்டி விலைகள், ஒரு நாளைக்கு ஒருமுறை புதுப்பிக்கப்படும்.", te: "AGMARKNET (data.gov.in) నుండి రోజువారీ మండి ధరలు, రోజుకు ఒకసారి నవీకరించబడతాయి.", kn: "AGMARKNET (data.gov.in) ನಿಂದ ದೈನಂದಿನ ಮಂಡಿ ಬೆಲೆಗಳು, ದಿನಕ್ಕೊಮ್ಮೆ ನವೀಕರಿಸಲಾಗುತ್ತದೆ.", bn: "AGMARKNET (data.gov.in) থেকে দৈনিক মন্ডি দর, দিনে একবার আপডেট হয়।", mr: "AGMARKNET (data.gov.in) कडून दैनिक मंडी भाव, दिवसातून एकदा अपडेट होतात.", gu: "AGMARKNET (data.gov.in) તરફથી દૈનિક મંડી ભાવ, દિવસમાં એક વાર અપડેટ થાય છે.", pa: "AGMARKNET (data.gov.in) ਤੋਂ ਰੋਜ਼ਾਨਾ ਮੰਡੀ ਭਾਅ, ਦਿਨ ਵਿੱਚ ਇੱਕ ਵਾਰ ਅੱਪਡੇਟ ਹੁੰਦੇ ਹਨ।" })}
      />
      <main className="flex-1 p-4 sm:px-8 sm:py-6">
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div>
                <CardTitle>{t({ en: "Daily Commodity Prices", ml: "ദൈനംദിന ചരക്ക് വിലകൾ", hi: "दैनिक वस्तु कीमतें", ta: "தினசரி சரக்கு விலைகள்", te: "రోజువారీ వస్తువుల ధరలు", kn: "ದೈನಂದಿನ ಸರಕುಗಳ ಬೆಲೆಗಳು", bn: "দৈনিক পণ্যের দাম", mr: "दैनिक वस्तूंचे भाव", gu: "દૈનિક કોમોડિટીના ભાવ", pa: "ਰੋਜ਼ਾਨਾ ਵਸਤਾਂ ਦੀਆਂ ਕੀਮਤਾਂ" })}</CardTitle>
                <CardDescription>{t({ en: "Last updated", ml: "അവസാനമായി അപ്ഡേറ്റ് ചെയ്തത്", hi: "अंतिम अपडेट", ta: "கடைசியாக புதுப்பிக்கப்பட்டது", te: "చివరిగా నవీకరించబడింది", kn: "ಕೊನೆಯದಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ", bn: "শেষ আপডেট", mr: "शेवटचे अपडेट", gu: "છેલ્લે અપડેટ થયું", pa: "ਆਖਰੀ ਅੱਪਡੇਟ" })}: {lastUpdated ?? "—"} · {t({ en: "Source: AGMARKNET / data.gov.in · updated once a day", hi: "स्रोत: AGMARKNET / data.gov.in · दिन में एक बार अपडेट" })}</CardDescription>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <Select onValueChange={setSelectedState} value={selectedState}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder={t({ en: "All India", hi: "पूरा भारत" })} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t({ en: "All India", hi: "पूरा भारत" })}</SelectItem>
                    {MANDI_STATES.map((state) => (
                      <SelectItem key={state} value={state}>{state}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder={t({ en: "Search commodity, variety, or mandi...", ml: "ചരക്ക്, ഇനം, അല്ലെങ്കിൽ മണ്ടി തിരയുക...", hi: "वस्तु, किस्म, या मंडी खोजें...", ta: "பண்டம், வகை, அல்லது மண்டி தேடவும்...", te: "వస్తువు, వెరైటీ, లేదా మండి శోధించండి...", kn: "ಸರಕು, ವೈವಿಧ್ಯ, ಅಥವಾ ಮಂಡಿ ಹುಡುಕಿ...", bn: "পণ্য, প্রকার, বা मंडी অনুসন্ধান করুন...", mr: "वस्तू, प्रकार, किंवा मंडी शोधा...", gu: "કોમોડિટી, વિવિધતા, અથવા મંડી શોધો...", pa: "ਵਸਤੂ, ਕਿਸਮ, ਜਾਂ ਮੰਡੀ ਖੋਜੋ..." })}
                  className="pl-10 w-full sm:w-64"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2" aria-label={t({ en: "Loading mandi prices...", hi: "मंडी मूल्य लोड हो रहे हैं..." })}>
                {Array.from({ length: 8 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : errorReason ? (
              <div className="flex flex-col items-center gap-3 py-12 text-center">
                <TriangleAlert className="h-8 w-8 text-muted-foreground" />
                <p className="max-w-md text-sm text-muted-foreground">{errorMessage}</p>
              </div>
            ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t({ en: "Commodity", ml: "ചരക്ക്", hi: "वस्तु", ta: "சரக்கு", te: "వస్తువు", kn: "ಸರಕು", bn: "পণ্য", mr: "വस्तू", gu: "કોમોડિટી", pa: "ਵਸਤੂ" })}</TableHead>
                    <TableHead>{t({ en: "Mandi", ml: "മണ്ടി", hi: "मंडी", ta: "மண்டி", te: "మंडी", kn: "ಮಂಡಿ", bn: "मंडी", mr: "मंडी", gu: "મंडी", pa: "ਮੰडी" })}</TableHead>
                    <TableHead className="text-right">{t({ en: "Min Price (₹/Quintal)", ml: "കുറഞ്ഞ വില (₹/ക്വിന്റൽ)", hi: "न्यूनतम मूल्य (₹/क्विंटल)", ta: "குறைந்தபட்ச விலை (₹/ குவிண்டால்)", te: "కనీస ధర (₹/క్వింటాల్)", kn: "ಕನಿಷ್ಠ ಬೆಲೆ (₹/ಕ್ವಿಂಟಾಲ್)", bn: "সর্বনিম্ন মূল্য (₹/কুইন্টাল)", mr: "किमान किंमत (₹/क्विंटल)", gu: "ન્યૂનતમ ભાવ (₹/ક્વિंटલ)", pa: "ਘੱਟੋ-ਘੱਟ ਕੀਮਤ (₹/ਕ्वਿੰਟਲ)" })}</TableHead>
                    <TableHead className="text-right">{t({ en: "Max Price (₹/Quintal)", ml: " കൂടിയ വില (₹/ക്വിന്റൽ)", hi: "अधिकतम मूल्य (₹/क्विंटल)", ta: "அதிகபட்ச விலை (₹/ குவிண்டால்)", te: "గరిష్ట ధర (₹/క్వింటాల్)", kn: "ಗರಿಷ್ಠ ಬೆಲೆ (₹/ಕ್ವಿಂಟಲ್)", bn: "সর্বোচ্চ মূল্য (₹/কুইন্টাল)", mr: "कमाल किंमत (₹/क्uintal)", gu: "મહત્તમ ભાવ (₹/ક્વિंटલ)", pa: "ਵੱਧ ਤੋਂ ਵੱਧ ਕੀਮਤ (₹/ਕ्वਿੰਟਲ)" })}</TableHead>
                    <TableHead className="text-right">{t({ en: "Modal Price (₹/Quintal)", ml: "मोடல் വില (₹/ക്വിന്റൽ)", hi: "मॉडल मूल्य (₹/क्विंटल)", ta: "மாதிரி விலை (₹/ குவிண்டால்)", te: "మోడల్ ధర (₹/క్వింటాల్)", kn: "ಮಾದರಿ ಬೆಲೆ (₹/ಕ್ವಿಂಟಲ್)", bn: "মডেল মূল্য (₹/কুইন্টাল)", mr: "मॉडेल किंमत (₹/क्विंटल)", gu: "મોડેલ ભાવ (₹/ક્વિंटal)", pa: "ਮਾਡਲ ਕੀਮਤ (₹/ਕ्वਿੰਟਲ)" })}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPrices.length > 0 ? (
                    filteredPrices.slice(0, MAX_ROWS_SHOWN).map((price) => (
                      <TableRow key={price.id}>
                        <TableCell>
                          <div className="font-medium">{price.name}</div>
                          <div className="text-sm text-muted-foreground">{price.variety}</div>
                        </TableCell>
                        <TableCell>{price.mandi}</TableCell>
                        <TableCell className="text-right text-red-600 dark:text-red-400">{price.minPrice.toLocaleString('en-IN')}</TableCell>
                        <TableCell className="text-right text-green-600 dark:text-green-400">{price.maxPrice.toLocaleString('en-IN')}</TableCell>
                        <TableCell className="text-right font-bold text-primary">{price.modalPrice.toLocaleString('en-IN')}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center h-24">
                        {t({ en: "No matching results found.", ml: "പൊരുത്തപ്പെടുന്ന ഫലങ്ങളൊന്നും കണ്ടെത്തിയില്ല.", hi: "कोई मेल नहीं मिला।", ta: "பொருத்தமான முடிவுகள் எதுவும் கிடைக்கவில்லை.", te: "సరిపోలే ఫలితాలు కనుగొనబడలేదు.", kn: "ಯಾವುದೇ ಹೊಂದಾಣಿಕೆಯ ಫಲಿತಾಂಶಗಳು ಕಂಡುಬಂದಿಲ್ಲ.", bn: "কোনো মিলে যাওয়া ফলাফল পাওয়া যায়নি।", mr: "कोणतेही जुळणारे परिणाम आढळले नाहीत.", gu: "કોઈ મેળ ખાતા પરિણામો મળ્યા નથી.", pa: "ਕੋਈ ਮੇਲ ਖਾਂਦੇ ਨਤੀਜੇ ਨਹੀਂ ਮਿਲੇ।" })}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              {filteredPrices.length > MAX_ROWS_SHOWN && (
                <p className="pt-3 text-sm text-muted-foreground">
                  {t({ en: `Showing first ${MAX_ROWS_SHOWN} of ${filteredPrices.length} prices — search or pick a state to narrow down.`, hi: `${filteredPrices.length} कीमतों में से पहली ${MAX_ROWS_SHOWN} दिखा रहे हैं — खोजें या राज्य चुनें।` })}
                </p>
              )}
            </div>
            )}
          </CardContent>
        </Card>
      </main>
    </>
  );
}
