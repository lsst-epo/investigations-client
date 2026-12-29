"use client";
import { FunctionComponent } from "react";
import { useTranslation } from "react-i18next";
import isNull from "lodash/isNull";
import { graphql, useFragment, FragmentType } from "@/gql/public-schema";
import { WidgetQuestion } from "..";
import TrendLine from "./TrendLine";
import Plotter from "./Plotter";
import { getReferencedQuestion } from "./helpers";

const Fragment = graphql(`
  fragment HubblePlotterQuestion on questionWidgetsBlock_hubblePlotFillIn_BlockType {
    hubblePlotterTool {
      ... on widgets_hubblePlotterFillIn_Entry {
        __typename
        id
        title
        showTrendLine
        plottableGalaxies {
          ... on plottableGalaxies_galaxy_BlockType {
            __typename
            galaxyTitle
            color
          }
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
      }
    }
  }
`);

export const DEFAULT_X_AXIS_MAX = 700;
export const DEFAULT_Y_AXIS_MAX = 50000;

const HubblePlotterQuestion: FunctionComponent<
  WidgetQuestion<FragmentType<typeof Fragment>>
> = ({ data, onChangeCallback, value, instructions }) => {
  const { t } = useTranslation();
  const { hubblePlotterTool } = useFragment(Fragment, data);

  if (isNull(hubblePlotterTool) || isNull(hubblePlotterTool[0]) || hubblePlotterTool[0].__typename !== "widgets_hubblePlotterFillIn_Entry") return null;

  const { id, title, plottableGalaxies, showTrendLine, referencedQuestionEntry } =
    hubblePlotterTool[0];

  const referencedQuestion = getReferencedQuestion(referencedQuestionEntry);

  const galaxies = plottableGalaxies.flatMap((galaxy, i) => {
    return { id: galaxy?.galaxyTitle ?? t("widgets.hubble_plot.galaxy_number", { number: i }), x: 0, y: 0, color: galaxy?.color || undefined };
  });

  const sharedProps = {
    title,
    galaxies,
    xAxisMax: DEFAULT_X_AXIS_MAX,
    yAxisMax: DEFAULT_Y_AXIS_MAX,
    value,
    onChangeCallback,
    instructions,
  };

  if (showTrendLine)
    return <TrendLine referencedQuestion={referencedQuestion} {...sharedProps} />;

  if (galaxies.length > 0) return <Plotter id={id} {...sharedProps} />;

  return null;
};

HubblePlotterQuestion.displayName = "Questions.Widget.HubblePlotter";

export default HubblePlotterQuestion;
