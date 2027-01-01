'use client';

import React, { useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { ArrowRight } from 'lucide-react';
import { LottieScrollHint } from '@/components/LottieScrollHint';

interface PortalIntroProps {
  /** True selama adegan pintu gerbang aktif sebelum mengunci di rak */
  isActive: boolean;
  /** True setelah aset katalog & pintu pembuka siap ditampilkan (preloader selesai) */
  isReady: boolean;
  /** Dipanggil sekali saat pintu terbuka penuh atau tombol Lewati ditekan */
  onComplete: () => void;
  children: React.ReactNode;
}

const LOCK_RAW_THRESHOLD = 0.985;
const LOCK_VISUAL_THRESHOLD = 0.99;

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Menggerakkan teks 3D dalam ruang kedalaman:
 * - Teks muncul dari kejauhan (sedikit kecil & buram), menjadi tajam saat
 *   memasuki fokus kamera, lalu membesar & kembali buram (depth-of-field)
 *   sebelum melintas keluar layar.
 */
function applySequentialDepthText(
  el: HTMLElement | null,
  progress: number,
  enterStart: number,
  focusStart: number,
  exitEnd: number,
  side: -1 | 0 | 1,
  yDir: -1 | 1,
  isDesktop: boolean
) {
  if (!el) return;

  if (progress < enterStart || progress > exitEnd) {
    el.style.opacity = '0';
    el.style.filter = 'none';
    return;
  }

  let enterScaleOffset = 0;
  let enterBlur = 0;
  let enterOpacity = 1;
  if (focusStart > enterStart && progress < focusStart) {
    const enterT = smoothstep(enterStart, focusStart, progress);
    enterScaleOffset = -0.22 * (1 - enterT);
    enterBlur = 5.5 * (1 - enterT);
    enterOpacity = enterT;
  }

  const passStart = focusStart;
  const passT =
    progress <= passStart ? 0 : clamp01((progress - passStart) / Math.max(0.01, exitEnd - passStart));
  const depthCurve = 0.34 * passT + 0.66 * passT * passT;

  const xCurve = isDesktop ? depthCurve : Math.pow(depthCurve, 1.45);
  const xShift = side === 0 ? 0 : side * xCurve * (isDesktop ? 235 : 115);
  const yShift =
    side === 0
      ? yDir * depthCurve * (isDesktop ? 56 : 48)
      : yDir * depthCurve * (isDesktop ? 42 : 34);

  const maxScaleBoost = side === 0 ? (isDesktop ? 0.65 : 0.55) : isDesktop ? 1.55 : 1.1;
  const scale = 1 + enterScaleOffset + depthCurve * maxScaleBoost;
  const tiltY = side === 0 ? 0 : -side * (8 + depthCurve * 14);
  const tiltX = side === 0 ? depthCurve * 10 : 0;

  const exitBlur = Math.pow(smoothstep(0.24, 0.94, passT), 1.55) * (isDesktop ? 12 : 9.5);
  const totalBlur = Math.max(enterBlur, exitBlur);
  const exitOpacity = 1 - smoothstep(0.54, 0.95, passT);
  const opacity = enterOpacity * exitOpacity;

  el.style.transform =
    side === 0
      ? `perspective(900px) translate3d(0, ${yShift.toFixed(1)}px, 0) rotateX(${tiltX.toFixed(
          1
        )}deg) scale(${scale.toFixed(3)})`
      : `perspective(900px) translate3d(${xShift.toFixed(1)}px, ${yShift.toFixed(
          1
        )}px, 0) rotateY(${tiltY.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
  el.style.filter = totalBlur > 0.08 ? `blur(${totalBlur.toFixed(2)}px)` : 'none';
  el.style.opacity = opacity.toFixed(3);
}

/**
 * Adegan pembuka interaktif pintu ungu brand MIG berbasis scroll-scrubbing:
 * Pengunjung memulai di depan pintu ganda ungu MIG yang tertutup rapat, lalu
 * menggeser/men-scroll ke bawah untuk membuka kedua daun pintu secara 3D
 * hingga menampilkan panggung padang rumput & rak gantungan baju MIG Apparel.
 */
export function PortalIntro({
  isActive,
  isReady,
  onComplete,
  children,
}: PortalIntroProps) {
  const gestureSurfaceRef = useRef<HTMLDivElement>(null);
  const portalLayerRef = useRef<HTMLDivElement>(null);
  const stageRevealRef = useRef<HTMLDivElement>(null);
  const interiorShadeRef = useRef<HTMLDivElement>(null);
  const leftHalfRef = useRef<HTMLDivElement>(null);
  const rightHalfRef = useRef<HTMLDivElement>(null);
  const leftDoorPanelRef = useRef<HTMLDivElement>(null);
  const rightDoorPanelRef = useRef<HTMLDivElement>(null);
  const seamShadowRef = useRef<HTMLDivElement>(null);
  const crackGlowRef = useRef<HTMLDivElement>(null);
  const uiHintTopRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const uiHintBottomRef = useRef<HTMLDivElement>(null);
  const skipBtnRef = useRef<HTMLButtonElement>(null);
  const leftCalloutRef = useRef<HTMLDivElement>(null);
  const rightCalloutRef = useRef<HTMLDivElement>(null);
  const doorwayTitleRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const hasCompletedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const targetProgressRef = useRef(0);
  const visualProgressRef = useRef(0);
  const velocityRef = useRef(0);
  const isTouchingRef = useRef(false);
  const lastTouchYRef = useRef(0);
  const lastTouchTimeRef = useRef(0);

  const finishIntro = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;
    onCompleteRef.current();
  }, []);

  // Kunci scroll dokumen utama (window.scrollY === 0) selama pintu pembuka aktif supaya navbar browser HP tidak menghilang/melompat
  useLayoutEffect(() => {
    if (!isActive) {
      if (window.scrollY > 0) {
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      }
      return;
    }

    const html = document.documentElement;
    const body = document.body;
    const prevHtml = {
      overflow: html.style.overflow,
      height: html.style.height,
      overscrollBehavior: html.style.overscrollBehavior,
      backgroundColor: html.style.backgroundColor,
    };
    const prevBody = {
      overflow: body.style.overflow,
      height: body.style.height,
      overscrollBehavior: body.style.overscrollBehavior,
      backgroundColor: body.style.backgroundColor,
    };

    if (window.scrollY > 0) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }

    html.style.overflow = 'hidden';
    html.style.height = '100%';
    html.style.overscrollBehavior = 'none';
    html.style.backgroundColor = '#18062c';

    body.style.overflow = 'hidden';
    body.style.height = '100%';
    body.style.overscrollBehavior = 'none';
    body.style.backgroundColor = '#18062c';

    return () => {
      html.style.overflow = prevHtml.overflow;
      html.style.height = prevHtml.height;
      html.style.overscrollBehavior = prevHtml.overscrollBehavior;
      html.style.backgroundColor = prevHtml.backgroundColor;

      body.style.overflow = prevBody.overflow;
      body.style.height = prevBody.height;
      body.style.overscrollBehavior = prevBody.overscrollBehavior;
      body.style.backgroundColor = prevBody.backgroundColor;
    };
  }, [isActive]);

  // Reset progress saat preloader masih menutup layar
  useEffect(() => {
    if (!isActive || isReady) return;
    targetProgressRef.current = 0;
    visualProgressRef.current = 0;
    velocityRef.current = 0;
  }, [isActive, isReady]);

  // Sinkronkan bukaan pintu 3D, cahaya celah, teks kedalaman & panggung bawah 60fps tanpa re-render React
  useEffect(() => {
    if (!isActive) return;

    hasCompletedRef.current = false;
    targetProgressRef.current = 0;
    visualProgressRef.current = 0;
    velocityRef.current = 0;
    isTouchingRef.current = false;

    let rafId = 0;
    let lastTimestamp = performance.now();

    const applyVisualFrame = (p: number) => {
      const portalLayer = portalLayerRef.current;
      const stageReveal = stageRevealRef.current;
      const interiorShade = interiorShadeRef.current;
      const leftHalf = leftHalfRef.current;
      const rightHalf = rightHalfRef.current;
      const leftDoorPanel = leftDoorPanelRef.current;
      const rightDoorPanel = rightDoorPanelRef.current;
      const seamShadow = seamShadowRef.current;
      const crackGlow = crackGlowRef.current;
      const hintTop = uiHintTopRef.current;
      const scrollHint = scrollHintRef.current;
      const hintBottom = uiHintBottomRef.current;
      const skipBtn = skipBtnRef.current;
      const leftCallout = leftCalloutRef.current;
      const rightCallout = rightCalloutRef.current;
      const doorwayTitle = doorwayTitleRef.current;
      const progressBar = progressBarRef.current;
      const isDesktop = window.innerWidth >= 768;

      // 1. Bukaan kedua daun pintu ungu dari tertutup penuh (p=0) -> terbuka penuh ke samping (p=0.88)
      // Kurva ease-out ringan agar celah cahaya dan produk langsung terlihat sejak awal geser
      const openMix = smoothstep(0.02, 0.88, p);
      const slideEase = 1 - Math.pow(1 - openMix, 1.35);
      const slidePct = slideEase * 106;
      const swingDeg = smoothstep(0.02, 0.72, p) * (isDesktop ? 22 : 16);
      const doorScale = 1 + 0.06 * openMix;

      if (leftHalf) {
        leftHalf.style.transform = `translate3d(-${slidePct.toFixed(3)}%, 0, 0)`;
      }
      if (rightHalf) {
        rightHalf.style.transform = `translate3d(${slidePct.toFixed(3)}%, 0, 0)`;
      }
      if (leftDoorPanel) {
        leftDoorPanel.style.transform = `perspective(1400px) rotateY(-${swingDeg.toFixed(
          2
        )}deg) scale(${doorScale.toFixed(4)})`;
      }
      if (rightDoorPanel) {
        rightDoorPanel.style.transform = `perspective(1400px) rotateY(${swingDeg.toFixed(
          2
        )}deg) scale(${doorScale.toFixed(4)})`;
      }

      // Garis pertemuan tengah saat pintu tertutup rapat -> memudar begitu celah terbuka
      if (seamShadow) {
        seamShadow.style.opacity = (1 - smoothstep(0.0, 0.06, p)).toFixed(3);
      }

      // Sinar hangat dari celah pintu saat baru mulai terbuka
      if (crackGlow) {
        const glowIn = smoothstep(0.01, 0.14, p);
        const glowOut = 1 - smoothstep(0.18, 0.48, p);
        crackGlow.style.opacity = (glowIn * glowOut * 0.92).toFixed(3);
      }

      // 2. Efek teks 3D berurutan muncul setelah celah pintu terbuka
      applySequentialDepthText(leftCallout, p, 0.08, 0.18, 0.44, -1, isDesktop ? -1 : 1, isDesktop);
      applySequentialDepthText(rightCallout, p, 0.26, 0.36, 0.64, 1, 1, isDesktop);
      applySequentialDepthText(doorwayTitle, p, 0.50, 0.60, 0.86, 0, -1, isDesktop);

      // 3. Fade-out badge atas, animasi scroll Lottie, & tombol Lewati
      const hintOpacity = 1 - smoothstep(0.03, 0.22, p);
      if (hintTop) {
        hintTop.style.opacity = hintOpacity.toFixed(3);
        hintTop.style.transform = `translate3d(0, ${(-14 * (1 - hintOpacity)).toFixed(1)}px, 0)`;
      }
      if (scrollHint) {
        scrollHint.style.opacity = hintOpacity.toFixed(3);
        scrollHint.style.transform = `translate3d(0, ${(-12 * (1 - hintOpacity)).toFixed(1)}px, 0)`;
      }
      const skipOpacity = 1 - smoothstep(0.84, 0.97, p);
      if (hintBottom) {
        hintBottom.style.opacity = skipOpacity.toFixed(3);
        hintBottom.style.transform = `translate3d(0, ${(14 * (1 - skipOpacity)).toFixed(1)}px, 0)`;
      }
      if (skipBtn) {
        skipBtn.style.pointerEvents = skipOpacity > 0.15 ? 'auto' : 'none';
        skipBtn.tabIndex = skipOpacity > 0.15 ? 0 : -1;
      }

      // 4. Progress hairline di dasar layar
      if (progressBar) {
        progressBar.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      // 5. Terangi panggung padang rumput segera saat celah terbuka & majukan perspektif menuju rak
      if (interiorShade) {
        const shadeAlpha = 0.62 * (1 - smoothstep(0.04, 0.34, p));
        interiorShade.style.opacity = shadeAlpha.toFixed(3);
      }

      if (stageReveal) {
        const revealMix = smoothstep(0.06, 0.94, p);
        const scale = 0.93 + 0.07 * revealMix;
        stageReveal.style.transform = `scale(${scale.toFixed(4)})`;
      }

      if (portalLayer) {
        const layerFade = 1 - smoothstep(0.92, 0.995, p);
        portalLayer.style.opacity = layerFade.toFixed(3);
      }
    };

    const getVirtualScrollDistance = () =>
      window.innerWidth < 768
        ? Math.max(720, window.innerHeight * 0.95)
        : Math.max(880, window.innerHeight * 1.22);

    const handleWheel = (e: WheelEvent) => {
      if (!isReady) return;
      e.preventDefault();
      velocityRef.current = 0;

      let deltaPx = e.deltaY;
      if (e.deltaMode === 1) deltaPx *= 32;
      else if (e.deltaMode === 2) deltaPx *= window.innerHeight;

      const deltaP = deltaPx / getVirtualScrollDistance();
      targetProgressRef.current = clamp01(targetProgressRef.current + deltaP);
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (!isReady || e.touches.length === 0) return;
      isTouchingRef.current = true;
      velocityRef.current = 0;
      lastTouchYRef.current = e.touches[0].clientY;
      lastTouchTimeRef.current = performance.now();
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isReady || e.touches.length === 0) return;
      // Cegah native compositor scroll agar Chrome/Safari HP tidak menyembunyikan navbar bawaan browser
      if (e.cancelable) e.preventDefault();

      const now = performance.now();
      const y = e.touches[0].clientY;
      const dy = lastTouchYRef.current - y;
      const dt = Math.max(4, now - lastTouchTimeRef.current);

      const deltaP = dy / getVirtualScrollDistance();
      targetProgressRef.current = clamp01(targetProgressRef.current + deltaP);

      const instantVelocity = deltaP / dt;
      velocityRef.current = velocityRef.current * 0.45 + instantVelocity * 0.55;

      lastTouchYRef.current = y;
      lastTouchTimeRef.current = now;
    };

    const handleTouchEnd = () => {
      isTouchingRef.current = false;
      if (performance.now() - lastTouchTimeRef.current > 90) {
        velocityRef.current = 0;
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isReady) return;
      velocityRef.current = 0;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        targetProgressRef.current = clamp01(targetProgressRef.current + 0.12);
      } else if (e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        targetProgressRef.current = clamp01(targetProgressRef.current + 0.25);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        targetProgressRef.current = clamp01(targetProgressRef.current - 0.12);
      } else if (e.key === 'PageUp') {
        e.preventDefault();
        targetProgressRef.current = clamp01(targetProgressRef.current - 0.25);
      } else if (e.key === 'End') {
        e.preventDefault();
        targetProgressRef.current = 1;
      } else if (e.key === 'Home') {
        e.preventDefault();
        targetProgressRef.current = 0;
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(64, Math.max(8, now - lastTimestamp));
      lastTimestamp = now;

      if (isReady && !isTouchingRef.current && Math.abs(velocityRef.current) > 0.00001) {
        const nextTarget = clamp01(targetProgressRef.current + velocityRef.current * dt);
        targetProgressRef.current = nextTarget;
        velocityRef.current *= Math.exp(-dt * 0.006);
        if (nextTarget <= 0 || nextTarget >= 1) {
          velocityRef.current = 0;
        }
      }

      const raw = targetProgressRef.current;
      const cur = visualProgressRef.current;
      const lerpAlpha = 1 - Math.exp(-dt * 0.014);
      const next = Math.abs(raw - cur) < 0.0005 ? raw : cur + (raw - cur) * lerpAlpha;

      visualProgressRef.current = next;
      applyVisualFrame(next);

      if (raw >= LOCK_RAW_THRESHOLD && next >= LOCK_VISUAL_THRESHOLD) {
        finishIntro();
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    const surfaceEl = gestureSurfaceRef.current;
    surfaceEl?.addEventListener('wheel', handleWheel, { passive: false });
    surfaceEl?.addEventListener('touchstart', handleTouchStart, { passive: true });
    surfaceEl?.addEventListener('touchmove', handleTouchMove, { passive: false });
    surfaceEl?.addEventListener('touchend', handleTouchEnd, { passive: true });
    surfaceEl?.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    applyVisualFrame(0);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      surfaceEl?.removeEventListener('wheel', handleWheel);
      surfaceEl?.removeEventListener('touchstart', handleTouchStart);
      surfaceEl?.removeEventListener('touchmove', handleTouchMove);
      surfaceEl?.removeEventListener('touchend', handleTouchEnd);
      surfaceEl?.removeEventListener('touchcancel', handleTouchEnd);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isActive, isReady, finishIntro]);

  if (!isActive) {
    return <>{children}</>;
  }

  return (
    <>
      {/* Panggung MIG Apparel siap di lapisan bawah (memaju & menerang saat pintu terbuka) */}
      <div
        ref={stageRevealRef}
        className="fixed inset-0 z-0 overflow-hidden bg-[#64a2d3] will-change-transform origin-center"
        style={{ transform: 'scale(0.93)' }}
      >
        {children}
      </div>

      {/* Tirai pencahayaan ambang pintu di atas panggung bawah */}
      <div
        ref={interiorShadeRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 bg-[#120422] will-change-[opacity]"
        style={{ opacity: 0.72 }}
      />

      {/* Lapisan Pintu Ganda Ungu MIG (tertutup rapat di awal -> terbuka 3D saat scroll) */}
      <div
        ref={portalLayerRef}
        className="pointer-events-none fixed inset-0 z-40 overflow-hidden select-none will-change-[opacity]"
      >
        {/* Sinar hangat celah tengah ketika pintu baru mulai terbuka */}
        <div
          ref={crackGlowRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-24 md:w-36 bg-gradient-to-r from-transparent via-amber-100/90 to-transparent blur-xl will-change-[opacity]"
        />

        {/* Pintu Kiri + Dinding Arsitektural Desktop */}
        <div
          ref={leftHalfRef}
          className="absolute inset-y-0 left-0 w-1/2 flex justify-end overflow-visible will-change-transform"
        >
          {/* Dinding & kusen ungu gelap MIG khusus desktop agar tangan tidak menggantung terpotong */}
          <div
            aria-hidden="true"
            className="hidden md:flex flex-1 h-full relative bg-gradient-to-b from-[#17052b] via-[#270948] to-[#130323] shadow-[inset_-18px_0_32px_rgba(0,0,0,0.45)]"
          >
            <div className="absolute inset-y-8 inset-x-8 rounded-2xl border border-white/[0.06] bg-white/[0.015]" />
            <div className="absolute inset-y-0 right-0 w-3 bg-gradient-to-r from-[#21073c] via-[#531a8d] to-[#18052c] shadow-[inset_1px_0_0_rgba(255,255,255,0.12)]" />
          </div>

          <div
            ref={leftDoorPanelRef}
            className="relative w-full md:w-[clamp(200px,28dvh,275px)] h-full shrink-0 overflow-hidden origin-left will-change-transform shadow-[18px_0_48px_rgba(12,3,24,0.65)]"
          >
            <img
              src="/intro/door-left.webp"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover object-center pointer-events-none select-none"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-1.5 bg-gradient-to-l from-black/45 to-transparent"
            />
          </div>
        </div>

        {/* Pintu Kanan + Dinding Arsitektural Desktop */}
        <div
          ref={rightHalfRef}
          className="absolute inset-y-0 right-0 w-1/2 flex justify-start overflow-visible will-change-transform"
        >
          <div
            ref={rightDoorPanelRef}
            className="relative w-full md:w-[clamp(200px,28dvh,275px)] h-full shrink-0 overflow-hidden origin-right will-change-transform shadow-[-18px_0_48px_rgba(12,3,24,0.65)]"
          >
            <img
              src="/intro/door-right.webp"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover object-center pointer-events-none select-none"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1.5 bg-gradient-to-r from-black/45 to-transparent"
            />
          </div>

          <div
            aria-hidden="true"
            className="hidden md:flex flex-1 h-full relative bg-gradient-to-b from-[#17052b] via-[#270948] to-[#130323] shadow-[inset_18px_0_32px_rgba(0,0,0,0.45)]"
          >
            <div className="absolute inset-y-8 inset-x-8 rounded-2xl border border-white/[0.06] bg-white/[0.015]" />
            <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-l from-[#21073c] via-[#531a8d] to-[#18052c] shadow-[inset_-1px_0_0_rgba(255,255,255,0.12)]" />
          </div>
        </div>

        {/* Garis pertemuan tengah saat kedua daun pintu tertutup rapat */}
        <div
          ref={seamShadowRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] bg-black/55 blur-[0.5px] will-change-[opacity]"
        />

        {/* Vignette tipis atas-bawah agar badge identitas & teks 3D terbaca tajam */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/45 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/55 to-transparent"
        />

        {/* Teks 3D Samping Mengapit Gerbang Saat Pintu Mulai Terbuka */}
        <div
          ref={leftCalloutRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute left-5 md:left-[7%] lg:left-[10%] top-[73%] md:top-[28%] z-[6] flex flex-col text-left origin-left md:origin-center will-change-[transform,opacity,filter]"
        >
          <span className="font-serif italic text-[22px] sm:text-[26px] md:text-3xl xl:text-4xl leading-tight text-[#FFF7E8] drop-shadow-[0_3px_18px_rgba(0,0,0,0.88)]">
            Sambut
          </span>
          <span className="font-sans font-black text-[19px] sm:text-[22px] md:text-2xl xl:text-3xl tracking-[0.06em] text-white drop-shadow-[0_4px_22px_rgba(0,0,0,0.92)]">
            RAMADAN
          </span>
        </div>

        <div
          ref={rightCalloutRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute right-5 md:right-[7%] lg:right-[10%] top-[73%] md:top-[52%] z-[6] flex flex-col text-right origin-right md:origin-center will-change-[transform,opacity,filter]"
        >
          <span className="font-serif italic text-[22px] sm:text-[26px] md:text-3xl xl:text-4xl leading-tight text-[#FFF7E8] drop-shadow-[0_3px_18px_rgba(0,0,0,0.88)]">
            Koleksi
          </span>
          <span className="font-sans font-black text-[19px] sm:text-[22px] md:text-2xl xl:text-3xl tracking-[0.06em] text-white drop-shadow-[0_4px_22px_rgba(0,0,0,0.92)]">
            LEBARAN
          </span>
        </div>

        {/* Teks Sinematik di Atas Celah Pintu Sebelum Masuk ke Rak */}
        <div className="pointer-events-none absolute inset-x-0 top-[21%] md:top-[8%] z-[6] flex justify-center px-5">
          <div
            ref={doorwayTitleRef}
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="flex flex-col items-center text-center origin-center will-change-[transform,opacity,filter]"
          >
            <span className="font-serif italic text-[20px] sm:text-[24px] md:text-[28px] leading-snug text-[#FFF3DB] drop-shadow-[0_3px_18px_rgba(0,0,0,0.9)]">
              Selamat Datang di
            </span>
            <span className="font-sans font-black text-[24px] sm:text-[28px] md:text-[34px] tracking-[0.12em] text-white leading-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)]">
              MIG APPAREL
            </span>
            <span className="mt-1 text-[10.5px] sm:text-[11.5px] font-semibold tracking-[0.22em] uppercase text-amber-100/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
              Katalog Interaktif Edisi Lebaran
            </span>
          </div>
        </div>

        {/* Identitas atas minimal (memudar halus saat mulai scroll) */}
        <div className="pointer-events-none absolute inset-x-0 top-5 md:top-7 z-10 flex justify-center px-4">
          <div
            ref={uiHintTopRef}
            className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#1a0630]/75 backdrop-blur-md border border-white/20 shadow-sm will-change-[transform,opacity]"
          >
            <img
              src="/logo.svg"
              alt="MIG Apparel"
              className="w-6 h-6 rounded-full object-cover border border-white/25 shrink-0"
            />
            <span className="text-[12.5px] sm:text-[13px] font-semibold tracking-tight text-white/95 whitespace-nowrap">
              MIG Apparel · Edisi Ramadan
            </span>
          </div>
        </div>

        {/* Animasi Lottie Panah Scroll di Bagian Atas Tengah Pintu + Teks "Scroll" */}
        <div className="pointer-events-none absolute inset-x-0 top-[15%] md:top-[15%] z-10 flex justify-center px-4">
          <div
            ref={scrollHintRef}
            aria-hidden="true"
            className="flex flex-col items-center gap-1 text-white drop-shadow-[0_3px_14px_rgba(0,0,0,0.92)] will-change-[transform,opacity]"
          >
            <LottieScrollHint
              isReady={isReady}
              className="w-[56px] h-[56px] sm:w-[62px] sm:h-[62px] pointer-events-none"
            />
            <span className="text-[11px] sm:text-[11.5px] font-semibold tracking-[0.26em] uppercase text-white/95">
              Scroll
            </span>
          </div>
        </div>

        {/* Garis tipis penanda progres bukaan pintu di dasar layar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/15"
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-amber-200/90 will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>

      {/* Permukaan Gestur Tanpa Overflow Vertikal: menjaga navbar browser HP tetap diam saat diusap */}
      <div
        ref={gestureSurfaceRef}
        data-portal-scroll="true"
        tabIndex={0}
        aria-label="Geser atau scroll ke bawah untuk membuka pintu katalog MIG Apparel"
        style={{ touchAction: 'none' }}
        className="fixed inset-0 z-[45] select-none focus:outline-none"
      />

      {/* Tombol Lewati berada di atas permukaan gestur (z-50) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-6 md:bottom-8 z-50 flex justify-center px-4">
        <div
          ref={uiHintBottomRef}
          className="flex items-center justify-center will-change-[transform,opacity]"
        >
          <button
            ref={skipBtnRef}
            type="button"
            data-portal-skip="true"
            onClick={finishIntro}
            className="pointer-events-auto press inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-[#1a0630]/75 hover:bg-[#1a0630]/90 backdrop-blur-md border border-white/25 text-white text-[12.5px] sm:text-[13px] font-semibold whitespace-nowrap cursor-pointer shadow-sm"
          >
            <span>Lewati</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>
      </div>
    </>
  );
}
