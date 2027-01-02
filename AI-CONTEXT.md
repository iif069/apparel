# AI-CONTEXT.md — Log Konteks, Perintah & Perubahan MIG Apparel

File ini menyimpan ringkasan konteks terbaru, preferensi desain pengguna, serta riwayat perintah dan perubahan kode agar asisten AI tetap sinkron meskipun berpindah perangkat (*device*) atau sesi.

> **Instruksi Wajib untuk AI**:
> 1. **Baca file ini di awal sesi** (bersama [`RULES.md`](./RULES.md) dan [`DESIGN-SYSTEM.md`](./DESIGN-SYSTEM.md)) sebelum mengubah kode.
> 2. **Perbarui file ini setiap kali selesai mengerjakan perintah pengguna**: catat tanggal, inti perintah pengguna, ringkasan perubahan & file yang terdampak, hasil verifikasi (`lint`/`build`), serta status Git (`commit`/`push`).
> 3. Jangan pernah mengembalikan fitur atau gaya visual yang sudah ditolak pengguna di bagian **Keputusan & Preferensi Aktif**.

---

## Keputusan & Preferensi Aktif Pengguna

* **Tanpa Efek Liquid Glass**:
  * Pengguna menolak penggunaan efek **liquid glass** (`.liquid-glass` / prisma optik / kilau tepi kaca).
  * Gunakan gaya permukaan standar MIG UI sesuai [`RULES.md`](./RULES.md) Bagian 7 (`bg-surface`, `bg-surface/95 backdrop-blur-md`, `.glass` standar pada bar penuh desktop, `border-line`).
* **CTA Tanpa Shadow Ungu**:
  * Tombol CTA (*Desain custom? Chat via WhatsApp* dan CTA lainnya) dilarang diberi bayangan berwarna ungu (`rgba(123,41,186,...)`); gunakan bayangan netral standar (`shadow-[0_6px_24px_rgba(0,0,0,0.08)]` atau `shadow-sm`).
* **Standar Foto Produk & Kait Gantungan** (`RULES.md` Bagian 10, commit `9275572`):
  * Seluruh foto tampak samping (`*-side.webp`) menghadap ke kiri dengan batang kawat tipis tampak samping (*edge-on*) dan poros tengah lurus di `x = 50%`.
* **Aturan Git Push** (`RULES.md` Bagian 1):
  * Jangan langsung menjalankan `git push origin main` setelah mengedit; tunggu verifikasi dan izin pengguna terlebih dahulu.
  * Wajib menjalankan `npm run lint` dan `npm run build` dengan `0` error sebelum menyerahkan hasil.

---

## Riwayat Perintah & Perubahan (Terbaru di Atas)

### 2027-01-02 (09:10 WIB) — Tingkatkan Rentang Paralaks Latar Menjadi 120% → 100%
* **Perintah Pengguna**:
  * *"Coba bg jadi dari 120"*
* **Perubahan Dilakukan**:
  * [`src/components/PortalIntro.tsx`](./src/components/PortalIntro.tsx): Mengubah nilai awal `--portal-bg-scale` dan kurva `bgScale` di `applyVisualFrame` dari `110% → 100%` menjadi `120% → 100%` (`1.2 - 0.2 * depthMix`) agar efek kedalaman (*dolly-zoom*) berlawanan arah dengan rak tengah (`92% → 100%`) dan pintu depan (`100% → 106%`) terasa lebih dramatis.
  * [`src/components/ScenicBackground.tsx`](./src/components/ScenicBackground.tsx) & [`AGENTS.md`](./AGENTS.md): Memperbarui komentar dan dokumentasi rentang skala paralaks latar menjadi `120% → 100%`.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit`, `npm run lint` (`✔ No ESLint warnings or errors`), dan `npm run build` (`✓ Compiled successfully`, 4/4 halaman statis, `Exporting (2/2)`) lulus dengan `0` error.
  * Uji visual Playwright Chrome headless pada `out/` untuk mobile (`390×720`) & desktop (`1280×800`) memverifikasi transisi skala aktual (`bg`: `1.20 → 1.1544 → 1.0422 → unlocked`; `rack`: `0.92 → 0.9382 → 0.9831 → unlocked`), bebas garis hitam atas-bawah, `window.scrollY === 0`, `0px` horizontal overflow, dan `0` runtime error.
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`Push`).

---

### 2027-01-02 (07:40 WIB) — Tambah Efek Paralaks 3 Lapis saat Pintu Terbuka (Latar 110% → 100%, Rak 92% → 100%)
* **Perintah Pengguna**:
  * *"Kalau mau ada efek paralax gimana ya"* → *"Yang poin 1 coba, tapi bg nya dibuat dari 110 ke 100"*
* **Perubahan Dilakukan**:
  * [`src/components/ScenicBackground.tsx`](./src/components/ScenicBackground.tsx): Menambahkan prop `enablePortalParallax` dengan pembungkus `data-portal-bg="true"` (`scale(var(--portal-bg-scale, 1))`) di dalam kontainer `overflow-hidden` sehingga tetap bekerja terpisah dari `--rack-pan` mobile dan tidak memengaruhi `DetailStage`.
  * [`src/components/HangerRack.tsx`](./src/components/HangerRack.tsx): Menambahkan prop `enablePortalParallax` dengan `data-portal-rack="true"` (`scale(var(--portal-rack-scale, 1))`) pada area panggung rak tengah (watermark, rel chrome, baju, pill sub-kategori & petunjuk) serta melebarkan rel kawat chrome (`-left-[12%] -right-[12%]`) agar ujung rel tidak terpotong di dalam layar saat rak berskala `92%`.
  * [`src/components/PortalIntro.tsx`](./src/components/PortalIntro.tsx) & [`src/app/page.tsx`](./src/app/page.tsx): Menghubungkan `enablePortalParallax={!hasEnteredPortal}` dan menggerakkan paralaks 3 lapis berlawanan kedalaman (*dolly-zoom*) pada `requestAnimationFrame`: latar belakang padang rumput `110% → 100%` (selalu penuh bebas garis hitam), rak baju tengah `92% → 100%`, pintu ungu depan `100% → 106%` sambil berayun, sementara `Topbar` dan dock bawah tetap menempel penuh `100%` di tepi layar.
  * [`AGENTS.md`](./AGENTS.md): Memperbarui Bagian 2 poin 9 dengan rincian efek paralaks 3 lapis tersebut.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit`, `npm run lint` (`✔ No ESLint warnings or errors`), dan `npm run build` (`✓ Compiled successfully`, 4/4 halaman statis, `Exporting (2/2)`) lulus dengan `0` error.
  * Uji visual Playwright Chrome headless pada `out/` untuk mobile (`390×720`) & desktop (`1280×800`) memverifikasi transisi skala aktual (`bg`: `1.10 → 1.0769 → 1.0212 → unlocked`; `rack`: `0.92 → 0.9384 → 0.9830 → unlocked`), `Topbar` dan rumput bawah tetap menempel penuh tanpa garis hitam, ujung rel chrome tersambung penuh, `window.scrollY === 0`, `0px` horizontal overflow, dan `0` runtime error.
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`Push`).

---

### 2027-01-02 (07:20 WIB) — Tampilkan Isi Portal Ukuran Penuh 100% & Hilangkan Garis Hitam Atas-Bawah
* **Perintah Pengguna**:
  * *"Kenapa isinya kecil dulu ya, ada hitam nya atas bawah"* (disertai screenshot Samsung Browser; memilih opsi untuk langsung tampil ukuran penuh 100% sejak awal tanpa mengecil dulu).
* **Akar Masalah**:
  * Pembungkus `stageRevealRef` (`fixed inset-0`) pada [`PortalIntro.tsx`](./src/components/PortalIntro.tsx) memulai animasi dari `transform: scale(0.93)` dengan `origin-center`, sehingga menyusutkan tinggi panggung ~3,5% di atas & bawah dan memperlihatkan latar gelap `#18062c` (ditambah vignette atas-bawah penuh) sebagai garis hitam di atas header & bawah rumput.
* **Perubahan Dilakukan**:
  * [`src/components/PortalIntro.tsx`](./src/components/PortalIntro.tsx): Menghapus `stageRevealRef` serta `transform: scale(0.93 -> 1.0)` agar panggung katalog di balik pintu langsung tampil 100% ukuran penuh (`fixed inset-0`, `transform: none`) sejak awal, dan memindahkan *vignette* tipis atas-bawah ke dalam panel pintu kiri & kanan (`leftDoorPanelRef`, `rightDoorPanelRef`) supaya celah terbuka tetap cerah bebas bayangan gelap atas-bawah.
  * [`AGENTS.md`](./AGENTS.md): Memperbarui catatan Bagian 2 poin 9 bahwa panggung di balik pintu langsung tampil ukuran penuh 100%.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit`, `npm run lint` (`✔ No ESLint warnings or errors`), dan `npm run build` (`✓ Compiled successfully`, 4/4 halaman statis, `Exporting (2/2)`) lulus dengan `0` error.
  * Uji visual Playwright Chrome headless pada `out/` untuk mobile rasio Samsung Browser (`390×720`) & desktop (`1280×800`) di kondisi tertutup, terbuka sebagian, hingga terkunci penuh mengonfirmasi `transform: none`, dimensi panggung `100%` menyentuh tepi atas & bawah tanpa garis hitam, `window.scrollY === 0`, `0px` horizontal overflow, dan `0` runtime error.
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`Push`).

---

### 2027-01-01 (18:43 WIB) — Pindahkan Animasi Scroll ke Dekat Lubang Kunci Pintu
* **Perintah Pengguna**:
  * *"Kurang bawah, coba dekat lubang kunci"* (disertai screenshot Samsung Browser yang memperlihatkan posisi sebelumnya masih sedikit menyentuh tepi ibu jari).
* **Perubahan Dilakukan**:
  * [`src/components/PortalIntro.tsx`](./src/components/PortalIntro.tsx): Memindahkan wrapper animasi Lottie **`Scroll`** ke posisi sejajar dekat lubang kunci pintu (`top-[65%] md:top-[64%] -translate-y-1/2`) sehingga berada tepat di ruang ungu bersih di antara lubang kunci kiri dan kanan tanpa menyentuh jari maupun tuas gagang.
  * [`AGENTS.md`](./AGENTS.md): Memperbarui koordinat posisi animasi Lottie `Scroll` di Bagian 2 poin 9.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit`, `npm run lint` (`✔ No ESLint warnings or errors`), dan `npm run build` (`✓ Compiled successfully`, 4/4 halaman statis, `Exporting (2/2)`) lulus dengan `0` error.
  * Uji visual Chrome headless CDP pada `out/` untuk viewport rasio Samsung Browser (`390×720`), mobile penuh (`390×844`), dan desktop (`1280×800`) mengonfirmasi ikon & teks `SCROLL` berada presisi di antara kedua lubang kunci tanpa bertumpuk dengan ibu jari maupun gagang, dengan `0` runtime error dan `0px` horizontal overflow.
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`Push`).

---

### 2027-01-01 (18:01 WIB) — Hapus Teks Selamat Datang & Tombol Lewati, Tengahkan Animasi Scroll, & Jaga Awal Masuk Selalu ke Jersey Koko
* **Perintah Pengguna**:
  * *"Hapus bagian teks yang selamat datang, terus yang di opening cta lewati hapus aja, bagian yang animasi scroll taruh agak tengahan dikit jangan terlalu atas. Terus pas pertama masuk ke katalog apparel nya langsung ke Jersey koko"* (disertai 2 screenshot Samsung Browser yang memperlihatkan `Lewati`, `Selamat Datang di MIG APPAREL`, ikon `Scroll` terlalu atas, dan tab `Kaos` akibat `?cat=kaos` menempel saat reload).
