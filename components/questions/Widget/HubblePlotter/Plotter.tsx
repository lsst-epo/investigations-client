"use client";
import { FunctionComponent, ComponentProps } from "react";
import WidgetContainerWithModal from "@/components/layout/WidgetContainerWithModal";
import HubblePlotter from "@/components/dynamic/HubblePlotter";
import ResetButton from "@/components/atomic/ResetButton";
import { WidgetQuestion } from "..";
import * as Styled from "./styles";

interface HubblePlotterPlotterProps
  extends Pick<WidgetQuestion, "value" | "onChangeCallback" | "instructions"> {
  id: string | null;
  title: string | null;
  galaxies: ComponentProps<typeof HubblePlotter>["galaxies"];
  xAxisMax: number;
  yAxisMax: number;
}

const HubblePlotterPlotter: FunctionComponent<HubblePlotterPlotterProps> = ({
  id,
  title,
  galaxies,
  xAxisMax,
  yAxisMax,
  value,
  onChangeCallback,
  instructions,
}) => {
  return (
    <WidgetContainerWithModal
      title={title || ""}
      caption={
        <ResetButton
          isDisabled={!id || !value?.[id]}
          onResetCallback={() => id && onChangeCallback?.({ [id]: undefined })}
        />
      }
      {...{ instructions }}
    >
      <Styled.ChartContainer>
        <HubblePlotter
          id={id ?? "hubblePlot"}
          title={title || undefined}
          value={id ? value?.[id] : undefined}
          onChange={(updated) => id && onChangeCallback?.({ [id]: updated })}
          xAxisMax={xAxisMax}
          yAxisMax={yAxisMax}
          {...{ galaxies }}
        />
      </Styled.ChartContainer>
    </WidgetContainerWithModal>
  );
};

HubblePlotterPlotter.displayName = "Questions.Widget.HubblePlotter.Plotter";

export default HubblePlotterPlotter;
