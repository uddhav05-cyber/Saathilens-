import React from "react";

interface SaathiLogoProps {
  size?: number;
}

export const SaathiLogo: React.FC<SaathiLogoProps> = ({ size = 34 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="11" fill="#125B48" />
      {/* Viewfinder corners */}
      <path
        d="M9 14V10.5C9 9.67 9.67 9 10.5 9H14"
        stroke="#E5F3EC"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M26 9H29.5C30.33 9 31 9.67 31 10.5V14"
        stroke="#E5F3EC"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M9 26V29.5C9 30.33 9.67 31 10.5 31H14"
        stroke="#E5F3EC"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M26 31H29.5C30.33 31 31 30.33 31 29.5V26"
        stroke="#E5F3EC"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Document sheet inside viewfinder */}
      <path
        d="M14.5 13H22L25.5 16.5V27H14.5V13Z"
        fill="#FFFFFF"
      />
      <path d="M22 13V16.5H25.5" fill="#E5F3EC" />
      <rect x="16.8" y="18.5" width="6.4" height="1.8" rx="0.9" fill="#125B48" />
      <rect x="16.8" y="22" width="4.4" height="1.8" rx="0.9" fill="#D97706" />
    </svg>
  );
};
