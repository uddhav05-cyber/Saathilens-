import React from "react";

export const ScanIllustration: React.FC = () => {
  return (
    <svg
      viewBox="0 0 220 150"
      className="w-full max-w-[200px] h-auto select-none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Calm mint backdrop */}
      <rect x="8" y="10" width="204" height="130" rx="18" fill="#E5F3EC" />

      {/* Document page */}
      <rect
        x="48"
        y="22"
        width="96"
        height="108"
        rx="10"
        fill="#FFFFFF"
        stroke="#C5D9CE"
        strokeWidth="1.5"
      />
      <rect x="62" y="36" width="42" height="6" rx="3" fill="#125B48" />
      <rect x="62" y="50" width="68" height="4" rx="2" fill="#D5E2DA" />
      <rect x="62" y="60" width="60" height="4" rx="2" fill="#D5E2DA" />
      <rect x="62" y="70" width="52" height="4" rx="2" fill="#D5E2DA" />

      {/* Highlighted due date row */}
      <rect x="62" y="84" width="68" height="16" rx="5" fill="#FEF3C7" />
      <circle cx="71" cy="92" r="3.5" fill="#D97706" />
      <rect x="80" y="90" width="40" height="4" rx="2" fill="#A85D00" />

      {/* Viewfinder focus frame */}
      <path
        d="M36 42V30C36 27.79 37.79 26 40 26H52"
        stroke="#125B48"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M140 26H152C154.21 26 156 27.79 156 30V42"
        stroke="#125B48"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M36 108V120C36 122.21 37.79 124 40 124H52"
        stroke="#125B48"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M140 124H152C154.21 124 156 122.21 156 120V108"
        stroke="#125B48"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Plain-language summary bubble */}
      <rect
        x="126"
        y="62"
        width="74"
        height="54"
        rx="12"
        fill="#125B48"
      />
      <circle cx="144" cy="80" r="6" fill="#E5F3EC" />
      <path
        d="M141.5 80L143.3 81.8L146.8 78.2"
        stroke="#125B48"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="155" y="77" width="34" height="5" rx="2.5" fill="#FFFFFF" />
      <rect x="138" y="94" width="50" height="4" rx="2" fill="#B5DBD0" />
      <rect x="138" y="102" width="36" height="4" rx="2" fill="#B5DBD0" />
    </svg>
  );
};
