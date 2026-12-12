"use client";
import { BREAK_TABLET } from "@/theme/styles/globalStyles";
import styled from "styled-components";

/** The chart's `@container` queries size its text against this */
export const ChartContainer = styled.div`
  --tooltip-padding: 0.75rem;
  --tooltip-max-width: 15.625rem;
  --tooltip-line-height: normal;
  --tooltip-font-size: 0.9rem;

  container-type: inline-size;

  text {
    font-size: 1rem;
  }
`;

export const TwoColumnLayout = styled.div`
  display: grid;
  grid-template-rows: repeat(2, 1fr);
  grid-template-columns: 1fr;

  @media (min-width: ${BREAK_TABLET}) {
    grid-template-rows: auto;
    grid-template-columns: repeat(2, 1fr);
  }
`;
