'use client';

import React from 'react';

interface CelestialSkyLayerProps {
  isNight: boolean;
  variant?: 'rack' | 'detail';
  className?: string;
}

/**
 * Lapisan benda langit (Matahari siang & Bulan sabit malam) yang berada
 * di antara latar langit (sky) dan lapisan awan (clouds), sehingga matahari
 * bersembunyi lembut di balik awan dan saat mode Flash berpindah secara berurutan:
 * matahari turun keluar -> bulan sabit naik masuk (dan sebaliknya saat kembali ke siang).
 */
export function CelestialSkyLayer({
  isNight,
  variant = 'rack',
  className = '',
}: CelestialSkyLayerProps) {
  // Posisi diselaraskan dengan celah langit terbuka & punggung awan pada masing-masing panggung
  const sunPositionClass =
    variant === 'detail'
      ? 'top-[108px] right-0 sm:top-[116px] sm:right-5 lg:top-[96px] lg:right-[276px] xl:right-[354px]'
      : 'top-[102px] right-0 sm:top-[96px] sm:right-[6%] md:top-[78px] md:right-[11.5%] lg:top-[80px] lg:right-[13.5%]';

  const moonPositionClass =
    variant === 'detail'
      ? 'top-[82px] right-4 sm:right-7 lg:top-[92px] lg:right-[324px] xl:right-[402px]'
      : 'top-[82px] right-3 sm:top-[88px] sm:right-6 md:top-[94px] md:right-[8%] lg:right-[9%]';

  return (
    <div
      aria-hidden="true"
      data-night={isNight ? 'true' : undefined}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {/* Matahari Siang: berukuran besar & hangat, sebagian bersembunyi di balik awan */}
      <div className={`celestial-sun absolute ${sunPositionClass} will-change-[transform,opacity]`}>
        <div className="relative flex items-center justify-center w-[154px] h-[154px] sm:w-[176px] sm:h-[176px] md:w-[208px] md:h-[208px] lg:w-[236px] lg:h-[236px]">
          {/* Halo atmosfer hangat menyebar di balik awan */}
          <span
            className="absolute inset-0 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(255, 240, 178, 0.72) 0%, rgba(255, 214, 112, 0.38) 38%, rgba(255, 194, 82, 0.14) 64%, rgba(255, 194, 82, 0) 78%)',
            }}
          />
          {/* Pendar dalam lembut */}
          <span
            className="absolute w-[106px] h-[106px] sm:w-[122px] sm:h-[122px] md:w-[144px] md:h-[144px] lg:w-[164px] lg:h-[164px] rounded-full blur-[6px]"
            style={{
              background:
                'radial-gradient(circle, rgba(255, 252, 232, 0.92) 0%, rgba(255, 225, 128, 0.65) 55%, rgba(255, 200, 92, 0) 100%)',
            }}
          />
          {/* Bola Matahari utama */}
          <svg
            viewBox="0 0 120 120"
            className="relative w-[82px] h-[82px] sm:w-[92px] sm:h-[92px] md:w-[108px] md:h-[108px] lg:w-[122px] lg:h-[122px] drop-shadow-[0_0_24px_rgba(255,222,125,0.85)]"
          >
            <defs>
              <radialGradient id={`migSunCore-${variant}`} cx="42%" cy="38%" r="62%">
                <stop offset="0%" stopColor="#fffef5" />
                <stop offset="48%" stopColor="#fff2b2" />
                <stop offset="82%" stopColor="#ffd369" />
                <stop offset="100%" stopColor="#ffb648" stopOpacity="0.92" />
              </radialGradient>
            </defs>
            <circle cx="60" cy="60" r="52" fill={`url(#migSunCore-${variant})`} />
          </svg>
        </div>
      </div>

      {/* Gumpalan awan depan lembut khusus layar HP agar matahari tetap tampak bersembunyi di balik awan saat gambar awan ter-crop */}
      <svg
        viewBox="0 0 220 96"
        className={`sm:hidden absolute ${
          variant === 'detail' ? 'top-[164px] -right-6' : 'top-[158px] -right-6'
        } w-[188px] h-auto transition-opacity duration-[540ms] ease-in-out motion-reduce:transition-none blur-[1.5px] ${
          isNight ? 'opacity-0' : 'opacity-95'
        }`}
        fill="none"
      >
        <defs>
          <linearGradient id={`migMobileCloud-${variant}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
            <stop offset="68%" stopColor="#eef6ff" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#d7e7f9" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M16 74c-9 0-16-6-16-14s7-15 16-15c2 0 4 .3 6 1 5-14 19-24 36-24 11 0 21 4 28 11 8-12 22-20 38-20 23 0 42 16 46 37 4-2 9-3 14-3 16 0 29 12 29 27H16z"
          fill={`url(#migMobileCloud-${variant})`}
        />
      </svg>

      {/* Bulan Sabit Malam: muncul naik setelah matahari keluar bersembunyi */}
      <div className={`celestial-moon absolute ${moonPositionClass} will-change-[transform,opacity]`}>
        <div className="relative flex items-center justify-center">
          <span className="absolute w-16 h-16 md:w-28 md:h-28 rounded-full bg-[#bfd6ff]/20 blur-xl" />
          <svg
            viewBox="0 0 48 48"
            className="relative w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 drop-shadow-[0_0_14px_rgba(226,238,255,0.65)]"
          >
            <defs>
              <linearGradient id={`migMoonGrad-${variant}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="55%" stopColor="#eaf2ff" />
                <stop offset="100%" stopColor="#bfd4ff" />
              </linearGradient>
            </defs>
            <path
              d="M31.8 35.9c-8.6 0-15.6-7-15.6-15.6 0-4.7 2.1-8.9 5.4-11.8-6.9 1.6-12.1 7.8-12.1 15.2 0 8.6 7 15.6 15.6 15.6 5.2 0 9.8-2.6 12.7-6.5-1.8 2-3.9 3.1-6 3.1z"
              fill={`url(#migMoonGrad-${variant})`}
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
