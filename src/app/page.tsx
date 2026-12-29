'use client';

import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { Lock, Unlock } from 'lucide-react';
import { INITIAL_CATEGORIES } from '@/data/catalog';
import { CategoryId, CategoryData, CustomPhotoData, CustomCategoryData } from '@/types';
import { useSound } from '@/hooks/useSound';
import { Topbar } from '@/components/Topbar';
import { HangerRack } from '@/components/HangerRack';
import { DetailStage } from '@/components/DetailStage';
import { CustomCatalogModal } from '@/components/CustomCatalogModal';
import { CatalogPreloader } from '@/components/CatalogPreloader';
import { PortalIntro } from '@/components/PortalIntro';
import { ScenicBackground } from '@/components/ScenicBackground';
import {
  collectSplitCatalogImageUrls,
  preloadAllCatalogImages,
  preloadIntroPortalMedia,
  revokeIntroPortalUrl,
} from '@/lib/preloadCatalog';
import { getWhatsAppUrl } from '@/config/store';
import {
  resolveCategoryFromParam,
  resolveSubCategoryFromParams,
  toPublicCategorySlug,
  trackCategoryView,
  trackWhatsAppClick,
} from '@/lib/analytics';

export default function HomePage() {
  const [currentCategory, setCurrentCategory] = useState<CategoryId>('jersey');
  const [displayedCategory, setDisplayedCategory] = useState<CategoryId>('jersey');
  const [currentSubCategory, setCurrentSubCategory] = useState<string>('koko');
  const [displayedSubCategory, setDisplayedSubCategory] = useState<string>('koko');
  const [transitionPhase, setTransitionPhase] = useState<'idle' | 'exiting' | 'entering'>('idle');
  const [transitionDirection, setTransitionDirection] = useState<'forward' | 'backward'>('forward');
  const [activeSlotIndex, setActiveSlotIndex] = useState(0); // Jersey Koko Ungu (01 / 07)
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);

  const [preloadProgress, setPreloadProgress] = useState({ loaded: 0, total: 0 });
  const [isCatalogReady, setIsCatalogReady] = useState(false);
  const [hasEnteredPortal, setHasEnteredPortal] = useState(false);
  const [isPortraitPortal, setIsPortraitPortal] = useState(false);
  const [portalVideoSrc, setPortalVideoSrc] = useState('');
  const [portalPosterSrc, setPortalPosterSrc] = useState('');
  const portalBlobUrlRef = useRef<string | null>(null);

  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const enterRafRef = useRef<number | null>(null);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isFlashActive, setIsFlashActive] = useState(false);
  const { playSound } = useSound(soundEnabled);

  const [customPhotos, setCustomPhotos] = useState<Record<string, CustomPhotoData>>({});
  const [customCategories, setCustomCategories] = useState<Record<string, CustomCategoryData>>({});

  // Mode Rahasia Admin (disembunyikan secara default untuk pengunjung umum)
  const [isAdmin, setIsAdmin] = useState(false);
  const [toast, setToast] = useState<{ icon: 'unlock' | 'lock'; text: string } | null>(null);

  const showToast = (icon: 'unlock' | 'lock', text: string) => {
    setToast({ icon, text });
    setTimeout(() => setToast(null), 2500);
  };

  // 1. Muat data lokal, cek parameter URL (?cat=kaos|jersey|kemeja, ?item=, ?admin=), & preload aset
  useEffect(() => {
    let initialCat: CategoryId = 'jersey';
    let initialSub = 'koko';

    try {
      const savedPhotos = localStorage.getItem('mig-apparel-custom-photos');
      if (savedPhotos) setCustomPhotos(JSON.parse(savedPhotos));

      const savedCats = localStorage.getItem('mig-apparel-custom-categories');
      if (savedCats) setCustomCategories(JSON.parse(savedCats));

      const params = new URLSearchParams(window.location.search);
      const adminParam = params.get('admin');
      const savedAdmin = localStorage.getItem('mig-apparel-admin-mode') === 'true';

      if (adminParam === '1' || adminParam === 'mig' || adminParam === 'true' || savedAdmin) {
        setIsAdmin(true);
        localStorage.setItem('mig-apparel-admin-mode', 'true');
      }

      // Cek kategori & sub-kategori awal dari URL (?cat=jersey&sub=koko, ?cat=jersey-koko, dll.)
      const rawCatParam = params.get('cat') || params.get('kategori');
      const rawSubParam = params.get('sub');
      const paramCat = resolveCategoryFromParam(rawCatParam);
      initialSub = resolveSubCategoryFromParams(rawCatParam, rawSubParam) || 'koko';

      if (paramCat && INITIAL_CATEGORIES[paramCat]) {
        initialCat = paramCat;
        setCurrentCategory(paramCat);
        setDisplayedCategory(paramCat);
        if (paramCat === 'jersey') {
          setCurrentSubCategory(initialSub);
          setDisplayedSubCategory(initialSub);
        }
        setActiveSlotIndex(paramCat === 'kaos' ? 3 : 0);
      } else {
        setCurrentSubCategory(initialSub);
        setDisplayedSubCategory(initialSub);
      }

      // Cek parameter ?item= (bisa berupa ID produk atau nomor urut 1-based/0-based)
      const itemParam = params.get('item');
      if (itemParam) {
        const fullRack = INITIAL_CATEGORIES[initialCat].rack;
        const matchedItem = fullRack.find((it) => it.id.toLowerCase() === itemParam.toLowerCase());
        if (matchedItem) {
          if (initialCat === 'jersey' && matchedItem.subCategory) {
            initialSub = matchedItem.subCategory;
            setCurrentSubCategory(initialSub);
            setDisplayedSubCategory(initialSub);
          }
          const subRack =
            INITIAL_CATEGORIES[initialCat].subCategories?.length
              ? fullRack.filter((it) => (it.subCategory || 'koko') === initialSub)
              : fullRack;
          const byId = subRack.findIndex((it) => it.id.toLowerCase() === itemParam.toLowerCase());
          if (byId >= 0) {
            setActiveSlotIndex(byId);
          }
        } else {
          const subRack =
            INITIAL_CATEGORIES[initialCat].subCategories?.length
              ? fullRack.filter((it) => (it.subCategory || 'koko') === initialSub)
              : fullRack;
          const parsedIdx = Number(itemParam);
          if (!Number.isNaN(parsedIdx) && parsedIdx >= 0 && parsedIdx < subRack.length) {
            setActiveSlotIndex(parsedIdx);
          }
        }
      }

      if (window.location.hash.includes('detail') || window.location.search.includes('detail')) {
        setIsDetailOpen(true);
      }
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }

    const paramsForIntro = new URLSearchParams(window.location.search);
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shouldSkipIntro =
      prefersReducedMotion ||
      paramsForIntro.get('skipIntro') === '1' ||
      paramsForIntro.get('intro') === '0' ||
      window.location.hash.includes('detail') ||
      window.location.search.includes('detail');

    if (shouldSkipIntro) {
      setHasEnteredPortal(true);
    }

    const useMobileIntro = window.innerWidth < 768;
    const introVideoUrl = useMobileIntro ? '/intro/portal-mobile.mp4' : '/intro/portal.mp4';
    const introPosterUrl = useMobileIntro
      ? '/intro/portal-mobile-poster.webp'
      : '/intro/portal-poster.webp';

    if (!shouldSkipIntro) {
      setIsPortraitPortal(useMobileIntro);
      setPortalPosterSrc(introPosterUrl);
    }

    // Catat kunjungan kategori awal ke analitik
    const initCatData = INITIAL_CATEGORIES[initialCat] || INITIAL_CATEGORIES.jersey;
    const initLabel =
      initialCat === 'jersey'
        ? initCatData.subCategories?.find((s) => s.id === initialSub)?.label || initCatData.tabLabel
        : initCatData.tabLabel;
    trackCategoryView(initialCat, initLabel);

    // Preload gambar utama + video portal intro secara paralel agar scroll-scrubbing mulus sejak awal
    let cancelled = false;
    const { primary, secondary } = collectSplitCatalogImageUrls(
      INITIAL_CATEGORIES,
      initialCat,
      initialCat === 'jersey' ? initialSub : undefined
    );
    const videoSteps = shouldSkipIntro ? 0 : 4;
    const totalSteps = primary.length + videoSteps;
    let loadedImages = 0;
    let loadedVideoSteps = 0;

    const syncProgress = () => {
      if (!cancelled) {
        setPreloadProgress({
          loaded: Math.min(totalSteps, loadedImages + loadedVideoSteps),
          total: totalSteps,
        });
      }
    };

    syncProgress();

    const imagesPromise = preloadAllCatalogImages(primary, (loaded) => {
      loadedImages = loaded;
      syncProgress();
    });

    const portalPromise = shouldSkipIntro
      ? Promise.resolve<string | null>(null)
      : preloadIntroPortalMedia(introVideoUrl, introPosterUrl, (fraction) => {
          loadedVideoSteps = Math.round(fraction * videoSteps);
          syncProgress();
        });

    Promise.all([imagesPromise, portalPromise]).then(([, blobUrl]) => {
      if (cancelled) {
        revokeIntroPortalUrl(blobUrl);
        return;
      }
      if (!shouldSkipIntro) {
        if (blobUrl) {
          portalBlobUrlRef.current = blobUrl;
          setPortalVideoSrc(blobUrl);
        } else {
          setPortalVideoSrc(introVideoUrl);
        }
      }
      requestAnimationFrame(() => {
        if (!cancelled) {
          setIsCatalogReady(true);
          if (secondary.length > 0) {
            preloadAllCatalogImages(secondary);
          }
        }
      });
    });

    return () => {
      cancelled = true;
      revokeIntroPortalUrl(portalBlobUrlRef.current);
      portalBlobUrlRef.current = null;
    };
  }, []);

  // Bersihkan timer transisi tab saat unmount
  useEffect(() => {
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      if (enterRafRef.current) cancelAnimationFrame(enterRafRef.current);
    };
  }, []);

  // Sinkronkan tombol Back HP / browser dengan state modal detail
  useEffect(() => {
    const handlePopState = () => {
      const shouldOpen =
        window.location.hash.includes('detail') ||
        window.location.search.includes('detail') ||
        Boolean(window.history.state?.detail);
      setIsDetailOpen(shouldOpen);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleOpenDetail = (idx: number) => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setActiveSlotIndex(idx);
    setIsDetailOpen(true);
    try {
      if (window.location.hash !== '#detail') {
        window.history.pushState({ detail: true }, '', '#detail');
      }
    } catch {
      // Abaikan jika history API dibatasi
    }
  };

  const handleCloseDetail = () => {
    try {
      if (window.location.hash === '#detail' || window.history.state?.detail) {
        window.history.back();
        return;
      }
    } catch {
      // Abaikan jika history API dibatasi
    }
    setIsDetailOpen(false);
  };

  const handleToggleFlash = () => {
    playSound('click');
    setIsFlashActive((prev) => !prev);
  };

  // Sinkronkan data-night tepat setelah React commit DOM agar benda langit, awan, baju, kartu & teks berjalan serempak
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (isFlashActive) {
      root.dataset.night = 'true';
    } else {
      delete root.dataset.night;
    }
    return () => {
      delete root.dataset.night;
    };
  }, [isFlashActive]);

  const handleToggleAdmin = () => {
    setIsAdmin((prev) => {
      const next = !prev;
      if (next) {
        localStorage.setItem('mig-apparel-admin-mode', 'true');
        showToast('unlock', 'Mode Admin Aktif');
      } else {
        localStorage.removeItem('mig-apparel-admin-mode');
        showToast('lock', 'Mode Admin Dinonaktifkan');
      }
      return next;
    });
  };

  // Siapkan data kategori yang sedang tampil (digabung dengan kustomisasi & sub-kategori aktif)
  const categoryIds = Object.keys(INITIAL_CATEGORIES) as CategoryId[];
  const baseCategory = INITIAL_CATEGORIES[displayedCategory] || INITIAL_CATEGORIES.kaos;
  const customCat = customCategories[displayedCategory] || {};
  const activeSubMeta =
    baseCategory.subCategories?.find((sub) => sub.id === displayedSubCategory) ||
    baseCategory.subCategories?.[0];
  const filteredRack =
    baseCategory.subCategories && baseCategory.subCategories.length > 0 && activeSubMeta
      ? baseCategory.rack.filter(
          (item) => (item.subCategory || baseCategory.subCategories![0].id) === activeSubMeta.id
        )
      : baseCategory.rack;

  const activeCategoryData: CategoryData = {
    ...baseCategory,
    tabLabel: customCat.tabLabel || baseCategory.tabLabel,
    heroTitle: customCat.heroTitle || activeSubMeta?.heroTitle || baseCategory.heroTitle,
    watermark: customCat.heroTitle || activeSubMeta?.heroTitle || baseCategory.watermark,
    kicker: activeSubMeta?.kicker || baseCategory.kicker,
    subtitle: activeSubMeta?.subtitle || baseCategory.subtitle,
    rack: filteredRack,
  };

  const categoryTabList = categoryIds.map((catId) => {
    const base = INITIAL_CATEGORIES[catId];
    const c = customCategories[catId] || {};
    return {
      id: catId,
      tabLabel: c.tabLabel || base.tabLabel,
    };
  });

  const runRackTransition = (
    dir: 'forward' | 'backward',
    applyState: () => void
  ) => {
    if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    if (enterRafRef.current) cancelAnimationFrame(enterRafRef.current);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      applyState();
      setActiveSlotIndex(0);
      setIsFlashActive(false);
      setTransitionPhase('idle');
      return;
    }

    setTransitionDirection(dir);
    setTransitionPhase('exiting');

    exitTimerRef.current = setTimeout(() => {
      applyState();
      setActiveSlotIndex(0);
      setIsFlashActive(false);
      setTransitionPhase('entering');

      enterRafRef.current = requestAnimationFrame(() => {
        enterRafRef.current = requestAnimationFrame(() => {
          setTransitionPhase('idle');
        });
      });
    }, 150);
  };

  const handleSelectCategory = (id: CategoryId) => {
    if (id === currentCategory) return;

    const prevIdx = categoryIds.indexOf(currentCategory);
    const nextIdx = categoryIds.indexOf(id);
    const dir: 'forward' | 'backward' = nextIdx >= prevIdx ? 'forward' : 'backward';

    setCurrentCategory(id);
    playSound('slide');

    // Sinkronkan URL (?cat=kaos|jersey|kemeja) agar link per kategori mudah disalin & dilacak
    try {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set('cat', toPublicCategorySlug(id));
      if (id === 'jersey') {
        nextUrl.searchParams.set('sub', currentSubCategory);
      } else {
        nextUrl.searchParams.delete('sub');
      }
      nextUrl.searchParams.delete('kategori');
      window.history.replaceState(window.history.state, '', nextUrl.toString());
    } catch {
      // Abaikan jika History API dibatasi
    }

    const nextCatInfo = INITIAL_CATEGORIES[id];
    const nextCatCustom = customCategories[id];
    trackCategoryView(id, nextCatCustom?.tabLabel || nextCatInfo?.tabLabel || id);

    runRackTransition(dir, () => {
      setDisplayedCategory(id);
    });
  };

  const handleSelectSubCategory = (subId: string) => {
    const subList = INITIAL_CATEGORIES[currentCategory]?.subCategories || [];
    if (subId === currentSubCategory || subList.length === 0) return;

    const prevIdx = subList.findIndex((s) => s.id === currentSubCategory);
    const nextIdx = subList.findIndex((s) => s.id === subId);
    const dir: 'forward' | 'backward' = nextIdx >= prevIdx ? 'forward' : 'backward';

    setCurrentSubCategory(subId);
    playSound('slide');

    try {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set('cat', toPublicCategorySlug(currentCategory));
      nextUrl.searchParams.set('sub', subId);
      window.history.replaceState(window.history.state, '', nextUrl.toString());
    } catch {
      // Abaikan jika History API dibatasi
    }

    const subMeta = subList.find((s) => s.id === subId);
    trackCategoryView(currentCategory, subMeta?.label || subId);

    runRackTransition(dir, () => {
      setDisplayedSubCategory(subId);
    });
  };

  const handleOrderViaWhatsApp = (order: {
    item: CategoryData['rack'][0];
    categoryId: CategoryId;
  }) => {
    const custom = customPhotos[order.item.id];
    const name = custom?.name || order.item.name;
    const color = custom?.colorName || order.item.colorName;
    const subLabel = activeCategoryData.subCategories?.find(
      (s) => s.id === (order.item.subCategory || displayedSubCategory)
    )?.label;
    const catLabel = subLabel
      ? `${activeCategoryData.tabLabel} (${subLabel})`
      : activeCategoryData.tabLabel || order.categoryId;

    let text = `Halo MIG Digital Printing, saya mau order custom / konsultasi desain edisi Lebaran & THR:\n\n`;
    text += `*Kategori:* ${catLabel}\n`;
    text += `*Model Referensi:* ${name} (${color})\n\n`;
    text += `Boleh dibantu info estimasi harga & jadwal pengerjaannya sebelum Lebaran? Terima kasih!`;

    trackWhatsAppClick({
      location: 'detail_order_cta',
      categoryId: order.categoryId,
      categoryLabel: catLabel,
      itemId: order.item.id,
      itemName: name,
      colorName: color,
    });

    window.open(getWhatsAppUrl(text), '_blank');
  };

  const handleSaveCustom = (
    itemId: string,
    data: CustomPhotoData,
    catData: CustomCategoryData
  ) => {
    const nextPhotos = { ...customPhotos, [itemId]: data };
    const nextCats = { ...customCategories, [currentCategory]: catData };

    setCustomPhotos(nextPhotos);
    setCustomCategories(nextCats);

    try {
      localStorage.setItem('mig-apparel-custom-photos', JSON.stringify(nextPhotos));
      localStorage.setItem('mig-apparel-custom-categories', JSON.stringify(nextCats));
    } catch {
      // Abaikan jika melebihi kuota
    }
  };

  const handleResetCustom = () => {
    setCustomPhotos({});
    setCustomCategories({});
    try {
      localStorage.removeItem('mig-apparel-custom-photos');
      localStorage.removeItem('mig-apparel-custom-categories');
    } catch {
      // Abaikan
    }
    setIsCustomModalOpen(false);
  };

  // Lepas Blob URL video dari memori setelah portal mengunci di tampilan rak
  const handleCompletePortal = useCallback(() => {
    setHasEnteredPortal(true);
    setTimeout(() => {
      revokeIntroPortalUrl(portalBlobUrlRef.current);
      portalBlobUrlRef.current = null;
    }, 150);
  }, []);

  return (
    <>
      <CatalogPreloader
        loaded={preloadProgress.loaded}
        total={preloadProgress.total}
        isReady={isCatalogReady}
      />

      <PortalIntro
        isActive={!hasEnteredPortal}
        isReady={isCatalogReady}
        videoSrc={portalVideoSrc}
        posterSrc={portalPosterSrc}
        isPortraitAsset={isPortraitPortal}
        onComplete={handleCompletePortal}
      >
        <main
          aria-hidden={!isCatalogReady || !hasEnteredPortal || isDetailOpen || isCustomModalOpen}
          inert={!isCatalogReady || !hasEnteredPortal || isDetailOpen || isCustomModalOpen ? true : undefined}
          className={`min-h-[100dvh] w-full flex flex-col relative overflow-x-hidden ${
            isFlashActive ? 'bg-[#070c1b]' : 'bg-[#64a2d3]'
          }`}
        >
          <h1 className="sr-only">MIG Apparel — Katalog Gantungan Interaktif Edisi Ramadan &amp; Lebaran</h1>

          {/* Latar Pemandangan Menyatu Versi Siang & Malam (Membentang hingga belakang Topbar kaca, ikut parallax halus di HP) */}
          <ScenicBackground isNight={isFlashActive} enableRackPan />

          {/* 1. Bar Atas (Header Toko & Kategori) */}
          <Topbar
            currentCategory={currentCategory}
            categories={categoryTabList}
            onSelectCategory={handleSelectCategory}
            onOpenCustomModal={() => setIsCustomModalOpen(true)}
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled((prev) => !prev)}
            isAdmin={isAdmin}
            onToggleAdmin={handleToggleAdmin}
          />

          {/* 2. Panggung Rak Gantungan 3D (Stage 1) */}
          <HangerRack
            categoryData={activeCategoryData}
            categories={categoryTabList}
            currentCategory={currentCategory}
            onSelectCategory={handleSelectCategory}
            activeSubCategory={currentSubCategory}
            onSelectSubCategory={handleSelectSubCategory}
            transitionPhase={transitionPhase}
            transitionDirection={transitionDirection}
            activeIndex={activeSlotIndex}
            onSelectIndex={setActiveSlotIndex}
            onOpenDetail={handleOpenDetail}
            customPhotos={customPhotos}
            isFlashActive={isFlashActive}
            onToggleFlash={handleToggleFlash}
            onPlaySound={playSound}
          />
        </main>
      </PortalIntro>

      {/* 3. Modal / Halaman Detail Produk (Stage 2) */}
      <DetailStage
        isOpen={isDetailOpen}
        onClose={handleCloseDetail}
        categoryData={activeCategoryData}
        activeSubCategory={displayedSubCategory}
        itemIndex={activeSlotIndex}
        onSelectIndex={setActiveSlotIndex}
        customPhotos={customPhotos}
        isFlashActive={isFlashActive}
        onToggleFlash={handleToggleFlash}
        onOrderViaWhatsApp={handleOrderViaWhatsApp}
        onPlaySound={playSound}
      />

      {/* 4. Modal Atur Katalog (Khusus Mode Admin) */}
      <CustomCatalogModal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        categoryData={activeCategoryData}
        customPhotos={customPhotos}
        customCategories={customCategories}
        onSaveCustom={handleSaveCustom}
        onResetCustom={handleResetCustom}
      />

      {/* Toast Notifikasi Mode Rahasia */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-3 md:top-6 left-1/2 -translate-x-1/2 z-[100] px-4 py-2 rounded-2xl bg-ink/95 text-surface border border-line/20 shadow-float flex items-center gap-2 text-xs sm:text-[13px] font-semibold whitespace-nowrap backdrop-blur-md transition-all"
        >
          {toast.icon === 'unlock' ? (
            <Unlock className="w-3.5 h-3.5 text-brand-ink shrink-0" />
          ) : (
            <Lock className="w-3.5 h-3.5 text-surface/60 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}
    </>
  );
}
