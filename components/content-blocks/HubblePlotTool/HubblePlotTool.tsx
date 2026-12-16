"use client";

import { useState } from "react";
import { graphql, useFragment, FragmentType } from "@/gql/public-schema";
import { BaseContentBlockProps } from "@/components/shapes";
import HubblePlotChart from "@/components/dynamic/HubblePlotChart/HubblePlotChart";
import RelationalPositionSim from "@rubin-epo/epo-widget-lib/RelationalPositionSim";
import * as Styled from "./styles";
import NavigationRail from "@rubin-epo/epo-widget-lib/NavigationRail";
import { useTranslation } from "react-i18next";

const Fragment = graphql(`
  fragment HubblePlotToolBlock on contentBlocks_hubblePlot_BlockType {
    hubblePlotTool {
      ... on widgets_hubblePlot_Entry {
        __typename
        id
        title
        showRelationalPositionSim
        showSlopeLine
        showTabs
        enableZoom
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

export default function HubblePlotTool({ data }: Props) {
  const { t } = useTranslation();
  const { hubblePlotTool } = useFragment(Fragment, data);
  const [activeId, setActiveId] = useState<string | null>("0");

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
      ...(galaxy.pointColor && { fill: `var(--color-rubin-${galaxy.pointColor}-300)`, stroke: `var(--color-rubin-${galaxy.pointColor}-300)` }),
    };
  });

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
      id: `${i}`,
      label: galaxy.galaxyName ?? t("widgets.hubble_plot.galaxy_number", { number: i }),
      fill: galaxy.pointColor ? palette[galaxy.pointColor] : undefined,
      color: galaxy.pointColor || "default",
      x,
      y,
      z,
    };
  });

  const origin = relationalPositions.find((galaxy) => galaxy.id === activeId);

  if (!galaxies.length) return null;

  const plot = widget.showTabs ? (
    <NavigationRail
      items={relationalPositions.map(({ id, label, color }) => ({
        id,
        label,
        color: `var(--color-rubin-${color}-300)`,
        icon: "Star",
        header: label
      }))}
      onSelect={setActiveId}
    >
      <HubblePlotChart
        galaxies={galaxies}
        backgroundDataUrl={widget.json[0]?.url ?? undefined}
        xAxisLabel={t("widgets.hubble_plot.x_axis")}
        yAxisLabel={t("widgets.hubble_plot.y_axis")}
        {...slopeProps}
        isZoomable={!!widget.enableZoom}
      />
    </NavigationRail>
  ) : (
    <HubblePlotChart
      title={widget.title || undefined}
      galaxies={galaxies}
      backgroundDataUrl={widget.json[0]?.url ?? undefined}
      xAxisLabel={t("widgets.hubble_plot.x_axis")}
      yAxisLabel={t("widgets.hubble_plot.y_axis")}
      {...slopeProps}
      isZoomable={!!widget.enableZoom}
    />
  );

  return widget.showRelationalPositionSim ? (
    <section>
      <Styled.TwoColumnLayout>
        <div>{plot}</div>
        <Styled.RelationalPosition>
          <h3>{t("widgets.hubble_plot.relational_position_label")}</h3>
          <RelationalPositionSim
            data={relationalPositions}
            activeGalaxy={origin}
          />
        </Styled.RelationalPosition>
      </Styled.TwoColumnLayout>
    </section>
  ) : (
    <section>{plot}</section>
  );
}

HubblePlotTool.displayName = "ContentBlock.HubblePlotTool";
