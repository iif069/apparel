import { CategoryData, CategoryId, GarmentItem } from '@/types';

// Simpan referensi HTMLImageElement di memori agar bitmap hasil decode tidak di-GC browser saat berpindah tab kategori
const decodedImageCache = new Map<string, HTMLImageElement>();

const IMAGE_CONCURRENCY = 6;
const IMAGE_TIMEOUT_MS = 15000;

function pushUnique(target: string[], seen: Set<string>, url?: string | null) {
  if (!url || seen.has(url)) return;
  seen.add(url);
  target.push(url);
}

function collectItemUrls(
  item: GarmentItem,
  fields: Array<keyof Pick<GarmentItem, 'front' | 'side' | 'back' | 'flashFront' | 'flashBack' | 'reflectiveFront' | 'reflectiveBack'>>,
  target: string[],
  seen: Set<string>
) {
  for (const field of fields) {
    pushUnique(target, seen, item[field]);
  }
}

// Aset pintu ungu pembuka intro (ringan .webp ~60 KB total agar langsung siap sebelum preloader menutup)
export const INTRO_DOOR_URLS = ['/intro/door-left.webp', '/intro/door-right.webp'];

// Aset latar pemandangan menyatu versi siang
const SCENIC_BG_URLS = ['/bg/day.webp'];

// Aset latar pemandangan menyatu versi malam (dimuat di latar belakang agar peralihan ke Mode Flash instan)
const SCENIC_NIGHT_BG_URLS = ['/bg/night.webp'];

/**
 * Mengumpulkan seluruh URL gambar katalog dalam urutan prioritas:
 * 1. Logo, latar pemandangan & tampak depan/samping kategori utama
 * 2. Tampak depan/samping kategori lainnya
 * 3. Tampak belakang & efek flash/reflektif semua kategori
 */
export function collectCatalogImageUrls(
  categories: Record<CategoryId, CategoryData>,
  primaryCategory: CategoryId = 'jersey'
): string[] {
  const urls: string[] = [];
  const seen = new Set<string>();

  pushUnique(urls, seen, '/logo.svg');
  for (const bgUrl of SCENIC_BG_URLS) {
    pushUnique(urls, seen, bgUrl);
  }

  const categoryIds = Object.keys(categories) as CategoryId[];
  const orderedIds: CategoryId[] = [
    ...(categories[primaryCategory] ? [primaryCategory] : []),
    ...categoryIds.filter((id) => id !== primaryCategory),
  ];

  // Prioritas 1 & 2: Tampak depan & samping (langsung tampil di rak)
  for (const catId of orderedIds) {
    for (const item of categories[catId].rack) {
      collectItemUrls(item, ['front', 'side'], urls, seen);
    }
  }

  // Prioritas 3: Tampak belakang, aset efek flash & latar pemandangan mode malam
  for (const nightBgUrl of SCENIC_NIGHT_BG_URLS) {
    pushUnique(urls, seen, nightBgUrl);
  }
  for (const catId of orderedIds) {
    for (const item of categories[catId].rack) {
      collectItemUrls(
        item,
        ['back', 'flashFront', 'flashBack', 'reflectiveFront', 'reflectiveBack'],
        urls,
        seen
      );
    }
  }

  return urls;
}

/**
 * Memisahkan URL gambar menjadi:
 * - primary: logo + tampak depan/samping kategori utama (wajib siap sebelum masuk panggung utama)
 * - secondary: kategori lain, tampak belakang, dan aset efek flash (dimuat bertahap di latar belakang)
 */
export function collectSplitCatalogImageUrls(
  categories: Record<CategoryId, CategoryData>,
  primaryCategory: CategoryId = 'jersey',
  primarySubCategory?: string,
  includeIntroDoors = false
): { primary: string[]; secondary: string[] } {
  const primary: string[] = [];
  const secondary: string[] = [];
  const seen = new Set<string>();

  if (includeIntroDoors) {
    for (const doorUrl of INTRO_DOOR_URLS) {
      pushUnique(primary, seen, doorUrl);
    }
  }
  pushUnique(primary, seen, '/logo.svg');
  for (const bgUrl of SCENIC_BG_URLS) {
    pushUnique(primary, seen, bgUrl);
  }

  const categoryIds = Object.keys(categories) as CategoryId[];
  const orderedIds: CategoryId[] = [
    ...(categories[primaryCategory] ? [primaryCategory] : []),
    ...categoryIds.filter((id) => id !== primaryCategory),
  ];

  // Tahap 1: Tampak depan & samping kategori/sub-kategori utama
  if (categories[primaryCategory]) {
    const primaryCat = categories[primaryCategory];
    const hasSubs = Boolean(primaryCat.subCategories?.length && primarySubCategory);
    for (const item of primaryCat.rack) {
      const isPrimarySub =
        !hasSubs || (item.subCategory || primaryCat.subCategories![0].id) === primarySubCategory;
      collectItemUrls(item, ['front', 'side'], isPrimarySub ? primary : secondary, seen);
    }
  }

  // Tahap 2: Tampak depan & samping kategori lainnya
  for (const catId of orderedIds) {
    if (catId === primaryCategory) continue;
    for (const item of categories[catId].rack) {
      collectItemUrls(item, ['front', 'side'], secondary, seen);
    }
  }

  // Tahap 3: Aset latar mode malam, tampak belakang & aset efek flash semua kategori
  for (const nightBgUrl of SCENIC_NIGHT_BG_URLS) {
    pushUnique(secondary, seen, nightBgUrl);
  }
  for (const catId of orderedIds) {
    for (const item of categories[catId].rack) {
      collectItemUrls(
        item,
        ['back', 'flashFront', 'flashBack', 'reflectiveFront', 'reflectiveBack'],
        secondary,
        seen
      );
    }
  }

  return { primary, secondary };
}

