"use client";

import { FunctionComponent } from "react";
import type {
  MultipartQuestionData,
  NumberInput,
  SelectInput,
  TextInput,
  WidgetInput,
} from "@/types/answers";
import useAnswer from "@/hooks/useAnswer";
import * as Styled from "./styles";
import { Option } from "@/components/shapes/option";
import { getLabelByValue } from "@/components/questions/utils";
import { notNull } from "@/lib/utils";
import type { Text, Textarea, NumberQuestion, Tabular, Multipart, MultipartQuestionType, Widget } from "@/types/questions";

export interface ReadOnlyPart {
  id: string;
  type: MultipartQuestionType;
  text?: string | null;
  options?: Array<Option>;
}

export interface AlertSource {
  sourceName?: string | null;
  distance?: string | null;
  velocity?: string | null;
}

interface ReadOnlyCellProps {
  questionId: string;
  id: string;
  options?: Array<Option>;
  // Pass in the answer type so we know for sure what type of data "answer" is.
  answerType?: Text | Textarea | NumberQuestion | Tabular | Multipart | Widget;
  parts?: Array<ReadOnlyPart>;
  widgetType?: string;
  sources?: Array<AlertSource>;
  dataKey?: string | null;
}

const isObject = (value: unknown): value is object =>
  value !== null && (typeof value === "object");

const formatPartAnswer = (
  value: MultipartQuestionData[string] | undefined,
  options: Array<Option> = []
) =>
  (Array.isArray(value) ? value : [value])
    .filter(notNull)
    .map((v) => getLabelByValue(options, String(v)))
    .join(", ");

type SourceDataKey = "distance" | "velocity";

const SOURCE_UNITS: Record<SourceDataKey, string> = {
  distance: "Mpc",
  velocity: "km/s",
};

const isSourceDataKey = (key?: string | null): key is SourceDataKey =>
  key === "distance" || key === "velocity";

const formatSourceAnswer = (
  selectedSource: Array<string> = [],
  sources: Array<AlertSource> = [],
  dataKey?: string | null
) => {
  if (!isSourceDataKey(dataKey)) return selectedSource.join(", ");

  return selectedSource
    .map(
      (name) =>
        sources.find((s) => s.sourceName === name && s[dataKey])?.[dataKey]
    )
    .filter(Boolean)
    .map((value) => `${value} ${SOURCE_UNITS[dataKey]}`)
    .join(", ");
};

const ReadOnlyMultipart: FunctionComponent<{
  answers: MultipartQuestionData
  parts: Array<ReadOnlyPart>;
}> = ({
  answers,
  parts
}) => {
  return (
    <Styled.ReadOnly data-readonly="true">
      {parts.map(({ id: partId, type, text, options }) => (
        <Styled.Part key={partId} data-answer={type !== "readonlyText"}>
          {type === "readonlyText"
            ? text
            : formatPartAnswer(answers[partId], options)}
        </Styled.Part>
      ))}
    </Styled.ReadOnly>
  )
}

const ReadOnlyCell: FunctionComponent<ReadOnlyCellProps> = ({
  questionId,
  options,
  id,
  answerType,
  parts,
  widgetType,
  sources,
  dataKey,
}) => {
  const { answer } = useAnswer<
    WidgetInput | TextInput | NumberInput | SelectInput | MultipartQuestionData
  >(questionId);
  const isTabularChild = isObject(answer);
  const cellValue = isTabularChild ? answer[id] : answer;

  if (
    answerType === "widget" &&
    widgetType === "questionWidgetsBlock_sourceSelectorBlock_BlockType"
  ) {
    if (!isObject(answer)) return null;

    return (
      <Styled.ReadOnly data-readonly="true">
        <div>
          {formatSourceAnswer(
            (answer as WidgetInput).selectedSource,
            sources,
            dataKey
          )}
        </div>
      </Styled.ReadOnly>
    );
  }

  if (answerType === "multiPart" && parts && isTabularChild) {
    return <ReadOnlyMultipart answers={answer as MultipartQuestionData} parts={parts} />;
  }

  return (
    <Styled.ReadOnly data-readonly="true">
      <div>{options && options.length > 0
        ? getLabelByValue(options, cellValue)
        : cellValue}</div>
    </Styled.ReadOnly>
  );
};

export default ReadOnlyCell;
