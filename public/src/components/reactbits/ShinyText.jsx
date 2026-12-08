import React from "react";
import styled, { keyframes } from "styled-components";

export default function ShinyText({
  text,
  disabled = false,
  speed = 4,
  className = "",
}) {
  return (
    <StyledShiny $disabled={disabled} $speed={speed} className={className}>
      {text}
    </StyledShiny>
  );
}

const shine = keyframes`
  0% {
    background-position: 100%;
  }
  100% {
    background-position: -100%;
  }
`;

const StyledShiny = styled.span`
  color: rgba(37, 99, 235, 0.72);
  background: linear-gradient(
    120deg,
    rgba(37, 99, 235, 0.65) 40%,
    rgba(147, 197, 253, 1) 50%,
    rgba(37, 99, 235, 0.65) 60%
  );
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  display: inline-block;
  animation: ${shine} ${(props) => props.$speed}s linear infinite;
  animation-play-state: ${(props) => (props.$disabled ? "paused" : "running")};
`;
