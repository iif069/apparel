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

// Aset latar pemandangan bertingkat versi siang (langit, awan, bukit, bunga depan, kupu-kupu)
const SCENIC_BG_URLS = [
  '/bg/sky.webp',
  '/bg/clouds.webp',
  '/bg/hills.webp',
  '/bg/flowers-peek.webp',
  '/bg/flowers-left.webp',
  '/bg/flowers-right.webp',
  '/bg/butterflies-left.webp',
  '/bg/butterflies-right.webp',
];

// Aset latar pemandangan versi malam (dimuat di latar belakang agar peralihan ke Mode Flash instan)
const SCENIC_NIGHT_BG_URLS = [
  '/bg/sky-night.webp',
  '/bg/clouds-night.webp',
  '/bg/hills-night.webp',
  '/bg/flowers-peek-night.webp',
  '/bg/flowers-left-night.webp',
  '/bg/flowers-right-night.webp',
];

/**
 * Mengumpulkan seluruh URL gambar katalog dalam urutan prioritas:
 * 1. Logo, latar pemandangan & tampak depan/samping kategori utama
 * 2. Tampak depan/samping kategori lainnya
 * 3. Tampak belakang & efek flash/reflektif semua kategori
 */
export function collectCatalogImageUrls(
  categories: Record<CategoryId, CategoryData>,
  primaryCategory: CategoryId = 'kaos'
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
  primarySubCategory?: string
): { primary: string[]; secondary: string[] } {
  const primary: string[] = [];
  const secondary: string[] = [];
  const seen = new Set<string>();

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
