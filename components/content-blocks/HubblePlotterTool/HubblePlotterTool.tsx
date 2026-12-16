"use client";
import { useTranslation } from "react-i18next";
import { graphql, useFragment, FragmentType } from "@/gql/public-schema";
import { BaseContentBlockProps } from "@/components/shapes";
import HubblePlotChart from "@/components/dynamic/HubblePlotChart/HubblePlotChart";
import useAnswer from "@/hooks/useAnswer";
import { WidgetInput } from "@/types/answers";
import {
  getReferencedQuestion,
  toChartGalaxies,
} from "@/components/questions/Widget/HubblePlotter/helpers";

const Fragment = graphql(`
  fragment HubblePlotterToolBlock on contentBlocks_hubblePlotter_BlockType {
    hubblePlotterTool {
      ... on widgets_hubblePlotterFillIn_Entry {
        __typename
        id
        title
        showTrendLine
        json {
          url
        }
        referencedQuestionEntry {
          ... on questions_default_Entry {
            id
            questionWidgetsBlock {
              __typename
              ... on questionWidgetsBlock_hubblePlotFillIn_BlockType {
                hubblePlotterTool {
                  ... on widgets_hubblePlotterFillIn_Entry {
                    __typename
                    id
                    plottableGalaxies {
                      ... on plottableGalaxies_galaxy_BlockType {
                        galaxyTitle
                        color
                      }
                    }
                  }
                }
              }
            }
          }
        }
        referencedSlopeQuestion: referencedQuestionEntryAddtl {
          ... on questions_default_Entry {
            id
            questionWidgetsBlock {
              __typename
              ... on questionWidgetsBlock_hubblePlotFillIn_BlockType {
                hubblePlotterTool {
                  ... on widgets_hubblePlotterFillIn_Entry {
                    __typename
                    id
                  }
                }
              }
            }
          }
        }
      }
    }
  }
`);

interface Props extends BaseContentBlockProps {
  data: FragmentType<typeof Fragment>;
}

export default function HubblePlotterTool({ data }: Props) {
  const { t } = useTranslation();
  const { hubblePlotterTool } = useFragment(Fragment, data);
  const [widget] = hubblePlotterTool ?? [];

  const referencedQuestion =
    widget?.__typename === "widgets_hubblePlotterFillIn_Entry"
      ? getReferencedQuestion(widget.referencedQuestionEntry)
      : undefined;

  const referencedSlopeQuestion =
    widget?.__typename === "widgets_hubblePlotterFillIn_Entry"
      ? getReferencedQuestion(widget.referencedSlopeQuestion)
      : undefined;

  const { answer } = useAnswer<WidgetInput>(referencedQuestion?.questionId ?? "");

  const { answer: slopeAnswer } = useAnswer<WidgetInput>(referencedSlopeQuestion?.questionId ?? "");

  if (widget?.__typename !== "widgets_hubblePlotterFillIn_Entry" || !referencedQuestion)
    return null;

  const galaxies = toChartGalaxies(
    answer?.[referencedQuestion.widgetId],
    referencedQuestion.galaxies
  );

  if (!galaxies.length) return null;

  const showTrendLine = widget.showTrendLine || widget.referencedSlopeQuestion;
  const slope = showTrendLine ? slopeAnswer?.slope : undefined;
  const slopeProps = slope !== undefined && {
    slope,
    slopeLabel: t("widgets.hubble_plot.slope", { slope: slope.toFixed(1) }),
  };

  return (
    <HubblePlotChart
      title={widget.title || undefined}
      galaxies={galaxies}
      backgroundDataUrl={widget.json[0]?.url ?? undefined}
      xAxisLabel={t("widgets.hubble_plot.x_axis")}
      yAxisLabel={t("widgets.hubble_plot.y_axis")}
      {...slopeProps}
    />
  );
}

HubblePlotterTool.displayName = "ContentBlock.HubblePlotterTool";