* **Perubahan Dilakukan**:
  * [`src/components/PortalIntro.tsx`](./src/components/PortalIntro.tsx):
    * Menghapus total blok teks 3D **`Selamat Datang di MIG APPAREL · Katalog Interaktif Edisi Lebaran`** (`doorwayTitleRef`), menjaga `Sambut RAMADAN` dan `Koleksi LEBARAN` di sisi kiri-kanan tetap halus lalu membuka langsung ke panggung rak tanpa teks penghalang.
    * Menghapus tombol CTA **`Lewati →`** (`skipBtnRef` / `uiHintBottomRef`) di bagian bawah layar pembuka.
    * Memindahkan posisi animasi Lottie **`Scroll`** lebih ke tengah (`top-[34%] md:top-[31%] -translate-y-1/2`, dari sebelumnya `top-[15%]`) sehingga pas berada di ruang ungu tengah-atas pintu tanpa mengenai ibu jari kiri maupun gagang emas.
  * [`src/app/page.tsx`](./src/app/page.tsx) & [`src/lib/preloadCatalog.ts`](./src/lib/preloadCatalog.ts): Menghentikan penulisan `?cat=` / `?sub=` ke URL lewat `window.history.replaceState` saat berpindah tab (dan membersihkan query param kategori jika ada), serta menyelaraskan fallback kategori ke `'jersey'` agar ketika halaman dimuat ulang selalu masuk ke **Jersey → Jersey Koko** (`01 / 07`, *Jersey Koko Ungu*).
  * [`AGENTS.md`](./AGENTS.md): Memperbarui Bagian 2 poin 4 dan poin 9.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit`, `npm run lint` (`✔ No ESLint warnings or errors`), dan `npm run build` (`✓ Compiled successfully`, 4/4 halaman statis, `Exporting (2/2)`) lulus dengan `0` error.
  * Uji visual & interaksi Chrome headless CDP pada `out/` untuk mobile (`390×844` sentuh) & desktop (`1280×800` wheel) memverifikasi posisi `Scroll` di tengah-atas (`34%` mobile / `31%` desktop) tanpa bertumpuk dengan gagang/jari, `Lewati` & `Selamat Datang` hilang bersih, langsung masuk ke **Jersey Koko** (`01 / 07`), klik `Kaos` tetap menjaga URL bersih sehingga reload kembali masuk ke **Jersey Koko**, `0` runtime error, `window.scrollY === 0`, dan `0px` horizontal overflow.
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`Push`).

---

### 2027-01-01 (16:33 WIB) — Ganti Opening Website ke Pintu Ganda Ungu MIG Tertutup -> Terbuka 3D Saat Di-scroll
* **Perintah Pengguna**:
  * *"kayaknya yang di website juga pas openingnya samain deh, pakai pintu ungu ini, awalnya tertutup pas di scrol jadi terbuka, bisa gak?"*
* **Perubahan Dilakukan**:
  * [`public/intro/door-left.webp`](./public/intro/door-left.webp) (`300×1536`, `32,4 KB`) & [`public/intro/door-right.webp`](./public/intro/door-right.webp) (`300×1536`, `26,7 KB`) *(baru)*: Membelah dan memperpanjang bagian dalam daun pintu ungu MIG secara halus di belakang ibu jari kiri dan tuas emas kanan (lengkap dengan bayangan kontak alami) agar kedua pintu bertemu rapat tanpa celah dan tanpa tabrakan gagang saat posisi awal tertutup.
  * [`src/lib/preloadCatalog.ts`](./src/lib/preloadCatalog.ts) & [`src/app/page.tsx`](./src/app/page.tsx): Menambahkan `INTRO_DOOR_URLS` ke daftar preload prioritas utama `collectSplitCatalogImageUrls` saat portal aktif (menggantikan preload video `~8 MB` sehingga waktu muat awal jauh lebih ringan dan instan tanpa video seeking).
  * [`src/components/PortalIntro.tsx`](./src/components/PortalIntro.tsx): Merombak lapisan visual portal dari pemutar video menjadi dua daun pintu ganda ungu MIG yang tertutup rapat saat `p = 0` (di desktop dibingkai kusen & dinding studio ungu gelap arsitektural), lalu terbuka ke samping (`translate3d` + ayunan 3D `perspective rotateY`) dengan kilau celah sinar hangat, penerangan panggung padang rumput `day.webp` + zoom masuk bertahap, teks kedalaman 3D berurutan (`Sambut RAMADAN` → `Koleksi LEBARAN` → `Selamat Datang di MIG APPAREL`), animasi Lottie `Scroll`, tombol `Lewati →`, dan penguncian otomatis di rak — tetap menjaga `window.scrollY === 0` (`touch-action: none`) agar navbar bawaan browser HP diam konsisten.
  * [`AGENTS.md`](./AGENTS.md): Memperbarui dokumentasi Bagian 2 poin 9.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit`, `npm run lint` (`✔ No ESLint warnings or errors`), dan `npm run build` (`✓ Compiled successfully`, 4/4 halaman statis, `Exporting (2/2)`) lulus dengan `0` error.
  * Uji visual & interaksi Chrome headless CDP pada `out/` untuk mobile (`390×844` dengan `Input.dispatchTouchEvent` usap jari) dan desktop (`1280×800` dengan `mouseWheel`) memverifikasi pintu tertutup rapat di `0%`, celah terbuka di `20%–75%`, terkunci di rak pada `100%`, tombol `Lewati →` langsung membuka rak, `window.scrollY === 0`, dan `0px` horizontal overflow.
  * Status Git: Commit & push ke `origin/main` sesuai instruksi pengguna.

---

### 2027-01-01 (15:18 WIB) — Versi Bersih Latar Padang Rumput + Rak Baju Saja (Tanpa UI) untuk Figma `Frame 1559`
* **Perintah Pengguna**:
  * *"kayaknya mending hanya bagian bg sama bajunya aja gasih? soalnya kan nanti juga bakal di tambah judul lagi"* (disertai screenshot Figma `Frame 1559`).
* **Perubahan Dilakukan**:
  * [`concepts/bg-dan-baju-mobile.png`](./concepts/bg-dan-baju-mobile.png) *(baru, `1170×2532` PNG)*: Latar [`day.webp`](./public/bg/day.webp) framing mobile (`object-[62%_center]`) dipadukan dengan rel kawat chrome dan 5 produk `Jersey Koko` asli (`06-side`, `04-side`, hero tengah `01-front`, `02-side`, `03-side`) lengkap dengan kait perak `HangerHookSVG` tanpa satu pun header, tombol UI, watermark, maupun pill—menyisakan ruang langit luas di atas untuk judul dan padang rumput di bawah untuk footer/CTA.
  * [`concepts/rak-baju-mobile-transparan.png`](./concepts/rak-baju-mobile-transparan.png) *(baru, `1170×1080` PNG RGBA transparan)*: Layer terpisah hanya rel chrome + kait + 5 baju gantung berlatar transparan dengan bayangan lembut bebas potongan agar bisa digeser atau diletakkan di depan teks/latar terpisah di Figma. Tidak mengubah kode aplikasi (`src/`).
* **Verifikasi & Status Git**:
  * Inspeksi visual penuh, simulasi komposisi di balik [`pintu-mig-ungu.png`](./concepts/pintu-mig-ungu.png), dan pengecekan bayangan transparan pada [`rak-baju-mobile-transparan.png`](./concepts/rak-baju-mobile-transparan.png) mengonfirmasi tidak ada tepi terpotong.
  * `npm run lint` (`✔ No ESLint warnings or errors`) dan `npm run build` (`✓ Compiled successfully`, `Exporting (2/2)`) lulus dengan `0` error.
  * Status Git: **Belum di-commit / belum di-push**.

---

### 2027-01-01 (15:10 WIB) — Mockup HP & Tangkapan Layar Versi Mobile MIG Apparel (Siap Figma)
* **Perintah Pengguna**:
  * *"minta gambar yang versi mobile untuk aku taruh di tengah nya"* (disertai screenshot Figma `Frame 1559` dengan celah pintu ungu terbuka di bagian tengah).
* **Perubahan Dilakukan**:
  * [`concepts/mockup-hp-mig-apparel.png`](./concepts/mockup-hp-mig-apparel.png) *(baru, `1560×3080` PNG RGBA transparan)*: Mockup iPhone Pro bertangkai titanium gelap & bilah status iOS (`9:41`, Dynamic Island) yang menampilkan antarmuka website **MIG Apparel** versi mobile aktif (`Jersey Koko` di latar `day.webp`, tombol WhatsApp custom, pil `Jersey Koko | Jersey Olahraga`, dock `Kaos | Jersey | Kemeja`, dan kartu `Jersey Koko Ungu · Lihat detail →`) lengkap dengan bayangan lembut berlatar transparan penuh (`edge alpha = 0`) agar langsung pas diletakkan di tengah celah pintu `Frame 1559`.
  * [`concepts/layar-hp-mig-apparel.png`](./concepts/layar-hp-mig-apparel.png) *(baru, `1170×2532` PNG Retina 3x)*: Tangkapan layar penuh tanpa bingkai HP langsung dari hasil build `out/?skipIntro=1` (`390×844` DPR 3) apabila ingin ditempatkan langsung di dalam frame mockup sendiri di Figma. Tidak mengubah kode aplikasi (`src/`).
* **Verifikasi & Status Git**:
  * Inspeksi visual memastikan rasio `390×844 @3x` simetris tanpa terpotong, bilah status selaras tanpa menutupi `Topbar`, dan seluruh 4 sisi luar `mockup-hp-mig-apparel.png` ber-alpha `0` (bayangan tidak terpotong).
  * `npm run lint` (`✔ No ESLint warnings or errors`) dan `npm run build` (`✓ Compiled successfully`, `Exporting (2/2)`) lulus dengan `0` error.
  * Status Git: **Belum di-commit / belum di-push**.

---

### 2027-01-01 (10:55 WIB) — Poster Promo Pintu Terbuka "MIG Apparel" + Aset Pintu Ungu MIG
* **Perintah Pengguna**:
  * *"butkan desain seperti referensi gambar 1, untuk website apparel, pintu gambar 2 ganti jadi warna brand mig"* (memilih hasil poster PNG resolusi tinggi + aset pintu ungu MIG terpisah siap Figma, rak gantungan 3D & produk asli MIG Apparel, serta judul *KATALOG INTERAKTIF / MIG APPAREL*).
* **Perubahan Dilakukan**:
  * [`concepts/pintu-mig-ungu.png`](./concepts/pintu-mig-ungu.png) *(baru, `1024×1536` PNG RGBA transparan tengah)*: Mengubah warna daun pintu marun pada gambar referensi ke palet ungu brand MIG (`#7B29BA` / `#551C7D`), menjaga warna kulit tangan dan gagang kuningan emas tetap utuh tanpa semburat ungu, serta melubangi celah tengah hitam secara presisi dengan tepi anti-alias bersih untuk langsung masuk Figma.
  * [`concepts/poster-pintu-mig-apparel.png`](./concepts/poster-pintu-mig-apparel.png) *(baru, `2160×2700` PNG rasio 4:5)*: Merangkai poster promosi berkonsep pintu terbuka seperti referensi dengan bingkai pintu ungu MIG di kiri-kanan, header logo resmi [`logo.svg`](./public/logo.svg) (`MIG Apparel · MIG Digital Printing`), latar taman bermandikan cahaya matahari & dedaunan atas, judul 3D tebal `KATALOG INTERAKTIF · MIG 3D APPAREL`, panggung rel kawat chrome berisi 7 produk asli `public/products/` (`kaos-03-side`, `jersey-sport-01-side`, `kemeja-06-side`, hero depan `jersey-koko-01-front` dengan tag `-8°` `Custom 3D · Rp 115rb`, `kaos-04-side`, `jersey-koko-04-side`, dan `kaos-01-side`), rumput depan, kartu CTA `BEBAS CUSTOM • PESAN VIA WHATSAPP`, serta strip footer `+62 895-1040-5562` & `mig-apparel.pages.dev`. Tidak mengubah kode aplikasi (`src/`).
* **Verifikasi & Status Git**:
  * Inspeksi visual penuh dan zoom pada area tangan, gagang emas, kait krom, tipografi, serta rumput depan mengonfirmasi tepi bersih tanpa halo.
  * `npm run lint` (`✔ No ESLint warnings or errors`) dan `npm run build` (`✓ Compiled successfully`, 4/4 halaman statis) lulus dengan `0` error.
  * Status Git: **Belum di-commit / belum di-push**.

---

### 2026-12-31 (09:10 WIB) — Ganti Ikon Panah Scroll di Atas Pintu dengan Animasi Lottie Kustom & Push ke `main`
* **Perintah Pengguna**:
  * *"https://lottie.host/b66af65a-20fe-4c67-ba4f-8e8a9ebdab45/mMxBPP0gAn.json pakai animasi yang ini unntuk panah nya, terus push"*
* **Perubahan Dilakukan**:
  * [`src/data/scrollArrowLottie.json`](./src/data/scrollArrowLottie.json): Menyimpan aset animasi Lottie (`9,8 KB`, `72×72` garis putih kapsul + panah turun) secara lokal agar instan tanpa latensi jaringan eksternal.
  * [`package.json`](./package.json) & `package-lock.json`: Menambahkan dependensi `lottie-web`.
  * [`src/components/LottieScrollHint.tsx`](./src/components/LottieScrollHint.tsx): Komponen ringan pemutar SVG Lottie (`lottie-web/build/player/lottie_light` dimuat dinamis khusus sisi klien), otomatis mulai memutar dari awal saat preloader selesai dan berhenti di frame puncak (`40`) bila pengguna mengaktifkan `prefers-reduced-motion: reduce`.
  * [`src/components/PortalIntro.tsx`](./src/components/PortalIntro.tsx) & [`src/app/globals.css`](./src/app/globals.css): Mengganti SVG statis sebelumnya di atas pintu gerbang (`Scroll`) dengan `LottieScrollHint` serta membersihkan keyframe CSS lama yang tidak terpakai.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit`, `npm run lint`, `npm run build` (`0` error), serta uji Chrome headless (`1280×800` & `390×844`, `0` runtime error).
  * Status Git: Commit & push ke `origin/main` sesuai instruksi pengguna.

---

### 2026-12-30 (16:10 WIB) — Pakai Animasi Scroll Tema Undangan (Zamrud) di Atas Pintu & Pindah `Sambut RAMADAN` ke Kiri Bawah HP
* **Perintah Pengguna**:
  * *"pakai animasi scroll yang dari apa lupa namanya, ada di tema undangan, jadi buat diatam pintuh, dibawahnya teks scroll, terus yang sambut ramadan kalau di hp jadi di kiri bawah"* (merujuk tema **Zamrud** di `Kasir-MIG-DIGITAL-PRINTING\apps\undangan\src\components\ScrollHint.jsx`).
* **Perubahan Dilakukan**:
  * [`src/app/globals.css`](./src/app/globals.css): Menambahkan keyframe & kelas `.animate-scroll-wheel` serta `.animate-scroll-arrow` (ikon tetikus dengan roda turun + panah chevron berkedip) identik dengan `ScrollHint` tema Zamrud serta dukungan `prefers-reduced-motion: reduce`.
  * [`src/components/PortalIntro.tsx`](./src/components/PortalIntro.tsx):
    * Memasang ikon animasi `ScrollHint` beserta teks **`Scroll`** tepat di bawahnya di posisi **atas pintu gerbang** (`top-[26%] md:top-[18%]`, memudar saat mulai scroll agar tidak bertumpukan dengan judul di atas pintu), menyederhanakan bar bawah menjadi tombol **`Lewati →`** yang bersih.
    * Memindahkan posisi **`Sambut RAMADAN`** khusus layar HP ke **kiri bawah** (`top-[73%] md:top-[28%]`) dengan arah gerak keluar yang menjauhi pusat pintu (`yDir`) serta menyempurnakan `origin-left`/`origin-right` & kurva geser horizontal khusus HP agar teks samping tetap terbaca utuh sebelum memudar keluar.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit`, `npm run lint`, `npm run build` (`0` error), serta uji visual Chrome headless (`desktop` `1280×800` & `mobile` `390×844`, `0` runtime error, `0px` horizontal overflow).
  * Status Git: **Belum di-commit / belum di-push** (menunggu verifikasi pengguna).

