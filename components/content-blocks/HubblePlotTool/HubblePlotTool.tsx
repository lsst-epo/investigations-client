import { use } from "react";
import { graphql, useFragment, FragmentType } from "@/gql/public-schema";
import { BaseContentBlockProps } from "@/components/shapes";
import { serverTranslation } from "@/lib/i18n/server";
import HubblePlotChart from "@/components/dynamic/HubblePlotChart/HubblePlotChart";
import HubblePlotter from "@/dynamic/HubblePlotter/HubblePlotter";
import RelationalPositionSim from "@rubin-epo/epo-widget-lib/RelationalPositionSim";
import * as Styled from "./styles";

const Fragment = graphql(`
  fragment HubblePlotToolBlock on contentBlocks_hubblePlot_BlockType {
    hubblePlotTool {
      ... on widgets_hubblePlot_Entry {
        __typename
        id
        title
        showRelationalPositionSim
        showSlopeLine
        enableZoom
        isEditable
        xAxisMax
        yAxisMax
        hubblePlotDatasets {
          ... on hubblePlotDatasets_dataset_BlockType {
            galaxyName
            velocity
            distance
            xAxisValue
            yAxisValue
            zAxisValue
            pointColor
          }
        }
        json {
          url
        }
      }
    }
  }
`);

interface Props extends BaseContentBlockProps {
  data: FragmentType<typeof Fragment>;
}

const palette: Record<string, string> = {
  red: "rgb(237, 76, 76)",
  orange: "rgb(250, 179, 100)",
  yellow: "rgb(254, 216, 40)",
  green: "rgb(60, 174, 63)",
  blue: "rgb(61, 123, 245)",
  purple: "rgb(88, 54, 113)",
};

/** Least-squares slope of a line through the origin: Σxy / Σx² */
const getSlope = (points: Array<{ x: number; y: number }>) => {
  const sumXY = points.reduce((sum, { x, y }) => sum + x * y, 0);
  const sumXX = points.reduce((sum, { x }) => sum + x * x, 0);

  return sumXX ? sumXY / sumXX : 0;
};

export default function HubblePlotTool({ data, locale }: Props) {
  const { t } = use(serverTranslation(locale, "translation"));
  const { hubblePlotTool } = useFragment(Fragment, data);

  if (!hubblePlotTool?.[0]) return null;
  const [widget] = hubblePlotTool;

  if (widget?.__typename !== "widgets_hubblePlot_Entry") return null;

  const galaxies = widget.hubblePlotDatasets.flatMap((galaxy, i) => {
    if (typeof galaxy?.distance !== "number") return [];
    if (typeof galaxy.velocity !== "number") return [];

    return {
      id: galaxy.galaxyName ?? `${i}`,
      x: galaxy.distance,
      y: galaxy.velocity,
      ...(galaxy.pointColor && { fill: palette[galaxy.pointColor] }),
    };
  });

  if (!galaxies.length) return null;

  const slope = widget.showSlopeLine ? getSlope(galaxies) : undefined;
  const slopeProps = slope !== undefined && {
    slope,
    slopeLabel: t("widgets.hubble_plot.slope", { slope: slope.toFixed(1) }),
  };

  const relationalPositions = widget.hubblePlotDatasets.flatMap((galaxy, i) => {
    if (!galaxy) return [];

    const [x, y, z] = [
      galaxy.xAxisValue,
      galaxy.yAxisValue,
      galaxy.zAxisValue,
    ].map((value) => parseFloat(value ?? ""));

    if (![x, y, z].every(Number.isFinite)) return [];

    return {
      id: galaxy.galaxyName ?? `${i}`,
      label: galaxy.galaxyName ?? undefined,
      color: galaxy.pointColor ? palette[galaxy.pointColor] : undefined,
      x,
      y,
      z,
    };
  });

  const origin =
    relationalPositions.find(({ x, y, z }) => x === 0 && y === 0 && z === 0) ??
    relationalPositions[0];

  const plot = widget.isEditable ? (
    <Styled.ChartContainer>
      <HubblePlotter
        id={widget.id ?? "hubblePlot"}
        title={widget.title || undefined}
        galaxies={galaxies}
        xAxisMax={widget.xAxisMax}
        yAxisMax={widget.yAxisMax}
      />
    </Styled.ChartContainer>
  ) : (
    <Styled.ChartContainer>
      <HubblePlotChart
        title={widget.title || undefined}
        galaxies={galaxies}
        backgroundDataUrl={widget.json[0]?.url ?? undefined}
        xAxisLabel={t("widgets.hubble_plot.x_axis")}
        yAxisLabel={t("widgets.hubble_plot.y_axis")}
        xAxisMax={widget.xAxisMax}
        yAxisMax={widget.yAxisMax}
        {...slopeProps}
        isZoomable={!!widget.enableZoom}
      />
    </Styled.ChartContainer>
  );

  return widget.showRelationalPositionSim ? (
    <section>
      <Styled.TwoColumnLayout>
        {plot}
        <div>
          <h3>Relative Positions of Galaxies in Space</h3>
          <RelationalPositionSim
            data={relationalPositions}
            activeGalaxy={origin}
          />
        </div>
      </Styled.TwoColumnLayout>
    </section>
  ) : (
    <section>{plot}</section>
  );
}

HubblePlotTool.displayName = "ContentBlock.HubblePlotTool";
