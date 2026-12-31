'use client';

import React, { useEffect, useRef } from 'react';
import type { AnimationItem } from 'lottie-web';
import scrollArrowLottie from '@/data/scrollArrowLottie.json';

interface LottieScrollHintProps {
  /** Memulai animasi dari awal setelah preloader selesai agar urutan gambar garisnya terlihat penuh */
  isReady: boolean;
  className?: string;
}

/**
 * Pemutar animasi Lottie vektor ringan untuk petunjuk panah scroll di atas gerbang portal.
 */
export function LottieScrollHint({ isReady, className }: LottieScrollHintProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<AnimationItem | null>(null);
  const isReadyRef = useRef(isReady);
  isReadyRef.current = isReady;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    void import('lottie-web/build/player/lottie_light').then((mod) => {
      if (cancelled || !container) return;

      const lottie = mod.default ?? mod;
      const anim = lottie.loadAnimation({
        container,
        renderer: 'svg',
        loop: !reducedMotion,
        autoplay: false,
        animationData: scrollArrowLottie,
        rendererSettings: {
          preserveAspectRatio: 'xMidYMid meet',
        },
      });

      animRef.current = anim;

      if (reducedMotion) {
        anim.goToAndStop(40, true);
      } else if (isReadyRef.current) {
        anim.goToAndPlay(0, true);
      } else {
        anim.goToAndStop(40, true);
      }
    });

    return () => {
      cancelled = true;
      animRef.current?.destroy();
      animRef.current = null;
    };
  }, []);

  useEffect(() => {
    const anim = animRef.current;
    if (!anim || !isReady) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    anim.goToAndPlay(0, true);
  }, [isReady]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={className}
    />
  );
}
