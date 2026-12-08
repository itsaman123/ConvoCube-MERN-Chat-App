import React, { useRef, useState } from "react";
import styled from "styled-components";

export default function SpotlightCard({
  children,
  className = "",
  spotlightColor = "rgba(37, 99, 235, 0.12)",
  style = {},
  onClick,
}) {
  const cardRef = useRef(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <CardWrapper
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      onClick={onClick}
      className={className}
      style={style}
    >
      <SpotlightOverlay
        style={{
          opacity,
          background: `radial-gradient(420px circle at ${position.x}px ${position.y}px, ${spotlightColor}, transparent 75%)`,
        }}
      />
      <CardContent>{children}</CardContent>
    </CardWrapper>
  );
}

const CardWrapper = styled.div`
  position: relative;
  border-radius: 24px;
  border: 1px solid rgba(37, 99, 235, 0.15);
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  box-shadow: 0 20px 50px -12px rgba(37, 99, 235, 0.14),
    0 4px 16px -4px rgba(15, 23, 42, 0.05);
  overflow: hidden;
  transition: border-color 0.25s ease, box-shadow 0.25s ease;

  &:hover {
    border-color: rgba(37, 99, 235, 0.32);
  }
`;

const SpotlightOverlay = styled.div`
  pointer-events: none;
  position: absolute;
  inset: 0;
  transition: opacity 0.3s ease;
  z-index: 1;
`;

const CardContent = styled.div`
  position: relative;
  z-index: 2;
`;
