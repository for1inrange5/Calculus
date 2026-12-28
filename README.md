# Calculus-Lab

**Calculus-Lab** adalah buku teori kalkulus interaktif berbahasa Indonesia: panduan lengkap dari aljabar paling dasar sampai siap memahami konsep teknik mesin di [VirtMech-Lab](https://for1inrange5.github.io/VirtMech-Lab/) — simulasi web interaktif untuk mempelajari Control Volume, Control Surface, neraca massa, Momentum Flow, dan Power Balance.

**Situs live:** https://for1inrange5.github.io/Calculus/

Materi disusun berurutan dalam 10 bab (Bab 0–9), dilengkapi **Laboratorium Grafik Statis** untuk bereksperimen dengan turunan dan integral, kartu KPI, panel penurunan live (KaTeX), kuis "Prediksi lalu Buktikan", dan progres belajar yang tersimpan di browser.

## Fitur utama

- **Kurikulum utuh Bab 0–9**: peta belajar, prasyarat aljabar & geometri, fungsi & grafik, laju rata-rata, limit, turunan & notasi teknik, integral & jumlah Riemann, Teorema Dasar Kalkulus, ODE ringan & kalkulus multivariabel, serta jembatan ke enam skenario VirtMech-Lab (termasuk neraca daya pompa & silinder hidrolik).
- **Laboratorium Grafik Statis**:
  - **Mode Turunan (`dm/dt`)**: kurva `m(t)`, titik `P₁`/`P₂`, segitiga `Δt`/`Δm`, garis sekan, garis singgung, tangki mini, dan grafik pasangan laju sesaat.
  - **Mode Integral (`∫ ṁ dt`)**: luas eksak bertanda, balok jumlah Riemann (Kiri/Tengah/Kanan, `N = 2..64`), garis nol, garis batas `t`, tangki mini dengan acuan `m₀`, dan grafik pasangan massa `m(t)`.
  - Empat kurva contoh konsisten secara matematis: **Naik-turun**, **Lurus**, **Kuadratik**, dan **Eksponensial** (`value`, `rate` analitik eksak, dan `integral` yang memenuhi `∫₀ᵗ rate dτ = value(t) − value(0)`).
  - **Tenang**: tidak ada animasi otomatis berulang. Transisi kanvas hanya berupa easing tipis 170 ms saat slider/preset diubah, lalu berhenti total. Preferensi `prefers-reduced-motion` dihormati.
  - **Tooltip penjelasan** muncul saat hover (desktop) atau ketuk (sentuh) pada elemen kanvas, dan hilang saat keluar / ketuk area kosong.
- **Panel penurunan live (KaTeX)**: rumus umum → substitusi angka saat ini → rumus analitik kurva aktif + kesimpulan.
- **Kartu KPI `tabular-nums`**: angka format Indonesia (koma desimal, minus tipografis).
- **Prediksi lalu Buktikan**: soal pilihan ganda dengan umpan balik langsung dan penjelasan langkah demi langkah; jawaban serta progres bab tersimpan di `localStorage`.
- **Deep link berbasis hash**: bagikan tampilan bab atau laboratorium lewat URL.
- **Aksesibilitas**: tab mode dengan roving `tabIndex` dan navigasi panah, `aria-pressed` pada preset/tombol, `role="switch"` pada toggle label grafik, label deskriptif pada slider & kanvas, fokus terlihat jelas.
- **Responsif** tanpa overflow horizontal di 1440px, 768px, 390px, 360px, dan 320px.

## Teknologi

- React 18 + Vite 7 + Tailwind CSS 3 (JavaScript + JSDoc, tanpa TypeScript)
- `katex` untuk notasi matematika, `chart.js` untuk grafik pasangan, `lucide-react` untuk ikon
- Vitest untuk unit test
- Font Google **IBM Plex Sans** dan **IBM Plex Mono** (dimuat di `index.html`)

## Menjalankan secara lokal

Prasyarat: Node.js 20.19+ (disarankan Node 24) dan npm.

```bash
npm install
npm run dev
```

Buka alamat yang ditampilkan Vite (biasanya `http://localhost:5173`).

### Build produksi

```bash
npm run build
npm run preview
```

`vite.config.js` memakai `base: './'` sehingga hasil build di folder `dist/` dapat dilayani dari sub-path GitHub Pages. Chunk dipisah untuk `react`, `katex`, `chart`, dan `icons`.

### Menjalankan unit test

```bash
npm test
```

Test Vitest mencakup:

- akurasi `value` / `rate` / `integral` untuk keempat kurva (beda hingga, Simpson, identitas `integral(t) = value(t) − value(0)`),
- sifat jumlah Riemann: konvergensi kiri/tengah/kanan saat `N` naik, galat nol untuk kurva linear, dan aturan titik tengah yang eksak untuk laju linear,
- luas bertanda kurva Naik-turun,
- utilitas `niceScale`, `sampleFunction`, dan easing tipis (`EASE_DURATION_MS` 170 ms),
- format angka Indonesia (`src/lib/format.test.js`),
- routing hash & preset laboratorium (`src/lib/route.test.js`),
- validitas seluruh notasi TeX di bab dan tabel jembatan (`src/data/content.test.js`),
- penyimpanan progres yang aman (`src/lib/storage.test.js`).

## Deep link

- Bab: `#bab-0` sampai `#bab-9` (contoh: `#bab-4` untuk bab Limit).
- Laboratorium Turunan: `#lab?mode=derivative&curve=wave&t=2&dt=1&k=1`
- Laboratorium Integral: `#lab?mode=integral&curve=quad&n=12&method=mid`
  - Parameter: `mode=derivative|integral`, `curve=wave|linear|quad|exp`, `t`, `k`, `dt` (mode turunan), `n` & `method=left|mid|right` (mode integral), `labels=0` untuk menyembunyikan label grafik.

Setiap perubahan kontrol di laboratorium memperbarui hash di bilah alamat secara otomatis sehingga tautan bisa langsung dibagikan.

## Deploy ke GitHub Pages

Workflow `.github/workflows/deploy.yml` sudah disiapkan (Node 24): menjalankan `npm ci`, `npm test`, `npm run build`, lalu mengunggah `dist/` ke GitHub Pages.

1. Buat repositori GitHub baru dan unggah proyek ini ke branch `main`.
2. Buka **Settings → Pages**, pilih **Source: GitHub Actions**.
3. Setiap push ke `main` (atau jalankan workflow manual) akan menjalankan test, build, dan deploy.

Karena `base: './'`, situs tetap berjalan di sub-path GitHub Pages. Untuk repositori ini situsnya sudah aktif di https://for1inrange5.github.io/Calculus/.

## Struktur proyek

```text
index.html
vite.config.js
tailwind.config.js
postcss.config.js
.github/workflows/deploy.yml
src/
  main.jsx
  index.css
  App.jsx
  lib/
    format.js          # fmt1, fmt2, fmtSigned1, fmtTex1, fmtTex2, ...
    route.js           # parsing/serialisasi hash bab & lab
    storage.js         # wrapper aman localStorage
    useMediaQuery.js   # useIsDesktop (>= 1024px), usePrefersReducedMotion
  data/
    chapters.js        # konten murni Bab 0–9 + preset + soal prediksi
    bridge.js          # pemetaan rumus ke 6 skenario VirtMech-Lab
    texFallback.js     # fallback HTML/CSS bila KaTeX gagal
  math/
    calculus.js        # fungsi murni kurva, turunan, integral, Riemann, niceScale, easing
    calculus.test.js
  canvas/
    draw.js            # primitif grid, pill, garis, pill teks
    scene.js           # penggambaran eksplorator Turunan, Integral, tangki mini
    inspect.js         # hitbox rect/polygon/polyline & pemilihan region
    chart.js           # konfigurasi & pembaruan Chart.js pasangan (statis)
  components/
    Sidebar.jsx
    MobileChrome.jsx
    ChapterView.jsx
    BridgeTable.jsx
    LabView.jsx
    LabCanvas.jsx
    PairedChart.jsx
    KpiStrip.jsx
    EquationPanel.jsx
    Tex.jsx
    RichText.jsx
    LucideIcon.jsx
    ErrorBoundary.jsx
```

## Catatan matematika

- Semua sudut memakai **radian**.
- Kurva contoh (`k` adalah skala, `0,2 ≤ k ≤ 2`):
  - **Naik-turun**: `m(t) = 50 + 20k sin(πt/6)`, `ṁ(t) = (10πk/3) cos(πt/6)`, `Δm(t) = 20k sin(πt/6)`
  - **Lurus**: `m(t) = 20 + 3kt`, `ṁ(t) = 3k`, `Δm(t) = 3kt`
  - **Kuadratik**: `m(t) = 10 + 0,3kt²`, `ṁ(t) = 0,6kt`, `Δm(t) = 0,3kt²`
  - **Eksponensial**: `m(t) = 80e^(−kt/6)`, `ṁ(t) = −(40k/3)e^(−kt/6)`, `Δm(t) = 80(e^(−kt/6) − 1)`
- Untuk kurva Lurus, lajunya konstan sehingga aturan Kiri, Tengah, dan Kanan semuanya memberi galat nol. Untuk kurva Kuadratik, lajunya linear sehingga aturan Tengah langsung eksak.

## Lisensi & kredit

Proyek pembelajaran mandiri ini dibuat sebagai pendamping [VirtMech-Lab](https://for1inrange5.github.io/VirtMech-Lab/) — simulasi web interaktif Control Volume, Control Surface, neraca massa, Momentum Flow, dan Power Balance. Materi disusun untuk memahami konsep, bukan menggantikan buku teks atau kuliah.
