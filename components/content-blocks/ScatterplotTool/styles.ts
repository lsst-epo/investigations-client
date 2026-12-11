"use client";
import styled from "styled-components";

/** The chart's `@container` queries size its text against this */
export const Wrapper = styled.div`
  --tooltip-padding: 12px;
  --tooltip-max-width: 11em;
  --tooltip-line-height: normal;
  --tooltip-font-size: 0.8em;

  max-inline-size: var(--scatter-plot-width, 800px);
  max-block-size: var(--scatter-plot-height, 800px);
  margin-inline: auto;
`;
