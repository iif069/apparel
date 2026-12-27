'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { ArrowRight, Zap } from 'lucide-react';
import { GarmentItem, CategoryData, CustomPhotoData, CategoryId } from '@/types';
import { STORE_CONFIG, getWhatsAppUrl } from '@/config/store';
import { HangerHookSVG } from './HangerHookSVG';
import { GarmentSVG } from './GarmentSVG';
import { WhatsAppIcon } from './WhatsAppIcon';
import { WindBreezeOverlay } from './WindBreezeOverlay';
import { NightAtmosphereOverlay } from './NightAtmosphereOverlay';
import { trackWhatsAppClick } from '@/lib/analytics';

interface HangerRackProps {
  categoryData: CategoryData;
  categories?: { id: CategoryId; tabLabel: string }[];
  currentCategory?: CategoryId;
  onSelectCategory?: (id: CategoryId) => void;
  activeSubCategory?: string;
  onSelectSubCategory?: (subId: string) => void;
  transitionPhase?: 'idle' | 'exiting' | 'entering';
  transitionDirection?: 'forward' | 'backward';
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  onOpenDetail: (index: number) => void;
  customPhotos: Record<string, CustomPhotoData>;
  isFlashActive?: boolean;
  onToggleFlash?: () => void;
  onPlaySound: (type: 'slide' | 'open' | 'click' | 'flip' | 'sway') => void;
}

interface SwayEvent {
  targetIndex: number;
  dir: 'left' | 'right';
  token: number;
  source: 'hover' | 'click' | 'drag' | 'category';
  toggle: boolean;
}

