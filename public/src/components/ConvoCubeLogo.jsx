import React from "react";

export default function ConvoCubeLogo({ size = 36 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="ConvoCube logo"
    >
      <defs>
        <linearGradient id="cc-top" x1="12" y1="8" x2="52" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
        <linearGradient id="cc-left" x1="10" y1="22" x2="32" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id="cc-right" x1="32" y1="22" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1E40AF" />
        </linearGradient>
      </defs>

      {/* Top Cube Face */}
      <path
        d="M32 7L54 19.5L32 32L10 19.5L32 7Z"
        fill="url(#cc-top)"
      />
      {/* Left Cube Face */}
      <path
        d="M10 19.5L32 32V56L10 43.5V19.5Z"
        fill="url(#cc-left)"
      />
      {/* Right Cube Face */}
      <path
        d="M54 19.5L32 32V56L54 43.5V19.5Z"
        fill="url(#cc-right)"
      />

      {/* Crisp Isometric Edges */}
      <path
        d="M32 7L54 19.5V43.5L32 56L10 43.5V19.5L32 7Z"
        stroke="#DBEAFE"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M10 19.5L32 32L54 19.5M32 32V56"
        stroke="#FFFFFF"
        strokeOpacity="0.65"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Chat Signal Nodes */}
      <circle cx="32" cy="19.5" r="3" fill="#FFFFFF" />
      <circle cx="21" cy="37.5" r="2.3" fill="#DBEAFE" />
      <circle cx="43" cy="37.5" r="2.3" fill="#FFFFFF" />
    </svg>
  );
}
