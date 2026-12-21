# AGENTS.md — Panduan Konteks & Keputusan Proyek MIG Apparel

File ini adalah titik masuk utama bagi setiap AI Assistant (lintas perangkat maupun editor) agar langsung memahami arsitektur, aturan kerja, preferensi desain aktif, serta keputusan penting proyek **MIG Apparel**.

> **Wajib Dibaca di Awal Sesi**:
> 1. Baca file ini ([`AGENTS.md`](./AGENTS.md)) beserta [`RULES.md`](./RULES.md), [`DESIGN-SYSTEM.md`](./DESIGN-SYSTEM.md), dan [`AI-CONTEXT.md`](./AI-CONTEXT.md) sebelum mengubah kode.
> 2. Catat setiap **keputusan arsitektur, preferensi pengguna, atau konteks penting baru** di file ini, dan catat **log riwayat perubahan per perintah** di [`AI-CONTEXT.md`](./AI-CONTEXT.md).

---

## 1. Gambaran Proyek & Stack
- **Nama**: MIG Apparel (Katalog Gantungan Interaktif 3D — MIG Digital Printing).
- **Stack**: Next.js 15 (`output: 'export'` static export di `next.config.ts`), React 19, TypeScript, Tailwind CSS, `lucide-react`.
- **Struktur Data & Kode Utama**:
  - `src/data/catalog.json` — Daftar kategori, sub-kategori (`subCategories`), dan item produk di rak.
  - `src/data/categoryDetails.ts` — Copywriting kartu detail (*Cocok untuk* & *Keunggulan & bahan*) per kategori/sub-kategori.
  - `src/components/HangerRack.tsx` — Panggung rak gantungan 3D, rel chrome, sub-pilihan pill kategori, dan CTA.
  - `src/components/DetailStage.tsx` — Modal detail 3D (Samping/Depan/Belakang), alur order, dan tombol WhatsApp.
  - `src/components/GarmentSVG.tsx` — Renderer foto `.webp` produk + efek flash/reflektif + fallback SVG.
  - `src/config/store.ts` — Konfigurasi terpusat toko & nomor WhatsApp resmi (`+62 895-1040-5562`).
  - `public/products/` — Aset foto produk `.webp` berlatar transparan yang terkalibrasi.

---

## 2. Keputusan Desain & Teknis Aktif
1. **Tanpa Efek Liquid Glass**:
   - Dilarang memakai efek `.liquid-glass` / prisma optik. Gunakan permukaan standar MIG UI (`bg-surface/95 backdrop-blur-md`, `border-line`, `.glass` di topbar desktop).
2. **CTA Tanpa Shadow Ungu**:
   - Gunakan bayangan netral (`shadow-[0_6px_24px_rgba(0,0,0,0.08)]` atau `shadow-sm`), bukan shadow ungu.
   - Teks CTA custom seragam: `Desain custom? Chat via WhatsApp`. Desktop hanya boleh punya 1 CTA di kiri bawah footer rak; banner tengah atas khusus mobile (`md:hidden`).
3. **Ikon Seragam & Bebas Emoji**:
   - Dilarang memakai emoji Unicode di UI/toast/badge. Semua ikon dari `lucide-react`.
   - Ikon WhatsApp wajib menggunakan [`WhatsAppIcon.tsx`](./src/components/WhatsAppIcon.tsx) dengan warna netral/ungu token MIG UI (bukan hijau `#25D366`).
4. **Kategori Jersey Dibagi 2 Sub-Bagian (Edisi Ramadan)**:
   - Navbar utama tetap 3 tab (`Kaos sablon`, `Jersey printing`, `Kemeja`) agar tampilan desktop & mobile (`grid-cols-3`) tetap lega.
   - Di dalam tab `Jersey printing`, tersedia segmented pill sub-kategori (`Jersey Olahraga` & `Jersey Koko`) di atas rel gantungan, mendukung deep link `?cat=jersey&sub=koko` atau `?cat=jersey-koko`.
5. **Standar Foto Produk & Kait Gantungan (`RULES.md` Bagian 10)**:
   - Semua foto tampak samping (`*-side.webp`) **wajib menghadap ke kiri** dengan batang kawat tipis tampak samping (*edge-on*), tanpa kait lengkung `?`.
   - Seluruh aset (`front`, `back`, `side`) berlatar transparan RGBA `.webp` dengan poros kait tepat di `stemX = 50.0%` dan tinggi leher/kait yang seragam (`topPct ≈ 1.17%–1.30%`, `neckY ≈ 9.5%`).
6. **Tema Aktif & Musik Latar**:
   - Copywriting bertema **Ramadan, Lebaran & Edisi THR**; musik latar menggunakan `/bg-music-ramadan.mp3`.
7. **Arsitektur Tetap Next.js Static Export**:
   - Tetap pertahankan Next.js (`output: 'export'`) — tidak perlu migrasi ke React SPA biasa agar HTML awal tetap pre-rendered untuk SEO/preview link sekaligus tetap bisa di-host statis dengan ringan.

---

## 3. Aturan Verifikasi & Git
- Jalankan `npm run lint` dan `npm run build` (`0` error) setiap kali mengubah kode sebelum menyerahkan hasil.
- **Jangan langsung `git push origin main`** tanpa konfirmasi atau instruksi eksplisit dari pengguna (`RULES.md` Bagian 1).

---

## 4. Konteks Pekerjaan Berjalan / Tindak Lanjut
- **Jersey Koko**:
  - Model `jersey-koko-01` s/d `jersey-koko-04` (12 file `.webp` depan/samping/belakang) sudah terpasang di `src/data/catalog.json`.
  - Sisa 3 desain lengan panjang di `Downloads\jersey koko\` (`05.29.27 (2).jpeg` Navy Krem, `05.29.27 (3).jpeg` Hijau Zaitun Krem, `05.29.28.jpeg` Ungu Lavender) masih menunggu reset kuota tool generator gambar (`HTTP 429`) untuk dibuatkan `.webp` depan/samping/belakang dan ditambahkan ke `catalog.json`.
