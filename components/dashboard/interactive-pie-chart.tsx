"use client";

import { useState, type KeyboardEvent } from "react";
import Link from "next/link";

export type PieChartSlice = {
  key: string;
  label: string;
  value: number;
  fillClass: string;
};

type StatusKey = "draft" | "published" | "archived";

type StatusBreakdown = {
  label: string;
  href: string;
  statuses: Record<StatusKey, number>;
};

type ChartView = "categories" | "status";

type InteractivePieChartProps = {
  categorySlices: PieChartSlice[];
  statusSlices: PieChartSlice[];
  statusBreakdown: StatusBreakdown[];
};

const CHART_CENTER = 140;
const CHART_RADIUS = 112;

function pointOnCircle(angle: number, radius: number) {
  return {
    x: CHART_CENTER + radius * Math.cos(angle),
    y: CHART_CENTER + radius * Math.sin(angle),
  };
}

function wedgePath(startAngle: number, endAngle: number) {
  const start = pointOnCircle(startAngle, CHART_RADIUS);
  const end = pointOnCircle(endAngle, CHART_RADIUS);
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;

  return [
    `M ${CHART_CENTER} ${CHART_CENTER}`,
    `L ${start.x} ${start.y}`,
    `A ${CHART_RADIUS} ${CHART_RADIUS} 0 ${largeArc} 1 ${end.x} ${end.y}`,
    "Z",
  ].join(" ");
}

