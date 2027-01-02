'use client';

import React from 'react';
import { NightAtmosphereOverlay } from './NightAtmosphereOverlay';
import { WindBreezeOverlay } from './WindBreezeOverlay';

interface ScenicBackgroundProps {
  isNight: boolean;
  enableRackPan?: boolean;
  enablePortalParallax?: boolean;
  className?: string;
}

/**
 * Latar pemandangan padang rumput menyatu versi Siang & Malam (/bg/day.webp & /bg/night.webp).
 * Dipakai seragam di panggung rak utama maupun halaman detail produk, dilengkapi efek
 * tiupan angin lembut serta bintang & kunang-kunang halus saat mode malam aktif.
 */
export function ScenicBackground({
  isNight,
  enableRackPan = false,
  enablePortalParallax = false,
  className = '',
}: ScenicBackgroundProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${className}`}
    >
      {/* Pembungkus skala paralaks portal pembuka (110% -> 100%) agar bebas celah tepi */}
      <div
        data-portal-bg={enablePortalParallax ? 'true' : undefined}
        className={`absolute inset-0 origin-center ${
          enablePortalParallax ? 'will-change-transform' : ''
        }`}
        style={
          enablePortalParallax
            ? { transform: 'scale(var(--portal-bg-scale, 1))' }
            : undefined
        }
      >
        {/* Pembungkus foto latar menyatu (ikut bergeser halus saat rak digeser di HP bila enableRackPan aktif) */}
        <div
          className={`absolute inset-y-0 inset-x-0 ${
            enableRackPan ? 'max-md:w-[114%] max-md:-left-[7%] max-md:right-auto will-change-transform' : ''
          }`}
          style={
            enableRackPan
              ? { transform: 'translate3d(calc(var(--rack-pan, 0) * 28px), 0, 0)' }
              : undefined
          }
        >
          {/* Versi Siang tetap penuh di bawah agar tidak ada kedip alpha saat transisi */}
          <img
            src="/bg/day.webp"
            alt=""
            className="w-full h-full object-cover object-[62%_center] md:object-[50%_42%] select-none"
          />

          {/* Versi Malam (komposisi 1:1 dengan versi Siang, crossfade halus saat mode Flash aktif) */}
          <img
            src="/bg/night.webp"
            alt=""
            className={`absolute inset-0 w-full h-full object-cover object-[62%_center] md:object-[50%_42%] select-none will-change-[opacity] transition-opacity duration-[540ms] ease-in-out motion-reduce:transition-none ${
              isNight ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>

        {/* Bintang berkelip & kunang-kunang padang rumput lembut di mode malam */}
        <NightAtmosphereOverlay isNight={isNight} className="z-[1]" />

        {/* Efek tiupan angin lembut sesekali di ruang udara */}
        <WindBreezeOverlay isFlashActive={isNight} className="z-[1]" />
      </div>
    </div>
  );
}
