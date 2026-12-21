import { use } from "react";
import { graphql, useFragment, FragmentType } from "@/gql/public-schema";
import BarGraph, { type Histogram } from "./BarGraph";
import tags from "@/lib/tags";

type Point = { label?: string; bin?: number; value: number };
type HistogramData = {
  type: "histogram" | "bar";
  step: number;
  points: Point[];
};

const Fragment = graphql(`
  fragment BarGraphToolBlock on contentBlocks_barGraphTool_BlockType {
    __typename
    id
    title: text
    yAxisLabel
    xAxisLabel
    histogramDatasets {
      ... on histogramDatasets_dataset_BlockType {
        id
        datasetTitle
        xAxisLabel
        yAxisLabel
        xAxisMin
        yAxisMax
        data {
          ... on datasets_histogramDataset_Entry {
            id
            title
            json {
              url
            }
          }
        }
      }
    }
  }
`);

const getDataset = async (url?: string): Promise<HistogramData | undefined> => {
  if (!url) return undefined;

  const response = await fetch(url, {
    next: { tags: [tags.datasets] },
  });

  if (!response.ok) return undefined;

  return await response.json();
};

const toNumber = (value: unknown) => {
  const number = typeof value === "number" ? value : parseFloat(String(value));

  return Number.isFinite(number) ? number : undefined;
};

const getStep = (bins: Array<number>) => {
  const sorted = [...new Set(bins)].sort((a, b) => a - b);
  const gaps = sorted.slice(1).map((bin, i) => bin - sorted[i]);

  return gaps.length ? Math.min(...gaps) : 1;
};

const toHistogramData = (
  histogramData: HistogramData,
): Pick<Histogram, "data" | "step" | "barLabels"> | undefined => {
  const { type, points } = histogramData;

  if (type === "bar") {
    const bars = points.flatMap(({ label, value }) => {
      const parsedValue = toNumber(value);

      return parsedValue !== undefined ? [{label, value: parsedValue}] : [];
    });

    if (!bars.length) return undefined;

    return {
      data: bars.map(({ value }, index) => ({ bin: index, value })),
      step: 1,
      barLabels: points.map(({ label }) => label ?? ""),
    };
  }

  if (type === "histogram") {
    const data = points
      .flatMap(({ bin, value }) => {
        const parsedBin = toNumber(bin);
        const parsedValue = toNumber(value);

        return parsedBin !== undefined && parsedValue !== undefined ? [{
          bin: parsedBin,
          value: parsedValue,
        }] : []
      })
      .sort((a, b) => a.bin - b.bin);

    if (!data.length) return undefined;

    return {
      data,
      step: histogramData.step || getStep(data.map(({ bin }) => bin)),
    };
  }

  return undefined;
};

export default function BarGraphToolBlock(props: {
  data: FragmentType<typeof Fragment>;
}) {
  const { yAxisLabel, xAxisLabel, histogramDatasets } = useFragment(
    Fragment,
    props.data,
  );

  const histograms = histogramDatasets.flatMap((dataset): Array<Histogram> => {
    const [entry] = dataset?.data ?? [];

    if (!dataset?.id || entry?.__typename !== "datasets_histogramDataset_Entry")
      return [];

    const histogramData = use(getDataset(entry.json[0]?.url || undefined));

    if (!histogramData?.points?.length) return [];

    const histogram = toHistogramData(histogramData);

    if (!histogram) return [];

    return [
      {
        ...histogram,
        id: dataset.id,
        label: dataset.datasetTitle ?? entry.title ?? "",
        horizontalLabel: dataset.xAxisLabel ?? xAxisLabel ?? "",
        verticalLabel: dataset.yAxisLabel ?? yAxisLabel ?? "",
        xMin: toNumber(dataset.xAxisMin),
        yMax: toNumber(dataset.yAxisMax),
        header: dataset.datasetTitle ?? entry.title ?? "",
        icon: "BarChart",
      },
    ];
  });

  if (!histograms.length) return null;

  return (
    <div>
      <BarGraph histograms={histograms} />
    </div>
  );
}

BarGraphToolBlock.displayName = "ContentBlock.BarGraphTool";
