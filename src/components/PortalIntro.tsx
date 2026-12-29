'use client';

import React, { useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';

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
  const trackRef = useRef<HTMLDivElement>(null);
  const portalLayerRef = useRef<HTMLDivElement>(null);
  const stageRevealRef = useRef<HTMLDivElement>(null);
  const uiHintTopRef = useRef<HTMLDivElement>(null);
  const uiHintBottomRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const hasCompletedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const targetProgressRef = useRef(0);
  const visualProgressRef = useRef(0);
  const lastIssuedTimeRef = useRef(-1);
  const pendingSeekTimeRef = useRef<number | null>(null);
  const isPrimedRef = useRef(false);

  const finishIntro = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;
    onCompleteRef.current();
  }, []);

  // Reset scroll ke 0 tepat pada frame penguncian agar tinggi spacer runtuh tanpa lompatan visual
  useLayoutEffect(() => {
    if (!isActive) {
      if (window.scrollY > 0) {
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      }
    }
  }, [isActive]);

  // Kunci scroll saat preloader masih menutup layar supaya posisi awal tetap tepat di frame 0
  useEffect(() => {
    if (!isActive || isReady) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevOverflow;
    };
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
    lastIssuedTimeRef.current = -1;
    pendingSeekTimeRef.current = null;

    let rafId = 0;
    let lastTimestamp = performance.now();

    const applyVisualFrame = (p: number) => {
      const video = videoRef.current;
      const portalLayer = portalLayerRef.current;
      const stageReveal = stageRevealRef.current;
      const hintTop = uiHintTopRef.current;
      const hintBottom = uiHintBottomRef.current;
      const progressBar = progressBarRef.current;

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
          const isDesktop = window.innerWidth >= 768;
          video.style.objectPosition = isDesktop
            ? `50% ${(50 - 8 * panMix).toFixed(2)}%`
            : `${(50 + 12 * panMix).toFixed(2)}% 50%`;
        }
      }

      // 2. Fade-out petunjuk overlay awal setelah mulai masuk pintu (p: 0.04 .. 0.26)
      const hintOpacity = 1 - smoothstep(0.04, 0.26, p);
      if (hintTop) {
        hintTop.style.opacity = hintOpacity.toFixed(3);
        hintTop.style.transform = `translate3d(0, ${(-14 * (1 - hintOpacity)).toFixed(1)}px, 0)`;
      }
      if (hintBottom) {
        hintBottom.style.opacity = hintOpacity.toFixed(3);
        hintBottom.style.transform = `translate3d(0, ${(16 * (1 - hintOpacity)).toFixed(1)}px, 0)`;
        hintBottom.style.pointerEvents = hintOpacity > 0.15 ? 'auto' : 'none';
      }

      // 3. Progress hairline di tepi bawah selama menelusuri gerbang
      if (progressBar) {
        progressBar.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      // 4. Crossfade lapisan video ke panggung padang rumput + rak baju MIG Apparel di ujung scroll
      const fadeOut = 1 - smoothstep(CROSSFADE_START, CROSSFADE_END, p);
      if (portalLayer) {
        portalLayer.style.opacity = fadeOut.toFixed(3);
        portalLayer.style.pointerEvents = fadeOut > 0.05 ? 'auto' : 'none';
      }

      if (stageReveal) {
        const revealMix = smoothstep(CROSSFADE_START - 0.04, CROSSFADE_END, p);
        const scale = 0.985 + 0.015 * revealMix;
        stageReveal.style.transform = `scale(${scale.toFixed(4)})`;
      }
    };

    const readScrollTarget = () => {
      if (!isReady) {
        targetProgressRef.current = 0;
        return;
      }
      const track = trackRef.current;
      if (!track) return;
      const maxScroll = Math.max(1, track.getBoundingClientRect().height - window.innerHeight);
      targetProgressRef.current = clamp01(window.scrollY / maxScroll);
    };

    const tick = (now: number) => {
      const dt = Math.min(64, Math.max(8, now - lastTimestamp));
      lastTimestamp = now;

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
    videoEl?.addEventListener('seeked', handleSeeked);
    videoEl?.addEventListener('loadeddata', handleLoadedData);

    readScrollTarget();
    applyVisualFrame(0);

    window.addEventListener('scroll', readScrollTarget, { passive: true });
    window.addEventListener('resize', readScrollTarget, { passive: true });
    window.addEventListener('touchstart', primeVideoDecoder, { passive: true, once: true });
    window.addEventListener('wheel', primeVideoDecoder, { passive: true, once: true });

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      videoEl?.removeEventListener('seeked', handleSeeked);
      videoEl?.removeEventListener('loadeddata', handleLoadedData);
      window.removeEventListener('scroll', readScrollTarget);
      window.removeEventListener('resize', readScrollTarget);
      window.removeEventListener('touchstart', primeVideoDecoder);
      window.removeEventListener('wheel', primeVideoDecoder);
    };
  }, [isActive, isReady, isPortraitAsset, finishIntro, primeVideoDecoder]);

  if (!isActive) {
    return <>{children}</>;
  }

  return (
    <div ref={trackRef} className="relative w-full h-[260svh]">
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        {/* Panggung MIG Apparel siap di lapisan bawah (terungkap saat pintu terbuka penuh) */}
        <div
          ref={stageRevealRef}
          className="relative w-full h-full will-change-transform origin-center"
          style={{ transform: 'scale(0.985)' }}
        >
          {children}
        </div>

        {/* Lapisan Portal Video Interaktif (Scroll-Scrubbing) */}
        <div
          ref={portalLayerRef}
          className="absolute inset-0 z-40 bg-[#050811] select-none will-change-[opacity]"
        >
          {/* Poster Frame 0 di bawah video agar selalu tajam sejak milidetik pertama */}
          {posterSrc && (
            <img
              src={posterSrc}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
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

          {/* Vignette tipis atas-bawah agar label editorial terbaca tanpa menyentuh pintu tengah */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/55 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/65 to-transparent"
          />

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

          {/* Petunjuk Scroll + Tombol Lewati (memudar saat mulai masuk) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-6 md:bottom-8 z-10 flex justify-center px-4">
            <div
              ref={uiHintBottomRef}
              className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 will-change-[transform,opacity]"
            >
              <div className="pointer-events-none inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-white shadow-sm">
                <ChevronDown className="w-4 h-4 text-amber-200 animate-bounce shrink-0" />
                <span className="text-[12.5px] sm:text-[13px] font-medium whitespace-nowrap">
                  Scroll ke bawah untuk masuk
                </span>
              </div>

              <button
                type="button"
                onClick={finishIntro}
                className="press inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-[12.5px] sm:text-[13px] font-semibold whitespace-nowrap cursor-pointer shadow-sm"
              >
                <span>Lewati</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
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
      </div>
    </div>
  );
}