---

### 2026-12-30 (16:02 WIB) — Aset PNG Gantungan Baju Tampak Depan & Samping (Siluet + Foto Jersey Koko)
* **Perintah Pengguna**:
  * *"minta foto gantungan baju tampak depan dan samping"* (disertai screenshot Figma `Frame 1481` desain *Coming soon* bertema Ramadan di samping referensi `coming-soon-mig-vector.png`).
* **Perubahan Dilakukan**:
  * [`concepts/gantungan-baju/siluet-gantungan-depan.png`](./concepts/gantungan-baju/siluet-gantungan-depan.png) (`1416×1850`), [`siluet-gantungan-samping-kiri.png`](./concepts/gantungan-baju/siluet-gantungan-samping-kiri.png) (`550×1850`), & [`siluet-gantungan-samping-kanan.png`](./concepts/gantungan-baju/siluet-gantungan-samping-kanan.png) (`550×1850`): Siluet gelap PNG RGBA transparan dengan kait lengkung seragam, lubang hanger berlubang transparan pada tampak depan, serta profil lengan pendek menyamping & keliman bawah sejajar 1:1 untuk ditempel di 5 panel `Frame 1481`.
  * [`concepts/gantungan-baju/foto-jersey-koko-depan.png`](./concepts/gantungan-baju/foto-jersey-koko-depan.png) (`896×1200`), [`foto-jersey-koko-samping-kiri.png`](./concepts/gantungan-baju/foto-jersey-koko-samping-kiri.png) (`369×1200`), & [`foto-jersey-koko-samping-kanan.png`](./concepts/gantungan-baju/foto-jersey-koko-samping-kanan.png) (`369×1200`): Alternatif foto produk asli **Jersey Koko Ungu** berlatar transparan PNG dengan tinggi kait dan keliman yang diselaraskan 1:1. Tidak mengubah kode aplikasi (`src/`).
* **Verifikasi & Status Git**:
  * Inspeksi visual penuh dan simulasi rak 5 panel ungu memverifikasi tepi halus dan kelurusan kait/keliman, serta `npm run lint` dan `npm run build` lulus (`0` error).
  * Status Git: **Belum di-commit / belum di-push**.

---

### 2026-12-30 (14:35 WIB) — Mockup Combo Laptop + HP Versi Sejajar di Samping
* **Perintah Pengguna**:
  * *"boleh minta mockup yang itu gak, tapi hp nya jangan dibawah tapi disamping aja"* (disertai screenshot Figma `Frame 1480` yang memperlihatkan `mockup-combo-laptop-hp-koko` menutupi kartu fitur di bawahnya).
* **Perubahan Dilakukan**:
  * [`concepts/mockup-combo-laptop-hp-koko-samping.png`](./concepts/mockup-combo-laptop-hp-koko-samping.png) *(baru, `2517×1316` RGBA transparan)*: Membuat ulang mockup combo MacBook + iPhone tema *Jersey Koko · Padang Rumput Siang* dengan iPhone dipindah ke samping kanan sejajar garis dasar alas MacBook (jarak `22px` di samping bingkai layar MacBook, tidak menjorok ke bawah maupun menutupi layar laptop).
  * [`concepts/mockup-combo-laptop-hp-koko-samping-terpisah.png`](./concepts/mockup-combo-laptop-hp-koko-samping-terpisah.png) *(baru, `2692×1316` RGBA transparan)*: Alternatif terpisah penuh di sebelah kanan luar ujung alas MacBook (tanpa tumpang-tindih sama sekali dengan bingkai maupun alas laptop). Tidak mengubah kode aplikasi (`src/`).
* **Verifikasi & Status Git**:
  * Inspeksi visual penuh dan detail *zoom* sambungan/status bar mengonfirmasi zero crop layar, bayangan menyatu halus, serta `npm run lint` dan `npm run build` lulus (`0` error).
  * Status Git: **Belum di-commit / belum di-push**.

---

### 2026-12-30 (13:20 WIB) — Ganti Scroll Native ke Gestur Virtual (`touch-action: none`) Agar Navbar Browser HP Benar-Benar Tidak Pernah Hilang
* **Perintah Pengguna**:
  * *"sama aja. navbar bawaan browser masih bisa jadi layar penuh"*
* **Akar Masalah**:
  * Pada Chrome Android, kontainer `overflow-y: auto` yang memenuhi layar tetap meneruskan *compositor scroll gesture* ke *BrowserControlsOffsetManager* sehingga address bar tetap tersembunyi ketika diusap ke atas.
* **Perubahan Dilakukan**:
  * [`src/components/PortalIntro.tsx`](./src/components/PortalIntro.tsx): Menghapus total kontainer `overflow-y: auto` dan menggantinya dengan permukaan gestur non-scrollable (`[data-portal-scroll]`, `touch-action: none`, serta `preventDefault()` non-pasif pada `wheel` dan `touchmove`) lengkap dengan fisika momentum inersia jari (`velocityRef`) serta dukungan tombol panah/spasi keyboard. Karena tidak ada *native vertical scroll* sama sekali di seluruh halaman, Chrome Android & Safari iOS menjaga navbar bawaan browser tetap diam konsisten sepanjang portal.
  * [`AGENTS.md`](./AGENTS.md): Memperbarui penjelasan mekanisme gestur virtual pada Bagian 2 poin 9.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit`, `npm run lint`, `npm run build` (`0` error), dan uji Chrome headless dengan simulasi *wheel* desktop & *touch swipe* (`Input.dispatchTouchEvent`) mobile mengonfirmasi `scrollHeight === innerHeight`, `window.scrollY === 0`, progres video & 3 fase teks berjalan mulus, serta penguncian rak dan tombol `Lewati` lulus.
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`push`).

---

### 2026-12-30 (10:20 WIB) — Jaga Navbar Bawaan Browser HP Tetap Konsisten Saat Di-scroll
* **Perintah Pengguna**:
  * *"oh ya, inikan website ini klo di scroll jadi mode bersih yang di browser, gimana kalau mau di scroll pun navbar bawaan browser gk usah hilang, jadi biar konsisten"*
* **Perubahan Dilakukan**:
  * [`src/components/PortalIntro.tsx`](./src/components/PortalIntro.tsx): Memindahkan jalur scroll `260%` ke dalam kontainer scroll internal `fixed inset-0 overflow-y-auto overscroll-y-contain` (`[data-portal-scroll="true"]`) sembari mengunci `html` & `body` di `overflow: hidden; height: 100%; overscroll-behavior: none` selama portal aktif. Dengan `window.scrollY` selalu `0`, Chrome Android & Safari iOS tidak lagi menyembunyikan address bar bawaan browser saat pengunjung men-scroll, menjaga tinggi layar dan bingkai visual 100% konsisten dari awal hingga mengunci di rak.
  * [`AGENTS.md`](./AGENTS.md): Mencatat mekanisme kontainer scroll internal pada Bagian 2 poin 9.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit`, `npm run lint`, `npm run build` (`0` error), dan uji Chrome headless (`desktop` `1280×800` & `mobile` `390×844`) memverifikasi scroll internal berjalan mulus sementara `window.scrollY` tetap `0` di seluruh tahap, `0px` overflow, dan tombol `Lewati` lulus.
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`push`).

---

### 2026-12-30 (07:10 WIB) — Hilangkan Celah Putih Saat Navbar Browser HP Menyusut
* **Perintah Pengguna**:
  * *"saat aku coba di browser kan biasanya suka ada navbar bawaan browser ya, pas di scroll baru hilang, nah pas hilang video openingnya gak langsung penuh, ada putih dulu. kalau dari awal di hp hp layar penuh bisa gak, jadi navbar bawaan browser gk ada"*
* **Perubahan Dilakukan**:
  * [`src/components/PortalIntro.tsx`](./src/components/PortalIntro.tsx): Mengganti pembungkus `sticky top-0 h-[100dvh]` menjadi `fixed inset-0` (`stageRevealRef` & `portalLayerRef`), merentangkan media `<video>` + poster pembuka setinggi layar maksimal `100lvh` (`h-[100vh] h-[100lvh] min-h-full`) agar saat toolbar browser HP bergeser hilang tidak muncul jeda putih sama sekali, serta menyetel warna latar sementara `html` & `body` ke `#050811` selama adegan portal aktif (tombol & petunjuk tetap memakai `fixed inset-0` agar aman di atas toolbar).
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit`, `npm run lint`, `npm run build` (`0` error), dan uji Chrome headless (`desktop` `1280×800` & `mobile` `390×844`, `0` runtime error, `0px` horizontal overflow).
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`push`).

---

### 2026-12-30 (07:00 WIB) — Koreografi Teks 3D Berurutan (Kiri → Kanan → Selamat Datang di Atas Pintu)
* **Perintah Pengguna**:
  * *"teks nya jangan bareng satu2, misal sisi kiri lebih dulu, terus kanan, terus di atas pintu dikasih teks juga, ucapan selamat datang di website atau ucapan apa gitu di atasnya biar lebih cinematic"*
* **Perubahan Dilakukan**:
  * [`src/components/PortalIntro.tsx`](./src/components/PortalIntro.tsx): Mengganti helper menjadi `applySequentialDepthText` dengan koreografi 3 tahap berurutan saat scroll:
    1. **`Sambut RAMADAN`** (kiri agak atas, `0.00` → `0.35`): muncul sejak awal, mendekat ke kiri, membesar & memburam.
    2. **`Koleksi LEBARAN`** (kanan agak bawah, `0.16` → `0.56`): muncul dari kejauhan menuju fokus (`0.28`), lalu melintas membesar & memburam ke kanan.
    3. **`Selamat Datang di MIG APPAREL · Katalog Interaktif Edisi Lebaran`** (terpusat di atas lengkungan pintu, `0.42` → `0.81`): masuk ke fokus tepat di atas gerbang yang terbuka lalu melintas ke atas sebelum menyatu ke padang rumput & rak.
  * [`AGENTS.md`](./AGENTS.md): Memperbarui catatan koreografi teks 3D berurutan pada Bagian 2 poin 9.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit`, `npm run lint`, `npm run build` (`0` error), dan uji visual Chrome headless (`desktop` `1280×800` & `mobile` `390×844`) memverifikasi tiap fase teks berurutan (`0%`, `30%`, `56%`, `83%`, dan terkunci `100%`).
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`push`).

---

### 2026-12-30 (06:28 WIB) — Konsep Poster Teaser "COMING SOON" MIG Apparel
* **Perintah Pengguna**:
  * *"tolong buatkan konsep kayak gini pakai warna brand mig, siluet nya ganti jadi sikuet gantungan baju di rak, baju yang tengah terbuka, tulisan nya coming soon"* + *"kiirim hasilnya kesini"*
* **Perubahan Dilakukan**:
  * [`concepts/coming-soon-mig-concept.png`](./concepts/coming-soon-mig-concept.png) *(baru, `2160×2880`)* & [`concepts/coming-soon-mig-vector.png`](./concepts/coming-soon-mig-vector.png) *(baru, alternatif vektor `2160×2700`)*: Membuat konsep poster teaser **COMING SOON** dengan palet brand **MIG Digital Printing / MIG Apparel** (`#7B29BA`, `#551C7D`, `#F4EBFA`, hitam studio, putih), emblem monogram `MIG` resmi dari `public/logo.svg`, grid perspektif ungu di atas, judul `COMING SOON` + lencana `3D`, dan panggung 5 panel ungu bercahaya dengan rak gantungan horizontal berisi 4 siluet baju tampak samping + 1 siluet baju tengah terbuka menghadap depan di atas lantai pantul (*glossy*). Tidak mengubah kode aplikasi (`src/`).
* **Verifikasi & Status Git**:
  * `npm run lint` dan `npm run build` lulus (`0` error), serta inspeksi visual kedua PNG resolusi penuh.
  * Status Git: **Belum di-commit / belum di-push**.

---

### 2026-12-30 (06:25 WIB) — Tambah Teks 3D Scroll-Parallax "Sambut RAMADAN" & "Koleksi LEBARAN" di Video Pembuka
* **Perintah Pengguna**:
  * *"apakah bisa ditambah teks di opening video nya? kayak teks di samping nya pas di scroll jadi makin dekat, makin blur, jadi kek efek 3d gitu"* → memilih teks **`Sambut RAMADAN`** (kiri agak atas) dan **`Koleksi LEBARAN`** (kanan agak bawah) yang meluncur mendekat ke pinggir, membesar, dan memburam saat di-scroll.