export function HangerRack({
  categoryData,
  categories = [],
  currentCategory,
  onSelectCategory,
  activeSubCategory,
  onSelectSubCategory,
  transitionPhase = 'idle',
  transitionDirection = 'forward',
  activeIndex,
  onSelectIndex,
  onOpenDetail,
  customPhotos,
  isFlashActive = false,
  onToggleFlash,
  onPlaySound,
}: HangerRackProps) {
  const rackListRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartYRef = useRef(0);
  const dragScrollLeftRef = useRef(0);
  const hasDraggedRef = useRef(false);

  // Fisika & inersia ayunan saat digeser (drag / swipe / momentum)
  const lastPointerXRef = useRef(0);
  const lastPointerTimeRef = useRef(0);
  const dragVelocityRef = useRef(0);
  const lastScrollLeftRef = useRef(0);
  const scrollEndTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const hoverTimerRef = useRef<NodeJS.Timeout | null>(null);
  const prevHoveredIndexRef = useRef<number>(activeIndex);
  const swayToggleRef = useRef(false);

  const [dragTilt, setDragTilt] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [swayEvent, setSwayEvent] = useState<SwayEvent | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const items = categoryData.rack;
  const displayIndex = hoveredIndex !== null ? hoveredIndex : activeIndex;
  const activeItem = items[displayIndex] || items[0];
  const activeCustom = customPhotos[activeItem?.id];
  const activeColorName = activeCustom?.colorName || activeItem?.colorName || '';
  const activeName = activeCustom?.name || activeItem?.name;
  const rackCounterText =
    items.length > 0
      ? `${String(Math.min(displayIndex + 1, items.length)).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`
      : '00 / 00';
  const hasFlashEffect = Boolean(
    activeItem &&
      (activeItem.isReflective ||
        activeItem.flashFront ||
        activeItem.flashBack ||
        activeItem.reflectiveFront ||
        activeItem.reflectiveBack)
  );

  // Fungsi pemicu ayunan alami
  const triggerSway = (
    targetIndex: number,
    dir: 'left' | 'right' = 'right',
    source: 'hover' | 'click' | 'drag' | 'category' = 'hover'
  ) => {
    swayToggleRef.current = !swayToggleRef.current;
    setSwayEvent({
      targetIndex,
      dir,
      token: Date.now(),
      source,
      toggle: swayToggleRef.current,
    });
  };

  // Sinkronkan pergeseran horizontal bukit & lapisan latar saat rak digeser di HP (parallax 60fps via CSS var)
  const syncMobileParallax = useCallback(() => {
    const el = rackListRef.current;
    if (!el) return;
    const mainEl = el.closest('main');
    if (!mainEl) return;

    if (window.innerWidth >= 768) {
      mainEl.style.setProperty('--rack-pan', '0');
      return;
    }

    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 1) {
      mainEl.style.setProperty('--rack-pan', '0');
      return;
    }

    const progress = Math.max(0, Math.min(1, el.scrollLeft / maxScroll));
    const pan = 0.5 - progress; // +0.5 di paling kiri -> -0.5 di paling kanan
    mainEl.style.setProperty('--rack-pan', pan.toFixed(4));
  }, []);

  // Reset hover & posisi scroll mobile saat kategori berganti
  useEffect(() => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setHoveredIndex(null);
    if (rackListRef.current) {
      rackListRef.current.scrollLeft = 0;
    }
    syncMobileParallax();
  }, [categoryData.id, activeSubCategory, syncMobileParallax]);

  useEffect(() => {
    syncMobileParallax();
    window.addEventListener('resize', syncMobileParallax);
    return () => window.removeEventListener('resize', syncMobileParallax);
  }, [syncMobileParallax]);

  // Efek ayunan lembut cascading saat kategori atau indeks aktif berganti
  useEffect(() => {
    const swayDir: 'left' | 'right' = transitionDirection === 'forward' ? 'left' : 'right';
    triggerSway(activeIndex, swayDir, 'category');
  }, [categoryData.id, activeIndex, transitionDirection]);

  const isForward = transitionDirection === 'forward';
  const heroTransitionClass =
    transitionPhase === 'exiting'
      ? `duration-150 ease-in opacity-0 scale-95 ${isForward ? '-translate-x-5' : 'translate-x-5'}`
      : transitionPhase === 'entering'
      ? `duration-0 opacity-0 scale-[1.03] ${isForward ? 'translate-x-6' : '-translate-x-6'}`
      : 'duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] opacity-100 scale-100 translate-x-0';

  const rackTransitionClass =
    transitionPhase === 'exiting'
      ? `duration-150 ease-in opacity-0 scale-[0.985] ${isForward ? '-translate-x-8' : 'translate-x-8'}`
      : transitionPhase === 'entering'
      ? `duration-0 opacity-0 scale-[0.985] ${isForward ? 'translate-x-10' : '-translate-x-10'}`
      : 'duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] opacity-100 scale-100 translate-x-0';

  const metaTransitionClass =
    transitionPhase === 'exiting'
      ? 'duration-150 ease-in opacity-0 translate-y-1.5'
      : transitionPhase === 'entering'
      ? 'duration-0 opacity-0 translate-y-1.5'
      : 'duration-300 ease-out opacity-100 translate-y-0';

  // Bersihkan timer scroll & hover saat unmount
  useEffect(() => {
    return () => {
      if (scrollEndTimeoutRef.current) {
        clearTimeout(scrollEndTimeoutRef.current);
      }
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);

  // Auto scroll ke active slot saat index dipilih di HP
  useEffect(() => {
    const el = rackListRef.current;
    if (!el) return;
    const slots = el.querySelectorAll<HTMLElement>('.hanger-slot');
    const target = slots[displayIndex];
    if (target && window.innerWidth <= 768) {
      const timer = setTimeout(() => {
        const containerW = el.clientWidth;
        const targetLeft = target.offsetLeft;
        const targetW = target.offsetWidth;
        el.scrollTo({
          left: targetLeft - containerW / 2 + targetW / 2,
          behavior: 'smooth',
        });
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [displayIndex]);

  // Pointer drag gestures untuk sentuhan / swipe / drag mouse
  const handlePointerDown = (e: React.PointerEvent) => {
    if (!rackListRef.current) return;
    isDraggingRef.current = true;
    hasDraggedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartYRef.current = e.clientY;
    lastPointerXRef.current = e.clientX;
    lastPointerTimeRef.current = performance.now();
    dragVelocityRef.current = 0;
    dragScrollLeftRef.current = rackListRef.current.scrollLeft;

    if (e.pointerType === 'mouse') {
      setIsDragging(true);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current || !rackListRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    const dy = e.clientY - dragStartYRef.current;
    if (Math.hypot(dx, dy) > 10) {
      hasDraggedRef.current = true;
    }

    // Hanya ubah scrollLeft secara manual jika menggunakan mouse desktop
    // Di perangkat layar sentuh (HP), biarkan browser menangani native scrolling secara mulus
    if (e.pointerType === 'mouse') {
      rackListRef.current.scrollLeft = dragScrollLeftRef.current - dx;
    }

    // Hitung kecepatan geser untuk kemiringan halus (subtle tilt)
    const now = performance.now();
    const dt = Math.max(now - lastPointerTimeRef.current, 10);
    const stepDx = e.clientX - lastPointerXRef.current;
    const currentVelocity = stepDx / dt;

    lastPointerXRef.current = e.clientX;
    lastPointerTimeRef.current = now;
    dragVelocityRef.current = dragVelocityRef.current * 0.6 + currentVelocity * 0.4;

    // Maksimal kemiringan diperhalus menjadi 2.8 derajat
    const calculatedTilt = Math.max(-2.8, Math.min(2.8, -dragVelocityRef.current * 2.5));
    setDragTilt(calculatedTilt);
  };

  const handlePointerUp = useCallback(() => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);

    const wasDragged = hasDraggedRef.current;
    setDragTilt(0);

    if (wasDragged) {
      onPlaySound('slide');
      // Beri sedikit jeda agar event click sintesis yang menyusul pointerup tetap terdeteksi sebagai drag
      setTimeout(() => {
        hasDraggedRef.current = false;
      }, 100);
    }
  }, [onPlaySound]);

  // Pastikan status drag selalu selesai walau pointer dilepas di luar area rak
  useEffect(() => {
    if (!isDragging) return;
    const onWinPointerUp = () => handlePointerUp();
    window.addEventListener('pointerup', onWinPointerUp);
    window.addEventListener('pointercancel', onWinPointerUp);
    return () => {
      window.removeEventListener('pointerup', onWinPointerUp);
      window.removeEventListener('pointercancel', onWinPointerUp);
    };
  }, [isDragging, handlePointerUp]);

  // Deteksi scroll sentuh alami (trackpad / swipe HP momentum + parallax bukit)
  const handleScroll = () => {
    const el = rackListRef.current;
    if (!el) return;

    syncMobileParallax();

    const currentScrollLeft = el.scrollLeft;
    const delta = currentScrollLeft - lastScrollLeftRef.current;
    lastScrollLeftRef.current = currentScrollLeft;

    if (Math.abs(delta) > 1.2) {
      // Kemiringan sangat halus selama scroll (maksimal 2.0 derajat)
      const scrollTilt = Math.max(-2.0, Math.min(2.0, delta * 0.1));
      setDragTilt(scrollTilt);

      if (scrollEndTimeoutRef.current) {
        clearTimeout(scrollEndTimeoutRef.current);
      }

      scrollEndTimeoutRef.current = setTimeout(() => {
        setDragTilt(0);
      }, 100);
    }
  };

  return (
    <section className="relative w-full flex-1 flex flex-col justify-between overflow-hidden bg-transparent select-none min-h-0">
      {/* Lapisan Bukit Hijau Versi Siang & Malam di Belakang Produk (z-[1], ikut parallax saat swipe di HP) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 max-md:w-[158%] max-md:-left-[29%] max-md:right-auto h-[132%] sm:h-[126%] md:h-[120%] z-[1] will-change-transform"
        style={{ transform: 'translate3d(calc(var(--rack-pan, 0) * 144px), 0, 0)' }}
      >
        <img
          src="/bg/hills.webp"
          alt=""
          className={`w-full h-full object-cover object-bottom select-none transition-opacity duration-500 motion-reduce:transition-none ${
            isFlashActive ? 'opacity-0' : 'opacity-100'
          }`}
        />
        <img
          src="/bg/hills-night.webp"
          alt=""
          className={`absolute inset-0 w-full h-full object-cover object-bottom select-none transition-opacity duration-500 motion-reduce:transition-none ${
            isFlashActive ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>

      {/* Atmosfer Malam (Bulan Sabit, Bintang Berkelip & Kunang-kunang Padang Rumput) */}
      <NightAtmosphereOverlay isNight={isFlashActive} variant="rack" className="z-[3]" />

      {/* Kupu-kupu di Langit Samping (z-[4]: hanya tampil di mode Siang, menghilang lembut di malam hari) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-[4] overflow-hidden transition-opacity duration-500 motion-reduce:transition-none ${
          isFlashActive ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <img
          src="/bg/butterflies-left.webp"
          alt=""
          className="hidden sm:block absolute left-3 lg:left-[6%] xl:left-[8%] top-[18%] lg:top-[32%] w-[58px] lg:w-[82px] h-auto animate-butterfly-a select-none opacity-95"
        />
        <img
          src="/bg/butterflies-right.webp"
          alt=""
          className="hidden sm:block absolute right-3 lg:right-[6%] xl:right-[8%] top-[16%] lg:top-[28%] w-[54px] lg:w-[78px] h-auto animate-butterfly-b select-none opacity-95"
        />
      </div>

      {/* Efek Tiupan Angin Sesekali di Ruang Udara (z-[15], tanpa menggoyang baju) */}
      <WindBreezeOverlay isFlashActive={isFlashActive} className="z-[15]" />

      {/* Rumpun Bunga Corner Kiri & Kanan Versi Siang & Malam (z-20: melayang lembut di sudut bawah, ikut parallax di HP) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
      >
        <div
          className="absolute inset-0 will-change-transform"
          style={{ transform: 'translate3d(calc(var(--rack-pan, 0) * 42px), 0, 0)' }}
        >
          {/* Siang */}
          <img
            src="/bg/flowers-left.webp"
            alt=""
            className={`absolute bottom-0 -left-6 md:left-0 w-[195px] sm:w-[255px] md:w-[305px] xl:w-[385px] h-auto select-none transition-opacity duration-500 motion-reduce:transition-none ${
              isFlashActive ? 'opacity-0' : 'opacity-100'
            }`}
          />
          <img
            src="/bg/flowers-right.webp"
            alt=""
            className={`absolute bottom-0 -right-6 md:right-0 w-[185px] sm:w-[245px] md:w-[295px] xl:w-[370px] h-auto select-none transition-opacity duration-500 motion-reduce:transition-none ${
              isFlashActive ? 'opacity-0' : 'opacity-100'
            }`}
          />
          {/* Malam */}
          <img
            src="/bg/flowers-left-night.webp"
            alt=""
            className={`absolute bottom-0 -left-6 md:left-0 w-[195px] sm:w-[255px] md:w-[305px] xl:w-[385px] h-auto select-none transition-opacity duration-500 motion-reduce:transition-none ${
              isFlashActive ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <img
            src="/bg/flowers-right-night.webp"
            alt=""
            className={`absolute bottom-0 -right-6 md:right-0 w-[185px] sm:w-[245px] md:w-[295px] xl:w-[370px] h-auto select-none transition-opacity duration-500 motion-reduce:transition-none ${
              isFlashActive ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>
      </div>

      {/* 1. Banner CTA Desain Custom di Atas Rak (Hanya Tampil di Mobile, Selaras Token Pill MIG UI) */}
      <div className="relative w-full px-4 pt-2 pb-0.5 z-30 flex justify-center flex-shrink-0 md:hidden">
        <a
          href={getWhatsAppUrl(STORE_CONFIG.whatsapp.customDesignMessage)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackWhatsAppClick({
              location: 'rack_mobile_banner',
              categoryId: categoryData.id,
              categoryLabel: categoryData.tabLabel,
              itemId: activeItem?.id,
              itemName: activeName,
              colorName: activeColorName,
            })
          }
          className="press inline-flex items-center gap-2.5 min-h-[44px] px-4 py-2 rounded-full bg-surface/95 backdrop-blur-md border border-line hover:border-brand/40 shadow-[0_6px_24px_rgba(0,0,0,0.08)] text-[13px] font-semibold text-ink hover:text-brand-ink transition-colors cursor-pointer"
          title="Konsultasi Desain Custom Lebaran & THR via WhatsApp"
        >
          <WhatsAppIcon className="w-4 h-4 text-brand-ink shrink-0" />
          <span>Desain custom? Chat via WhatsApp</span>
        </a>
      </div>

      {/* 2. PANGGUNG TENGAH: WATERMARK, CALLOUT, PIPA CHROME, RAK BAJU, BUNGA DEPAN, KONTROL & PETUNJUK */}
      <div className="relative w-full flex-1 flex flex-col justify-center my-auto min-h-0">
        {/* Tipografi Raksasa "APPAREL" lembut di langit belakang bukit & baju */}
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none flex flex-col justify-center items-center overflow-hidden z-[2]">
          <div className="flex flex-col items-center select-none transform -translate-y-16 md:-translate-y-20">
            <span
              className={`font-display text-[22vw] sm:text-[20vw] md:text-[17vw] leading-none tracking-wider select-none transition-[opacity,transform,color] duration-500 motion-reduce:transition-none motion-reduce:transform-none ${
                isFlashActive
                  ? 'text-indigo-100/15 drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]'
                  : 'text-white/35 drop-shadow-[0_4px_24px_rgba(28,72,116,0.16)]'
              } ${heroTransitionClass}`}
            >
              {categoryData.heroTitle || 'APPAREL'}
            </span>
          </div>
        </div>

        {/* Callout Kiri & Kanan (Di ruang langit samping di bawah rel agar bebas terpotong rel pada laptop pendek) */}
        <aside
          className={`hidden ${
            items.length >= 9 ? 'min-[1360px]:flex' : 'min-[1140px]:flex'
          } flex-col absolute left-6 xl:left-8 2xl:left-12 top-[44%] -translate-y-1/2 z-[4] pointer-events-none text-left`}
        >
          <span
            className={`font-serif italic text-2xl xl:text-3xl 2xl:text-4xl leading-tight transition-colors duration-300 ${
              isFlashActive
                ? 'text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]'
                : 'text-ink drop-shadow-[0_1px_14px_rgba(255,255,255,0.88)]'
            }`}
          >
            Sambut
          </span>
          <span
            className={`font-sans font-black text-xl xl:text-2xl 2xl:text-3xl tracking-tight transition-colors duration-300 ${
              isFlashActive
                ? 'text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]'
                : 'text-ink drop-shadow-[0_1px_14px_rgba(255,255,255,0.88)]'
            }`}
          >
            RAMADAN
          </span>
        </aside>

        <aside
          className={`hidden ${
            items.length >= 9 ? 'min-[1360px]:flex' : 'min-[1140px]:flex'
          } flex-col absolute right-6 xl:right-8 2xl:right-12 top-[44%] -translate-y-1/2 z-[4] pointer-events-none text-right`}
        >
          <span
            className={`font-serif italic text-2xl xl:text-3xl 2xl:text-4xl leading-tight transition-colors duration-300 ${
              isFlashActive
                ? 'text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]'
                : 'text-ink drop-shadow-[0_1px_14px_rgba(255,255,255,0.88)]'
            }`}
          >
            {categoryData.id === 'kaos'
              ? 'Edisi THR'
              : categoryData.id === 'jersey' && activeSubCategory === 'koko'
              ? 'Jersey Koko'
              : 'Edisi Ramadan'}
          </span>
          <span
            className={`font-sans font-black text-xl xl:text-2xl 2xl:text-3xl tracking-tight transition-colors duration-300 ${
              isFlashActive
                ? 'text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]'
                : 'text-ink drop-shadow-[0_1px_14px_rgba(255,255,255,0.88)]'
            }`}
          >
            {categoryData.id === 'kaos' ? 'SATUAN & GROSIR' : '6 PCS & GROSIR'}
          </span>
        </aside>

        <div className="relative w-full">
          {/* Panggung Rak Baju (z-10) */}
          <div className="relative w-full z-10">
            {/* Batang Kawat Chrome Horizontal (Tepat menembus lengkung kait hanger di y=6px + pt-3) */}
            <div
              className={`absolute top-[17px] md:top-[18px] left-0 right-0 h-[7px] md:h-[8px] z-0 shadow-sm pointer-events-none transition-colors duration-500 ${
                isFlashActive
                  ? 'bg-gradient-to-b from-[#4a5772] via-[#94a3b8] via-28% to-[#090d16]'
                  : 'bg-gradient-to-b from-[#d6d4de] via-white via-28% to-[#1c1b1a]'
              }`}
            >
              <div className={`w-full h-[2px] transition-colors duration-500 ${isFlashActive ? 'bg-white/30' : 'bg-white/85'}`} />
            </div>

            {/* Deretan Baju Gantungan yang Bisa Digeser, Di-hover, & Di-klik di HP */}
            <div
              ref={rackListRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onScroll={handleScroll}
              className="w-full flex items-start justify-start overflow-x-auto overflow-y-hidden no-scrollbar px-6 md:px-12 pt-3 pb-2 md:pb-6 cursor-grab active:cursor-grabbing z-10 max-md:[mask-image:linear-gradient(to_right,transparent_0px,black_24px,black_calc(100%-24px),transparent_100%)] max-md:[-webkit-mask-image:linear-gradient(to_right,transparent_0px,black_24px,black_calc(100%-24px),transparent_100%)]"
            >
            <div
              className={`flex items-start gap-1 md:gap-2.5 mx-auto transition-[opacity,transform] will-change-transform motion-reduce:transition-none motion-reduce:transform-none ${rackTransitionClass}`}
            >
              {items.map((item, idx) => {
                const isDisplayFront = idx === displayIndex;
                const custom = customPhotos[item.id];
                const hasPhotoHanger = !!((custom && (custom.frontDataUrl || custom.sideDataUrl)) || item.front || item.side);

                // Menentukan kelas animasi ayunan untuk gantungan ini
                let swayClass = '';
                let swayDelay = '0ms';

                if (!isDragging && dragTilt === 0) {
                  if (swayEvent) {
                    const dist = Math.abs(idx - swayEvent.targetIndex);
                    const dir = swayEvent.dir;
                    const isAlt = swayEvent.toggle;

                    if (dist === 0) {
                      // Gantungan utama yang langsung tersentuh / diklik / di-hover
                      if (dir === 'right') {
                        swayClass = isAlt ? 'animate-sway-right-alt' : 'animate-sway-right';
                      } else {
                        swayClass = isAlt ? 'animate-sway-left-alt' : 'animate-sway-left';
                      }
                      swayDelay = '0ms';
                    } else if (dist === 1) {
                      // Efek getar simpatik gantungan persis di sampingnya
                      swayClass = dir === 'right' ? 'animate-sway-soft-right' : 'animate-sway-soft-left';
                      swayDelay = '50ms';
                    } else if (swayEvent.source === 'drag' && dist === 2) {
                      // Ombak inersia saat rel digeser merambat ke tetangga kedua
                      swayClass = dir === 'right' ? 'animate-sway-soft-right' : 'animate-sway-soft-left';
                      swayDelay = '100ms';
                    } else if (swayEvent.source === 'category') {
                      // Gelombang cascading saat kategori produk diganti
                      const delay = Math.abs(idx - swayEvent.targetIndex) * 55;
                      swayClass = dir === 'right' ? 'animate-sway-soft-right' : 'animate-sway-soft-left';
                      swayDelay = `${delay}ms`;
                    }
                  }

                  // Jika tidak ada aksi, pakaian bernapas lembut ditiup angin ruangan butik
                  if (!swayClass) {
                    swayClass = idx % 2 === 0 ? 'animate-hanger-idle-a' : 'animate-hanger-idle-b';
                    swayDelay = `${(idx * 0.4).toFixed(2)}s`;
                  }
                }

                // Kemiringan inersia dinamis saat digeser / di-drag
                const itemTilt = dragTilt !== 0 ? (isDisplayFront ? dragTilt : dragTilt * 0.92) : 0;

                return (
                  <div
                    key={item.id}
                    onPointerEnter={(e) => {
                      if (e.pointerType !== 'mouse') return;

                      if (hoverTimerRef.current) {
                        clearTimeout(hoverTimerRef.current);
                      }

                      // Jeda singkat 105ms agar sapuan kursor menuju tombol bawah tidak tidak sengaja mengganti baju
                      hoverTimerRef.current = setTimeout(() => {
                        const prevIdx = prevHoveredIndexRef.current;
                        const dir: 'left' | 'right' = idx >= prevIdx ? 'right' : 'left';
                        prevHoveredIndexRef.current = idx;

                        triggerSway(idx, dir, 'hover');
                        onPlaySound('sway');

                        if (displayIndex !== idx) {
                          setHoveredIndex(idx);
                          onSelectIndex(idx);
                        }
                      }, 105);
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType !== 'mouse') return;
                      if (hoverTimerRef.current) {
                        clearTimeout(hoverTimerRef.current);
                        hoverTimerRef.current = null;
                      }
                    }}
                    onClick={() => {
                      // Hindari klik jika pengguna baru saja menggeser/swipe rel
                      if (hasDraggedRef.current) return;
                      if (hoverTimerRef.current) {
                        clearTimeout(hoverTimerRef.current);
                        hoverTimerRef.current = null;
                      }

                      if (displayIndex !== idx) {
                        // 1. Ketuk baju yang masih menyamping (misal di HP):
                        // Putar menghadap ke depan & bunyikan efek ayunan lembut
                        onPlaySound('sway');
                        triggerSway(idx, 'right', 'click');
                        onSelectIndex(idx);
                        setHoveredIndex(idx);
                      } else {
                        // 2. Ketuk baju yang SUDAH tampak depan (baik di HP maupun Desktop):
                        // Klik sekali lagi LANGSUNG masuk ke panggung detail!
                        onPlaySound('open');
                        onOpenDetail(idx);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                        e.preventDefault();
                        const nextIdx =
                          e.key === 'ArrowRight'
                            ? Math.min(items.length - 1, idx + 1)
                            : Math.max(0, idx - 1);
                        if (nextIdx !== idx) {
                          onPlaySound('sway');
                          triggerSway(nextIdx, e.key === 'ArrowRight' ? 'right' : 'left', 'click');
                          onSelectIndex(nextIdx);
                          setHoveredIndex(nextIdx);
                          const slots = rackListRef.current?.querySelectorAll<HTMLElement>('.hanger-slot');
                          slots?.[nextIdx]?.focus();
                        }
                        return;
                      }
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (displayIndex !== idx) {
                          onPlaySound('sway');
                          triggerSway(idx, 'right', 'click');
                          onSelectIndex(idx);
                          setHoveredIndex(idx);
                        } else {
                          onPlaySound('open');
                          onOpenDetail(idx);
                        }
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`${custom?.name || item.name} (${custom?.colorName || item.colorName}) — tekan untuk lihat detail`}
                    className={`relative hanger-slot flex flex-col items-center cursor-pointer transition-[width] duration-300 ease-out [perspective:1000px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 rounded-2xl ${
                      isDisplayFront
                        ? 'w-[224px] md:w-[240px] z-30'
                        : 'w-[62px] md:w-[68px] z-10'
                    }`}
                  >
                    {/* PEMBUNGKUS FISIKA AYUNAN GANTUNGAN (Hanger Assembly)
                        Berporos tepat di lengkung kait kawat atas (50% 6px) */}
                    <div
                      className={`hanger-assembly w-full flex flex-col items-center pointer-events-auto ${swayClass}`}
                      style={{
                        animationDelay: swayDelay,
                        transform: itemTilt !== 0 ? `rotateZ(${itemTilt}deg)` : undefined,
                        transition: isDragging
                          ? 'transform 75ms ease-out'
                          : itemTilt !== 0
                          ? 'transform 180ms ease-out'
                          : undefined,
                      }}
                    >
                      {/* Gantungan Hook SVG (tanpa tag harga) */}
                      <div
                        className={`w-[100px] md:w-[110px] h-[52px] md:h-[58px] flex-shrink-0 transition-[filter] duration-300 ${
                          isFlashActive ? 'brightness-[0.65]' : ''
                        }`}
                      >
                        <HangerHookSVG
                          showPriceTag={false}
                          isSideView={!isDisplayFront}
                          hideHangerBody={hasPhotoHanger}
                        />
                      </div>

                      {/* Panggung Baju 3D (Dua Sisi: Samping & Depan berputar mulus tanpa lonjakan ukuran) */}
                      <div
                        className={`relative w-full h-[260px] md:h-[268px] flex items-start justify-center [perspective:1000px] ${
                          hasPhotoHanger ? '-mt-[26px] md:-mt-[30px]' : '-mt-1.5'
                        } ${
                          !custom?.frontDataUrl && !custom?.sideDataUrl && (item.front || item.side)
                            ? '[mask-image:linear-gradient(to_bottom,transparent_0px,transparent_22px,black_25px)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0px,transparent_22px,black_25px)]'
                            : ''
                        }`}
                      >
                        {/* SISI SAMPING (Tampil saat menyamping di rak) */}
                        <div
                          className={`absolute inset-0 flex items-start justify-center transition-[opacity,transform] duration-[250ms] ease-out motion-reduce:transition-none origin-center ${
                            isDisplayFront
                              ? 'opacity-0 [transform:rotateY(-85deg)] pointer-events-none'
                              : 'opacity-100 [transform:rotateY(0deg)]'
                          }`}
                          style={{
                            transitionDelay: isDisplayFront ? '0ms' : '80ms',
                          }}
                        >
                          <div className="h-full w-auto flex items-start justify-center">
                            <GarmentSVG
                              item={item}
                              categoryId={categoryData.id}
                              viewAngle="side-left"
                              custom={custom}
                              isFlashActive={isFlashActive}
                              className="max-h-full"
                            />
                          </div>
                        </div>

                        {/* SISI DEPAN (Berputar masuk saat aktif/di-hover, ukuran stabil tanpa melompat) */}
                        <div
                          className={`absolute inset-0 flex items-start justify-center transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none origin-center ${
                            isDisplayFront
                              ? 'opacity-100 [transform:rotateY(0deg)]'
                              : 'opacity-0 [transform:rotateY(85deg)] pointer-events-none'
                          }`}
                          style={{
                            transitionDelay: isDisplayFront ? '80ms' : '0ms',
                          }}
                        >
                          <div className="h-full w-auto flex-shrink-0 flex items-start justify-center">
                            <GarmentSVG
                              item={item}
                              categoryId={categoryData.id}
                              viewAngle="front"
                              custom={custom}
                              isFlashActive={isFlashActive && isDisplayFront}
                              className="max-h-full"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          </div>

          {/* Rumpun Bunga & Rumput Depan Versi Siang & Malam Menutup Sedikit Ujung Bawah Produk (z-20, pointer-events-none) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-[-34px] sm:bottom-[-30px] md:bottom-[-26px] flex justify-center z-20 overflow-visible will-change-transform"
            style={{ transform: 'translate3d(calc(var(--rack-pan, 0) * 48px), 0, 0)' }}
          >
            <div className="relative flex justify-center">
              <img
                src="/bg/flowers-peek.webp"
                alt=""
                className={`w-[560px] sm:w-[760px] md:w-[980px] lg:w-[1140px] max-w-none h-[128px] sm:h-[148px] md:h-[172px] object-contain object-bottom select-none transition-opacity duration-500 motion-reduce:transition-none ${
                  isFlashActive ? 'opacity-0' : 'opacity-100'
                }`}
              />
              <img
                src="/bg/flowers-peek-night.webp"
                alt=""
                className={`absolute inset-0 w-[560px] sm:w-[760px] md:w-[980px] lg:w-[1140px] max-w-none h-[128px] sm:h-[148px] md:h-[172px] object-contain object-bottom select-none transition-opacity duration-500 motion-reduce:transition-none ${
                  isFlashActive ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </div>
          </div>
        </div>

        {/* Slot kontrol seragam (sub-kategori atau tombol Efek Flash) dengan tinggi tetap agar tinggi rak sama di semua kategori */}
        <div className="relative w-full h-[54px] flex items-center justify-center my-0.5 md:my-1 px-4 z-30 flex-shrink-0">
          {categoryData.subCategories && categoryData.subCategories.length > 0 ? (
            <div
              role="group"
              aria-label={`Pilihan jenis ${categoryData.tabLabel}`}
              className="inline-flex items-center justify-center gap-1 p-1 bg-surface/65 backdrop-blur-md border border-line/80 shadow-sm rounded-full"
            >
              {categoryData.subCategories.map((sub) => {
                const isSubActive = (activeSubCategory || categoryData.subCategories?.[0]?.id) === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    aria-pressed={isSubActive}
                    onClick={() => onSelectSubCategory?.(sub.id)}
                    className={`min-h-[44px] h-11 px-4 sm:px-5 rounded-full text-[13px] whitespace-nowrap transition-all press-active cursor-pointer ${
                      isSubActive
                        ? 'bg-surface text-ink font-semibold shadow-sm'
                        : 'text-ink/80 font-medium hover:text-ink'
                    }`}
                  >
                    {sub.label}
                  </button>
                );
              })}
            </div>
          ) : (
            (hasFlashEffect || isFlashActive) &&
            onToggleFlash && (
              <button
                type="button"
                onClick={onToggleFlash}
                aria-pressed={isFlashActive}
                className={`press inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full text-[12.5px] font-bold border transition-all cursor-pointer shadow-sm ${
                  isFlashActive
                    ? 'bg-surface/95 backdrop-blur-md text-ink border-line shadow-[0_6px_22px_rgba(0,0,0,0.35)] hover:border-brand/50'
                    : 'bg-surface/95 backdrop-blur-md text-ink border-line hover:border-brand/50 hover:text-brand-ink'
                }`}
              >
                <Zap className={`w-4 h-4 ${isFlashActive ? 'text-yellow-300 fill-yellow-300' : 'text-brand-ink'}`} />
                <span>
                  {isFlashActive
                    ? hasFlashEffect
                      ? 'Mode Malam · Flash Aktif'
                      : 'Mode Malam: Aktif'
                    : 'Tes Sablon Menyala (Flash)'}
                </span>
              </button>
            )
          )}
        </div>

        {/* Petunjuk interaksi 1 baris + penghitung posisi item di rak dalam kapsul terbaca */}
        <div className="relative z-30 flex items-center justify-center mt-0.5 md:mt-1 px-4 select-none">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-surface/85 backdrop-blur-md border border-line/75 shadow-sm">
            <p className="md:hidden text-center text-[11.5px] font-medium text-ink/75">
              Geser &amp; ketuk baju untuk detail
            </p>
            <p className="hidden md:block text-center text-[12px] font-medium text-ink/75">
              Arahkan kursor atau klik baju · Bebas custom edisi Lebaran &amp; THR
            </p>
            <span aria-hidden="true" className="text-[12px] text-muted/60">·</span>
            <span className="text-[12px] font-semibold text-ink tabular-nums">
              {rackCounterText}
            </span>
          </div>
        </div>
      </div>

      {/* 3. DOCK BAWAH: NAVIGASI KATEGORI HP (< 900px) & KARTU AKSI FOOTER */}
      <div className="relative w-full z-30 flex-shrink-0 flex flex-col gap-2.5 md:gap-0">
        {/* Bar Kategori di Bawah Rak Baju (Tampil di HP & layar < 900px di zona jempol bawah) */}
        {categories && categories.length > 0 && (
          <div className="min-[900px]:hidden w-full max-w-[500px] mx-auto px-3.5 pt-1">
            <nav className="grid grid-cols-3 gap-2 w-full" aria-label="Kategori pakaian">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={currentCategory === cat.id}
                  onClick={() => onSelectCategory && onSelectCategory(cat.id)}
                  className={`h-[44px] min-h-[44px] px-2 rounded-full text-[13px] font-semibold flex items-center justify-center transition-all duration-200 ease-out press-active cursor-pointer ${
                    currentCategory === cat.id
                      ? 'bg-ink text-surface shadow-sm'
                      : 'bg-surface text-ink border border-line hover:border-ink/30'
                  }`}
                >
                  {cat.tabLabel}
                </button>
              ))}
            </nav>
          </div>
        )}

        {/* Bar Aksi Bawah Rak */}
        <footer className="relative w-full px-4 md:px-8 pt-0.5 pb-[max(14px,calc(12px+env(safe-area-inset-bottom)))] md:py-4 flex flex-col md:flex-row items-center justify-between gap-2.5 md:gap-3 max-w-[1340px] mx-auto">
          {/* Tombol CTA Desain Custom di Kiri Bawah (Satu-satunya CTA di Desktop, Selaras Desain Sistem) */}
          <a
            href={getWhatsAppUrl(STORE_CONFIG.whatsapp.customDesignMessage)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackWhatsAppClick({
                location: 'rack_desktop_cta',
                categoryId: categoryData.id,
                categoryLabel: categoryData.tabLabel,
                itemId: activeItem?.id,
                itemName: activeName,
                colorName: activeColorName,
              })
            }
            className="press hidden md:inline-flex shrink-0 items-center gap-2.5 sm:gap-3 bg-surface/95 backdrop-blur-md border border-line hover:border-brand/40 px-4 py-2.5 sm:px-5 sm:py-3 rounded-full shadow-[0_6px_24px_rgba(0,0,0,0.08)] whitespace-nowrap cursor-pointer group transition-colors"
            title="Konsultasi Desain Custom Lebaran & THR via WhatsApp"
          >
            <WhatsAppIcon className="w-5 h-5 sm:w-6 sm:h-6 text-brand-ink shrink-0" />
            <span className="text-[13.5px] sm:text-[14.5px] font-bold text-ink group-hover:text-brand-ink transition-colors">
              Desain custom? Chat via WhatsApp
            </span>
          </a>

          {/* Info Produk Aktif & Tombol Buka Detail (Satu tombol utuh tanpa nested button) */}
          <button
            type="button"
            onClick={() => {
              onPlaySound('open');
              onOpenDetail(displayIndex);
            }}
            className="press flex items-center justify-between gap-2 sm:gap-5 bg-surface/95 backdrop-blur-md border border-line pl-3.5 pr-2 py-2 sm:pl-5 sm:pr-2.5 sm:py-2.5 rounded-full shadow-[0_6px_24px_rgba(0,0,0,0.08)] hover:border-brand/40 cursor-pointer transition-all w-full max-w-[440px] md:max-w-[560px] md:w-auto text-left group"
          >
            <div className={`flex items-center gap-2.5 sm:gap-3 min-w-0 transition-[opacity,transform] motion-reduce:transition-none motion-reduce:transform-none ${metaTransitionClass}`}>
              <span
                className="w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 border-surface ring-1 ring-line/80 shadow-sm shrink-0"
                style={{ backgroundColor: activeItem?.hex || '#ffffff' }}
              />
              <div className="flex flex-col min-w-0">
                <span className="text-[14.5px] sm:text-[16px] font-bold text-ink truncate leading-tight">
                  {activeName}
                </span>
                <span className="text-[11.5px] sm:text-[13px] text-muted font-medium truncate leading-normal">
                  {activeColorName}
                </span>
              </div>
            </div>

            <span className="flex items-center gap-1.5 sm:gap-2 h-11 px-3.5 sm:px-5 rounded-full bg-brand group-hover:bg-brand-hover text-white text-[13px] sm:text-sm font-bold shadow-sm transition-colors whitespace-nowrap shrink-0">
              <span>Lihat detail</span>
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        </footer>
      </div>
    </section>
  );
}