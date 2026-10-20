"use client";
import { useState } from "react";
import InteractiveScatterPlot from "@rubin-epo/epo-widget-lib/InteractiveScatterPlot";
import NavigationRail from "@rubin-epo/epo-widget-lib/NavigationRail";

export interface Scatterplot {
  id: string;
  label: string;
  points: Array<{ id?: string | number; x: number; y: number }>;
  xAxisLabel?: string;
  yAxisLabel?: string;
  xMin?: number;
  yMax?: number;
}

const width = 600;
const height = 600;
const ticks = 5;
const margins = { left: 60, bottom: 20, top: 0, right: 0 };

const toAxis = (
  label: string,
  values: Array<number>,
  min?: number,
  max?: number,
) => {
  const axisMin = min ?? Math.min(0, ...values);
  const axisMax = max ?? Math.max(...values);

  return {
    label,
    min: axisMin,
    max: axisMax,
    step: (axisMax - axisMin) / ticks,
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
}: Scatterplot) {
  const scatterplot = {
    width,
    height,
    margins,
    title: label,
    data: { label, points },
    xAxis: toAxis(
      xAxisLabel,
      points.map(({ x }) => x),
      xMin,
    ),
    yAxis: toAxis(
      yAxisLabel,
      points.map(({ y }) => y),
      undefined,
      yMax,
    ),
    tooltip: ({ x, y }) => `${xAxisLabel}: ${x}, ${yAxisLabel}: ${y}`,
  };

  return <InteractiveScatterPlot scatterplot={scatterplot} />;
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
      items={scatterplots.map(({ id, label }) => ({ id, label }))}
      onSelect={setActiveId}
    >
      <Plot key={active.id} {...active} />
    </NavigationRail>
  );
}
