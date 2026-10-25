"use client";

import {
  type ChartConfig,
  EChartsBarChart,
} from "@/components/evilcharts/charts/echarts-bar-chart";
import { categoryColorVar } from "@/features/categories/components/category-tile";
import type { CategoryStats } from "@/features/categories/lib/category-stats";
import type { Category } from "@/features/categories/types";
import { capitalize, fmt, formatDuration } from "@/lib/date";

export function CategoryOverview({
  categories,
  statsOf,
  totalMinutes,
  weekDays,
}: {
  categories: Category[];
  statsOf: (category: Category) => CategoryStats;
  totalMinutes: number;
  weekDays: Date[];
}) {
  const ranked = categories
    .map((category) => ({ category, stats: statsOf(category) }))
    .sort((a, b) => b.stats.weekMinutes - a.stats.weekMinutes);
  const planned = ranked.filter((item) => item.stats.weekMinutes > 0);

  const config: ChartConfig = Object.fromEntries(
    planned.map(({ category }) => {
      const color = categoryColorVar(category);
      return [
        category.id,
        { label: category.name, colors: { light: [color], dark: [color] } },
      ];
    }),
  );

  const data = weekDays.map((day, index) => ({
    day: capitalize(fmt(day, "EEE")),
    ...Object.fromEntries(
      planned.map(({ category, stats }) => [
        category.id,
        Math.round(((stats.dailyMinutes[index] ?? 0) / 60) * 10) / 10,
      ]),
    ),
  }));

  const dayTotals = weekDays.map((_, index) =>
    planned.reduce(
      (sum, { stats }) => sum + (stats.dailyMinutes[index] ?? 0),
      0,
    ),
  );
  const peakIndex = dayTotals.indexOf(Math.max(...dayTotals));
  const peakDay = weekDays[peakIndex];

  return (
    <section className="rounded-3xl border border-foreground/5 bg-muted/45 p-1.5 shadow-[0_3px_14px_rgb(0_0_0/0.05)]">
      <div className="rounded-[calc(var(--radius-3xl)-7px)] bg-card p-5 shadow-[0_2px_5px_rgb(0_0_0/0.08),0_8px_18px_rgb(0_0_0/0.04)] sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">
              Répartition de la semaine
            </p>
            <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">
              {formatDuration(totalMinutes)}
            </p>
          </div>
          {peakDay && dayTotals[peakIndex] ? (
            <div className="text-right">
              <p className="text-sm text-muted-foreground">
                Jour le plus chargé
              </p>
              <p className="mt-1 flex items-baseline justify-end gap-2">
                <span className="text-2xl font-semibold tracking-tight text-primary tabular-nums">
                  {formatDuration(dayTotals[peakIndex] ?? 0)}
                </span>
                <span className="text-sm text-muted-foreground">
                  {fmt(peakDay, "EEEE")}
                </span>
              </p>
            </div>
          ) : null}
        </div>

        {planned.length === 0 ? (
          <p className="mt-5 rounded-xl border border-dashed py-12 text-center text-sm text-muted-foreground">
            Aucun événement planifié cette semaine.
          </p>
        ) : (
          <EChartsBarChart
            key={planned.map(({ category }) => category.id).join()}
            data={data}
            config={config}
            xDataKey="day"
            stackType="stacked"
            enableMaxValueHighlight
            className="mt-4 h-72 w-full"
          >
            <EChartsBarChart.Grid />
            <EChartsBarChart.XAxis dataKey="day" />
            <EChartsBarChart.YAxis tickFormatter={(value) => `${value} h`} />
            <EChartsBarChart.Tooltip roundness="lg" />
            {planned.map(({ category }) => (
              <EChartsBarChart.Bar
                key={category.id}
                dataKey={category.id}
                radius={6}
              />
            ))}
            <EChartsBarChart.Grid />
          </EChartsBarChart>
        )}
      </div>

      <ul className="flex flex-wrap gap-x-6 gap-y-2 px-4 py-3.5">
        {ranked.map(({ category, stats }) => (
          <li
            key={category.id}
            className="flex min-w-0 items-center gap-2 text-sm"
          >
            <span
              className="size-2.5 shrink-0 rounded-[3px]"
              style={{ background: categoryColorVar(category) }}
            />
            <span className="truncate text-muted-foreground">
              {category.name}
            </span>
            <span className="font-medium tabular-nums">{stats.share} %</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