* **Perubahan Dilakukan**:
  * [`src/components/PortalIntro.tsx`](./src/components/PortalIntro.tsx): Menambahkan `applyDepthCallout` dan dua layer tipografi `Sambut RAMADAN` (`leftCalloutRef`) & `Koleksi LEBARAN` (`rightCalloutRef`) dengan perspektif 3D (`perspective(900px)`, `rotateY`, `scale`, pergeseran X/Y menjauh dari pusat gerbang, dan `filter: blur(...)` progresif pada 60fps di `requestAnimationFrame`).
  * [`AGENTS.md`](./AGENTS.md): Mencatat efek teks 3D pembuka pada Bagian 2 poin 9.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit`, `npm run lint`, `npm run build` (`0` error), dan uji visual Chrome headless pada `out/` (`desktop` `1280×800` & `mobile` `390×844`) di posisi awal, `25%` scroll (efek 3D membesar & blur), `55%` scroll, dan saat mengunci di rak.
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`push`).

---

### 2026-12-30 — Tambah Video Portal Khusus Portrait HP (`1080×1920`)
* **Perintah Pengguna**:
  * *"buat khusus buat hp juga biar maksimal hehe"* → memasang video hasil Google Flow versi `9:16` (`Camera_moves_down_garden_path_92e91a82_1080p.mp4`) sebagai video & poster khusus layar HP (`< 768px`).
* **Perubahan Dilakukan**:
  * [`public/intro/portal-mobile.mp4`](./public/intro/portal-mobile.mp4) (`7.689.935` byte, `1080×1920`, 24fps, *all-intra* `-g 1 -bf 0` CRF 23 tanpa audio) & [`public/intro/portal-mobile-poster.webp`](./public/intro/portal-mobile-poster.webp) (`448.460` byte, `1080×1920`, WebP kualitas 92): Video & poster portrait native khusus HP yang berakhir tepat pada framing `object-[62%_center]` `day.webp`.
  * [`src/app/page.tsx`](./src/app/page.tsx) & [`src/components/PortalIntro.tsx`](./src/components/PortalIntro.tsx): Memilih aset portrait `portal-mobile.*` secara eksklusif pada layar `< 768px` dan landscape `portal.*` pada `>= 768px` (tanpa mengunduh ganda), serta menahan `objectPosition: 50% 50%` pada varian portrait (`isPortraitAsset`) agar langsung selaras dengan `ScenicBackground`.
  * [`AGENTS.md`](./AGENTS.md): Memperbarui catatan arsitektur portal responsif 2 orientasi.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit`, `npm run lint`, `npm run build` (`0` error), dan uji Chrome headless (`desktop` memverifikasi `1920×1080`; `mobile` memverifikasi `1080×1920`, `0` runtime error, `0px` overflow, penguncian rak & tombol `Lewati`).
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`push`).

---

### 2026-12-29 (16:15 WIB) — Tingkatkan Video & Poster Portal ke 1080p Tajam
* **Perintah Pengguna**:
  * *"videonya jadi burik"*
* **Perubahan Dilakukan**:
  * [`public/intro/portal.mp4`](./public/intro/portal.mp4) (`7.993.724` byte, `1920×1080`, 24fps, *all-intra* `-g 1 -bf 0` CRF 23 tanpa audio) & [`public/intro/portal-poster.webp`](./public/intro/portal-poster.webp) (`506.502` byte, `1920×1080`, WebP kualitas 92): Menghilangkan *downscale* `720p` CRF 26 dan mengembalikan resolusi asli penuh `1080p` agar dedaunan, ukiran kayu pintu, dan jalan setapak batu tampil tajam di layar desktop maupun HP DPR tinggi.
  * [`src/lib/preloadCatalog.ts`](./src/lib/preloadCatalog.ts): Mengubah timeout *preload* video dari batas total keras `12s` menjadi *stall timeout* `10s` (batas total `35s`) agar unduhan `1080p` tidak terputus di tengah pada koneksi seluler.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit`, `npm run lint`, `npm run build` (`0` error), dan verifikasi Chrome headless (`desktop` `1280×800`, `mobile` `390×844`, `0` runtime error, `0px` horizontal overflow).
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`push`).

---

### 2026-12-29 (15:15 WIB) — Ganti Video Pembuka ke Taman Malam Ramadan & Pintu Terbuka Bertahap
* **Perintah Pengguna**:
  * *"kurang suka bagian depan nya, ada gambar suasana yang lain gak, yang pas buat ramadan"* → memilih suasana **taman malam Ramadan bernuansa biru malam tenang dengan lentera keemasan hangat**, lalu meminta *"aku pengen pintu awalnya agak tertutup kemudian semakin mendekat semakin terbuka"* sebelum menghasilkan video `Camera_moving_down_garden_path_9867e964_1080p.mp4` di Google Flow.
* **Perubahan Dilakukan**:
  * [`public/intro/portal.mp4`](./public/intro/portal.mp4) (`3.403.941` byte, `1280×720`, 24fps, 4.01s, *all-intra* `-g 1 -bf 0` CRF 26 tanpa audio) & [`public/intro/portal-poster.webp`](./public/intro/portal-poster.webp) (`234.694` byte): Mengganti video & poster pembuka ke adegan jalan setapak taman malam Ramadan dengan gerbang pintu kayu hampir menutup yang berangsur terbuka lebar hingga menembus ke `day.webp`.
  * [`src/components/PortalIntro.tsx`](./src/components/PortalIntro.tsx): Menyelaraskan jendela waktu aktif video (`ACTIVE_VIDEO_END_SECONDS = 3.92`) serta ambang pan & *crossfade* (`0.87` → `0.985`) supaya kedua daun pintu sudah bersih keluar layar sebelum menyatu ke `<ScenicBackground />`.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit`, `npm run lint`, `npm run build` (`0` error), serta audit Chrome headless pada `out/` (`desktop` `1280×800` & `mobile` `390×844`, `0` runtime error, `0px` horizontal overflow, video ter-preload Blob, dan penguncian ke rak + tombol `Lewati` berjalan bersih).
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`push`).

---

### 2026-12-29 — Tambah Adegan Pembuka Video Portal Ramadan Berbasis Scroll & Kunci ke Rak
* **Perintah Pengguna**:
  * *"sekarang aku ingin buat website apparel tapi pake video gitu, misal dari lubang kecil gitu, terus masuk di dalamnya masuk jadi ke website yang jadi bg ini"* -> memilih adegan pembuka sinematik tema Ramadan yang **digerakkan ikut scroll** dan **langsung mengunci di tampilan rak**, serta membuat Frame Awal malam sinematik redup yang proporsional untuk HP & desktop sebelum digenerate di Google Flow (`Camera_moving_through_stone_hall_27e0428b.mp4`).
* **Perubahan Dilakukan**:
  * [`public/intro/portal.mp4`](./public/intro/portal.mp4) & [`public/intro/portal-poster.webp`](./public/intro/portal-poster.webp) *(baru)*: Mengoptimalkan video hasil Google Flow (`1280×720`, 24fps, 4.03s) menjadi video *all-intra* (`-g 1 -bf 0`, tanpa audio, `+faststart`, `2,19 MB`) serta mengekstrak poster frame 0 WebP (`38,7 KB`) agar bebas kedip hitam dan responsif saat *scroll-scrubbing*.
  * [`src/lib/preloadCatalog.ts`](./src/lib/preloadCatalog.ts): Menambahkan `preloadIntroPortalMedia` dan `revokeIntroPortalUrl` untuk memuat poster & video portal ke Blob URL di memori bersamaan dengan `CatalogPreloader`.
  * [`src/components/PortalIntro.tsx`](./src/components/PortalIntro.tsx) *(baru)*: Komponen pembuka `260svh` dengan panggung *sticky* `100dvh` berbasis `requestAnimationFrame` (tanpa re-render React saat scroll), penyelarasan `object-position` HP (`50%` → `62%`) dan desktop (`50% 50%` → `50% 42%`), *crossfade* mulus ke `<ScenicBackground />`, tombol aksesibilitas **`Lewati`**, dan penguncian otomatis ke tampilan rak (`window.scrollTo(0, 0)` + melepas spacer).
  * [`src/app/page.tsx`](./src/app/page.tsx): Mengintegrasikan `<PortalIntro />`, preload paralel video + katalog utama, proteksi `inert`/`aria-hidden` pada `<main>` selama masih di gerbang pembuka, serta bypass otomatis untuk tautan `#detail`/`?detail`, `?skipIntro=1`, dan `prefers-reduced-motion: reduce`.
  * [`AGENTS.md`](./AGENTS.md): Mencatat keputusan desain Bagian 2 poin 9 terkait portal video pembuka *scroll-scrubbing*.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit`, `npm run lint` (`✔ No ESLint warnings or errors`), dan `npm run build` (`✓ Compiled successfully`, static export 4/4 halaman, `Exporting (2/2)`) lulus dengan `0` error.
  * Audit browser Chrome headless pada `out/` untuk desktop (`1280×800`) dan mobile (`390×844`, `0` error runtime, `0px` horizontal overflow) memverifikasi video dimuat sebagai Blob URL (`readyState: 4`), `currentTime` mengikuti scroll dengan mulus (`0s` → `2.22s` → crossfade `day.webp`), penguncian rak berjalan bersih (`scrollY = 0`, `scrollHeight = innerHeight`), dan tombol `Lewati` langsung membuka rak.
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`push`).

---

### 2026-12-28 — Satukan Latar Pemandangan Jadi 2 Versi Sama (Siang & Malam Realistis)
* **Perintah Pengguna**:
  * *"Kayaknya bagusan semua nyatu ya bg ya. Coba gak usah dipisah, jadi cukup bikin bg yang sama 2 aja, versi siang dan malam"*
  * Konfirmasi preferensi: matahari & bulan dilukis langsung di 2 gambar latar, seluruh elemen latar berada di belakang produk (tanpa layer bunga terpisah di depan baju), efek tiupan angin & kunang-kunang/bintang halus tetap dipertahankan.
  * Masukan visual lanjutan: *"Bagian bg malamnya kurang realistis harusnya ada bagian yang terkena cahaya bulan ada yang gelap"*
* **Perubahan Dilakukan**:
  * [`public/bg/day.webp`](./public/bg/day.webp) & [`public/bg/night.webp`](./public/bg/night.webp) *(baru; menggantikan 14 file layer terpisah lama)*: Membuat satu pemandangan utuh bergaya cat air padang rumput & perbukitan hijau versi siang (dengan matahari hangat bersinar di balik awan) dan versi malam berkomposisi 1:1 (dengan bulan sabit, langit malam berbintang, serta pencahayaan bulan terarah yang menerangi tepi awan & lembah tengah sementara pepohonan kiri, bagian bawah awan/bukit, dan sudut padang rumput jatuh ke bayangan gelap malam yang realistis).
  * [`src/components/ScenicBackground.tsx`](./src/components/ScenicBackground.tsx) *(baru)*: Komponen latar bersama untuk panggung rak dan halaman detail yang menampilkan `day.webp` + `night.webp` (crossfade `540ms`), parallax geser HP opsional (`--rack-pan`), [`NightAtmosphereOverlay.tsx`](./src/components/NightAtmosphereOverlay.tsx), dan [`WindBreezeOverlay.tsx`](./src/components/WindBreezeOverlay.tsx).
  * [`src/app/page.tsx`](./src/app/page.tsx), [`src/components/HangerRack.tsx`](./src/components/HangerRack.tsx), & [`src/components/DetailStage.tsx`](./src/components/DetailStage.tsx): Menghubungkan `<ScenicBackground />` secara seragam dan menghapus seluruh layer gambar terpisah (`sky`, `clouds`, `hills`, `butterflies`, `flowers-*`) serta [`CelestialSkyLayer.tsx`](./src/components/CelestialSkyLayer.tsx) *(dihapus)*.
  * [`src/lib/preloadCatalog.ts`](./src/lib/preloadCatalog.ts) & [`src/app/globals.css`](./src/app/globals.css): Memperbarui daftar preload latar menjadi hanya `/bg/day.webp` (primer) & `/bg/night.webp` (sekunder) serta membersihkan CSS animasi celestial, awan, dan kupu-kupu yang tidak terpakai.
  * [`AGENTS.md`](./AGENTS.md): Memperbarui dokumentasi Bagian 2 poin 8 sesuai arsitektur latar menyatu 2 versi.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit`, `npm run lint` (`✔ No ESLint warnings or errors`), dan `npm run build` (`✓ Compiled successfully`, static export 4/4 halaman, `Exporting (2/2)`) lulus dengan `0` error.
  * Audit visual Playwright pada `out/` untuk desktop (`1280×800`) dan mobile (`390×844` & `375×667`, `0` error console, `0px` horizontal overflow) pada rak utama maupun `DetailStage` (mode Siang & Malam) mengonfirmasi latar tampil menyatu bersih tanpa garis/halo potongan, kontras cahaya bulan & bayangan gelap malam realistis, serta teks callout & UI tetap terbaca jelas.
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`Push`).

---

### 2026-12-27 (19:11 WIB) — Hilangkan Kedip Sisa Saat Transisi ke Mode Gelap (Halaman Rak & Detail)
* **Perintah Pengguna**:
  * *"Masih ada kedip² pas transisi ke mode gelap"*
* **Akar Masalah (Audit CDP Screencast `out/`)**:
  * `html.flash-transitioning` + `@property --color-ink 270ms steps(1, end)` + `will-change: background-color, border-color` pada puluhan kartu/pill `backdrop-blur-md` & `.glass` membuat Chromium menahan repaint hingga akhir, berubah ke abu-abu keruh mid-fade, lalu memutus transisi secara mendadak (`103 -> 26` dalam 16ms) ketika timer `950ms` (`flashCleanupTimerRef`) menghapus kelas transisi.
  * Teks label tombol *Flash* (`Mode Malam · Flash Aktif` + petir kuning) sempat muncul di atas kapsul putih terang sebelum background tombol selesai menggelap.
  * Callout desktop `Sambut RAMADAN` dan `Edisi THR` di [`src/components/HangerRack.tsx`](./src/components/HangerRack.tsx) memiliki `transition-colors duration-[540ms]` sehingga sempat berubah menjadi abu-abu gelap di atas langit malam sebelum mendadak memutih.
