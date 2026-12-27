'use client';

import React from 'react';

interface NightAtmosphereOverlayProps {
  isNight: boolean;
  variant?: 'rack' | 'detail';
  className?: string;
}

const STARS = [
  { id: 's1', top: '9%', left: '11%', size: 'w-1 h-1', delay: '0s', duration: '3.8s' },
  { id: 's2', top: '14%', left: '24%', size: 'w-[3px] h-[3px]', delay: '1.1s', duration: '4.6s' },
  { id: 's3', top: '7%', left: '38%', size: 'w-1 h-1', delay: '2.2s', duration: '4.2s' },
  { id: 's4', top: '19%', left: '16%', size: 'w-[2.5px] h-[2.5px]', delay: '0.6s', duration: '5.1s' },
  { id: 's5', top: '12%', left: '62%', size: 'w-[3px] h-[3px]', delay: '1.7s', duration: '4.0s' },
  { id: 's6', top: '8%', left: '76%', size: 'w-1 h-1', delay: '0.4s', duration: '4.8s' },
  { id: 's7', top: '21%', left: '84%', size: 'w-[2.5px] h-[2.5px]', delay: '2.6s', duration: '3.9s' },
  { id: 's8', top: '16%', left: '91%', size: 'w-1 h-1', delay: '1.4s', duration: '5.4s' },
  { id: 's9', top: '27%', left: '8%', size: 'w-[2.5px] h-[2.5px]', delay: '2.9s', duration: '4.4s' },
  { id: 's10', top: '26%', left: '72%', size: 'w-[3px] h-[3px]', delay: '0.9s', duration: '4.7s' },
];

const FIREFLIES = [
  { id: 'f1', bottom: '18%', left: '8%', anim: 'night-firefly-a', delay: '0s' },
  { id: 'f2', bottom: '28%', left: '16%', anim: 'night-firefly-b', delay: '1.4s' },
  { id: 'f3', bottom: '14%', left: '28%', anim: 'night-firefly-a', delay: '2.8s' },
  { id: 'f4', bottom: '22%', left: '72%', anim: 'night-firefly-b', delay: '0.8s' },
  { id: 'f5', bottom: '16%', left: '84%', anim: 'night-firefly-a', delay: '2.1s' },
  { id: 'f6', bottom: '30%', left: '90%', anim: 'night-firefly-b', delay: '3.4s' },
  { id: 'f7', bottom: '11%', left: '54%', anim: 'night-firefly-a', delay: '1.9s' },
];

/**
 * Lapisan atmosfer malam bertingkat (bulan sabit lembut, bintang berkelip, dan kunang-kunang padang rumput)
 * yang muncul halus saat mode Flash / Malam aktif.
 */
export function NightAtmosphereOverlay({
  isNight,
  className = '',
}: NightAtmosphereOverlayProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden will-change-[opacity] transition-opacity ease-out motion-reduce:transition-none ${
        isNight ? 'opacity-100 duration-[460ms] delay-[160ms]' : 'opacity-0 duration-[260ms] delay-0'
      } ${className}`}
    >
      {/* Bintang Berkelip Halus di Langit Atas */}
      {STARS.map((star) => (
        <span
          key={star.id}
          className={`night-star absolute rounded-full bg-[#e8f0ff] ${star.size}`}
          style={{
            top: star.top,
            left: star.left,
            animationDelay: star.delay,
            animationDuration: star.duration,
          }}
        />
      ))}

      {/* Kunang-kunang Padang Rumput di Lapisan Bawah */}
      {FIREFLIES.map((fly) => (
        <span
          key={fly.id}
          className={`night-firefly ${fly.anim} absolute w-1.5 h-1.5 rounded-full`}
          style={{
            bottom: fly.bottom,
            left: fly.left,
            animationDelay: fly.delay,
          }}
        />
      ))}
    </div>
  );
}
