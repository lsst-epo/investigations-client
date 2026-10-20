"use client";
import HubblePlotterWidget from "@rubin-epo/epo-widget-lib/HubblePlotter";
import * as Styled from "./styles";

interface HubblePlotterProps {
  id: string;
  title?: string;
  galaxies: Array<{ id: string; x: number; y: number; fill?: string }>;
}

export default function HubblePlotter({
  id,
  title,
  galaxies,
}: HubblePlotterProps) {
  const plotterGalaxies = galaxies.map(({ id, x, y, fill }) => ({
    id,
    distance: x,
    velocity: y,
    color: fill,
  }));

  return (
    <Styled.ChartContainer>
      <HubblePlotterWidget
        title={title}
        data={plotterGalaxies}
        // In plot mode HubblePlotter clears `data` positions; `value` keeps them as starting points
        value={plotterGalaxies}
        options={{
          createUserHubblePlot: id,
          domain: [
            [0, Math.max(...galaxies.map(({ x }) => x))],
            [0, Math.max(...galaxies.map(({ y }) => y))],
          ],
        }}
      />
    </Styled.ChartContainer>
  );
}
