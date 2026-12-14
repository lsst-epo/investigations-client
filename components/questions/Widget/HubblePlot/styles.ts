"use client";
import styled from "styled-components";
import BaseTable from "@/components/layout/Table";

export const Wrapper = styled.div`
  display: flex;
  flex-direction: row;
  gap: 1rem;
  align-items: start;
  inline-size: 100%;
`

/** The chart's `@container` queries size its text against this */
export const ChartContainer = styled.div`
  --tooltip-padding: 0.75rem;
  --tooltip-max-width: 15.625rem;
  --tooltip-line-height: normal;
  --tooltip-font-size: 0.9rem;

  flex: 1 1 66%;
  inline-size: 100%;
  block-size: 100%;

  text {
    font-size: 1.125rem;
  }
`;

export const Table = styled(BaseTable)`
  --table-font-size: 0.625rem;

  flex: 1 1 34%;
  align-self: start;
  background-color: white;
`;

export const HubbleConstant = styled.p`
  margin-block-end: 1rem;
  margin-inline-start: 1rem;
  font-weight: var(--FONT_WEIGHT_BOLD, 600);
`;
