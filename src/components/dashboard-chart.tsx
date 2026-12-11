"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Brush,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
} from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { INDIAN_STATES, useUserLocation } from "@/contexts/location-context";
import {
  CropProductionResponse,
  CropYearPoint,
  getCropProductionData,
} from "@/services/crop-production-service";
import {
  BarChart3,
  LineChart as LineChartIcon,
  AreaChart as AreaChartIcon,
  MapPin,
  TrendingUp,
  TrendingDown,
  Loader2,
} from "lucide-react";

type ChartMode = "area" | "bar" | "line";
type MetricMode = "production" | "area" | "yield";

const PALETTE = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
  "#10b981",
];

export function DashboardChart() {
  const { selectedState, setSelectedState, detectedState, isDetecting, redetectState } =
    useUserLocation();

  const [data, setData] = React.useState<CropProductionResponse | null>(null);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [chartMode, setChartMode] = React.useState<ChartMode>("area");
  const [metricMode, setMetricMode] = React.useState<MetricMode>("production");
  const [hiddenCrops, setHiddenCrops] = React.useState<Set<string>>(new Set());
  const [hoveredPoint, setHoveredPoint] = React.useState<CropYearPoint | null>(null);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setHoveredPoint(null);
    setHiddenCrops(new Set());

    getCropProductionData(selectedState)
      .then((res) => {
        if (active) setData(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedState]);

  const crops = data?.crops ?? [];
  const visibleCrops = crops.filter((c) => !hiddenCrops.has(c));

  const chartConfig = React.useMemo(() => {
    const cfg: ChartConfig = {};
    crops.forEach((crop, idx) => {
      cfg[crop] = {
        label: crop,
        color: PALETTE[idx % PALETTE.length],
      };
    });
    return cfg;
  }, [crops]);

  const getDataKey = (crop: string) => {
    if (metricMode === "area") return `${crop}_area`;
    if (metricMode === "yield") return `${crop}_yield`;
    return crop;
  };

  const metricUnit =
    metricMode === "area"
      ? selectedState === "All India"
        ? "M Ha"
        : "Ha"
      : metricMode === "yield"
        ? "T/Ha"
        : data?.unitLabel ?? "Tonnes";

  const activePoint =
    hoveredPoint ?? (data?.years.length ? data.years[data.years.length - 1] : null);

  const toggleCrop = (crop: string) => {
    setHiddenCrops((prev) => {
      const next = new Set(prev);
      if (next.has(crop)) {
        next.delete(crop);
      } else if (next.size < crops.length - 1) {
        next.add(crop);
      }
      return next;
    });
  };

  const handleChartMouseMove = (state: { activePayload?: Array<{ payload?: CropYearPoint }> }) => {
    const payload = state?.activePayload?.[0]?.payload;
    if (payload) setHoveredPoint(payload);
  };

  const renderTooltipContent = ({
    active,
    payload,
    label,
  }: {
    active?: boolean;
    payload?: Array<{ name?: string; value?: number; color?: string; dataKey?: string }>;
    label?: string;
  }) => {
    if (!active || !payload || payload.length === 0) return null;
    return (
      <div className="rounded-lg border bg-background/95 p-3 shadow-lg backdrop-blur-sm text-xs space-y-1.5 min-w-[190px]">
        <div className="font-semibold text-sm border-b pb-1 flex items-center justify-between">
          <span>Year {label}</span>
          <span className="text-[11px] font-normal text-muted-foreground">{metricUnit}</span>
        </div>
        {payload.map((entry) => {
          const cropName = String(entry.dataKey ?? "")
            .replace("_area", "")
            .replace("_yield", "");
          return (
            <div key={cropName} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: entry.color }}
                />
                <span className="text-muted-foreground">{cropName}</span>
              </span>
              <span className="font-mono font-medium">
                {Number(entry.value ?? 0).toLocaleString("en-IN")}
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  const renderChart = () => {
    if (!data || data.years.length === 0) return null;

    const commonProps = {
      data: data.years,
      margin: { top: 10, right: 12, left: 0, bottom: 0 },
      onMouseMove: handleChartMouseMove,
      onMouseLeave: () => setHoveredPoint(null),
    };

    const axesAndGrid = (
      <>
        <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.4} />
        <XAxis
          dataKey="year"
          tickLine={false}
          tickMargin={8}
          axisLine={false}
          fontSize={12}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={6}
          width={56}
          fontSize={11}
          tickFormatter={(v) =>
            v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v)
          }
        />
        <ChartTooltip content={renderTooltipContent as never} />
        <Brush
          dataKey="year"
          height={22}
          stroke="hsl(var(--primary))"
          travellerWidth={8}
          className="text-xs"
        />
      </>
    );

    if (chartMode === "bar") {
      return (
        <BarChart {...commonProps}>
          {axesAndGrid}
          {visibleCrops.map((crop) => {
            const idx = crops.indexOf(crop);
            return (
              <Bar
                key={crop}
                dataKey={getDataKey(crop)}
                fill={PALETTE[idx % PALETTE.length]}
                radius={[4, 4, 0, 0]}
              />
            );
          })}
        </BarChart>
      );
    }

    if (chartMode === "line") {
      return (
        <LineChart {...commonProps}>
          {axesAndGrid}
          {visibleCrops.map((crop) => {
            const idx = crops.indexOf(crop);
            return (
              <Line
                key={crop}
                type="monotone"
                dataKey={getDataKey(crop)}
                stroke={PALETTE[idx % PALETTE.length]}
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 6 }}
              />
            );
          })}
        </LineChart>
      );
    }

    return (
      <AreaChart {...commonProps}>
        <defs>
          {visibleCrops.map((crop) => {
            const idx = crops.indexOf(crop);
            const color = PALETTE[idx % PALETTE.length];
            const safeId = `grad-${crop.replace(/[^a-zA-Z0-9]/g, "")}`;
            return (
              <linearGradient key={crop} id={safeId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.45} />
                <stop offset="95%" stopColor={color} stopOpacity={0.05} />
              </linearGradient>
            );
          })}
        </defs>
        {axesAndGrid}
        {visibleCrops.map((crop) => {
          const idx = crops.indexOf(crop);
          const color = PALETTE[idx % PALETTE.length];
          const safeId = `grad-${crop.replace(/[^a-zA-Z0-9]/g, "")}`;
          return (
            <Area
              key={crop}
              type="monotone"
              dataKey={getDataKey(crop)}
              stroke={color}
              strokeWidth={2}
              fill={`url(#${safeId})`}
              activeDot={{ r: 5 }}
            />
          );
        })}
      </AreaChart>
    );
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Top Toolbar: State Selector, Metric Toggle, Chart Type Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Select value={selectedState} onValueChange={setSelectedState}>
            <SelectTrigger className="w-[210px] h-9">
              <MapPin className="h-3.5 w-3.5 mr-1.5 text-primary shrink-0" />
              <SelectValue placeholder="Select State" />
            </SelectTrigger>
            <SelectContent className="max-h-[300px]">
              {INDIAN_STATES.map((st) => (
                <SelectItem key={st} value={st}>
                  {st}
                  {detectedState === st ? " (Detected)" : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={redetectState}
            disabled={isDetecting}
            className="h-9 text-xs"
            title="Detect my current state"
          >
            {isDetecting ? (
              <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
            ) : (
              <MapPin className="h-3.5 w-3.5 mr-1" />
            )}
            My State
          </Button>

          <Badge variant={data?.isLive ? "default" : "secondary"} className="text-[11px]">
            {data?.isLive ? "Live • data.gov.in" : "National DES Summary"}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Metric Selector */}
          <div className="inline-flex rounded-md border bg-muted/40 p-0.5">
            {(["production", "area", "yield"] as MetricMode[]).map((m) => (
              <Button
                key={m}
                type="button"
                variant={metricMode === m ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setMetricMode(m)}
                className="h-7 px-2.5 text-xs capitalize"
              >
                {m}
              </Button>
            ))}
          </div>

          {/* Chart Type Selector */}
          <div className="inline-flex rounded-md border bg-muted/40 p-0.5">
            <Button
              type="button"
              variant={chartMode === "area" ? "secondary" : "ghost"}
              size="icon"
              className="h-7 w-7"
              onClick={() => setChartMode("area")}
              title="Area Chart"
            >
              <AreaChartIcon className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant={chartMode === "bar" ? "secondary" : "ghost"}
              size="icon"
              className="h-7 w-7"
              onClick={() => setChartMode("bar")}
              title="Bar Chart"
            >
              <BarChart3 className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant={chartMode === "line" ? "secondary" : "ghost"}
              size="icon"
              className="h-7 w-7"
              onClick={() => setChartMode("line")}
              title="Line Chart"
            >
              <LineChartIcon className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Live Hovered / Dragged Year Details Strip */}
      {!loading && activePoint && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/30 px-3 py-2 text-xs">
          <span className="font-semibold text-foreground mr-1">
            {hoveredPoint ? `Hovering ${activePoint.year}:` : `Latest (${activePoint.year}):`}
          </span>
          {visibleCrops.map((crop) => {
            const idx = crops.indexOf(crop);
            const val = Number(activePoint[getDataKey(crop)] ?? 0);
            const summary = data?.summaries.find((s) => s.crop === crop);
            const yoy = !hoveredPoint ? summary?.yoyChangePct : null;
            return (
              <div
                key={crop}
                className="flex items-center gap-1.5 rounded-md bg-background px-2 py-1 border"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: PALETTE[idx % PALETTE.length] }}
                />
                <span className="font-medium">{crop}:</span>
                <span className="font-mono">
                  {val.toLocaleString("en-IN")} {metricUnit}
                </span>
                {yoy !== null && yoy !== undefined && (
                  <span
                    className={`inline-flex items-center text-[10px] font-medium ${
                      yoy >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {yoy >= 0 ? (
                      <TrendingUp className="h-2.5 w-2.5 mr-0.5" />
                    ) : (
                      <TrendingDown className="h-2.5 w-2.5 mr-0.5" />
                    )}
                    {yoy >= 0 ? `+${yoy}%` : `${yoy}%`}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Main Chart Area */}
      <div className="h-[300px] w-full">
        {loading ? (
          <Skeleton className="h-full w-full rounded-lg" />
        ) : (
          <ChartContainer config={chartConfig} className="w-full h-full">
            {renderChart() ?? <div />}
          </ChartContainer>
        )}
      </div>

      {/* Interactive Crop Legend Pills */}
      {!loading && crops.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {crops.map((crop, idx) => {
              const isHidden = hiddenCrops.has(crop);
              return (
                <button
                  key={crop}
                  type="button"
                  onClick={() => toggleCrop(crop)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs transition-opacity ${
                    isHidden ? "opacity-40 bg-muted" : "bg-background hover:bg-muted/50"
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: PALETTE[idx % PALETTE.length] }}
                  />
                  <span>{crop}</span>
                </button>
              );
            })}
          </div>
          <span className="text-[11px] text-muted-foreground">
            Hover/drag chart for details • Drag bottom slider to zoom years
          </span>
        </div>
      )}
    </div>
  );
}
