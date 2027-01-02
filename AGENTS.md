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
2. **CTA Tanpa Shadow Ungu & Ring Berputar**:
   - Gunakan bayangan netral (`shadow-[0_6px_24px_rgba(0,0,0,0.08)]` atau `shadow-sm`) dengan border tipis `border-line` tanpa animasi ring berputar, agar fokus utama tetap tertuju pada produk dan tombol ungu `Lihat detail →`.
   - Teks CTA custom seragam: `Desain custom? Chat via WhatsApp`. Desktop hanya boleh punya 1 CTA di kiri bawah footer rak; banner tengah atas khusus mobile (`md:hidden`).
3. **Ikon Seragam & Bebas Emoji**:
   - Dilarang memakai emoji Unicode di UI/toast/badge. Semua ikon dari `lucide-react`.
   - Ikon WhatsApp wajib menggunakan [`WhatsAppIcon.tsx`](./src/components/WhatsAppIcon.tsx) dengan warna netral/ungu token MIG UI (bukan hijau `#25D366`).
4. **Kategori Jersey Dibagi 2 Sub-Bagian & Default Halaman Utama (Edisi Ramadan)**:
   - Navbar utama tetap 3 tab (`Kaos`, `Jersey`, `Kemeja`) agar tampilan desktop & mobile (`grid-cols-3`) tetap ringkas dan lega.
   - Halaman utama saat pertama dibuka langsung mengarah ke `Jersey` → `Jersey Koko` (pilihan pertama di segmented pill `Jersey Koko` & `Jersey Olahraga`). Perpindahan tab tidak menempelkan `?cat=` / `?sub=` ke URL (justru membersihkan query kategori jika ada) sehingga reload selalu kembali masuk ke `Jersey Koko`, sembari tetap mendukung deep link langsung `?cat=kaos`, `?cat=jersey&sub=olahraga`, atau `?cat=kemeja`.
   - Pil sub-kategori (`Jersey Koko` & `Jersey Olahraga`) berbagi slot tinggi tetap `h-[54px]` di bawah rak bersama tombol *Flash* dengan gaya *recessed segmented control* (`bg-ink/[0.055]` + tab aktif putih) agar tidak bersaing visual dengan bar kategori utama (`Kaos | Jersey | Kemeja`) di dock bawah serta menjaga tinggi rak seragam 100%.
   - Callout desktop kiri & kanan (`hidden lg:flex`) bertema Ramadan (`Sambut RAMADAN` di kiri; `Jersey Koko` khusus saat di `Jersey` → `koko`, `Edisi Ramadan` di `Jersey Olahraga` & `Kemeja`, atau `Edisi THR` di `Kaos`).
5. **Standar Foto Produk & Kait Gantungan (`RULES.md` Bagian 10)**:
   - Semua foto tampak samping (`*-side.webp`) **wajib menghadap ke kiri** dengan batang kawat tipis tampak samping (*edge-on*), tanpa kait lengkung `?`.
   - Seluruh aset (`front`, `back`, `side`) berlatar transparan RGBA `.webp` dengan poros kait tepat di `stemX = 50.0%` dan tinggi leher/kait yang seragam (`topPct ≈ 1.17%–1.30%`, `neckY ≈ 9.5%`).
6. **Tema Aktif & Musik Latar**:
   - Copywriting bertema **Ramadan, Lebaran & Edisi THR**; musik latar menggunakan `/bg-music-ramadan.mp3`.
   - Musik latar hanya boleh berputar saat halaman website sedang dibuka & aktif; wajib otomatis jeda saat pengguna pindah tab, pindah aplikasi, atau mengunci layar (`visibilitychange`, `blur`, `pagehide`, `freeze`).
7. **Arsitektur Tetap Next.js Static Export**:
   - Tetap pertahankan Next.js (`output: 'export'`) — tidak perlu migrasi ke React SPA biasa agar HTML awal tetap pre-rendered untuk SEO/preview link sekaligus tetap bisa di-host statis dengan ringan.
8. **Latar Belakang Pemandangan Menyatu 2 Versi Siang & Malam (`public/bg/day.webp` & `public/bg/night.webp`)**:
   - Baik panggung rak utama (`page.tsx`) maupun panggung detail produk (`DetailStage.tsx`) berbagi komponen latar seragam [`ScenicBackground.tsx`](./src/components/ScenicBackground.tsx) dengan **hanya 2 gambar menyatu berkomposisi identik 1:1** (tidak dipisah-pisah menjadi layer langit/awan/bukit/bunga terpisah agar bebas garis potongan/halo dan tetap berada bersih di belakang produk):
     - **Versi Siang (`day.webp`, default)**: Pemandangan padang rumput hijau, perbukitan, awan lembut, bunga liar di bawah, dan matahari hangat yang dilukis menyatu secara utuh bersama palet terang MIG UI.
     - **Versi Malam (`night.webp`, saat Mode Flash aktif)**: Pemandangan identik versi malam berbintang dengan bulan sabit, awan bertepi cahaya bulan, serta kontras cahaya bulan terarah & bayangan malam gelap yang realistis pada perbukitan dan bunga; dipadukan dengan kelip bintang & kunang-kunang halus di [`NightAtmosphereOverlay.tsx`](./src/components/NightAtmosphereOverlay.tsx), peralihan tema gelap atomik (`[data-night='true']` lewat `useLayoutEffect` di `page.tsx`), serta peredupan alami baju tampak samping dan non-reflektif.
     - [`WindBreezeOverlay.tsx`](./src/components/WindBreezeOverlay.tsx) di dalam `ScenicBackground` menjaga efek tiupan angin lembut sesekali tanpa menggoyang produk, dan pada layar HP latar rak utama ikut bergeser parallax halus (`--rack-pan`).
   - Seluruh animasi ambient, kunang-kunang, bintang, dan tiupan angin menghormati `prefers-reduced-motion: reduce`.