export function InteractivePieChart({
  categorySlices,
  statusSlices,
  statusBreakdown,
}: InteractivePieChartProps) {
  const [view, setView] = useState<ChartView>("categories");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const slices = view === "categories" ? categorySlices : statusSlices;
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const selectedSlice =
    slices.find((slice) => slice.key === selectedKey && slice.value > 0) ??
    slices.find((slice) => slice.value > 0) ??
    null;
  const selectedPercent = selectedSlice && total > 0
    ? Math.round((selectedSlice.value / total) * 100)
    : 0;

  let currentAngle = -Math.PI / 2;
  const segments = slices
    .filter((slice) => slice.value > 0)
    .map((slice) => {
      const startAngle = currentAngle;
      const endAngle = startAngle + (slice.value / total) * Math.PI * 2;
      currentAngle = endAngle;
      return { slice, startAngle, endAngle };
    });

  function switchView(nextView: ChartView) {
    setView(nextView);
    setSelectedKey(null);
  }

  function selectFromKeyboard(event: KeyboardEvent<SVGPathElement | SVGCircleElement>, key: string) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setSelectedKey(key);
    }
  }

  return (
    <figure
      aria-labelledby="dashboard-pie-chart-title"
      className="border-y border-dash-border py-4"
    >
      <figcaption id="dashboard-pie-chart-title" className="sr-only">
        Interactive chart of content status or event categories. Select a pie slice or legend item to inspect its share.
      </figcaption>

      <div className="grid min-w-0 gap-5 md:grid-cols-[minmax(250px,0.9fr)_minmax(0,1.1fr)] md:items-center md:gap-8">
        <div className="flex min-w-0 justify-center">
          <svg
            viewBox="0 0 280 280"
            role="group"
            aria-label={view === "categories" ? "Pie chart of events by category" : "Pie chart of content by status"}
            className="h-56 w-56 overflow-visible sm:h-64 sm:w-64"
          >
            {total === 0 ? (
              <>
                <circle
                  cx={CHART_CENTER}
                  cy={CHART_CENTER}
                  r={CHART_RADIUS - 17}
                  fill="none"
                  strokeWidth={34}
                  className="stroke-site-tint"
                />
                <text
                  x={CHART_CENTER}
                  y={CHART_CENTER}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-site-muted text-sm font-medium"
                >
                  No data yet
                </text>
              </>
            ) : null}
            {segments.map(({ slice, startAngle, endAngle }) => {
              const isSelected = selectedSlice?.key === slice.key;
              const middleAngle = (startAngle + endAngle) / 2;
              const offset = isSelected ? 5 : 0;
              const shiftX = Math.cos(middleAngle) * offset;
              const shiftY = Math.sin(middleAngle) * offset;
              const transform = `translate(${shiftX} ${shiftY})`;
              const commonProps = {
                role: "button" as const,
                tabIndex: 0,
                "aria-label": `${slice.label}: ${slice.value} of ${total}, ${Math.round((slice.value / total) * 100)} percent`,
                "aria-pressed": isSelected,
                className: `${slice.fillClass} cursor-pointer stroke-white transition-[filter,transform] duration-150 hover:brightness-110 focus-visible:stroke-ieee-cyan focus-visible:outline-none`,
                strokeWidth: 2,
                transform,
                onClick: () => setSelectedKey(slice.key),
                onFocus: () => setSelectedKey(slice.key),
                onKeyDown: (event: KeyboardEvent<SVGPathElement | SVGCircleElement>) =>
                  selectFromKeyboard(event, slice.key),
              };

              if (slice.value === total) {
                return (
                  <circle
                    key={slice.key}
                    cx={CHART_CENTER}
                    cy={CHART_CENTER}
                    r={CHART_RADIUS}
                    {...commonProps}
                  >
                    <title>{slice.label}: {slice.value}</title>
                  </circle>
                );
              }

              return (
                <path
                  key={slice.key}
                  d={wedgePath(startAngle, endAngle)}
                  {...commonProps}
                >
                  <title>{slice.label}: {slice.value}</title>
                </path>
              );
            })}
          </svg>
        </div>

        <div className="min-w-0 space-y-4">
          <div>
            <p className="mb-2 text-sm font-medium text-site-muted">Explore by</p>
            <div className="flex flex-wrap gap-2" aria-label="Chart data view">
              <button
                type="button"
                aria-pressed={view === "categories"}
                onClick={() => switchView("categories")}
                className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan/60 ${
                  view === "categories"
                    ? "border-ieee-blue bg-ieee-blue text-white"
                    : "border-dash-border bg-white text-ieee-blue hover:bg-brand-50"
                }`}
              >
                Event categories
              </button>
              <button
                type="button"
                aria-pressed={view === "status"}
                onClick={() => switchView("status")}
                className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan/60 ${
                  view === "status"
                    ? "border-ieee-blue bg-ieee-blue text-white"
                    : "border-dash-border bg-white text-ieee-blue hover:bg-brand-50"
                }`}
              >
                Content status
              </button>
            </div>
          </div>

          <ul className="divide-y divide-dash-border">
            {slices.map((slice) => {
              const isSelected = selectedSlice?.key === slice.key;
              const percent = total > 0 ? Math.round((slice.value / total) * 100) : 0;

              return (
                <li key={slice.key}>
                  <button
                    type="button"
                    disabled={slice.value === 0}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedKey(slice.key)}
                    className={`grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan/60 disabled:cursor-default ${
                      isSelected ? "font-semibold text-ieee-navy" : "text-site-ink"
                    }`}
                  >
                    <span className="inline-flex min-w-0 items-center gap-2.5">
                      <span className={`h-3 w-3 shrink-0 rounded-sm ${slice.fillClass.replace("fill-", "bg-")}`} aria-hidden="true" />
                      <span className="truncate">{slice.label}</span>
                    </span>
                    <span className="tabular-nums text-site-muted">
                      {slice.value} <span className="text-site-muted">({percent}%)</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div aria-live="polite" aria-atomic="true" className={`border-l-2 border-ieee-cyan pl-3 ${selectedSlice ? "min-h-16" : ""}`}>
            {selectedSlice ? (
              <>
                <p className="font-semibold text-ieee-navy">
                  {selectedSlice.label}: {selectedSlice.value}{" "}
                  {view === "categories"
                    ? selectedSlice.value === 1 ? "event" : "events"
                    : selectedSlice.value === 1 ? "item" : "items"}
                </p>
                <p className="text-sm text-site-muted">
                  {selectedPercent}% of {view === "categories" ? "all events" : "all content"}
                </p>
                {view === "status" ? (
                  <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm">
                    {statusBreakdown.map((item) => (
                      <li key={item.label}>
                        <Link
                          href={item.href}
                          className="cursor-pointer text-ieee-blue underline decoration-slate-300 underline-offset-2 hover:text-ieee-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan/60"
                        >
                          {item.label} {item.statuses[selectedSlice.key as StatusKey]}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </>
            ) : (
              <p className="text-sm text-site-muted">No data to chart yet.</p>
            )}
          </div>
        </div>
      </div>
    </figure>
  );
}
