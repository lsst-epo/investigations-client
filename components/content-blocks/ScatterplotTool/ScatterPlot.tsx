"use client";
import { useState } from "react";
import InteractiveScatterPlot from "@rubin-epo/epo-widget-lib/InteractiveScatterPlot";
import NavigationRail from "@rubin-epo/epo-widget-lib/NavigationRail";
import * as Styled from "./styles";

export interface Scatterplot {
  id: string;
  label: string;
  points: Array<{ id?: string | number; x: number; y: number }>;
  xAxisLabel?: string;
  yAxisLabel?: string;
  xMin?: number;
  yMax?: number;
  shape?: "circle" | "triangle";
  width: number;
  height: number;
  color?: string;
  trendLineDirection?: string;
  trendLineLabel?: string;
}

const margins = { left: 80, bottom: 40, top: 20, right: 0 };

const TARGET_TICKS = 10;
const NICE_MULTIPLIERS = [1, 2, 5, 10];

const getNiceStep = (span: number) => {
  const roughStep = span / TARGET_TICKS;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const multiplier =
    NICE_MULTIPLIERS.find((n) => n * magnitude >= roughStep) ?? 10;

  return multiplier * magnitude;
};

const toAxis = ({ label, values, min, max } : {
  label: string,
  values: Array<number>,
  min?: number,
  max?: number,
}) => {
  const dataMin = min ?? Math.min(0, ...values);
  const dataMax = max ?? Math.max(...values);

  const step = getNiceStep(dataMax - dataMin || 1);
  // Extend unset bounds outward so the axis begins and ends on a tick
  const axisMin = min ?? Math.floor(dataMin / step) * step;
  const axisMax = max ?? Math.ceil(dataMax / step) * step;

  return {
    label,
    min: axisMin,
    max: axisMax,
    step,
    guidelines: true,
  };
};

function Plot({
  label,
  points,
  xAxisLabel = "",
  yAxisLabel = "",
  xMin,
  yMax,
  shape,
  width,
  height,
  color,
  trendLineDirection,
  trendLineLabel,
}: Scatterplot) {
  const scatterplot = {
    width,
    height,
    margins,
    title: label,
    data: { label, points },
    xAxis: toAxis({
      label: xAxisLabel,
      values: points.map(({ x }) => x),
      min: xMin,
    }),
    yAxis: toAxis({
      label: yAxisLabel,
      values: points.map(({ y }) => y),
      max: yMax,
    }),
    tooltip: ({ x, y }: { x: unknown, y: unknown }) => `${xAxisLabel}: ${x}, ${yAxisLabel}: ${y}`,
    shape
  };

  const trendline = trendLineLabel
    ? {
        variant: "axis" as const,
        label: trendLineLabel,
        padding: 100,
        pointUp: trendLineDirection === "up",
      }
    : undefined;

  return (
    <Styled.PlotColor $color={color}>
      <InteractiveScatterPlot scatterplot={scatterplot} trendline={trendline} />
    </Styled.PlotColor>
  );
}

export default function ScatterPlot({
  scatterplots,
}: {
  scatterplots: Array<Scatterplot>;
}) {
  const [activeId, setActiveId] = useState(scatterplots[0]?.id);
  const active =
    scatterplots.find(({ id }) => id === activeId) ?? scatterplots[0];

  if (!active) return null;

  if (scatterplots.length === 1) return <Plot {...active} />;

  return (
    <NavigationRail
      items={scatterplots.map(({ id, label, color }) => ({
        id,
        label,
        color: color && `var(--color-rubin-${color}-300)`,
      }))}
      onSelect={setActiveId}
    >
      <Plot key={active.id} {...active} />
    </NavigationRail>
  );
}
