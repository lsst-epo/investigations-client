"use client";
import styled from "styled-components";

/** The chart's `@container` queries size its text against this */
export const Wrapper = styled.div<{ $color?: string | null; $width?: number; $height?: number; }>`
  --tooltip-padding: 12px;
  --tooltip-max-width: 11em;
  --tooltip-line-height: normal;
  --tooltip-font-size: 0.8em;

  ${({ $color, $width, $height }) => $color && `
    --point-stroke: var(--color-rubin-${$color}-200);
    --point-fill: var(--color-rubin-${$color}-200);
    --nav-item-color: var(--color-rubin-${$color}-300);

    max-inline-size: ${$width || 800}px;
    max-block-size: ${$height || 800}px;
  `}

  margin-inline: auto;

  text {
    font-size: 1rem;
  }
`;

export const PlotColor = styled.div<{ $color?: string }>`
  display: contents;

  ${({ $color }) => $color && `
    --point-stroke: var(--color-rubin-${$color}-200);
    --point-fill: var(--color-rubin-${$color}-200);
  `}
`;