function loadAndDecodeImage(url: string): Promise<void> {
  const cached = decodedImageCache.get(url);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve();
    };

    const timer = setTimeout(finish, IMAGE_TIMEOUT_MS);

    img.onload = () => {
      decodedImageCache.set(url, img);
      if (typeof img.decode === 'function') {
        img.decode().then(finish, finish);
      } else {
        finish();
      }
    };

    img.onerror = finish;
    img.src = url;

    if (img.complete && img.naturalWidth > 0) {
      decodedImageCache.set(url, img);
      if (typeof img.decode === 'function') {
        img.decode().then(finish, finish);
      } else {
        finish();
      }
    }
  });
}

/**
 * Mengunduh dan men-decode seluruh aset gambar katalog sebelum halaman utama tampil.
 */
export async function preloadAllCatalogImages(
  urls: string[],
  onProgress?: (loaded: number, total: number) => void
): Promise<void> {
  const total = urls.length;
  if (total === 0) {
    onProgress?.(0, 0);
    return;
  }

  let nextIndex = 0;
  let completed = 0;

  const runWorker = async () => {
    while (nextIndex < total) {
      const current = nextIndex++;
      await loadAndDecodeImage(urls[current]);
      completed++;
      onProgress?.(completed, total);
    }
  };

  const workerCount = Math.min(IMAGE_CONCURRENCY, total);
  await Promise.all(Array.from({ length: workerCount }, runWorker));
}

const INTRO_VIDEO_STALL_TIMEOUT_MS = 10000;
const INTRO_VIDEO_MAX_TIMEOUT_MS = 35000;

/**
 * Mengunduh poster & video portal intro ke Blob URL di memori agar scroll-scrubbing
 * berjalan mulus tanpa jeda range-request saat pengguna mulai men-scroll.
 */
export async function preloadIntroPortalMedia(
  videoUrl: string,
  posterUrl: string,
  onProgress?: (fraction: number) => void
): Promise<string | null> {
  await loadAndDecodeImage(posterUrl);
  onProgress?.(0.1);

  if (typeof window === 'undefined' || typeof fetch !== 'function') {
    onProgress?.(1);
    return null;
  }

  const controller = new AbortController();
  const maxTimer = setTimeout(() => controller.abort(), INTRO_VIDEO_MAX_TIMEOUT_MS);
  let stallTimer = setTimeout(() => controller.abort(), INTRO_VIDEO_STALL_TIMEOUT_MS);
  const resetStallTimer = () => {
    clearTimeout(stallTimer);
    stallTimer = setTimeout(() => controller.abort(), INTRO_VIDEO_STALL_TIMEOUT_MS);
  };

  try {
    const response = await fetch(videoUrl, { signal: controller.signal });
    if (!response.ok) {
      onProgress?.(1);
      return null;
    }

    resetStallTimer();
    const totalBytes = Number(response.headers.get('content-length') || 0);
    if (response.body && totalBytes > 0) {
      const reader = response.body.getReader();
      const chunks: BlobPart[] = [];
      let receivedBytes = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          resetStallTimer();
          chunks.push(value);
          receivedBytes += value.byteLength;
          const fraction = Math.min(0.98, 0.1 + 0.88 * (receivedBytes / totalBytes));
          onProgress?.(fraction);
        }
      }

      const blob = new Blob(chunks, { type: response.headers.get('content-type') || 'video/mp4' });
      onProgress?.(1);
      return URL.createObjectURL(blob);
    }

    const blob = await response.blob();
    onProgress?.(1);
    return URL.createObjectURL(blob);
  } catch {
    onProgress?.(1);
    return null;
  } finally {
    clearTimeout(stallTimer);
    clearTimeout(maxTimer);
  }
}

export function revokeIntroPortalUrl(blobUrl: string | null) {
  if (blobUrl && blobUrl.startsWith('blob:')) {
    try {
      URL.revokeObjectURL(blobUrl);
    } catch {
      // Abaikan jika sudah dibersihkan
    }
  }
}