9. **Adegan Pembuka Pintu Ganda Ungu MIG Scroll-Scrubbing (`PortalIntro.tsx`, `public/intro/`)**:
   - Pengunjung yang membuka halaman utama disambut pintu ganda berwarna ungu brand MIG (`#7B29BA` / `#551C7D`, [`door-left.webp`](./public/intro/door-left.webp) & [`door-right.webp`](./public/intro/door-right.webp) `300×1536`, total `~59 KB`) dalam keadaan **tertutup rapat** (di desktop diapit kusen dan dinding studio ungu gelap agar proporsional dan tangan kiri tidak tampak terpotong).
   - Di atas pintu tampil badge **`MIG Apparel · Edisi Ramadan`**, dan animasi Lottie panah **`Scroll`** ([`LottieScrollHint.tsx`](./src/components/LottieScrollHint.tsx) & [`scrollArrowLottie.json`](./src/data/scrollArrowLottie.json)) diposisikan di area tengah pintu sejajar dekat lubang kunci (`top-[65%] md:top-[64%] -translate-y-1/2`) agar jelas terlihat di ruang ungu antara kedua lubang kunci tanpa menyentuh ibu jari maupun gagang pintu (tombol `Lewati` bawah sudah dihapus).
   - Saat di-scroll atau diusap ke atas, kedua daun pintu berayun dan bergeser terbuka ke kiri-kanan secara 3D (`translate3d` + `perspective rotateY` + `scale 100% → 106%`) dengan efek paralaks 3 lapis berlawanan kedalaman (*dolly-zoom*): latar padang rumput `day.webp` menyusut halus dari **`110% → 100%`** (selalu penuh bebas garis hitam atas-bawah), rak tengah & watermark di `HangerRack` maju dari **`92% → 100%`**, sedangkan `Topbar` & dock bawah tetap menempel penuh `100%` di tepi layar; sembari memunculkan 2 lapis tipografi editorial 3D samping secara berurutan (**`Sambut RAMADAN`** → **`Koleksi LEBARAN`**, tanpa teks *Selamat Datang* di tengah), lalu otomatis **mengunci permanen di tampilan rak** setelah terbuka penuh.
   - Gerakan *scroll* & usapan layar ditangkap lewat permukaan gestur virtual non-scrollable (`[data-portal-scroll]`, `touch-action: none`, `overflow: hidden` penuh pada `html`/`body` tanpa kontainer overflow vertikal agar Chrome Android & Safari iOS tidak memicu hide-navbar saat di-scroll). Dilewati otomatis untuk deep link `#detail` / `?detail`, `?skipIntro=1`, dan `prefers-reduced-motion: reduce`.

---

## 3. Aturan Verifikasi & Git
- Jalankan `npm run lint` dan `npm run build` (`0` error) setiap kali mengubah kode sebelum menyerahkan hasil.
- **Jangan langsung `git push origin main`** tanpa konfirmasi atau instruksi eksplisit dari pengguna (`RULES.md` Bagian 1).

---

## 4. Konteks Pekerjaan Berjalan / Tindak Lanjut
- **Jersey Koko**:
  - Seluruh 7 model (`jersey-koko-01` s/d `jersey-koko-07`, total 21 file `.webp` depan/samping/belakang — 3 lengan pendek & 4 lengan panjang) dari `Downloads\jersey koko\` sudah selesai dibuat, dikalibrasi, dan terpasang lengkap di `src/data/catalog.json`.
- **Jersey Olahraga**:
  - Model lama `jersey-04` (Kuning Oranye), `jersey-05` (Putih Navy), dan `jersey-07` (Toska Hijau · Sampel SSB) sudah dihapus dari `src/data/catalog.json` (menyisakan 4 model lama: `jersey-01`, `jersey-02`, `jersey-03`, `jersey-06`).
  - Dari 9 desain baru di `Downloads\jersey olahraga\`:
    - 6 model (`jersey-sport-01` s/d `jersey-sport-06`, total 18 file `.webp` depan/samping/belakang) sudah selesai penuh dan terpasang di `src/data/catalog.json`: Stabilo (`16.51.30.jpeg`), Putih Hijau (`16.51.31.jpeg`), Oranye Hitam (`16.51.31 (1).jpeg`), Ungu Hitam (`16.51.31 (2).jpeg`), Merah Hitam (`16.51.31 (4).jpeg`), dan Navy Stabilo (`16.51.32.jpeg`). Total rak `Jersey Olahraga` kini berisi 10 model dan sudah dinilai cukup oleh pengguna.
    - 3 desain tersisa disimpan sebagai **cadangan opsional** di `Downloads\jersey olahraga\` (jika sewaktu-waktu ingin ditambahkan/ditukar): `16.51.33.jpeg` Polo Hitam Zigzag, `16.51.33 (2).jpeg` Polo Merah Marun, dan `16.51.34 (1).jpeg` V-Neck Ungu Putih.
