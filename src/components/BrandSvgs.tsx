"use client";

import React from "react";

interface SvgProps {
  className?: string;
}

/**
 * Pure Vector SVG recreation of the official Apoio Tático GEO crest:
 * Gold heraldic shield, dark obsidian eagle/phoenix with sweeping layered wings,
 * top-right 5-point star, and classic serif "GEO" typography.
 */
export function GeoShieldSvg({ className = "h-10 w-9" }: SvgProps) {
  return (
    <svg
      viewBox="0 0 200 232"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Brasão Apoio Tático GEO"
    >
      <defs>
        <linearGradient id="geoGoldFill" x1="100" y1="6" x2="100" y2="226" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFD84D" />
          <stop offset="48%" stopColor="#F7C61E" />
          <stop offset="100%" stopColor="#DFA508" />
        </linearGradient>
        <linearGradient id="geoGoldEdge" x1="100" y1="4" x2="100" y2="228" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0A6" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#B88300" stopOpacity="0.7" />
        </linearGradient>
      </defs>

      {/* Heraldic Shield Body */}
      <path
        d="M100 6C125 22 158 29 188 32C189 109 164 180 100 225C36 180 11 109 12 32C42 29 75 22 100 6Z"
        fill="url(#geoGoldFill)"
        stroke="url(#geoGoldEdge)"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Top-Right 5-Point Star */}
      <path
        d="M161 52L164.6 62.2L175.4 62.5L166.8 69.1L169.9 79.5L161 73.3L152.1 79.5L155.2 69.1L146.6 62.5L157.4 62.2L161 52Z"
        fill="#1E1E22"
      />

      {/* Classic Serif "GEO" Wordmark */}
      <text
        x="24"
        y="84"
        fill="#1E1E22"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontWeight="700"
        fontSize="41"
        letterSpacing="-1.5"
      >
        GEO
      </text>

      {/* Stylized Phoenix / Eagle Head & Sweeping Layered Wings */}
      {/* Head & Neck */}
      <path
        d="M101 92C95 99 88 104 78 106C65 108 55 117 51 129C56 125 63 123 70 124C62 135 61 151 66 167C69 156 74 148 82 142C79 150 79 159 83 168C85 157 90 147 98 139C99 124 103 108 101 92Z"
        fill="#1E1E22"
      />

      {/* Primary Tall Sweeping Wing Blade */}
      <path
        d="M106 24C122 44 127 72 117 104C108 132 88 156 80 175C76 186 85 201 101 209C98 197 103 185 114 172C136 146 151 112 145 72C141 49 126 32 106 24Z"
        fill="#1E1E22"
      />

      {/* Secondary Mid-Wing Feather */}
      <path
        d="M148 92C146 124 130 154 103 179C99 183 97 188 99 194C128 176 151 142 153 105C153 100 151 95 148 92Z"
        fill="#1E1E22"
      />

      {/* Lower Outer Wing Feather */}
      <path
        d="M150 132C143 158 126 181 103 197C101 199 101 203 103 206C129 192 148 167 153 139C153 136 152 133 150 132Z"
        fill="#1E1E22"
      />

      {/* Inner Accent Feather Arc */}
      <path
        d="M101 30C115 47 120 71 112 96C116 74 115 49 101 30Z"
        fill="#1E1E22"
      />
    </svg>
  );
}

export function WhatsAppSvg({ className = "h-5 w-5" }: SvgProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.95L0 24l6.32-1.66a11.86 11.86 0 0 0 5.74 1.46h.01c6.55 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42ZM12.07 21.8h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.75.98 1-3.65-.24-.38a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.46-4.44 9.89-9.89 9.89Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

export function InstagramSvg({ className = "h-4 w-4" }: SvgProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function EventStageSvg({ className = "h-5 w-5" }: SvgProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M3 19h18" />
      <path d="M5 19V8l7-4 7 4v11" />
      <path d="M9 19v-5a3 3 0 0 1 6 0v5" />
      <path d="M9 8h.01M15 8h.01M12 7h.01" />
    </svg>
  );
}

export function TuxedoSvg({ className = "h-5 w-5" }: SvgProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M8 3h8l2 5-6 6-6-6 2-5Z" />
      <path d="M6 8l-3 2v11h18V10l-3-2" />
      <path d="M12 14v7" />
    </svg>
  );
}

export function BrigadeFlameSvg({ className = "h-5 w-5" }: SvgProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 2.5C9.5 6.5 6 9 6 13.5a6 6 0 0 0 12 0c0-2.5-1.2-4.6-2.5-6.2-.3 1.4-1.1 2.2-2.1 2.4.7-2.4.4-5.1-1.4-7.2Z" />
      <path d="M12 19a2.5 2.5 0 0 1-2.5-2.5c0-1.4 1.1-2.4 2.5-3.5 1.4 1.1 2.5 2.1 2.5 3.5A2.5 2.5 0 0 1 12 19Z" />
    </svg>
  );
}

export function CameraEyeSvg({ className = "h-5 w-5" }: SvgProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function SparkStarSvg({ className = "h-5 w-5" }: SvgProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 2.5 14.4 9.6 21.5 12l-7.1 2.4L12 21.5l-2.4-7.1L2.5 12l7.1-2.4L12 2.5Z" />
    </svg>
  );
}

export function AwardMedalSvg({ className = "h-4 w-4" }: SvgProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="9" r="5.5" />
      <path d="M8.5 13.8 7 21.5l5-2.5 5 2.5-1.5-7.7" />
    </svg>
  );
}
