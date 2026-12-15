"use client";
import React, { useEffect } from "react";
import styled, { keyframes } from "styled-components";

import { playClink, playSwingIntro } from "./sound";

const swing = keyframes`
  from { transform: rotate(-7deg); }
  to { transform: rotate(7deg); }
`;

const StyledOrnaments = styled.div`
  position: absolute;
  top: 80px;
  left: 0;
  right: 0;
  height: 0;
  z-index: 4;
  pointer-events: none;
`;

const StyledOrnament = styled.div<{
  $left: number;
  $delay: number;
  $duration: number;
}>`
  position: absolute;
  top: 0;
  left: ${({ $left }): number => $left}%;
  display: flex;
  flex-direction: column;
  align-items: center;
  transform-origin: top center;
  animation: ${swing} ${({ $duration }): number => $duration}s ease-in-out
    ${({ $delay }): number => $delay}s infinite alternate;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const StyledString = styled.span<{ $length: number }>`
  width: 1px;
  height: ${({ $length }): number => $length}px;
  background: rgba(255, 255, 255, 0.55);
`;

const StyledCap = styled.span`
  width: 10px;
  height: 7px;
  border-radius: 2px 2px 0 0;
  background: #d4af37;
`;

const StyledBall = styled.span<{ $size: number; $color: string }>`
  width: ${({ $size }): number => $size}px;
  height: ${({ $size }): number => $size}px;
  border-radius: 50%;
  background:
    radial-gradient(
      circle at 30% 28%,
      rgba(255, 255, 255, 0.75),
      transparent 38%
    ),
    ${({ $color }): string => $color};
  box-shadow:
    inset -4px -6px 10px rgba(0, 0, 0, 0.35),
    0 4px 10px rgba(0, 0, 0, 0.4);
  position: relative;
  pointer-events: auto;
  cursor: pointer;

  &::after {
    content: "";
    position: absolute;
    inset: -10px;
    border-radius: 50%;
  }
`;

const ornaments = [
  { left: 4, length: 30, size: 34, color: "#c1121f", delay: 0, duration: 3.4 },
  {
    left: 12,
    length: 80,
    size: 42,
    color: "#d4af37",
    delay: -1.2,
    duration: 4.1,
  },
  {
    left: 21,
    length: 45,
    size: 30,
    color: "#2d6a4f",
    delay: -0.6,
    duration: 3.1,
  },
  {
    left: 33,
    length: 110,
    size: 38,
    color: "#c1121f",
    delay: -2,
    duration: 4.6,
  },
  {
    left: 47,
    length: 35,
    size: 32,
    color: "#d4af37",
    delay: -0.9,
    duration: 3.6,
  },
  {
    left: 61,
    length: 95,
    size: 44,
    color: "#2d6a4f",
    delay: -1.7,
    duration: 4.3,
  },
  {
    left: 73,
    length: 40,
    size: 30,
    color: "#c1121f",
    delay: -0.3,
    duration: 3.3,
  },
  {
    left: 84,
    length: 70,
    size: 40,
    color: "#d4af37",
    delay: -2.4,
    duration: 4.0,
  },
  {
    left: 94,
    length: 30,
    size: 34,
    color: "#2d6a4f",
    delay: -1.1,
    duration: 3.7,
  },
];

const HangingOrnaments: React.FC = () => {
  useEffect(() => {
    playSwingIntro();
  }, []);

  return (
    <StyledOrnaments aria-hidden="true">
      {ornaments.map((o, i) => (
        <StyledOrnament
          key={`ornament-${i}`}
          $left={o.left}
          $delay={o.delay}
          $duration={o.duration}
        >
          <StyledString $length={o.length} />
          <StyledCap />

          <StyledBall
            $size={o.size}
            $color={o.color}
            onPointerEnter={playClink}
          />
        </StyledOrnament>
      ))}
    </StyledOrnaments>
  );
};

export { HangingOrnaments };
