"use client";
import styled from "styled-components";

/** The chart's `@container` queries size its text against this */
export const ChartContainer = styled.div`
  --tooltip-padding: 0.75rem;
  --tooltip-max-width: 15.625rem;
  --tooltip-line-height: normal;
  --tooltip-font-size: 0.9rem;

  text {
    font-size: 0.75rem;
  }
`;
