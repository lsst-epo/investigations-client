import { use } from "react";
import { graphql, useFragment, FragmentType } from "@/gql/public-schema";
import tags from "@/lib/tags";
import ScatterPlot, { type Scatterplot } from "./ScatterPlot";
import * as Styled from "./styles";
import { PointShape } from "@rubin-epo/epo-widget-lib/charts/types";

const Fragment = graphql(`
  fragment ScatterplotToolBlock on contentBlocks_scatterplotTool_BlockType {
    id
    title
    xAxisLabel
    xAxisMin
    yAxisLabel
    yAxisMax
    markerShape
    color
    trendLineLabel
    trendLineDirection
    plotPoints {
      url
    }
    scatterPlotDatasets {
      ... on scatterPlotDatasets_dataset_BlockType {
        id
        text
        xAxisLabel
        xAxisMin
        yAxisLabel
        yAxisMax
        markerShape
        color: colorScheme
        trendLineLabel
        trendLineDirection
        plotPoints {
          url
        }
      }
    }
  }
`);

type PlotPointsJson = { objects?: Scatterplot["points"] };

const toNumber = (value: unknown) => {
  const number = typeof value === "number" ? value : parseFloat(String(value));

  return Number.isFinite(number) ? number : undefined;
};

const getPoints = async (
  url?: string | null,
): Promise<Scatterplot["points"]> => {
  if (!url) return [];

  const response = await fetch(url, { next: { tags: [tags.datasets] } });
  const { objects }: PlotPointsJson = await response.json();

  return objects ?? [];
};

export default function ScatterplotToolBlock(props: {
  data: FragmentType<typeof Fragment>;
}) {
  const {
    id,
    title,
    xAxisLabel,
    xAxisMin,
    yAxisLabel,
    yAxisMax,
    plotPoints,
    scatterPlotDatasets,
    markerShape,
    // red, orange, yellow, blue, green, or purple
    color,
    trendLineDirection,
    trendLineLabel
  } = useFragment(Fragment, props.data);

  const toShape = (value?: string | null) =>
    (value === "triangle" ? "triangle" : "circle") as PointShape;

  const width = 800;
  const height = 800;

  const [datasets, singleScatterplot] = use(
    Promise.all([
      Promise.all(
        scatterPlotDatasets.map(async (dataset) => ({
          id: dataset?.id ?? "",
          label: dataset?.text ?? "",
          points: await getPoints(dataset?.plotPoints[0]?.url),
          xAxisLabel: dataset?.xAxisLabel ?? undefined,
          yAxisLabel: dataset?.yAxisLabel ?? undefined,
          xMin: dataset?.xAxisMin ?? undefined,
          yMax: toNumber(dataset?.yAxisMax),
          width,
          height,
          shape: toShape(dataset?.markerShape || markerShape),
          color: dataset?.color || color || undefined,
          trendLineDirection:
            dataset?.trendLineDirection || trendLineDirection || undefined,
          trendLineLabel: dataset?.trendLineLabel || trendLineLabel || undefined,
        })),
      ),
      getPoints(plotPoints[0]?.url).then((points) => ({
        id: id ?? "",
        label: title ?? "",
        points,
        xAxisLabel: xAxisLabel ?? undefined,
        yAxisLabel: yAxisLabel ?? undefined,
        xMin: xAxisMin ?? undefined,
        yMax: toNumber(yAxisMax),
        width,
        height,
        shape: toShape(markerShape),
        color: color ?? undefined,
        trendLineDirection: trendLineDirection ?? undefined,
        trendLineLabel: trendLineLabel ?? undefined,
      })),
    ]),
  );

  const loadedDatasets = datasets.filter(({ points }) => points.length);
  const scatterplots = loadedDatasets.length
    ? loadedDatasets
    : [singleScatterplot].filter(({ points }) => points.length);

  if (!scatterplots.length) return null;

  return (
    <Styled.Wrapper $color={color} $width={width} $height={height}>
      <ScatterPlot scatterplots={scatterplots} />
    </Styled.Wrapper>
  );
}

ScatterplotToolBlock.displayName = "ContentBlock.ScatterplotTool";
