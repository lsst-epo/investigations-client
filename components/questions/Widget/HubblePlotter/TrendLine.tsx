"use client";
import { FunctionComponent, ComponentProps } from "react";
import { useTranslation } from "react-i18next";
import WidgetContainerWithModal from "@/components/layout/WidgetContainerWithModal";
import HubblePlotChart from "@/components/dynamic/HubblePlotChart";
import ResetButton from "@/components/atomic/ResetButton";
import useAnswer from "@/hooks/useAnswer";
import { WidgetInput } from "@/types/answers";
import { WidgetQuestion } from "..";
import * as Styled from "./styles";
import { ReferencedQuestion, toChartGalaxies } from "./helpers";

type ChartGalaxies = ComponentProps<typeof HubblePlotChart>["galaxies"];

interface HubblePlotterTrendLineProps
  extends Pick<WidgetQuestion, "value" | "onChangeCallback" | "instructions"> {
  title: string | null;
  galaxies: ChartGalaxies;
  xAxisMax: number;
  yAxisMax: number;
  referencedQuestion?: ReferencedQuestion;
}

const HubblePlotterTrendLine: FunctionComponent<HubblePlotterTrendLineProps> = ({
  title,
  galaxies,
  xAxisMax,
  yAxisMax,
  value,
  onChangeCallback,
  instructions,
  referencedQuestion,
}) => {
  const { t, i18n: { language } } = useTranslation();
  const { answer } = useAnswer<WidgetInput>(referencedQuestion?.questionId ?? "");

  const slope = value?.slope as number | undefined;

  const chartGalaxies = referencedQuestion
    ? toChartGalaxies(answer?.[referencedQuestion.widgetId], referencedQuestion.galaxies)
    : galaxies;

  if (referencedQuestion && !chartGalaxies.length) return null;

  return (
    <WidgetContainerWithModal
      title={title || ""}
      caption={
        <ResetButton
          isDisabled={slope === undefined}
          onResetCallback={() => onChangeCallback?.({ slope: undefined })}
        />
      }
      {...{ instructions }}
    >
      <Styled.ChartContainer>
        <HubblePlotChart
          title={title || undefined}
          galaxies={chartGalaxies}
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
        />
      </Styled.ChartContainer>
      {slope !== undefined && (
        <Styled.HubbleConstant>
          {t("widgets.hubble_plot.hubble_constant", {
            value: slope.toFixed(1),
          })}
        </Styled.HubbleConstant>
      )}
    </WidgetContainerWithModal>
  );
};

HubblePlotterTrendLine.displayName = "Questions.Widget.HubblePlotter.TrendLine";

export default HubblePlotterTrendLine;
