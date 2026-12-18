import React from 'react';

export const ZelligePatternBackground: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
    width="100%"
    height="100%"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <pattern
        id="zellige-rosette"
        width="96"
        height="96"
        patternUnits="userSpaceOnUse"
      >
        {/* Outer octagonal lattice */}
        <path
          d="M48 4 L60 16 L80 16 L80 36 L92 48 L80 60 L80 80 L60 80 L48 92 L36 80 L16 80 L16 60 L4 48 L16 36 L16 16 L36 16 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.9"
        />
        {/* Inner 8-pointed Rub al-Hizb star */}
        <rect
          x="30"
          y="30"
          width="36"
          height="36"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.8"
        />
        <rect
          x="30"
          y="30"
          width="36"
          height="36"
          transform="rotate(45 48 48)"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.8"
        />
        <circle cx="48" cy="48" r="7" fill="none" stroke="currentColor" strokeWidth="0.8" />
        {/* Corner connectors */}
        <path
          d="M0 0 L16 16 M96 0 L80 16 M0 96 L16 80 M96 96 L80 80"
          stroke="currentColor"
          strokeWidth="0.7"
        />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#zellige-rosette)" />
  </svg>
);

export const RubAlHizbIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect x="7" y="7" width="18" height="18" stroke="currentColor" strokeWidth="1.6" />
    <rect
      x="7"
      y="7"
      width="18"
      height="18"
      transform="rotate(45 16 16)"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <circle cx="16" cy="16" r="2.2" fill="currentColor" />
  </svg>
);

export const MihrabArchSilhouette: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 240 280"
    fill="none"
    aria-hidden="true"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Outer Maghrebi Horseshoe Arch */}
    <path
      d="M20 276 V142 C20 75 68 28 120 12 C172 28 220 75 220 142 V276"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    {/* Inner scalloped arch */}
    <path
      d="M36 276 V146 C36 89 76 46 120 30 C164 46 204 89 204 146 V276"
      stroke="currentColor"
      strokeWidth="1"
      strokeDasharray="4 4"
    />
    {/* Hanging Mosque Lamp / Qandil silhouette */}
    <line x1="120" y1="30" x2="120" y2="86" stroke="currentColor" strokeWidth="1.2" />
    <path
      d="M110 86 H130 L134 102 C134 112 128 119 120 122 C112 119 106 112 106 102 L110 86 Z"
      stroke="currentColor"
      strokeWidth="1.3"
    />
    <circle cx="120" cy="102" r="3" fill="currentColor" />
  </svg>
);
