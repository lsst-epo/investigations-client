import { ComponentProps, FunctionComponent } from "react";
import { useTranslation } from "react-i18next";
import { WidgetReviewProps } from "..";
import HubblePlotter from "@/components/dynamic/HubblePlotter";
import HubblePlotChart from "@/components/dynamic/HubblePlotChart";
import * as Styled from "@/components/questions/Widget/HubblePlot/styles";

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

const HubblePlotReview: FunctionComponent<WidgetReviewProps> = ({
  data,
  value = {},
}) => {
  const {
    t,
    i18n: { language },
  } = useTranslation();
  const tool = data.hubblePlotTool?.[0];

  if (!tool) return null;

  const {
    id,
    title,
    isEditable,
    showSlopeLine,
    xAxisMax,
    yAxisMax,
    hubblePlotDatasets = [],
    json = [],
  } = tool;

  const galaxies = hubblePlotDatasets.flatMap((galaxy: any, i: number) => {
    if (typeof galaxy?.distance !== "number") return [];
    if (typeof galaxy.velocity !== "number") return [];

    return {
      id: galaxy.galaxyName ?? `${i}`,
      x: galaxy.distance,
      y: galaxy.velocity,
    };
  });

  if (isEditable) {
    const answer: PlottedGalaxies = (id && value[id]) || [];

    // With no answer, the display-only plotter falls back to the real galaxy positions
    if (!answer.length) return null;

    const rows = answer.map(({ id, name, distance, velocity }) => [
      { children: String(name ?? id), isHeader: true },
      {
        children:
          typeof distance === "number"
            ? `${formatNum(language, distance)} Mpc`
            : "",
      },
      {
        children:
          typeof velocity === "number"
            ? `${formatNum(language, velocity)} km/s`
            : "",
      },
    ]);

    return (
      <Styled.Wrapper>
        {/* <Styled.Table
          rows={rows}
          header={[
            { children: "" },
            { children: t("widgets.hubble_plot.x_axis") },
            { children: t("widgets.hubble_plot.y_axis") },
          ]}
          tableStyle="white"
        /> */}
        <Styled.ChartContainer>
          <HubblePlotter
            id={id ?? "hubblePlot"}
            title={title || undefined}
            value={answer}
            isDisplayOnly
            {...{ galaxies, xAxisMax, yAxisMax }}
          />
        </Styled.ChartContainer>
      </Styled.Wrapper>
    );
  }

  if (showSlopeLine) {
    const { slope } = value;

    if (typeof slope !== "number") return null;

    return (
      <Styled.ChartContainer>
        <HubblePlotChart
          title={title || undefined}
          galaxies={galaxies}
          backgroundDataUrl={json[0]?.url ?? undefined}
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
      </Styled.ChartContainer>
    );
  }

  return null;
};

HubblePlotReview.displayName = "Review.Widget.HubblePlot";

export default HubblePlotReview;
