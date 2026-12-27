'use client';

import React from 'react';

interface WindBreezeOverlayProps {
  isFlashActive?: boolean;
  className?: string;
}

/**
 * Lapisan efek tiupan angin lembut sesekali (pita udara transparan & serpihan benih dandelion)
 * yang melintas halus di ruang langit tanpa menggoyang baju maupun menghalangi interaksi.
 */
export function WindBreezeOverlay({
  isFlashActive = false,
  className = '',
}: WindBreezeOverlayProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-300 ${
        isFlashActive ? 'opacity-25' : 'opacity-100'
      } ${className}`}
    >
      {/* Aliran angin utama (melintas lembut tiap ~10 detik) */}
      <svg
        viewBox="0 0 1200 500"
        preserveAspectRatio="none"
        className="wind-gust-a absolute inset-x-0 top-[10%] md:top-[8%] w-full h-[55%]"
        fill="none"
      >
        <defs>
          <linearGradient id="windStreamGradA" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="35%" stopColor="#ffffff" stopOpacity="0.48" />
            <stop offset="75%" stopColor="#ffffff" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="windStreamGradB" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Pita tiupan udara melengkung halus di langit atas */}
        <path
          d="M -120 155 C 180 125, 420 190, 740 135 C 940 100, 1080 140, 1320 110"
          stroke="url(#windStreamGradA)"
          strokeWidth="2.2"
          strokeLinecap="round"
          pathLength="100"
          className="wind-ribbon-path-a"
        />
        <path
          d="M -80 235 C 210 265, 480 215, 760 250 C 960 272, 1100 220, 1320 238"
          stroke="url(#windStreamGradB)"
          strokeWidth="1.6"
          strokeLinecap="round"
          pathLength="100"
          className="wind-ribbon-path-b"
        />
      </svg>

      {/* Pita angin kedua yang melintas lebih rendah di atas padang rumput secara bergantian */}
      <svg
        viewBox="0 0 1200 400"
        preserveAspectRatio="none"
        className="wind-gust-b absolute inset-x-0 bottom-[20%] md:bottom-[22%] w-full h-[38%]"
        fill="none"
      >
        <path
          d="M -100 210 C 200 185, 480 230, 790 175 C 930 150, 995 110, 955 95 C 920 82, 898 118, 945 135 C 1020 162, 1150 135, 1320 120"
          stroke="url(#windStreamGradA)"
          strokeWidth="2"
          strokeLinecap="round"
          pathLength="100"
          className="wind-ribbon-path-c"
        />
      </svg>

      {/* Serpihan halus kelopak / benih dandelion terbawa angin sesekali */}
      <span className="wind-wisp wind-wisp-1" />
      <span className="wind-wisp wind-wisp-2" />
      <span className="wind-wisp wind-wisp-3" />
      <span className="wind-wisp wind-wisp-4" />
    </div>
  );
}
