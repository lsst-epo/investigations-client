"use client";
import { FunctionComponent } from "react";
import { useTranslation } from "react-i18next";
import isNull from "lodash/isNull";
import { graphql, useFragment, FragmentType } from "@/gql/public-schema";
import WidgetContainerWithModal from "@/components/layout/WidgetContainerWithModal";
import HubblePlotter from "@/components/dynamic/HubblePlotter";
import { WidgetQuestion } from "..";
import * as Styled from "./styles";
import HubblePlotChart from "@/components/dynamic/HubblePlotChart";

const Fragment = graphql(`
  fragment HubblePlotQuestion on questionWidgetsBlock_hubblePlotBlock_BlockType {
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

function formatNum({ language, maximumFractionDigits = 0, number }: {language: string, maximumFractionDigits?: number, number?: number}) {
  if (!number) return "";

  return new Intl.NumberFormat(language, {
    maximumFractionDigits
  }).format(number);
}

/**
 * This implementation of the Color Filter Tool is for questions placed
 * in interactive content sections. It performs callbacks and saves it's data.
 */
const HubblePlotQuestion: FunctionComponent<
  WidgetQuestion<FragmentType<typeof Fragment>>
> = ({ data, onChangeCallback, value, instructions }) => {
  const { t, i18n: { language} } = useTranslation();
  const { hubblePlotTool } = useFragment(Fragment, data);

  if (isNull(hubblePlotTool) || isNull(hubblePlotTool[0]) || hubblePlotTool[0].__typename !== "widgets_hubblePlot_Entry") return null;

  const { id, title, isEditable, xAxisMax, yAxisMax, hubblePlotDatasets, showSlopeLine, json, enableZoom } =
    hubblePlotTool[0];

  const galaxies = hubblePlotDatasets.flatMap((galaxy, i) => {
    if (typeof galaxy?.distance !== "number") return [];
    if (typeof galaxy.velocity !== "number") return [];

    return { id: galaxy.galaxyName ?? `${i}`, x: galaxy.distance, y: galaxy.velocity };
  });

  const slope = value?.slope as number | undefined;

  const answer: Array<Record<string, unknown>> = (id && value?.[id]) || [];
  const rows = answer.map(({ id, name, distance, velocity }) => [
    { children: String(name ?? id), isHeader: true },
    { children: distance ? `${formatNum({language, number: distance as number})} km/s` : "" },
    { children: velocity ? `${formatNum({language, number: velocity as number})} Mpc` : "" },
  ]);

  return isEditable ? (
    <WidgetContainerWithModal
      title={title || ""}
      {...{ instructions }}
    >
      <Styled.Table
        rows={rows}
        header={[
          { children: "" },
          { children: t("widgets.hubble_plot.x_axis") },
          { children: t("widgets.hubble_plot.y_axis") },
        ]}
        tableStyle="white"
      />
      <Styled.ChartContainer>
        <HubblePlotter
          id={id ?? "hubblePlot"}
          title={title || undefined}
          value={id ? value?.[id] : undefined}
          onChange={(updated) => id && onChangeCallback?.({ [id]: updated })}
          {...{ galaxies, xAxisMax, yAxisMax }}
        />
      </Styled.ChartContainer>
    </WidgetContainerWithModal>
  ) : showSlopeLine ? (
    <WidgetContainerWithModal
      title={title || ""}
      {...{ instructions }}
    >
      <Styled.ChartContainer>
        {slope !== undefined && (
          <Styled.HubbleConstant>
            {t("widgets.hubble_plot.hubble_constant", {
              value: formatNum({language, maximumFractionDigits: 1, number: slope}),
            })}
          </Styled.HubbleConstant>
        )}
        <HubblePlotChart
          title={title || undefined}
          galaxies={galaxies}
          backgroundDataUrl={json[0]?.url ?? undefined}
          xAxisLabel={t("widgets.hubble_plot.x_axis")}
          yAxisLabel={t("widgets.hubble_plot.y_axis")}
          xAxisMax={xAxisMax}
          yAxisMax={yAxisMax}
          slope={slope}
          slopeLabel={
            slope !== undefined
              ? t("widgets.hubble_plot.slope", { slope: slope.toFixed(1) })
              : undefined
          }
          onSlopeChange={(slope) => onChangeCallback?.({ slope })}
          isZoomable={!!enableZoom}
        />
      </Styled.ChartContainer>
    </WidgetContainerWithModal>
  ) : null;
};

HubblePlotQuestion.displayName = "Questions.Widget.HubblePlot";

export default HubblePlotQuestion;
