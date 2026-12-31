'use client';

import React, { useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { ArrowRight } from 'lucide-react';
import { LottieScrollHint } from '@/components/LottieScrollHint';

interface PortalIntroProps {
  /** True selama adegan pintu gerbang aktif sebelum mengunci di rak */
  isActive: boolean;
  /** True setelah aset katalog & portal siap ditampilkan (preloader selesai) */
  isReady: boolean;
  /** URL video (Blob URL hasil preload atau path statis fallback) */
  videoSrc: string;
  /** Gambar poster frame awal agar bebas kedip hitam sebelum frame video ter-decode */
  posterSrc: string;
  /** True jika memakai aset native portrait 9:16 khusus layar HP */
  isPortraitAsset?: boolean;
  /** Dipanggil sekali saat scroll menembus pintu penuh atau tombol Lewati ditekan */
  onComplete: () => void;
  children: React.ReactNode;
}

const ACTIVE_VIDEO_END_SECONDS = 3.92;
const CROSSFADE_START = 0.87;
const CROSSFADE_END = 0.985;
const PAN_START = 0.72;
const PAN_END = 0.9;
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
 * - Bila `enterStart > 0`, teks muncul dari kejauhan (sedikit kecil & buram),
 *   menjadi tajam saat memasuki fokus kamera, lalu membesar ke arah kamera &
 *   kembali buram (depth-of-field) sebelum melewati layar.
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

  // Fase masuk dari jauh menuju bidang fokus (untuk teks ke-2 dan ke-3)
  let enterScaleOffset = 0;
  let enterBlur = 0;
  let enterOpacity = 1;
  if (focusStart > enterStart && progress < focusStart) {
    const enterT = smoothstep(enterStart, focusStart, progress);
    enterScaleOffset = -0.22 * (1 - enterT);
    enterBlur = 5.5 * (1 - enterT);
    enterOpacity = enterT;
  }

  // Fase melintas mendekati lensa lalu keluar ke pinggir / atas layar
  const passStart = focusStart;
  const passT = progress <= passStart ? 0 : clamp01((progress - passStart) / Math.max(0.01, exitEnd - passStart));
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
 * Adegan pembuka interaktif berbasis scroll-scrubbing:
 * Pengunjung memulai dari ruang gerbang malam Ramadan dengan dua lentera hangat,
 * lalu men-scroll ke bawah untuk maju menembus pintu kayu menuju dunia padang rumput
 * dan langsung mengunci mulus pada panggung rak MIG Apparel.
 */
export function PortalIntro({
  isActive,
  isReady,
  videoSrc,
  posterSrc,
  isPortraitAsset = false,
  onComplete,
  children,
}: PortalIntroProps) {
  const gestureSurfaceRef = useRef<HTMLDivElement>(null);
  const portalLayerRef = useRef<HTMLDivElement>(null);
  const stageRevealRef = useRef<HTMLDivElement>(null);
  const uiHintTopRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const uiHintBottomRef = useRef<HTMLDivElement>(null);
  const skipBtnRef = useRef<HTMLButtonElement>(null);
  const leftCalloutRef = useRef<HTMLDivElement>(null);
  const rightCalloutRef = useRef<HTMLDivElement>(null);
  const doorwayTitleRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const hasCompletedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const targetProgressRef = useRef(0);
  const visualProgressRef = useRef(0);
  const velocityRef = useRef(0);
  const isTouchingRef = useRef(false);
  const lastTouchYRef = useRef(0);
  const lastTouchTimeRef = useRef(0);
  const lastIssuedTimeRef = useRef(-1);
  const pendingSeekTimeRef = useRef<number | null>(null);
  const isPrimedRef = useRef(false);

  const finishIntro = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;
    onCompleteRef.current();
  }, []);

  // Kunci scroll dokumen utama (window.scrollY === 0) selama portal aktif supaya navbar bawaan browser HP tidak menghilang/melompat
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
    html.style.backgroundColor = '#050811';

    body.style.overflow = 'hidden';
    body.style.height = '100%';
    body.style.overscrollBehavior = 'none';
    body.style.backgroundColor = '#050811';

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

  // Pancing decoder video di iOS/Android pada sentuhan pertama bila belum siap seek
  const primeVideoDecoder = useCallback(() => {
    if (isPrimedRef.current) return;
    const video = videoRef.current;
    if (!video) return;
    isPrimedRef.current = true;

    if (video.readyState >= 2) return;
    try {
      video.muted = true;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            video.pause();
          })
          .catch(() => {
            // Abaikan jika browser menolak play terprogram; loadeddata tetap menangani seek
          });
      }
    } catch {
      // Abaikan
    }
  }, []);

  // Sinkronkan frame video, posisi object-position (HP <-> Desktop), crossfade & reveal 60fps tanpa re-render React
  useEffect(() => {
    if (!isActive) return;

    hasCompletedRef.current = false;
    targetProgressRef.current = 0;
    visualProgressRef.current = 0;
    velocityRef.current = 0;
    isTouchingRef.current = false;
    lastIssuedTimeRef.current = -1;
    pendingSeekTimeRef.current = null;

    let rafId = 0;
    let lastTimestamp = performance.now();

    const applyVisualFrame = (p: number) => {
      const video = videoRef.current;
      const portalLayer = portalLayerRef.current;
      const stageReveal = stageRevealRef.current;
      const hintTop = uiHintTopRef.current;
      const scrollHint = scrollHintRef.current;
      const hintBottom = uiHintBottomRef.current;
      const skipBtn = skipBtnRef.current;
      const leftCallout = leftCalloutRef.current;
      const rightCallout = rightCalloutRef.current;
      const doorwayTitle = doorwayTitleRef.current;
      const progressBar = progressBarRef.current;
      const isDesktop = window.innerWidth >= 768;

      // 1. Seek video halus ke timestamp sesuai progress scroll (0 .. 0.90 -> 0 .. 3.92s)
      if (video && video.readyState >= 1) {
        const videoEnd =
          video.duration && Number.isFinite(video.duration)
            ? Math.min(ACTIVE_VIDEO_END_SECONDS, Math.max(0.1, video.duration - 0.05))
            : ACTIVE_VIDEO_END_SECONDS;
        const travelProgress = clamp01(p / PAN_END);
        const desiredTime = travelProgress * videoEnd;

        if (Math.abs(desiredTime - lastIssuedTimeRef.current) > 0.008) {
          if (!video.seeking) {
            lastIssuedTimeRef.current = desiredTime;
            pendingSeekTimeRef.current = null;
            video.currentTime = desiredTime;
          } else {
            pendingSeekTimeRef.current = desiredTime;
          }
        }

        // Selaraskan titik fokus: aset portrait HP sudah terpusat ke frame akhir HP; desktop bergeser halus 50% -> 42% vertikal
        const panMix = smoothstep(PAN_START, PAN_END, p);
        if (isPortraitAsset) {
          video.style.objectPosition = '50% 50%';
        } else {
          video.style.objectPosition = isDesktop
            ? `50% ${(50 - 8 * panMix).toFixed(2)}%`
            : `${(50 + 12 * panMix).toFixed(2)}% 50%`;
        }
      }

      // 2. Efek teks 3D bergantian satu per satu: kiri lebih dulu (di HP di kiri bawah) -> kanan -> ucapan selamat datang di atas pintu
      applySequentialDepthText(leftCallout, p, 0, 0, 0.35, -1, isDesktop ? -1 : 1, isDesktop);
      applySequentialDepthText(rightCallout, p, 0.16, 0.28, 0.56, 1, 1, isDesktop);
      applySequentialDepthText(doorwayTitle, p, 0.42, 0.54, 0.81, 0, -1, isDesktop);

      // 3. Fade-out petunjuk overlay awal & animasi scroll di atas pintu setelah mulai masuk (p: 0.04 .. 0.26)
      const hintOpacity = 1 - smoothstep(0.04, 0.26, p);
      if (hintTop) {
        hintTop.style.opacity = hintOpacity.toFixed(3);
        hintTop.style.transform = `translate3d(0, ${(-14 * (1 - hintOpacity)).toFixed(1)}px, 0)`;
      }
      if (scrollHint) {
        scrollHint.style.opacity = hintOpacity.toFixed(3);
        scrollHint.style.transform = `translate3d(0, ${(-10 * (1 - hintOpacity)).toFixed(1)}px, 0)`;
      }
      if (hintBottom) {
        hintBottom.style.opacity = hintOpacity.toFixed(3);
        hintBottom.style.transform = `translate3d(0, ${(16 * (1 - hintOpacity)).toFixed(1)}px, 0)`;
      }
      if (skipBtn) {
        skipBtn.style.pointerEvents = hintOpacity > 0.15 ? 'auto' : 'none';
        skipBtn.tabIndex = hintOpacity > 0.15 ? 0 : -1;
      }

      // 4. Progress hairline di tepi bawah selama menelusuri gerbang
      if (progressBar) {
        progressBar.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      // 5. Crossfade lapisan video ke panggung padang rumput + rak baju MIG Apparel di ujung scroll
      const fadeOut = 1 - smoothstep(CROSSFADE_START, CROSSFADE_END, p);
      if (portalLayer) {
        portalLayer.style.opacity = fadeOut.toFixed(3);
      }

      if (stageReveal) {
        const revealMix = smoothstep(CROSSFADE_START - 0.04, CROSSFADE_END, p);
        const scale = 0.985 + 0.015 * revealMix;
        stageReveal.style.transform = `scale(${scale.toFixed(4)})`;
      }
    };

    const getVirtualScrollDistance = () => Math.max(920, window.innerHeight * 1.45);

    const handleWheel = (e: WheelEvent) => {
      if (!isReady) return;
      e.preventDefault();
      primeVideoDecoder();
      velocityRef.current = 0;

      let deltaPx = e.deltaY;
      if (e.deltaMode === 1) deltaPx *= 32;
      else if (e.deltaMode === 2) deltaPx *= window.innerHeight;

      const deltaP = deltaPx / getVirtualScrollDistance();
      targetProgressRef.current = clamp01(targetProgressRef.current + deltaP);
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (!isReady || e.touches.length === 0) return;
      primeVideoDecoder();
      isTouchingRef.current = true;
      velocityRef.current = 0;
      lastTouchYRef.current = e.touches[0].clientY;
      lastTouchTimeRef.current = performance.now();
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isReady || e.touches.length === 0) return;
      // Penting: cegah native compositor scroll agar Chrome/Safari HP tidak menyembunyikan navbar bawaan browser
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

      // Teruskan momentum inersia halus setelah jari dilepas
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

    const handleSeeked = () => {
      const video = videoRef.current;
      if (!video || pendingSeekTimeRef.current === null) return;
      const queued = pendingSeekTimeRef.current;
      pendingSeekTimeRef.current = null;
      lastIssuedTimeRef.current = queued;
      video.currentTime = queued;
    };

    const handleLoadedData = () => {
      applyVisualFrame(visualProgressRef.current);
    };

    const videoEl = videoRef.current;
    const surfaceEl = gestureSurfaceRef.current;
    videoEl?.addEventListener('seeked', handleSeeked);
    videoEl?.addEventListener('loadeddata', handleLoadedData);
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
      videoEl?.removeEventListener('seeked', handleSeeked);
      videoEl?.removeEventListener('loadeddata', handleLoadedData);
      surfaceEl?.removeEventListener('wheel', handleWheel);
      surfaceEl?.removeEventListener('touchstart', handleTouchStart);
      surfaceEl?.removeEventListener('touchmove', handleTouchMove);
      surfaceEl?.removeEventListener('touchend', handleTouchEnd);
      surfaceEl?.removeEventListener('touchcancel', handleTouchEnd);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isActive, isReady, isPortraitAsset, finishIntro, primeVideoDecoder]);

  if (!isActive) {
    return <>{children}</>;
  }

  return (
    <>
      {/* Panggung MIG Apparel siap di lapisan bawah */}
      <div
        ref={stageRevealRef}
        className="fixed inset-0 z-0 overflow-hidden bg-[#64a2d3] will-change-transform origin-center"
        style={{ transform: 'scale(0.985)' }}
      >
        {children}
      </div>

      {/* Lapisan Visual Portal (pointer-events-none agar sentuhan/scroll langsung masuk ke kontainer scroll internal) */}
      <div
        ref={portalLayerRef}
        className="pointer-events-none fixed inset-0 z-40 overflow-hidden bg-[#050811] select-none will-change-[opacity]"
      >
        <div className="absolute inset-0 overflow-hidden">
          {/* Poster Frame 0 di bawah video agar selalu tajam sejak milidetik pertama */}
          {posterSrc && (
            <img
              src={posterSrc}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover object-center pointer-events-none select-none"
            />
          )}

          {videoSrc && (
            <video
              ref={videoRef}
              src={videoSrc}
              poster={posterSrc || undefined}
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
              disableRemotePlayback
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
            />
          )}
        </div>

          {/* Vignette tipis atas-bawah agar label editorial terbaca tanpa menyentuh pintu tengah */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/55 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/65 to-transparent"
          />

          {/* Teks 3D Samping Mengapit Gerbang (Di HP kiri bawah, di desktop kiri agak atas -> kanan agak bawah) */}
          <div
            ref={leftCalloutRef}
            aria-hidden="true"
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

          {/* Teks Sinematik di Atas Pintu Gerbang (Muncul setelah kedua sisi melintas, tepat sebelum masuk ke rak) */}
          <div className="pointer-events-none absolute inset-x-0 top-[21%] md:top-[4%] z-[6] flex justify-center px-5">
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
              className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/15 shadow-sm will-change-[transform,opacity]"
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

          {/* Animasi Lottie Panah Scroll di Atas Pintu + Teks "Scroll" di Bawahnya */}
          <div className="pointer-events-none absolute inset-x-0 top-[24.5%] md:top-[16.5%] z-10 flex justify-center px-4">
            <div
              ref={scrollHintRef}
              aria-hidden="true"
              className="flex flex-col items-center gap-1 text-white/95 drop-shadow-[0_3px_14px_rgba(0,0,0,0.92)] will-change-[transform,opacity]"
            >
              <LottieScrollHint
                isReady={isReady}
                className="w-[56px] h-[56px] sm:w-[62px] sm:h-[62px] pointer-events-none"
              />
              <span className="text-[11px] sm:text-[11.5px] font-semibold tracking-[0.26em] uppercase text-white/90">
                Scroll
              </span>
            </div>
          </div>

          {/* Garis tipis penanda progres scroll di dasar layar */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/15"
          >
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-amber-200/85 will-change-transform"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
      </div>

      {/* Permukaan Gestur Tanpa Overflow Vertikal: menangkap wheel & touch (touch-action: none) agar browser HP tidak memicu mode fullscreen/hilangkan navbar */}
      <div
        ref={gestureSurfaceRef}
        data-portal-scroll="true"
        tabIndex={0}
        aria-label="Geser atau scroll ke bawah untuk masuk ke katalog MIG Apparel"
        style={{ touchAction: 'none' }}
        className="fixed inset-0 z-[45] select-none focus:outline-none"
      />

      {/* Tombol Lewati berada di atas kontainer scroll (z-50) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-6 md:bottom-8 z-50 flex justify-center px-4">
        <div
          ref={uiHintBottomRef}
          className="flex items-center justify-center will-change-[transform,opacity]"
        >
          <button
            ref={skipBtnRef}
            type="button"
            onClick={finishIntro}
            className="pointer-events-auto press inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-black/45 hover:bg-black/60 backdrop-blur-md border border-white/25 text-white text-[12.5px] sm:text-[13px] font-semibold whitespace-nowrap cursor-pointer shadow-sm"
          >
            <span>Lewati</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>
      </div>
    </>
  );
}
