import React from "react";

export function HeroIllustrationSvg({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle grid background */}
      <rect
        x="1"
        y="1"
        width="358"
        height="218"
        rx="4"
        fill="#061b40"
        stroke="#1e3a6e"
        strokeWidth="1.5"
      />
      <path
        d="M1 44H359M1 88H359M1 132H359M1 176H359M72 1V219M144 1V219M216 1V219M288 1V219"
        stroke="#0f2d63"
        strokeWidth="1"
      />

      {/* Left Mini Card: Resume ATS */}
      <rect
        x="20"
        y="24"
        width="148"
        height="84"
        rx="4"
        fill="#0a2558"
        stroke="#274b8f"
        strokeWidth="1.2"
      />
      <rect x="32" y="36" width="44" height="6" rx="2" fill="#38bdf8" />
      <rect x="32" y="50" width="96" height="5" rx="2" fill="#94a3b8" fillOpacity="0.45" />
      <rect x="32" y="61" width="76" height="5" rx="2" fill="#94a3b8" fillOpacity="0.35" />
      <rect x="32" y="78" width="52" height="16" rx="3" fill="#10b981" fillOpacity="0.2" stroke="#10b981" strokeWidth="1" />
      <text x="41" y="89" fill="#34d399" fontSize="9" fontWeight="700" fontFamily="monospace">
        ATS 88%
      </text>

      {/* Right Mini Card: DSA Node Graph */}
      <rect
        x="192"
        y="24"
        width="148"
        height="84"
        rx="4"
        fill="#0a2558"
        stroke="#274b8f"
        strokeWidth="1.2"
      />
      <line x1="266" y1="44" x2="238" y2="74" stroke="#38bdf8" strokeWidth="1.5" />
      <line x1="266" y1="44" x2="294" y2="74" stroke="#38bdf8" strokeWidth="1.5" />
      <circle cx="266" cy="44" r="9" fill="#061b40" stroke="#38bdf8" strokeWidth="1.5" />
      <circle cx="238" cy="74" r="8" fill="#061b40" stroke="#10b981" strokeWidth="1.5" />
      <circle cx="294" cy="74" r="8" fill="#061b40" stroke="#10b981" strokeWidth="1.5" />
      <rect x="206" y="89" width="120" height="8" rx="2" fill="#061b40" />
      <rect x="206" y="89" width="84" height="8" rx="2" fill="#38bdf8" fillOpacity="0.7" />

      {/* Bottom Wide Card: Spoken English Waveform */}
      <rect
        x="20"
        y="124"
        width="320"
        height="72"
        rx="4"
        fill="#0a2558"
        stroke="#274b8f"
        strokeWidth="1.2"
      />
      <circle cx="48" cy="160" r="15" fill="#38bdf8" fillOpacity="0.15" stroke="#38bdf8" strokeWidth="1.2" />
      <rect x="44" y="151" width="8" height="13" rx="4" fill="#38bdf8" />
      <path d="M40 162C40 166.4 43.6 170 48 170C52.4 170 56 166.4 56 162" stroke="#38bdf8" strokeWidth="1.4" strokeLinecap="round" />

      {/* Waveform bars */}
      {[18, 28, 14, 34, 24, 38, 20, 30, 16, 26, 36, 22, 14, 28, 18].map((h, i) => (
        <rect
          key={i}
          x={82 + i * 11}
          y={160 - h / 2}
          width="5"
          height={h}
          rx="2"
          fill={i % 3 === 0 ? "#10b981" : "#38bdf8"}
          fillOpacity={i % 2 === 0 ? "0.95" : "0.65"}
        />
      ))}

      <rect
        x="262"
        y="147"
        width="64"
        height="26"
        rx="3"
        fill="#10b981"
        fillOpacity="0.18"
        stroke="#10b981"
        strokeWidth="1"
      />
      <text x="272" y="163" fill="#34d399" fontSize="9" fontWeight="700" fontFamily="monospace">
        STAR OK
      </text>
    </svg>
  );
}

export function ResumeScanSvg({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="28" y="10" width="96" height="100" rx="4" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
      <rect x="42" y="24" width="42" height="7" rx="2" fill="#0a2558" />
      <rect x="42" y="36" width="68" height="4" rx="1.5" fill="#94a3b8" />
      <rect x="42" y="48" width="60" height="4" rx="1.5" fill="#cbd5e1" />
      <rect x="42" y="57" width="68" height="4" rx="1.5" fill="#cbd5e1" />
      <rect x="42" y="66" width="52" height="4" rx="1.5" fill="#cbd5e1" />
      <rect x="42" y="80" width="30" height="14" rx="2" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1" />
      <rect x="76" y="80" width="34" height="14" rx="2" fill="#ecfdf5" stroke="#10b981" strokeWidth="1" />
      {/* Scan line */}
      <line x1="20" y1="53" x2="132" y2="53" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 3" />
      {/* Checkmark badge */}
      <circle cx="132" cy="84" r="18" fill="#0a2558" />
      <path d="M124 84L129.5 89.5L140 78.5" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function VoiceCoachSvg({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="16" y="16" width="148" height="88" rx="4" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
      <circle cx="52" cy="60" r="22" fill="#0a2558" />
      <rect x="47" y="47" width="10" height="18" rx="5" fill="#38bdf8" />
      <path d="M42 62C42 67.5 46.5 72 52 72C57.5 72 62 67.5 62 62" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
      {[16, 30, 22, 40, 28, 36, 18, 26].map((h, i) => (
        <rect
          key={i}
          x={86 + i * 8}
          y={60 - h / 2}
          width="4"
          height={h}
          rx="1.5"
          fill={i % 2 === 0 ? "#0a2558" : "#38bdf8"}
        />
      ))}
    </svg>
  );
}