* **Perubahan Dilakukan**:
  * [`src/app/globals.css`](./src/app/globals.css) & [`src/app/page.tsx`](./src/app/page.tsx): Menghapus seluruh `@property --color-*`, `--color-on-ink`, `html.flash-transitioning`, `flashRafRef`, `flashCleanupTimerRef`, dan `transition-colors` pada `<main>`. Tema UI (`[data-night='true']` lewat `useLayoutEffect`) kini berganti serempak secara atomik dalam 1 frame sebelum cat browser pertama, tanpa fase abu-abu keruh ataupun lompatan timer `950ms`.
  * [`src/components/HangerRack.tsx`](./src/components/HangerRack.tsx), [`src/components/DetailStage.tsx`](./src/components/DetailStage.tsx), & [`src/components/GarmentSVG.tsx`](./src/components/GarmentSVG.tsx): Menghapus `transition-colors duration-[540ms]` pada callout Ramadan/THR & sorot rel chrome, serta menghapus `delay-[90ms]` pada layer malam (`sky-night`, `clouds-night`, `hills-night`, `flowers-*-night`, kupu-kupu, scrim, dan sablon *flash*) sehingga animasi berurutan matahari turun -> bulan masuk, pergeseran langit/bukit/bunga, dan pijar sablon mulai meluncur sejak frame pertama.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit`, `npm run lint` (`✔ No ESLint warnings or errors`), dan `npm run build` (`✓ Compiled successfully`, `Exporting (2/2)`) lulus dengan `0` error.
  * Audit screencast CDP 60fps & screenshot verifikasi pada desktop (`1280×800`) maupun mobile (`390×844` & `375×667`, `0px` horizontal overflow) di rak utama dan `DetailStage` mengonfirmasi peralihan UI serempak bersih tanpa fase abu-abu, tanpa loncatan akhir, dan transisi Matahari -> Bulan di balik awan tetap halus.
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`Push`).

---

### 2026-12-27 (17:55 WIB) — Perbaiki Kedip² Transisi Mode Gelap/Terang Halaman Detail + Matahari di Balik Awan & Transisi Berurutan Matahari ↔ Bulan
* **Perintah Pengguna**:
  * *"Saat coba tes flash di halaman detail, kok kayak ada kedip² dikit ya / Saat perpindahan mode gelap dan terang"*
  * *"Kasih matahari agak gedean, tapi bersembunyi dibalik awan, nanti pas model flash jadi bulan, efeknya matahari keluar, terus bulan masuk, jadi gak instant gitu transisi nya"*
* **Perubahan Dilakukan**:
  * **Perbaikan Kedip² (*Flicker*) Perpindahan Mode Gelap ↔ Terang**:
    * `src/app/globals.css`, `tailwind.config.ts` & `src/app/page.tsx`: Meregistrasi token warna teks/aksen (`@property --color-ink`, `--color-muted`, `--color-brand-ink`, `--color-on-ink`) dengan transisi `270ms steps(1, end)` dan memasang `flash-transitioning` 1 frame lebih awal (`requestAnimationFrame`) sebelum `useLayoutEffect` menyetel `[data-night='true']` agar perubahan warna kartu (`540ms`), *border*, latar, & teks berjalan pada satu jam browser yang sama — menghilangkan teks menghilang abu-abu/putih-di-atas-putih dan jeda 150ms.
    * `src/components/DetailStage.tsx`, `src/components/HangerRack.tsx`, `src/components/GarmentSVG.tsx`, `src/components/AngleTabs.tsx`, `src/components/Topbar.tsx`, `src/components/BackgroundMusic.tsx`: Menahan lapisan dasar versi Siang (`sky`, `clouds`, `hills`, `flowers`, baju `front`/`back`) tetap `opacity-100` di bawah overlay Malam agar tidak terjadi jeda transparansi (*alpha dip*) di tengah transisi, menyatukan `clouds.webp` & `clouds-night.webp` dalam satu wrapper `.animate-cloud-drift`, menumpuk gradasi *scrim* mobile Siang/Malam via fade `opacity` alih-alih *gradient stop swap* `0ms`, menjaga `backdrop-blur-md` permanen tanpa `transition-all` pada tombol Flash, serta melepas `transition-colors` yang tertinggal pada tombol header/pill.
  * **Matahari Besar di Balik Awan & Koreografi Berurutan Matahari ↔ Bulan (`~750ms`)**:
    * `src/components/CelestialSkyLayer.tsx` *(baru)* & `src/components/NightAtmosphereOverlay.tsx`: Memindahkan bulan sabit ke lapisan benda langit bersama Matahari besar hangat di antara layer `sky` dan `clouds` pada panggung rak (`page.tsx`) maupun detail (`DetailStage.tsx`), dilengkapi awan tipis lembut khusus layar HP (`sm:hidden`) agar matahari selalu tampak bersembunyi sebagian di balik awan di desktop maupun mobile. Saat Mode Flash aktif, matahari turun tenggelam duluan (`0–300ms`) lalu bulan sabit naik masuk (`240–740ms`) bersamaan dengan langit, awan, bukit, bintang/kunang-kunang, dan efek sablon menyala (`540ms`, berjeda awal `90ms` supaya kartu dan langit bergerak serasi; berbalik mulus saat kembali ke siang dan menghormati `prefers-reduced-motion`).
  * `AGENTS.md`: Memperbarui dokumentasi arsitektur komponen `CelestialSkyLayer.tsx` & `NightAtmosphereOverlay.tsx`.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit`, `npm run lint` (`✔ No ESLint warnings or errors`), dan `npm run build` (`✓ Compiled successfully`, `Exporting (2/2)`) lulus dengan `0` error.
  * Verifikasi Chrome headless (`out/`) lulus: mobile `390×844` & `375×667` (`0px` horizontal overflow), screenshot desktop & mobile rak + halaman detail (Matahari di balik awan & Bulan malam), serta rekaman frame CDP `ON`/`OFF` memastikan zero flicker teks tak terbaca maupun *alpha dip*.
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`Push`).

---

### 2026-12-27 (15:30 WIB) — 2 Versi Latar & UI Siang–Malam Lengkap Saat Mode Flash Aktif
* **Perintah Pengguna**:
  * *"Aku suka konsep nya. Mungkin yang ada coba flash, bg dan semuanya jadi mode malam, jadi kamu bikin 2 versi siang dan malam saat mode flash aktif"*
