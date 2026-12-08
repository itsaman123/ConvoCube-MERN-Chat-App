import React, { useRef, useState } from "react";

export default function Magnet({
  children,
  padding = 40,
  strength = 0.28,
  disabled = false,
  className = "",
  style = {},
}) {
  const ref = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isActive, setIsActive] = useState(false);

  const handleMouseMove = (e) => {
    if (disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const distX = e.clientX - centerX;
    const distY = e.clientY - centerY;

    if (
      Math.abs(distX) < rect.width / 2 + padding &&
      Math.abs(distY) < rect.height / 2 + padding
    ) {
      setIsActive(true);
      setOffset({ x: distX * strength, y: distY * strength });
    }
  };

  const handleMouseLeave = () => {
    setIsActive(false);
    setOffset({ x: 0, y: 0 });
  };

  return (
    <div
      ref={ref}
      className={className}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        display: "inline-block",
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transition: isActive
          ? "transform 0.15s cubic-bezier(0.22, 1, 0.36, 1)"
          : "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
