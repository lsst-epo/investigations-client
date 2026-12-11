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
    markerShape
  } = useFragment(Fragment, props.data);

  const shape = (markerShape === "triangle" ? "triangle" : "circle") as PointShape;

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
          shape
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
        shape
      })),
    ]),
  );

  const loadedDatasets = datasets.filter(({ points }) => points.length);
  const scatterplots = loadedDatasets.length
    ? loadedDatasets
    : [singleScatterplot].filter(({ points }) => points.length);

  if (!scatterplots.length) return null;

  return (
    <Styled.Wrapper>
      <ScatterPlot scatterplots={scatterplots} />
    </Styled.Wrapper>
  );
}

ScatterplotToolBlock.displayName = "ContentBlock.ScatterplotTool";