* **Perubahan Dilakukan**:
  * `public/bg/sky-night.webp`, `clouds-night.webp`, `hills-night.webp`, `flowers-peek-night.webp`, `flowers-left-night.webp`, `flowers-right-night.webp` *(baru)*: Membuat set latar pemandangan versi malam yang selaras 1:1 dengan siluet versi siang (langit malam berbintang, awan perak diterangi bulan, perbukitan hijau-indigo malam, dan bunga padang rumput bernuansa malam tanpa halo).
  * `src/components/NightAtmosphereOverlay.tsx` *(baru)*: Menambahkan bulan sabit lembut bertema Ramadan di langit terbuka, bintang berkelip halus, dan kunang-kunang yang melayang di padang rumput saat mode malam aktif.
  * `tailwind.config.ts` & `src/app/globals.css`: Mengubah token tema MIG UI (`page`, `surface`, `line`, `ink`, `muted`, `brand`, `brand-soft`, `brand-ink`, `.glass`) ke CSS RGB variables dengan varian `[data-night='true']` agar seluruh Topbar, pill kategori, tombol kontrol, footer, dan seluruh kartu detail otomatis beralih ke mode gelap yang kontras dan nyaman dibaca, beserta keyframe bintang & kunang-kunang (`prefers-reduced-motion: reduce` didukung).
  * `src/app/page.tsx`, `src/components/HangerRack.tsx`, `src/components/DetailStage.tsx`: Menghubungkan transisi crossfade halus antara versi Siang dan Malam pada semua layer latar, memudarkan kupu-kupu di malam hari, meredupkan rel kawat chrome & kait gantungan, menyelaraskan warna teks/ikon lewat token `brand-ink`, serta memastikan tombol toggle Mode Malam/Flash tetap tampil selama mode malam aktif agar pengguna tidak terjebak saat bergeser ke kaos non-reflektif.
  * `src/components/GarmentSVG.tsx`, `src/components/GarmentRotator.tsx`, `src/components/WindBreezeOverlay.tsx`, `src/components/Topbar.tsx`, `src/components/BackgroundMusic.tsx`, `src/components/HangerHookSVG.tsx`, `src/components/CustomCatalogModal.tsx`: Menambahkan peredupan pencahayaan malam alami pada foto tampak samping (`side-left`) dan kaos non-flash agar menyatu dengan suasana malam, menjaga kontras tombol berlatar warna (`text-white`), dan menyesuaikan visibilitas tiupan angin malam.
  * `src/lib/preloadCatalog.ts`: Memasukkan aset `*-night.webp` ke antrean preload sekunder agar peralihan siang ↔ malam berlangsung instan tanpa menunda pemuatan awal.
  * `AGENTS.md`: Memperbarui dokumentasi latar pemandangan 2 versi Siang & Malam.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit`, `npm run lint` (`✔ No ESLint warnings or errors`), dan `npm run build` (`✓ Compiled successfully`, `Exporting (2/2)`) lulus dengan `0` error.
  * Verifikasi screenshot Chrome headless pada `out/` untuk desktop (`1280×800`) dan mobile (`390×844` & `375×667`, `0px` horizontal overflow) di panggung rak (item flash & non-flash) maupun halaman detail (depan, belakang, samping, kartu info) terkonfirmasi rapi dan kontras di versi siang maupun malam.
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`Push`).

---

### 2026-12-27 (14:05 WIB) — Perbaiki Callout Desktop, Lubang Hanger Transparan, Parallax Bukit HP, Efek Tiupan Angin & Latar Halaman Detail
* **Perintah Pengguna**:
  * *"di dekstop sambut ramadan ketutup rak gantungan, beberapa baju bagian hangernya ada yang masih putih gak bolong, di bagian hp kalau bisa pas geser kiri atau kanan bg bukitnya juga ikut geser, terus kasih efek kayak tiupan angin gitu sesekali bukan bajunya yang bergoyang tapi kayak efek tiupan, kalau bisa bagian detail juga bg nya di samain dengan depan ini, kemudian push"*
* **Perubahan Dilakukan**:
  * `public/products/*.webp` (39 file tampak depan & belakang pada `kaos-04`, `kaos-05`, `kaos-07`, `kaos-08`, `jersey-02`, `jersey-03`, `jersey-sedusi`, `jersey-koko-01` s/d `07`, dan `jersey-sport-01` s/d `06`): Melubangi area putih tertutup di dalam lengkungan gantungan menjadi transparan + menghaluskan tepinya agar latar langit biru menembus bersih tanpa merusak kerah atau label leher baju.
  * `src/components/WindBreezeOverlay.tsx` *(baru)* & `src/app/globals.css`: Menambahkan efek tiupan angin lembut sesekali (pita aliran udara transparan & serpihan benih dandelion halus) tanpa menggerakkan produk, nonaktif otomatis pada `prefers-reduced-motion: reduce`.
  * `src/components/HangerRack.tsx` & `src/app/page.tsx`:
    * Memindahkan posisi callout desktop (`Sambut RAMADAN`, `Jersey Koko`, `Edisi Ramadan`, `Edisi THR`) ke ruang langit tengah samping (`top-[44%] -translate-y-1/2`, tampil mulai `1140px+` dan `1360px+` untuk rak 10 item) agar tidak pernah terpotong rel gantungan di laptop pendek maupun bertabrakan dengan baju.
    * Menambahkan *horizontal scroll parallax* halus (`--rack-pan`) pada bukit, awan, dan bunga sudut saat rak digeser kiri/kanan di HP.
    * Memasang `<WindBreezeOverlay />` di panggung depan.
  * `src/components/DetailStage.tsx`: Menyamakan latar halaman detail produk (Stage 2) dengan panggung depan (`sky`, `clouds`, `hills`, `flowers-left/right`, `butterflies`, dan `WindBreezeOverlay`), membersihkan kotak `bg-page` di panggung putar 3D mobile, menaruh teks petunjuk di dalam kapsul kaca terbaca, serta menjaga peredupan malam saat mode Flash aktif.
  * `AGENTS.md`: Memperbarui dokumentasi latar pemandangan bertingkat dan tiupan angin.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit`, `npm run lint`, dan `npm run build` lulus (`0` error); verifikasi screenshot Chrome headless pada panggung depan desktop (`1280×720` laptop pendek, `1280×800`), mobile (`390×844` + swipe parallax), dan halaman detail (`DetailStage` desktop & mobile) terkonfirmasi bersih.
  * Status Git: **Siap / sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna.

---

### 2026-12-27 (13:50 WIB) — Latar Pemandangan Padang Rumput Bertingkat (Langit, Awan, Bukit, Bunga Depan, Kupu-kupu)
* **Perintah Pengguna**:
  * *"background bisa dibuat seperti yang atas gak? bukit, terus langit, ada awan nya juga, ada yang di depan produk dikit. buat dulu background nya pakai banana 3, terus pisahin antara latar langit, bukit, bunga dll, terus nanti gabung"* (disertai screenshot referensi).
* **Perubahan Dilakukan**:
  * Membuat *master scene* via Nano Banana 3 (`gemini-nano-banana-3`), lalu memisahkannya menjadi layer terpisah dan mengekstrak alpha transparan bebas halo warna (*chroma-key matting + despill*) ke `public/bg/*.webp` (total ~357 KB):
    * `public/bg/sky.webp` *(baru)*: Latar langit gradasi biru lembut hingga kabut cakrawala hangat.
    * `public/bg/clouds.webp` *(baru)*: Awan putih lembut transparan dengan tepi halus.
    * `public/bg/hills.webp` *(baru)*: Perbukitan hijau bertingkat di belakang produk dengan langit transparan.
    * `public/bg/flowers-peek.webp`, `public/bg/flowers-left.webp`, `public/bg/flowers-right.webp` *(baru)*: Rumpun bunga liar (tulip, daisy, lavender) & rumput depan transparan untuk bingkai sudut dan sedikit menyentuh ujung bawah produk (`"ada yang di depan produk dikit"`).
    * `public/bg/butterflies-left.webp`, `public/bg/butterflies-right.webp` *(baru)*: Kupu-kupu di ruang langit samping.
  * `src/app/page.tsx`: Memasang `sky.webp` dan `clouds.webp` di `<main>` hingga belakang Topbar kaca, ikut meredup ke nuansa malam saat `isFlashActive`.
  * `src/components/HangerRack.tsx`: Menggabungkan seluruh layer dengan urutan kedalaman `z-index` (`hills` `z-[1]` -> `watermark` `z-[2]` -> `butterflies` & `callouts` `z-[4]` -> `rak & baju` `z-10` -> `bunga depan & corner` `z-20 pointer-events-none` -> `kontrol UI & footer` `z-30`), mengganti fade tepi rak mobile dari blok `from-page` ke CSS `mask-image`, membungkus teks petunjuk dalam pill terbaca, menjaga posisi callout `top-5 min-[1400px]:top-[28%]` agar bebas tabrakan pada rak 10 item, dan memastikan mode Flash meredupkan latar dengan rapi.
  * `src/app/globals.css`: Menambahkan animasi ambient halus awan & kupu-kupu (`animate-cloud-drift`, `animate-butterfly-a/b`) yang ikut dimatikan pada `prefers-reduced-motion: reduce`.
  * `src/lib/preloadCatalog.ts`: Menambahkan aset `/bg/*.webp` ke antrean preload utama agar tampil serempak tanpa kedip.
  * `AGENTS.md`: Mencatat keputusan arsitektur latar pemandangan bertingkat.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit` lulus, `npm run lint` lulus (`No ESLint warnings or errors`), dan `npm run build` lulus (`✓ Compiled successfully`, static export 4/4 halaman, `Exporting (2/2)`).
  * Verifikasi visual Chrome headless pada `out/` (`1280×800`, `1440×900`, mode Flash `Kaos`, `Jersey Olahraga` 10 item, `390×844`, dan `375×667`) mengonfirmasi `0px` overflow, tidak ada tabrakan callout maupun kupu-kupu menutupi baju, bunga depan menyentuh halus ujung bawah produk, dan seluruh kontrol MIG UI tetap terbaca jelas.
  * Status Git: **Belum di-commit / belum di-push** (menunggu verifikasi pengguna).

---

### 2026-12-25 (17:15 WIB) — Seragamkan Pencahayaan Flash & Lubang Hanger Kaos (`kaos-01`, `kaos-02`, `kaos-03`)
* **Perintah Pengguna**:
  * *"apakah versi web bajunya juga seperti ini? pencahyaan gelapnya gk sama, terus baju di kiri gak ada bolong di hangernya, coba seragam kan kaos yang ada fitur flash nya"*
* **Perubahan Dilakukan**:
  * `public/products/kaos-01-front.webp`, `public/products/kaos-01-back.webp`: Membersihkan segitiga putih tertutup di dalam lengkungan gantungan agar bolong transparan seperti kaos lainnya tanpa merusak tepi kain/kayu.
  * `public/products/kaos-02-back.webp`, `public/products/kaos-03-back.webp`: Menutup lubang alpha nyasar di area badan/huruf (termasuk lubang kecil di huruf `A` pada `ARIF` di `kaos-03-back`) agar tidak berlubang di latar berwarna.
  * `public/products/kaos-01-{front,back}-flash.webp`, `public/products/kaos-02-{front,back}-flash.webp`, `public/products/kaos-03-{front,back}-flash.webp`: Menyeragamkan tingkat kegelapan ruangan flash dan gantungan kayu di ketiga kaos fitur flash (depan & belakang seimbang; `kaos-01` lum `25`, `kaos-02` lum `17–18` tanpa hitam pekat datar, `kaos-03` lum `21–22`) serta menyamakan mask alpha 100% (`alphaDiff = 0`) antara versi normal dan flash.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit` lulus, `npm run lint` lulus (`No ESLint warnings or errors`), dan `npm run build` lulus (`✓ Compiled successfully in 8.8s`, static export 4/4 halaman, `Exporting (2/2)`).
  * Verifikasi visual Chrome pada `out/` (`1280×800` dan `390×844`) mengonfirmasi lubang hanger `kaos-01` tembus bersih dan pencahayaan gelap mode flash seragam di ketiga kaos (*Biru Dongker*, *Biru Muda*, *Merah Coral*).
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`sudah bgus, push`).

---

### 2026-12-23 (14:37 WIB) — Tambah Produk Kaos Berkah Mandiri (`kaos-abu` / `kaos-08`)
* **Perintah Pengguna**:
  * *"Tambahkan ini untuk di kaos"* + mengunggah 2 foto referensi kaos abu-abu lengan pendek (`20261118_091715.jpg`, `20261118_091733.jpg`).
* **Perubahan Dilakukan**:
  * `public/products/kaos-08-{front,side,back}.webp` *(baru)*: Menghasilkan foto gantungan tampak depan (sablon dada `GBST BERKAH MANDIRI`, badge `SAFETY FIRST` di lengan kanan & bendera Merah Putih di lengan kiri), belakang (ilustrasi `GBST KURIR CHICKEN` + pikap boks `Berkah Mandiri` `Z 8667 TD` + `PASUKAN PEMBURU WAKTU`), dan samping hadap kiri (batang kawat lurus tanpa kait `?`, bendera Merah Putih di lengan kiri), menghapus latar putih dengan proteksi warna putih bendera lengan, dan mengkalibrasi poros tengah (`stemX = 49.96%–50.04%`, `top = 0.32%–0.43%`, ukuran `708×925` depan/belakang & `276×925` samping) sesuai `RULES.md` Bagian 10.
  * `src/data/catalog.json`: Menambahkan entri `kaos-abu` (**Kaos Berkah Mandiri**, `Abu Muda · Lengan Pendek`, hex `#9B9A9E`) ke kategori `kaos` (total kini 8 model kaos).
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit` lulus, `npm run lint` lulus (`No ESLint warnings or errors`), dan `npm run build` lulus (`✓ Compiled successfully in 5.7s`, static export 4/4 halaman, `Exporting (2/2)`).
  * Verifikasi visual browser pada `1280×800` dan `390×844` mengonfirmasi posisi rel sejajar dengan kaos lain, tampak samping hadap kiri, seluruh sudut detail tampil bersih, dan judul serta keterangan footer tampil utuh tanpa terpotong elipsis.
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`Push`).

---

### 2026-12-23 (14:02 WIB) — Tambah Produk Kemeja Kerja Hijau Army (`kemeja-07`)
* **Perintah Pengguna**:
  * *"Ada tambahan untuk kemeja"* + mengunggah 3 foto referensi kemeja PDH hijau army lengan panjang (`20261208_093411.jpg`, `20261210_153430.jpg`, `20261210_153500.jpg`).
* **Perubahan Dilakukan**:
  * `public/products/kemeja-07-{front,side,back}.webp` *(baru)*: Menghasilkan foto gantungan tampak depan (bordir nama dada kanan `DEZAN KURNIAWAN, S.Pd` & logo lengan kiri), belakang (bordir `SMK MA'ARIF NU AL MUZAYYIN`), dan samping hadap kiri (batang kawat lurus tanpa kait `?`, logo lengan kiri jelas, dada kiri polos sesuai depan), menghapus latar putih secara bersih, dan mengkalibrasi poros tengah (`stemX = 49.97%–50.02%`, `top = 1.08%–1.09%`, ukuran `896×1200` depan/belakang & `430×1380` samping) sesuai `RULES.md` Bagian 10.
  * `src/data/catalog.json`: Menambahkan entri `kemeja-07` (**Kemeja Kerja Hijau Army**, `Hijau Army · Lengan Panjang`, hex `#383B29`) ke kategori `puffer` (total kini 7 model kemeja).
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit` lulus, `npm run lint` lulus (`No ESLint warnings or errors`), dan `npm run build` lulus (`✓ Compiled successfully in 5.6s`, static export 4/4 halaman, `Exporting (2/2)`).
  * Verifikasi visual browser pada `1280×800` dan `390×844` mengonfirmasi posisi rel sejajar dengan kemeja lain, tampak samping hadap kiri, semua sudut detail tampil bersih, dan teks footer tidak terpotong.
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`Push`).

---

### 2026-12-23 (13:41 WIB) — Rapikan Teks di Atas CTA & Deskripsi Halaman Detail (Audit Jakob Nielsen)
* **Perintah Pengguna**:
  * *"Sekarang tinggal teks yang di atas cta sama teks deskripsi ya. Kalau review pakai skill jacob"* → memilih `Opsi B` (`Gratis tanya harga & cek slot sebelum Lebaran`), tetap `Wajib DP`, dan menyebut `mitra konveksi pilihan`.
* **Perubahan Dilakukan**:
  * `src/components/OrderBottomBar.tsx` & `src/components/DetailStage.tsx`: Mengubah teks penenang di atas tombol **`Order & Konsultasi via WA`** menjadi **`Gratis tanya harga & cek slot sebelum Lebaran`** dengan bobot visual lebih ringan (`font-medium text-muted`), menghilangkan pengulangan kata *"Konsultasi"* & *"via WA"*.
  * `src/components/DetailStage.tsx`:
    * Meringkas deskripsi pembuka kartu identitas (`{categoryData.kicker} · Motif, warna, logo & nama bebas disesuaikan.`).
    * Memadatkan langkah 1–3 pada kartu **Alur order & estimasi** (tetap mempertahankan judul tegas **`Wajib DP sebelum desain & produksi`** dengan penjelasan penguncian antrean yang menenangkan).
    * Memperbarui kartu jaminan menjadi **`Kualitas Produksi Terjaga`** (*"Dikerjakan mitra konveksi pilihan dengan kontrol kualitas ketat MIG."*) dan menghapus tautan WA duplikat pada baris **Minimal 6 Pcs / Bisa Satuan**.
  * `src/data/categoryDetails.ts`: Memadatkan ringkasan **Keunggulan & bahan** (khususnya sub-kategori *Jersey Koko*) agar mudah dipindai dalam 1–2 baris di HP.
  * `src/config/store.ts`: Memadatkan format alamat (`Jl. Raya Rajadesa–Rancah (Seberang MIG Swalayan), Ciamis`) dan jam buka (`Buka setiap hari · 08.00–16.30 WIB`).
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit` lulus, `npm run lint` lulus (`No ESLint warnings or errors`), dan `npm run build` lulus (`✓ Compiled successfully in 7.4s`, static export 4/4 halaman, `Exporting (2/2)`).
  * Verifikasi browser pada `390×844` (Jersey Koko & Kaos) dan `1280×800` mengonfirmasi seluruh kartu detail, teks atas CTA, dan scroll bawah tampil bersih tanpa overlap.
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`Push`).

---

### 2026-12-23 (11:58 WIB) — Poles UI/UX Panggung Utama: Kurangi Kepadatan Tombol, Rapikan Footer & Ritme Vertikal
* **Perintah Pengguna**:
  * *"Dari segi ui ux, untuk tampilan visual nya gimana? Terlalu banyak tombol kah?"* → *"Semua aja hehe"* (menerapkan seluruh rekomendasi audit UI/UX dari screenshot HP).
* **Perubahan Dilakukan**:
  * `src/components/BackgroundMusic.tsx`: Meringkas tombol musik menjadi tombol ikon bulat `44×44px` di HP (`< 640px`) dan menghapus ikon speaker ganda yang redundan di desktop (`hidden sm:inline` untuk label `Musik`).
  * `src/components/HangerRack.tsx`:
    * Menenangkan border CTA **`Desain custom? Chat via WhatsApp`** (mobile atas & desktop kiri bawah) menggunakan border netral presisi `border-line` tanpa animasi ring berputar agar fokus utama tetap tertuju pada baju & tombol **`Lihat detail →`**.
    * Mengubah pil sub-kategori (**Jersey Koko** | **Jersey Olahraga**) menjadi *recessed segmented control* (`bg-ink/[0.055]` + tab aktif putih) agar tidak bertumpuk sebagai dua bar pill hitam dengan kategori utama.
    * Meringkas petunjuk interaksi menjadi 1 baris plus penghitung posisi koleksi `tabular-nums` (`01 / 07`).
    * Memindahkan bar kategori HP (`Kaos | Jersey | Kemeja`) ke dock bawah tepat di atas footer untuk menyeimbangkan ritme vertikal panggung tengah sekaligus menempatkan navigasi utama di zona jempol bawah.
    * Menyesuaikan posisi & skala watermark (`-translate-y-14 md:-translate-y-16`, `text-[22vw] ...`) serta memperbaiki logika callout kanan desktop agar kategori **Kemeja** menampilkan *Edisi Ramadan* (bukan *Jersey Koko*).
    * Menghapus teks tambahan berulang pada subjudul kartu footer agar keterangan warna & lengan (seperti `Ungu Gelap · Lengan Pendek`) tampil utuh tanpa terpotong elipsis di layar `390px`.
  * `AGENTS.md`: Memperbarui keputusan desain terkait CTA tenang tanpa ring berputar, gaya sub-kategori *recessed*, dan kondisi callout desktop.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit` lulus, `npm run lint` lulus (`No ESLint warnings or errors`), dan `npm run build` lulus (`✓ Compiled successfully in 6.1s`, static export 4/4 halaman, `Exporting (2/2)`).
  * Verifikasi visual browser pada `390×844`, `375×667`, dan `1280×800` mengonfirmasi `0px` pergeseran antar kategori, `0px` overflow di `375×667`, subjudul footer tampil utuh di `390px`, dan callout *Kemeja* tampil benar di desktop.
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`Push`).

---

### 2026-12-23 (11:21 WIB) — Seragamkan Tinggi Rak Saat Berpindah Kategori (Kaos, Jersey, Kemeja) di HP
* **Perintah Pengguna**:
  * *"Perpindahan dari kaos Jersey kemeja, tinggi nya gk sama di hp. Soalnya kan yang Jersey ada pilihan Jersey olahraga sama koko ya, jadinya lebih kebawah, kalau dibuat seragam bisa gak tinggi nya"*
* **Perubahan Dilakukan**:
  * `src/components/HangerRack.tsx`: Memindahkan pil sub-kategori (`Jersey Koko` | `Jersey Olahraga`) dari atas rak ke dalam satu slot tinggi tetap `h-[54px]` di bawah rak (berbagi tempat dengan tombol *Tes Sablon Menyala (Flash)* pada Kaos reflektif) dan merapikan jarak vertikal mobile (`pt-2 pb-0.5` CTA atas, `pb-2 md:pb-6` rak, `mt-0.5` teks petunjuk, `mt-2.5` tab kategori HP, dan `pb-[max(14px,...)]` footer) sehingga posisi rel gantungan, tombol kategori, dan tinggi total halaman (`<= 667px` di layar `375×667` dan `0px` pergeseran di `390×844` serta desktop `1280×800`) seragam 100% di semua kategori.
  * `AGENTS.md`: Menambahkan catatan keputusan arsitektur terkait slot kontrol `h-[54px]` bersama di bawah rak.
* **Verifikasi & Status Git**:
  * `npx tsc --noEmit` lulus, `npm run lint` lulus (`No ESLint warnings or errors`), dan `npm run build` lulus (`✓ Compiled successfully in 11.4s`, static export 4/4 halaman, `Exporting (2/2)`).
  * Verifikasi visual browser pada `390×844`, `375×667`, dan `1280×800` mengonfirmasi `0px` pergeseran vertikal saat berpindah `Jersey` ↔ `Kaos` ↔ `Kemeja` dan `0px` overflow.
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`Push`).

---

### 2026-12-23 (05:03 WIB) — Musik Latar Otomatis Jeda Saat Pindah Aplikasi & Catat 3 Desain sebagai Cadangan
* **Perintah Pengguna**:
  * *"sisa 3, simpan sebagai cadangan aja, oh ya kalau lagu di aktifkan itu mau pindah aplikasi juga lagunya tetap nyala, harusnya nyala pas saat website dibuka aja"*
* **Perubahan Dilakukan**:
  * `src/components/BackgroundMusic.tsx`: Menambahkan listener siklus aktif halaman (`visibilitychange`, `blur`, `pagehide`, `freeze` untuk jeda otomatis saat pindah aplikasi, pindah tab, atau mengunci layar; serta `focus` / `pageshow` / `visibilitychange` visible untuk melanjutkan kembali saat kembali ke website selama tombol **Musik** masih diaktifkan pengguna).
  * `AGENTS.md`: Menambahkan aturan auto-pause musik latar dan menandai 3 desain sisa (`16.51.33.jpeg` Polo Hitam Zigzag, `16.51.33 (2).jpeg` Polo Merah Marun, `16.51.34 (1).jpeg` V-Neck Ungu Putih) sebagai cadangan opsional karena rak Jersey Olahraga (10 model) sudah cukup.
* **Verifikasi & Status Git**:
  * `npm run lint` lulus (`No ESLint warnings or errors`) dan `npm run build` lulus (`✓ Compiled successfully in 8.7s`, static export 4/4 halaman, `Exporting (2/2)`).
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`push`).

---

### 2026-12-23 (04:53 WIB) — Kembalikan Callout Desktop Versi Ramadan & Jadikan Jersey Koko Default
* **Perintah Pengguna**:
  * *"tapi di desktop sebelumnya ada tulisan yang tampil menawan kok sekarang gk ada ya? buat lagi tapi versi ramadan, dan jersey koko jadi default"*
  * Konfirmasi default: saat pertama kali website dibuka langsung tampil **Jersey → Jersey Koko**.
* **Perubahan Dilakukan**:
  * `src/components/HangerRack.tsx`: Mengubah breakpoint callout samping kiri & kanan dari `hidden xl:flex` kembali ke `hidden lg:flex` (agar tampil juga di layar laptop `1024px–1279px` dengan skala font responsif) dan memperbarui teksnya ke versi Ramadan:
    * Kiri: *Sambut* **RAMADAN**
    * Kanan: *Jersey Koko* **6 PCS & GROSIR** (saat di `Jersey Koko`), *Edisi Ramadan* **6 PCS & GROSIR** (di `Jersey Olahraga` & `Kemeja`), atau *Edisi THR* **SATUAN & GROSIR** (di `Kaos`).
  * `src/data/catalog.json`: Menempatkan `Jersey Koko` sebagai sub-pilihan pertama (`[koko, olahraga]`) di dalam `jersey.subCategories`.
  * `src/app/page.tsx` & `src/lib/preloadCatalog.ts`: Mengubah default awal menjadi `jersey` → `koko` (`activeSlotIndex = 0`), sekaligus memprioritaskan preload foto depan & samping **Jersey Koko** saat pertama kali halaman dibuka (lalu kategori lain dimuat di latar belakang).
  * `AGENTS.md`: Memperbarui keputusan desain Bagian 2 poin 4 sesuai default **Jersey → Jersey Koko** dan callout Ramadan `lg+`.
* **Verifikasi & Status Git**:
  * `npm run lint` lulus (`No ESLint warnings or errors`) dan `npm run build` lulus (`✓ Compiled successfully in 14.6s`, static export 4/4 halaman, `Exporting (2/2)`).
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`ok, push`).

---

### 2026-12-23 (04:31 WIB) — Pembuatan & Pemasangan Jersey Olahraga 02–06 (5 Model Racing Baru)
* **Perintah Pengguna**:
  * *"lanjut"* (melanjutkan sisa desain di `Downloads\jersey olahraga\`)
* **Perubahan Dilakukan**:
  * Menghasilkan tampilan gantungan **depan, belakang, dan samping hadap kiri** untuk 5 model racing berikutnya dari `Downloads\jersey olahraga\`, menghapus latar putih dengan flood-fill (termasuk proteksi khusus kain putih untuk varian Putih Hijau, `holeCount = 0`), mengkalibrasi poros tengah kait (`stemX ≈ 50.0%`) dan tinggi leher/kait (`topPct = 1.17%–1.30%`), serta mengonversi ke `.webp` transparan sesuai `RULES.md` Bagian 10:
    * `public/products/jersey-sport-02-{front,side,back}.webp` — **Jersey Racing Putih Hijau** (`16.51.31.jpeg`)
    * `public/products/jersey-sport-03-{front,side,back}.webp` — **Jersey Racing Oranye Hitam** (`16.51.31 (1).jpeg`)
    * `public/products/jersey-sport-04-{front,side,back}.webp` — **Jersey Racing Ungu Hitam** (`16.51.31 (2).jpeg`)
    * `public/products/jersey-sport-05-{front,side,back}.webp` — **Jersey Racing Merah Hitam** (`16.51.31 (4).jpeg`)
    * `public/products/jersey-sport-06-{front,side,back}.webp` — **Jersey Racing Navy Stabilo** (`16.51.32.jpeg`)
  * `src/data/catalog.json`: Menambahkan `jersey-sport-02` s/d `jersey-sport-06` ke sub-kategori `olahraga` (total sementara 10 model di rak `Jersey Olahraga`).
  * `AGENTS.md`: Memperbarui Bagian 4 dengan daftar 6 model baru yang sudah selesai dan sisa 3 desain terakhir (`16.51.33.jpeg` Polo Hitam Zigzag, `16.51.33 (2).jpeg` Polo Merah Marun, `16.51.34 (1).jpeg` V-Neck Ungu Putih) yang menunggu reset kuota tool generator gambar (`HTTP 429`, ±4j57m -> ~09:25 WIB).
* **Verifikasi & Status Git**:
  * `npm run lint` lulus (`No ESLint warnings or errors`) dan `npm run build` lulus (`✓ Compiled successfully in 3.4s`, static export 4/4 halaman, `Exporting (2/2)`).
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`ok, push`).

---

### 2026-12-22 (17:04 WIB) — Sederhanakan Nama Kategori, Hapus 3 Jersey Lama & Tambah Jersey Racing Stabilo
* **Perintah Pengguna**:
  * *"namanya dibuat simpel aja, jadi kaos, jersey terus kemeja"*
  * *"terus ganti jersey yang kuning, putih, sama yang ssb"*
  * *"terus produknya tambah, filenya ada di unduhan folder jersey olahraga"*
* **Perubahan Dilakukan**:
  * `src/data/catalog.json`:
    * Menyederhanakan `tabLabel` kategori utama menjadi **Kaos**, **Jersey**, dan **Kemeja**.
    * Menghapus 3 model lama di sub-kategori `olahraga`: `jersey-04` (Kuning Oranye), `jersey-05` (Putih Navy), dan `jersey-07` (Toska Hijau · Sampel SSB).
    * Menambahkan `jersey-sport-01` (**Jersey Racing Stabilo**, dari `Downloads\jersey olahraga\16.51.30.jpeg`).
  * `public/products/jersey-sport-01-{front,side,back}.webp` *(baru)*: Membuat dan mengkalibrasi aset `.webp` transparan (poros kait `stemX ≈ 50%`, tampak samping hadap kiri kawat lurus sesuai `RULES.md` Bagian 10).
  * `AGENTS.md`: Memperbarui nama tab sederhana (`Kaos`, `Jersey`, `Kemeja`) dan mencatat status 8 desain sisa di `Downloads\jersey olahraga\` yang masih tertahan batas kuota generator gambar (`HTTP 429`, reset ±4j47m; dengan 2 foto parsial tersimpan di direktori brain: `velocity_jersey_back_hanger_1797933625994.jpg` dan `racing_jersey_front_hanger_1797933628958.jpg`).
* **Verifikasi & Status Git**:
  * `npm run lint` lulus (`No ESLint warnings or errors`) dan `npm run build` lulus (`✓ Compiled successfully in 14.1s`, static export 4/4 halaman, `Exporting (2/2)`).
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`push dulu`).

---

### 2026-12-22 (16:51 WIB) — Penyelesaian & Pemasangan Aset Foto Jersey Koko 05–07 (Lengan Panjang)
* **Perintah Pengguna**:
  * *"lanjut"* (melanjutkan 3 model lengan panjang sisanya dari `Downloads\jersey koko\`)
* **Perubahan Dilakukan**:
  * Menghasilkan tampilan gantungan **depan, belakang, dan samping hadap kiri** untuk 3 model lengan panjang tersisa, menghapus latar putih, mengkalibrasi poros tengah kait (`stemX = 50.0%`) dan tinggi leher/kait (`topPct = 1.17%–1.30%`), serta mengonversi ke `.webp` transparan sesuai `RULES.md` Bagian 10:
    * `public/products/jersey-koko-05-{front,side,back}.webp` — **Jersey Koko Navy Krem** (Lengan Panjang, dari `05.29.27 (2).jpeg`)
    * `public/products/jersey-koko-06-{front,side,back}.webp` — **Jersey Koko Zaitun Krem** (Lengan Panjang, dari `05.29.27 (3).jpeg`)
    * `public/products/jersey-koko-07-{front,side,back}.webp` — **Jersey Koko Ungu Lavender** (Lengan Panjang, dari `05.29.28.jpeg`)
  * `src/data/catalog.json`: Menambahkan `jersey-koko-05` s/d `jersey-koko-07` sehingga seluruh 7 model Jersey Koko (3 lengan pendek + 4 lengan panjang) lengkap di katalog.
  * `AGENTS.md`: Memperbarui Bagian 4 menjadi status selesai penuh (7 model / 21 file `.webp`).
* **Verifikasi & Status Git**:
  * `npm run lint` lulus (`No ESLint warnings or errors`) dan `npm run build` lulus (`✓ Compiled successfully in 2.3s`, static export 4/4 halaman, `Exporting (2/2)`).
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`push dulu`).

---

### 2026-12-22 (06:00 WIB) — Pembuatan `AGENTS.md` & Commit + Push ke `origin/main`
* **Perintah Pengguna**:
  * *"push dulu dan buat agents.md untuk catat keputusan atau kontek"*
* **Perubahan Dilakukan**:
  * `AGENTS.md` *(baru)*: Menambahkan panduan konteks utama lintas perangkat berisi stack proyek, daftar keputusan desain & teknis aktif, aturan verifikasi/Git, serta catatan tindak lanjut 3 model Jersey Koko yang masih menunggu kuota generator gambar.
  * `AI-CONTEXT.md`: Memperbarui status Git menjadi **Sudah di-commit dan di-push ke `origin/main`**.
* **Status Git**: **Sudah di-commit dan di-push ke `origin/main`**.

---

### 2026-12-22 (05:51 WIB) — Pembuatan & Pemasangan Aset Foto Jersey Koko 01–04 (Depan, Samping, Belakang)
* **Perintah Pengguna**:
  * *"foto jersey nya ada di file unduhan, tapi aku belum buat tampak depan belakang dan samping"* (merujuk pada 7 foto mockup di `Downloads\jersey koko\`)
* **Perubahan Dilakukan**:
  * Menghasilkan tampilan gantungan **depan, belakang, dan samping hadap kiri** untuk 4 model pertama dari `C:\Users\iif abdul rouf\Downloads\jersey koko\`, lalu menghapus latar belakang putih, mengkalibrasi poros tengah kait (`stemX = 50%`) dan tinggi leher/kait (`topPct ≈ 1.17%–1.30%`), serta mengonversi ke `.webp` transparan sesuai `RULES.md` Bagian 10:
    * `public/products/jersey-koko-01-{front,side,back}.webp` — **Jersey Koko Ungu** (Lengan Pendek, dari `05.29.26.jpeg`)
    * `public/products/jersey-koko-02-{front,side,back}.webp` — **Jersey Koko Navy** (Lengan Pendek, dari `05.29.26 (1).jpeg`)
    * `public/products/jersey-koko-03-{front,side,back}.webp` — **Jersey Koko Hitam Mocca** (Lengan Pendek, dari `05.29.27.jpeg`)
    * `public/products/jersey-koko-04-{front,side,back}.webp` — **Jersey Koko Biru Abu** (Lengan Panjang, dari `05.29.27 (1).jpeg`)
  * `src/data/catalog.json`: Mengganti slot sampel awal Jersey Koko dengan 4 produk nyata (`jersey-koko-01` s/d `jersey-koko-04`) lengkap dengan path aset `.webp`.
  * Catatan sisa 3 model di `Downloads\jersey koko\` (`05.29.27 (2).jpeg` Navy Krem — tampak depan sudah tersimpan di brain directory, `05.29.27 (3).jpeg` Hijau Zaitun, `05.29.28.jpeg` Ungu Lavender): tertahan batas kuota harian model generator gambar (`HTTP 429`, reset ~5 jam), siap dilanjutkan setelah kuota tersedia kembali.
* **Verifikasi & Status Git**:
  * `npm run lint` lulus (`No ESLint warnings or errors`) dan `npm run build` lulus (`✓ Compiled successfully in 4.0s`, static export 4/4 halaman, `Exporting (2/2)`).
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`push dulu`).

---

### 2026-12-22 (05:33 WIB) — Bagi Kategori Jersey Menjadi 2 Bagian: Jersey Olahraga & Jersey Koko
* **Perintah Pengguna**:
  * *"aku ingin menambahkan di jersey, jadi 2 bagian, jersey olahraga dan jersey koko karena kan sebentar lagi mau ramadan ya"*
  * Pilihan struktur: sub-pilihan di dalam tab **Jersey printing**; foto produk Jersey Koko akan menyusul dari pengguna.
* **Perubahan Dilakukan**:
  * `src/types/index.ts`: Menambahkan `SubCategoryMeta`, properti `subCategories` pada `CategoryData`, dan `subCategory` pada `GarmentItem`.
  * `src/data/catalog.json`: Menambahkan `subCategories` (`olahraga` & `koko`) pada kategori `jersey`, menandai 7 produk jersey existing ke `"subCategory": "olahraga"`, serta menambahkan 3 slot awal sampel `Jersey Koko` (`jersey-koko-01`..`03`, menunggu foto asli `.webp` dari pengguna).
  * `src/data/categoryDetails.ts`: Menambahkan `SUBCATEGORY_DETAILS['jersey:koko']` dan helper `getCategoryDetailContent(categoryId, subCategoryId)` dengan copywriting Ramadan & Lebaran.
  * `src/components/GarmentSVG.tsx`: Menambahkan siluet SVG fallback khusus `Jersey Koko` (kerah sanghai, plaket kancing dada, saku, dan garis aksen tampak samping/depan/belakang) selama foto produk belum diisi.
  * `src/components/HangerRack.tsx`: Menambahkan kontrol pill sub-kategori (`Jersey Olahraga` | `Jersey Koko`) di atas rel gantungan khusus kategori yang memiliki `subCategories`.
  * `src/components/DetailStage.tsx`: Menghubungkan detail kartu ("Cocok untuk" & "Keunggulan & bahan") serta teks konsultasi WhatsApp agar mengikuti sub-kategori aktif (`Jersey Olahraga` vs `Jersey Koko`).
  * `src/lib/analytics.ts` & `src/app/page.tsx`: Menambahkan dukungan state sub-kategori, transisi rak bersama (`runRackTransition`), parameter URL (`?cat=jersey&sub=koko` / `?cat=jersey-koko`), serta pelacakan & pesan WhatsApp per sub-kategori.
* **Verifikasi & Status Git**:
  * `npm run lint` lulus (`No ESLint warnings or errors`) dan `npm run build` lulus (`✓ Compiled successfully`, static export 4/4 halaman, `Exporting (2/2)`).
  * Status Git: **Belum di-commit / belum di-push** (menunggu verifikasi pengguna di `localhost:3000` dan foto produk Jersey Koko).

---

### 2026-12-16 (16:23 WIB) — Pembuatan & Pemasangan Kaos Sablon THR BOSS (Depan, Samping, Belakang)
* **Perintah Pengguna**:
  * *"tinggal kaos, buat sablon itu, versi depan, samping, belakang"* (dengan grafis **THR BOSS** yang diunggah)
* **Perubahan Dilakukan**:
  * `public/products/kaos-04-front.webp`, `public/products/kaos-04-side.webp`, `public/products/kaos-04-back.webp`: Menghapus grafis lama (`ARCHIVE 24` & `NEVER SETTLE`) dan memasang sablon **THR BOSS** transparan berbayang lipatan kain alami pada kaos hitam standar kalibrasi rak (`708x925` untuk depan/belakang dan `238x925` untuk tampak samping hadap kiri dengan tepi sablon melengkung di belakang lengan, poros tengah `x = 50%` tetap terjaga sesuai `RULES.md` Bagian 10).
  * `src/data/catalog.json`: Memperbarui entri `kaos-hitam` menjadi `Kaos Hitam THR Boss` (`colorName`: `Hitam · Edisi THR`).
* **Verifikasi & Status Git**:
  * `npm run lint` lulus (`No ESLint warnings or errors`) dan `npm run build` lulus (`✓ Compiled successfully in 4.6s`, static export 4/4 halaman, `Exporting (2/2)`).
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`push`).

---

### 2026-12-16 (16:17 WIB) — Ganti Musik Latar ke Lagu Ramadan
* **Perintah Pengguna**:
  * *"ganti lagunya"* (dengan file `C:\Users\MIG_2\Downloads\the_mountain-ramadan-485571.mp3`)
* **Perubahan Dilakukan**:
  * `public/bg-music-ramadan.mp3` *(baru)*: Menyalin file `the_mountain-ramadan-485571.mp3` (3.441.475 byte) ke folder `public/`; file `public/bg-music.mp3` lama tetap dipertahankan sebagai cadangan.
  * `src/components/BackgroundMusic.tsx`: Mengubah sumber audio menjadi `/bg-music-ramadan.mp3` dan memperbarui komentar inisialisasi.
* **Verifikasi & Status Git**:
  * `npm run lint` lulus (`No ESLint warnings or errors`) dan `npm run build` lulus (`✓ Compiled successfully in 6.6s`, static export 4/4 halaman, `Exporting (2/2)`).
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`push`).

---

### 2026-12-16 (16:09 WIB) — Penyesuaian Copywriting Tema Ramadan, Lebaran & THR (Poin 1)
* **Perintah Pengguna**:
  * *"kan sebentar lagi puasa ya, websitenya jadi tema buat lebaran gimana? misal untuk thr jadi teks dan musik juga mungkin perlu di sesauikan lagi"*
  * *"poin 1 dulu, sesuaikan semua copy writing nya"*
* **Perubahan Dilakukan**:
  * `src/app/layout.tsx`: Memperbarui `metadata.title` dan `metadata.description` ke edisi Ramadan & Lebaran (custom kaos keluarga, kaos THR, jersey bukber, kemeja seragam).
  * `src/config/store.ts`: Memperbarui `tagline` dan template pesan default WhatsApp (`defaultMessage` & `customDesignMessage`) ke kebutuhan edisi Lebaran / THR.
  * `src/components/CatalogPreloader.tsx`: Menyesuaikan teks status loading & subtitle ke *Edisi Lebaran*.
  * `src/components/Topbar.tsx`: Memperbarui subtitle header menjadi `MIG Digital Printing · Edisi Lebaran`.
  * `src/components/HangerRack.tsx`: Memperbarui callout desktop (`Rayakan LEBARAN` dan `Edisi THR` / `Seragam Lebaran`), petunjuk interaksi di bawah rak, subtitle kartu produk di footer, serta `title` CTA WhatsApp (tetap menjaga teks tombol CTA seragam `Desain custom? Chat via WhatsApp`).
  * `src/data/catalog.json`: Memperbarui `kicker` dan `subtitle` untuk kategori `kaos`, `jersey`, dan `puffer` (kemeja) ke tema Lebaran, THR, bukber, dan panitia Ramadan.
  * `src/data/categoryDetails.ts` & `src/components/DetailStage.tsx`: Menyesuaikan daftar **"Cocok untuk"** per kategori (menambahkan ikon `Gift` dan `Moon` dari `lucide-react`), badge sampel, deskripsi sampel, alur estimasi jadwal sebelum Lebaran, serta pesan tautan WhatsApp di header/detail.
  * `src/components/OrderBottomBar.tsx` & `src/app/page.tsx`: Memperbarui `helperText` bar order dan template pesan WhatsApp order custom ke edisi Lebaran & THR, serta `h1.sr-only`.
* **Verifikasi & Status Git**:
  * `npm run lint` lulus (`No ESLint warnings or errors`) dan `npm run build` lulus (`✓ Compiled successfully`, static export 4/4 halaman, `Exporting (2/2)`).
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`push`).

---

### 2026-11-28 (10:00 WIB) — Hapus Shadow Ungu pada CTA
* **Perintah Pengguna**:
  * *"cta nya gk usah di kasih shadow ungu"*
* **Perubahan Dilakukan**:
  * `src/components/HangerRack.tsx`: Mengganti shadow ungu (`shadow-[0_6px_22px_rgba(123,41,186,0.18)]` pada CTA mobile dan `shadow-[0_6px_24px_rgba(123,41,186,0.18)]` pada CTA desktop) menjadi shadow netral `shadow-[0_6px_24px_rgba(0,0,0,0.08)]` yang seragam dengan tombol pill lainnya.
  * `AI-CONTEXT.md`: Menambahkan preferensi *CTA Tanpa Shadow Ungu* dan mencatat log perubahan ini.
* **Verifikasi & Status Git**:
  * `npm run lint` lulus dan `npm run build` lulus (0 error).
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`push`).

---

### 2026-11-28 — Hapus Efek Liquid Glass & Buat File Konteks Lintas Device
* **Perintah Pengguna**:
  1. *"kembalikan lagi, gak usah pake efek liquid glass"*
  2. *"catat tiap perubahan dan perintah ya, buatkan file khusus untuk itu biar ai tetap tau konteks terbaru walau beda device"*
* **Perubahan Dilakukan**:
  * Melakukan fast-forward `main` lokal ke `origin/main` (`9275572`) agar pembaruan foto produk & kait gantungan tetap terbawa.
  * Merevert commit eksperimen liquid glass (`e6a621f`, `99af755`, `8cfacc0`) dan menghapus sisa class `.liquid-glass` sepenuhnya:
    * `src/app/globals.css`: Menghapus definisi `.liquid-glass`.
    * `src/components/Topbar.tsx`: Kembali ke navbar atas full-width sticky (`.glass` + `border-b border-line/60`) dengan pill kategori solid (`bg-surface border-line`).
    * `src/components/HangerRack.tsx`: Mengembalikan tombol kategori mobile, tombol *Flash*, CTA WhatsApp, dan kapsul detail bawah ke gaya solid/semi-transparan standar (`bg-surface/95 border-line`), tetap mempertahankan mask sambungan kait dari `9275572`.
    * `src/components/AngleTabs.tsx`: Kembali ke `bg-surface border-line shadow-sm`.
    * `src/components/BackgroundMusic.tsx`: Kembali ke `bg-surface border-line shadow-sm`.
    * `src/components/OrderBottomBar.tsx`: Kembali ke `bg-surface/95 backdrop-blur-2xl border-line/90`.
    * `src/components/DetailStage.tsx`: Header desktop kembali full-width `.glass`, tombol *Flash* kembali `bg-surface border-line`, dan header kapsul mobile diganti ke `bg-surface/95 backdrop-blur-md border border-line`.
  * Membuat [`AI-CONTEXT.md`](./AI-CONTEXT.md) dan menambahkan Bagian 11 di [`RULES.md`](./RULES.md) agar setiap AI di device mana pun membaca dan memperbarui log ini.
* **Verifikasi & Status Git**:
  * `npm run lint` lulus (0 error/warning) dan `npm run build` lulus (`✓ Compiled successfully`, static export 4/4 halaman) untuk perubahan UI.
  * Status Git: **Sudah di-commit dan di-push ke `origin/main`** atas instruksi pengguna (`push`).

---

### 2026-11-23 — Standardisasi Foto Produk, Kait Gantungan & Eksperimen Liquid Glass (Riwayat Git `origin/main`)
* `9275572`: Menstandarkan arah hadap produk tampak samping ke kiri, kait gantungan, dan poros tengah `50%` di seluruh aset `public/products/*.webp`, `src/components/HangerHookSVG.tsx`, `src/components/HangerRack.tsx`, dan `RULES.md` Bagian 10 (**dipertahankan**).
* `e6a621f`, `99af755`, `8cfacc0`: Penambahan & peningkatan efek optical liquid glass pada dock CTA mobile, panggung depan, dan desktop (**sudah dibatalkan/dihapus pada 2026-11-28 sesuai instruksi pengguna**).
* `3044d53`: Menempatkan CTA dock desktop di kiri bawah `DetailStage.tsx` dan memperkuat fade bawah mobile.
* `2bc5f4b`: Perbaikan UI/UX, rotasi sisi 3D, kartu DP alur order, dan modal admin 2 kolom.
