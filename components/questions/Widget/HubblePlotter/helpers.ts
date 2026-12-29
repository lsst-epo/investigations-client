import { ComponentProps } from "react";
import HubblePlotChart from "@/components/dynamic/HubblePlotChart";
import HubblePlotter from "@/components/dynamic/HubblePlotter";

type ChartGalaxies = ComponentProps<typeof HubblePlotChart>["galaxies"];
type PlottedGalaxies = NonNullable<ComponentProps<typeof HubblePlotter>["value"]>;

type GalaxyColors = Array<{ galaxyTitle?: string | null; color?: string | null } | null>;

interface ReferencedQuestionEntry {
  __typename?: string;
  id?: string | null;
  questionWidgetsBlock?: Array<{
    __typename?: string;
    hubblePlotterTool?: Array<{
      __typename?: string;
      id?: string | null;
      plottableGalaxies?: GalaxyColors;
    } | null>;
  } | null> | null;
}

export interface ReferencedQuestion {
  questionId: string;
  widgetId: string;
  galaxies: GalaxyColors;
}

/** The first hubblePlotFillIn widget on the referenced question; other widgets are ignored */
export const getReferencedQuestion = (
  entries: Array<ReferencedQuestionEntry | null>
): ReferencedQuestion | undefined => {
  const [question] = entries;

  if (question?.__typename !== "questions_default_Entry" || !question.id) return undefined;

  for (const block of question.questionWidgetsBlock ?? []) {
    if (block?.__typename !== "questionWidgetsBlock_hubblePlotFillIn_BlockType") continue;

    const [tool] = block.hubblePlotterTool ?? [];

    if (tool?.__typename === "widgets_hubblePlotterFillIn_Entry" && tool.id) {
      return {
        questionId: question.id,
        widgetId: tool.id,
        galaxies: tool.plottableGalaxies ?? [],
      };
    }
  }

  return undefined;
};

/** Plotted galaxies' ids are their galaxyTitle, which is how colors are matched */
export const toChartGalaxies = (
  plotted: PlottedGalaxies = [],
  colors: GalaxyColors = []
): ChartGalaxies =>
  plotted.flatMap(({ id, name, distance, velocity }) => {
    if (typeof distance !== "number" || typeof velocity !== "number") return [];

    const color = colors.find((galaxy) => galaxy?.galaxyTitle === id)?.color;

    return { id: String(name ?? id), x: distance, y: velocity, fill: color ?? undefined, stroke: color ?? undefined };
  });
