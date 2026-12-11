"use client";

import Link from "next/link";
import * as React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { useLanguage } from "@/contexts/language-context";
import { useUserLocation } from "@/contexts/location-context";
import { getLiveMandiPrices, LiveMandiResponse } from "@/services/market-service";
import { DollarSign, ArrowRight } from "lucide-react";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";
import { Badge } from "./ui/badge";

const chartConfig = {
  modalPrice: {
    label: "Modal Price (₹/q)",
    color: "hsl(var(--chart-1))",
  },
};

export function PriceTrendCard() {
  const { t } = useLanguage();
  const { selectedState } = useUserLocation();
  const [mandiData, setMandiData] = React.useState<LiveMandiResponse | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    getLiveMandiPrices({ state: selectedState, limit: 10 })
      .then((res) => {
        if (active) setMandiData(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedState]);

  const prices = mandiData?.prices ?? [];
  const featured = prices[0];
  const chartData = prices.slice(0, 8).map((p) => ({
    name: p.name,
    modalPrice: p.modalPrice,
    mandi: p.mandi,
  }));

  return (
    <Link href="/market-prices" className="block group">
      <Card className="h-full overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1 flex flex-col">
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-primary/10 text-primary">
                <DollarSign size={24} />
              </div>
              <div>
                <CardTitle className="font-headline">
                  {t({
                    en: "Market Prices",
                    ml: "വിപണി വിലകൾ",
                    hi: "बाजार मूल्य",
                    ta: "சந்தை விலைகள்",
                    te: "మార్కెట్ ధరలు",
                    kn: "ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು",
                    bn: "বাজারদর",
                    mr: "बाजारभाव",
                    gu: "બજારભાવ",
                    pa: "ਬਾਜ਼ਾਰ ਦੀਆਂ ਕੀਮਤਾਂ",
                  })}
                </CardTitle>
                {loading ? (
                  <Skeleton className="h-4 w-48 mt-1" />
                ) : featured ? (
                  <CardDescription>
                    {featured.name} ({featured.mandi}): ₹
                    {featured.modalPrice.toLocaleString("en-IN")}/Quintal
                  </CardDescription>
                ) : (
                  <CardDescription>Live mandi prices</CardDescription>
                )}
              </div>
            </div>
            {!loading && mandiData && (
              <Badge variant={mandiData.isLive ? "default" : "secondary"} className="text-[10px] shrink-0">
                {mandiData.isLive ? `Live • ${mandiData.stateUsed}` : "Demo"}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="flex-1 -mt-4">
          {loading ? (
            <Skeleton className="h-24 w-full" />
          ) : (
            <ChartContainer config={chartConfig} className="h-24 w-full">
              <AreaChart
                accessibilityLayer
                data={chartData}
                margin={{ left: 0, right: 0, top: 4, bottom: 0 }}
              >
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="name" hide />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <defs>
                  <linearGradient id="fillPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-modalPrice)" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="var(--color-modalPrice)" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <Area
                  dataKey="modalPrice"
                  type="natural"
                  fill="url(#fillPrice)"
                  stroke="var(--color-modalPrice)"
                />
              </AreaChart>
            </ChartContainer>
          )}
        </CardContent>
        <CardFooter>
          <Button variant="link" className="p-0 h-auto">
            {t({
              en: "View All Prices",
              hi: "सभी कीमतें देखें",
              ml: "എല്ലാ വിലകളും കാണുക",
              ta: "அனைத்து விலைகளையும் காண்க",
              te: "అన్ని ధరలను చూడండి",
              kn: "ಎಲ್ಲಾ ಬೆಲೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ",
              bn: "সব দাম দেখুন",
              mr: "सर्व किंमती पहा",
              gu: "બધી કિંમતો જુઓ",
              pa: "ਸਾਰੀਆਂ ਕੀਮਤਾਂ ਦੇਖੋ",
            })}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>
    </Link>
  );
}
