"use client";
import { BREAK_TABLET } from "@/theme/styles/globalStyles";
import styled from "styled-components";

export const RelationalPosition = styled.div`
  margin-block-start: 0.4375rem;
`;

export const TwoColumnLayout = styled.section`
  display: grid;
  grid-template-rows: repeat(2, 1fr);
  grid-template-columns: 1fr;

  @media (min-width: ${BREAK_TABLET}) {
    grid-template-rows: auto;
    grid-template-columns: repeat(2, 1fr);
  }
`;
