import { CategoryId } from '@/types';

export type DetailIconName =
  | 'graduation'
  | 'users'
  | 'store'
  | 'trophy'
  | 'gamepad'
  | 'bike'
  | 'building'
  | 'award'
  | 'compass'
  | 'wind'
  | 'droplets'
  | 'layers'
  | 'sparkles'
  | 'shield'
  | 'palette'
  | 'gift'
  | 'moon';

export interface AudienceItem {
  icon: DetailIconName;
  label: string;
}

export interface ReasonItem {
  icon: DetailIconName;
  title: string;
  summary: string;
}

export interface CategoryDetailContent {
  audienceHeading: string;
  audiences: AudienceItem[];
  reasonsHeading: string;
  reasons: ReasonItem[];
}

export const CATEGORY_DETAILS: Record<CategoryId, CategoryDetailContent> = {
  kaos: {
    audienceHeading: 'Cocok untuk momen Lebaran',
    audiences: [
      { icon: 'users', label: 'Kaos Keluarga Lebaran' },
      { icon: 'gift', label: 'Bingkisan & Kaos THR' },
      { icon: 'store', label: 'Seragam Usaha & Bukber' },
    ],
    reasonsHeading: 'Keunggulan & bahan',
    reasons: [
      {
        icon: 'wind',
        title: '100% katun halus standar distro',
        summary: 'Adem, lembut di kulit, dan nyaman dipakai silaturahmi seharian.',
      },
      {
        icon: 'sparkles',
        title: 'Sablon tajam awet & opsi menyala',
        summary: 'Warna detail tidak mudah retak, tersedia efek pantul cahaya flash.',
      },
      {
        icon: 'palette',
        title: 'Bebas custom nama keluarga & tema THR',
        summary: 'Cetak nama keluarga besar, ucapan Lebaran, atau desain THR sesuai selera.',
      },
    ],
  },
  jersey: {
    audienceHeading: 'Cocok untuk momen Ramadan',
    audiences: [
      { icon: 'trophy', label: 'Turnamen Ramadan' },
      { icon: 'gamepad', label: 'Mabar & Skuad Esport' },
      { icon: 'bike', label: 'Komunitas Ngabuburit & Bukber' },
    ],
    reasonsHeading: 'Keunggulan & bahan',
    reasons: [
      {
        icon: 'droplets',
        title: 'Kain olahraga berpori & cepat kering',
        summary: 'Ringan, sejuk, dan tetap nyaman dipakai olahraga sore jelang berbuka.',
      },
      {
        icon: 'sparkles',
        title: 'Printing full warna anti-luntur',
        summary: 'Tinta meresap ke serat kain sehingga warna tetap cerah dan tajam.',
      },
      {
        icon: 'palette',
        title: 'Custom nama, nomor & logo bebas',
        summary: 'Tiap baju bisa beda nama/nomor, gratis lihat contoh desain.',
      },
    ],
  },
  puffer: {
    audienceHeading: 'Cocok untuk acara & seragam',
    audiences: [
      { icon: 'building', label: 'THR Karyawan & Kantor' },
      { icon: 'moon', label: 'Panitia Ramadan & Masjid' },
      { icon: 'compass', label: 'Seragam Keluarga & Komunitas' },
    ],
    reasonsHeading: 'Keunggulan & bahan',
    reasons: [
      {
        icon: 'layers',
        title: 'Kain drill tebal & tidak mudah kusut',
        summary: 'Berstruktur rapi, kuat, dan tetap nyaman dipakai bersilaturahmi.',
      },
      {
        icon: 'shield',
        title: 'Bordir rapi & jahitan kuat',
        summary: 'Logo instansi, nama keluarga, dan emblem tegas serta awet dicuci.',
      },
      {
        icon: 'palette',
        title: 'Detail model & warna fleksibel',
        summary: 'Bebas atur posisi bordir, warna list, hingga lengan pendek/panjang.',
      },
    ],
  },
};

export const SUBCATEGORY_DETAILS: Record<string, CategoryDetailContent> = {
  'jersey:koko': {
    audienceHeading: 'Cocok untuk Ramadan & Lebaran',
    audiences: [
      { icon: 'moon', label: 'Tarawih & Kajian Ramadan' },
      { icon: 'users', label: 'Seragam Keluarga Lebaran' },
      { icon: 'building', label: 'Seragam Kantor & Panitia Masjid' },
    ],
    reasonsHeading: 'Keunggulan & bahan',
    reasons: [
      {
        icon: 'droplets',
        title: 'Bahan jersey sejuk & cepat menyerap keringat',
        summary: 'Ringan, adem, dan tidak mudah kusut saat dipakai tarawih, bukber, hingga silaturahmi seharian.',
      },
      {
        icon: 'sparkles',
        title: 'Kerah sanghai rapi dengan motif full printing',
        summary: 'Potongan sopan khas baju koko berpadu warna cetak menyatu ke serat kain yang anti-luntur.',
      },
      {
        icon: 'palette',
        title: 'Bebas custom motif, warna & logo keluarga',
        summary: 'Bisa pasang inisial keluarga, logo masjid atau kantor, serta pilihan lengan pendek/panjang.',
      },
    ],
  },
};

export function getCategoryDetailContent(
  categoryId: CategoryId,
  subCategoryId?: string
): CategoryDetailContent {
  if (subCategoryId) {
    const subDetail = SUBCATEGORY_DETAILS[`${categoryId}:${subCategoryId}`];
    if (subDetail) return subDetail;
  }
  return CATEGORY_DETAILS[categoryId] || CATEGORY_DETAILS.kaos;
}
