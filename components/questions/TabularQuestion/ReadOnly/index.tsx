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

interface ReadOnlyCellProps {
  questionId: string;
  id: string;
  options?: Array<Option>;
  // Pass in the answer type so we know for sure what type of data "answer" is.
  answerType?: Text | Textarea | NumberQuestion | Tabular | Multipart | Widget;
  parts?: Array<ReadOnlyPart>;
  widgetType?: string;
  data?: {
    distance?: number | null;
  }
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
  data,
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
        <pre>{JSON.stringify({ ...answer, distance: data?.distance }, null, 2)}</pre>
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
