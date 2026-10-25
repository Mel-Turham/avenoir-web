"use client";

import {
  type ChartConfig,
  EChartsBarChart,
} from "@/components/evilcharts/charts/echarts-bar-chart";
import { capitalize, fmt } from "@/lib/date";
import { cn } from "@/lib/utils";

export function WeekBars({
  minutes,
  days,
  color,
  height = "h-12",
  labels = true,
  className,
}: {
  minutes: number[];
  days: Date[];
  now?: Date;
  color: string;
  height?: string;
  labels?: boolean;
  className?: string;
}) {
  const config = {
    hours: { label: "Heures", colors: { light: [color], dark: [color] } },
  } satisfies ChartConfig;
  const data = minutes.map((value, index) => ({
    day: capitalize(fmt(days[index] as Date, "EEE")),
    hours: Math.round((value / 60) * 10) / 10,
  }));

  return (
    <EChartsBarChart
      data={data}
      config={config}
      xDataKey="day"
      barRadius={6}
      barCategoryGap={6}
      className={cn("w-full", height, className)}
    >
      <EChartsBarChart.Bar dataKey="hours" enableHoverHighlight />
      {labels && (
        <EChartsBarChart.XAxis
          hideDots
          tickFormatter={(value) => value.charAt(0)}
        />
      )}
      <EChartsBarChart.Grid />
      <EChartsBarChart.Tooltip roundness="lg" />
    </EChartsBarChart>
  );
}
