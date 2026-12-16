"use client";
import useSWR from "swr";
import { nice, tickStep } from "d3-array";
import InteractiveScatterPlot from "@rubin-epo/epo-widget-lib/InteractiveScatterPlot";
import fetcher from "@/lib/api/fetcher";
import * as Styled from "./styles";

type BackgroundPointsJson = {
  objects?: Array<{ id?: string | number; x: number; y: number }>;
};

interface HubblePlotChartProps {
  title?: string;
  galaxies: Array<{ id: string; x: number; y: number; fill?: string }>;
  backgroundDataUrl?: string;
  xAxisLabel: string;
  yAxisLabel: string;
  slope?: number;
  slopeLabel?: string;
  onSlopeChange?: (slope: number) => void;
  isZoomable?: boolean;
  xAxisMax?: number | null;
  yAxisMax?: number | null;
  width?: number | null;
  height?: number | null;
}

const SIZE = 600;
const ticks = 10;
const margins = { left: 80, bottom: 40, top: 20, right: 0 };
const backgroundColor = "var(--neutral40, #b8b8b8)";

const toAxis = (
  label: string,
  values: Array<number>,
  axisMax?: number | null
) => {
  const [, max] = nice(0, Math.max(axisMax ?? 0, ...values), ticks);

  return {
    label,
    min: 0,
    max,
    step: tickStep(0, max, ticks),
    guidelines: true,
    padded: false,
  };
};

export default function HubblePlotChart({
  title,
  galaxies,
  backgroundDataUrl,
  xAxisLabel,
  yAxisLabel,
  xAxisMax,
  yAxisMax,
  slope,
  slopeLabel,
  onSlopeChange,
  isZoomable,
  width,
  height
}: HubblePlotChartProps) {
  const { data } = useSWR<BackgroundPointsJson>(
    backgroundDataUrl
      ? `/api/asset?url=${encodeURIComponent(backgroundDataUrl)}`
      : null,
    fetcher,
    { revalidateOnFocus: false, revalidateOnReconnect: false },
  );
  const backgroundPoints = data?.objects ?? [];

  const points = [
    ...backgroundPoints.map((point) => ({
      ...point,
      fill: backgroundColor,
      stroke: backgroundColor,
    })),
    ...galaxies,
  ];

  return (
    <Styled.ChartContainer>
      <InteractiveScatterPlot
        scatterplot={{
          width: width || SIZE,
          height: height || SIZE,
          margins,
          title,
          data: { label: title, points },
          xAxis: toAxis(
            xAxisLabel,
            points.map(({ x }) => x),
            xAxisMax
          ),
          yAxis: toAxis(
            yAxisLabel,
            points.map(({ y }) => y),
            yAxisMax
          ),
          tooltip: ({ x, y, ...point }) => (
            <div>
              Galaxy: {"id" in point && point.id}
              <br />
              {`${xAxisLabel}: ${x.toFixed(2)}`}
              <br />
              {`${yAxisLabel}: ${y.toFixed(2)}`}
            </div>
          ),
        }}
        trendline={{
          variant: "slope",
          slope,
          label: slopeLabel,
          isInteractable: !!onSlopeChange,
          onSlopeChange,
        }}
        isZoomable={isZoomable}
      />
    </Styled.ChartContainer>
  );
}
