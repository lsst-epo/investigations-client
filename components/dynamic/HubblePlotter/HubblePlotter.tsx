"use client";
import { ComponentProps } from "react";
import HubblePlotterWidget from "@rubin-epo/epo-widget-lib/HubblePlotter";

type Galaxies = NonNullable<
  ComponentProps<typeof HubblePlotterWidget>["value"]
>;

interface HubblePlotterProps {
  id: string;
  title?: string;
  galaxies: Array<{ id: string; x: number; y: number; fill?: string }>;
  xAxisMax?: number | null;
  yAxisMax?: number | null;
  value?: Galaxies;
  onChange?: (galaxies: Galaxies) => void;
}

export default function HubblePlotter({
  id,
  title,
  galaxies,
  xAxisMax,
  yAxisMax,
  value,
  onChange,
}: HubblePlotterProps) {
  const plotterGalaxies = galaxies.map(({ id, x, y, fill }) => ({
    id,
    distance: x,
    velocity: y,
    color: fill,
  }));

  return (
    <HubblePlotterWidget
      title={title}
      data={plotterGalaxies}
      // In plot mode HubblePlotter clears `data` positions; `value` keeps them as starting points
      value={value ?? plotterGalaxies}
      userHubblePlotCallback={(_, updated) => onChange?.(updated)}
      options={{
        createUserHubblePlot: id,
        domain: [
          [0, Math.max(xAxisMax ?? 0, ...galaxies.map(({ x }) => x))],
          [0, Math.max(yAxisMax ?? 0, ...galaxies.map(({ y }) => y))],
        ],
      }}
    />
  );
}
