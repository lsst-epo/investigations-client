import { ComponentProps, FunctionComponent } from "react";
import { useTranslation } from "react-i18next";
import { WidgetReviewProps } from "..";
import HubblePlotter from "@/components/dynamic/HubblePlotter";
import HubblePlotChart from "@/components/dynamic/HubblePlotChart";
import * as Styled from "./styled";
import { DEFAULT_X_AXIS_MAX, DEFAULT_Y_AXIS_MAX } from "@/components/questions/Widget/HubblePlotter";
import {
  getReferencedQuestion,
  toChartGalaxies,
} from "@/components/questions/Widget/HubblePlotter/helpers";
import useAnswer from "@/hooks/useAnswer";
import { WidgetInput } from "@/types/answers";

type PlottedGalaxies = NonNullable<
  ComponentProps<typeof HubblePlotter>["value"]
>;

function formatNum(
  language: string,
  number: number,
  maximumFractionDigits = 0
) {
  return new Intl.NumberFormat(language, { maximumFractionDigits }).format(
    number
  );
}

const HubblePlotterReview: FunctionComponent<WidgetReviewProps> = ({
  data,
  value = {},
}) => {
  const {
    t,
    i18n: { language },
  } = useTranslation();
  const tool = data.hubblePlotterTool?.[0];
  const referencedQuestion = getReferencedQuestion(
    tool?.referencedQuestionEntry ?? []
  );
  const { answer: referencedAnswer } = useAnswer<WidgetInput>(
    referencedQuestion?.questionId ?? ""
  );

  if (!tool) return null;

  const { id, title, showTrendLine, plottableGalaxies = [] } = tool;

  const galaxies = plottableGalaxies.flatMap((galaxy: any, i: number) => {
    if (typeof galaxy?.distance !== "number") return [];
    if (typeof galaxy.velocity !== "number") return [];

    return {
      id: galaxy.galaxyName ?? `${i}`,
      x: galaxy.distance,
      y: galaxy.velocity,
    };
  });

  const xAxisMax=DEFAULT_X_AXIS_MAX;
  const yAxisMax=DEFAULT_Y_AXIS_MAX;

  if (showTrendLine) {
    const { slope } = value;

    if (typeof slope !== "number") return null;

    const chartGalaxies = referencedQuestion
      ? toChartGalaxies(
          referencedAnswer?.[referencedQuestion.widgetId],
          referencedQuestion.galaxies
        )
      : galaxies;

    return (
      <div>
        <HubblePlotChart
          title={title || undefined}
          galaxies={chartGalaxies}
          xAxisLabel={t("widgets.hubble_plot.x_axis")}
          yAxisLabel={t("widgets.hubble_plot.y_axis")}
          xAxisMax={xAxisMax}
          yAxisMax={yAxisMax}
          slope={slope}
          slopeLabel={t("widgets.hubble_plot.slope", {
            slope: slope.toFixed(1),
          })}
        />
        <Styled.HubbleConstant>
          {t("widgets.hubble_plot.hubble_constant", {
            value: formatNum(language, slope, 1),
          })}
        </Styled.HubbleConstant>
      </div>
    );
  }

  const answer: PlottedGalaxies = (id && value[id]) || [];

  // With no answer, the display-only plotter falls back to the real galaxy positions
  if (!answer.length) return null;

  return (
    <HubblePlotter
      id={id ?? "hubblePlot"}
      title={title || undefined}
      value={answer}
      isDisplayOnly
      {...{ galaxies, xAxisMax, yAxisMax }}
    />
  );
};

HubblePlotterReview.displayName = "Review.Widget.HubblePlotter";

export default HubblePlotterReview;
