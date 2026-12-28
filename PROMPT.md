# PROMPT.md — Blueprint Web Mandiri **Calculus-Lab** (Prasyarat untuk VirtMech-Lab)

Salin seluruh isi blok prompt di bawah ini ke sesi/repo baru untuk membangun web pembelajaran kalkulus **dari nol sampai siap memahami teknik mesin** (pendamping resmi [VirtMech-Lab](https://for1inrange5.github.io/VirtMech-Lab/) — simulasi web interaktif Control Volume, Control Surface, neraca massa, Momentum Flow, dan Power Balance).

---

```markdown
Kamu diminta membangun web pembelajaran interaktif berbahasa Indonesia bernama **Calculus-Lab** (repo terpisah dari VirtMech-Lab) sebagai **panduan kalkulus lengkap dari nol sampai siap memahami konsep teknik mesin** (MIT 2.000 & PSDAM Lab: Control Volume, Control Surface, neraca massa, Momentum Flow, persamaan roket, dan Power Balance).

## 1. Tujuan & Filosofi Produk

- **Pengguna:** pelajar mandiri, mahasiswa teknik baru, dan siapa pun yang belum paham kalkulus tapi ingin bisa membaca seluruh rumus di [VirtMech-Lab](https://for1inrange5.github.io/VirtMech-Lab/) tanpa bingung.
- **Karakter utama: buku teori interaktif yang tenang.**
  - **Tidak ada animasi otomatis berulang** (tidak ada play/pause atau angka bergerak sendiri saat halaman diam).
  - Transisi/easing visual harus sangat ringan dan singkat (~150–200 ms) **hanya** saat pengguna menggeser slider, memilih kurva, atau menekan tombol contoh dari bab teori — lalu langsung berhenti total.
  - Alur belajar jelas dari nol sampai akhir: **pahami ide → baca rumus bertahap → uji langsung di grafik statis → lihat pemakaiannya di fisika/mesin → cek pemahaman**.
- **Bukan tujuan:** kalkulator simbolik umum, landing page marketing, gamifikasi ramai, atau animasi berat.

## 2. Stack Teknis & Konvensi

- **Framework:** React 18 + Vite 7 + Tailwind CSS 3 (`tailwind.config.js` + `postcss.config.js`), **JavaScript + JSDoc** (bukan TypeScript, bukan Next.js, bukan Redux/Zustand, bukan Tailwind v4).
- **Dependency npm (tanpa CDN `<script>`):** `katex`, `chart.js`, `lucide-react`. Font Google `IBM Plex Sans` dan `IBM Plex Mono` dimuat di `index.html`.
- **Deploy:** `base: './'` di `vite.config.js` agar berjalan rapi di sub-path GitHub Pages (sertakan workflow `.github/workflows/deploy.yml` dengan Node 24).
- **Format angka Indonesia:** koma desimal (`64,1`), tanda minus tipografis (`−`), angka wajib `tabular-nums`. Semua notasi matematika dirender lewat komponen `Tex` (KaTeX `renderToString`) dengan tabel fallback HTML/CSS bila KaTeX gagal.
- **Bahasa:** seluruh teks UI berbahasa Indonesia yang jelas, santai-rapi, dan bebas jargon tanpa penjelasan.

## 3. Sistem Desain (Selaras dengan VirtMech-Lab)

Gunakan estetika instrumen gelap (**graphite**):

- Warna latar: `bgDeep #0f0f10`, `bgStage #111113`, `bgPage #141415`, `bgCard #19191b`, `bgRaised #232325`.
- Border hairline: `rgba(237, 237, 237, 0.08)` dan varian kuat `0.14`.
- Teks: primer `#ededed`, sekunder `#a1a1a6`, redup `#85858b`.
- Aksen fungsional:
  - `accent #38bdf8` — kurva eksak, garis singgung, batas aktif, fokus.
  - `pos #4cc38a` — laju naik / area positif (mengisi) / galat sangat kecil.
  - `neg #e5484d` — laju turun / area negatif (menguras) / peringatan galat.
  - `amberTone #d99b26` — aproksimasi (garis sekan, balok Riemann, titik perbandingan, garis acuan `m₀`).
- Radius `8–12px`, tombol solid/hairline, ruang padat dan tenang. **Hindari** gradien neon, glassmorphism, efek glow berlebih, emoji, atau kartu dekoratif tanpa isi belajar.

## 4. Kurikulum Lengkap (Dari Nol Sampai Akhir)

Susun materi menjadi **navigasi bab berurutan** (sidebar di desktop `>=1024px`, bar atas sticky + chip horizontal di mobile `<1024px`) agar terasa seperti buku teori utuh dari awal hingga akhir:

1. **0. Peta & Cara Belajar** — orientasi singkat: apa yang akan dipelajari, bagaimana kalkulus dipakai di mesin/fisika, dan tombol loncat cepat ke Bab 1 atau Laboratorium Grafik.
2. **1. Prasyarat Dasar (Aljabar & Geometri)** — pecahan & rasio, pangkat & akar, kemiringan garis lurus (`m = Δy/Δx`), luas persegi panjang & segitiga (`½ × alas × tinggi`), serta pengenalan singkat radian dan grafik `sin`/`cos`.
3. **2. Fungsi & Cara Membaca Grafik** — konsep input-output `m = m(t)`, sumbu horizontal/vertikal, pasangan titik `(t, m(t))`, kurva naik/datar/turun, dan interpretasi fisik tangki.
4. **3. Perubahan & Laju Rata-Rata (`Δm / Δt`)** — arti simbol `Δ` (akhir minus awal), rumus gradien rata-rata, garis sekan yang memotong 2 titik, dan mengapa aproksimasi rata-rata meleset pada kurva melengkung.
5. **4. Limit (`Δt → 0`)** — masalah pembagian `0/0`, ide mendekati suatu nilai sedekat mungkin tanpa menyentuhnya, serta transisi visual garis sekan menjadi garis singgung.
6. **5. Turunan & Notasi Teknik (`dm/dt = ṁ`)** — definisi limit formal, arti tanda `+ / 0 / −` (termasuk puncak/lembah = `0`), aturan praktis langkah demi langkah (konstanta, pangkat `tⁿ`, penjumlahan/pengali konstan, `sin`/`cos`, `eᵗ`, `ln t`, aturan rantai sederhana), dan **kamus notasi titik Newton** (`ṁ`, `Ṗ`, `v_p`, `a`).
7. **6. Integral & Jumlah Riemann (`∫ ṁ dt`)** — masalah kebalikan (dari laju ke total akumulasi), membagi waktu menjadi `N` balok tipis (`Δt = t/N`), perbandingan **aturan titik kiri / tengah / kanan**, luas bertanda (positif menambah, negatif mengurangi), aturan integral dasar (konstanta, pangkat, `sin`/`cos`, `1/t → ln|t|`), dan perluasan ke integral ruang `m_CV = ∫ ρ dV`.
8. **7. Teorema Dasar Kalkulus (FTC)** — bukti intuitif bahwa turunan dan integral saling membalikkan: `m(t) = m₀ + ∫₀ᵗ ṁ(τ) dτ ⇔ dm/dt = ṁ(t)`. Tunjukkan hubungan visual sinkron antara puncak/lembah `m(t)` dan perpotongan nol `ṁ(t)`.
9. **8. Pengantar ODE Ringan & Kalkulus Multivariabel** *(seperlunya untuk teknik mesin)* — persamaan diferensial orde-1 sederhana (contoh: tangki/kompresi udara `τ dm/dt + m = m_target` atau percepatan roket `m dv/dt = F`), beda turunan biasa `d/dt` vs parsial `∂/∂t`, serta intuisi integral volume (`∭ dV`) dan integral permukaan (`∬ v·n dA`).
10. **9. Jembatan ke VirtMech-Lab** — tabel lengkap + penjelasan per skenario yang menghubungkan rumus di Calculus-Lab langsung ke 6 skenario di [VirtMech-Lab](https://for1inrange5.github.io/VirtMech-Lab/):
    - `1. Tangki statis`: `dm_CV/dt = ṁ_in − ṁ_out`
    - `2. Pipa rem hidrolik (4 roda)`: `d(ρV)/dt` (nol saat inkompresibel, `≠ 0` saat gelembung udara terkompresi)
    - `3. Piston bergerak`: `dV_CV/dt = A_p · v_p`
    - `4. Jet & Elbow`: `ΣF⃗ = dP⃗_CV/dt + Ṗ⃗_out − Ṗ⃗_in`
    - `5. Roket (Moving CV)`: `a = dv/dt = F/m(t)` dan integral Tsiolkovsky `Δv = v_e ln(m₀/m)`
    - `6. Pompa & silinder hidrolik (Power Balance)`: `∑P_in = ∑P_out + ∑P_loss + dE_stored/dt`, `P = Tω = F_cyl v_cyl`
    Sertakan tautan keluar ke situs live VirtMech-Lab (`target="_blank" rel="noopener noreferrer"`).

## 5. Modul Visualisasi Interaktif (Statis, Bukan Auto-Animasi)

Sediakan **Laboratorium Grafik Statis** (bisa dibuka lewat tab tersendiri atau langsung dipicu dari tombol `"Coba di grafik"` di tiap bab):

### Mode A — Eksplorator Turunan (`dm/dt`)
- **Canvas 2D (koordinat logis, DPR maks 2):**
  - Plot `m(t)` pada domain `t = 0..12 s` dengan skala sumbu rapi.
  - Titik evaluasi `P₁(t, m(t))` dan titik pembanding `P₂(t + Δt, m(t + Δt))`.
  - Segitiga siku-siku `Δt` (horizontal) & `Δm` (vertical), **garis sekan** (amber putus-putus), dan **garis singgung** (cyan solid).
  - Tangki mini statis di sisi kanan (bila lebar kanvas cukup) yang menunjukkan tinggi fluida `m(t)` dan warna permukaan (`+` hijau, `0` biru, `−` merah).
  - **Hover (desktop) / ketuk (mobile)** pada kurva, titik, garis sekan, garis singgung, segitiga `Δt`/`Δm`, tag ringkasan, dan tangki mini memunculkan tooltip penjelasan + sorotan tipis.
- **Grafik Pasangan Chart.js (domain penuh `0..12 s`, statis):**
  - Menampilkan **kurva turunan exact `ṁ(t) = dm/dt`**, garis nol `0`, dan satu titik penanda di posisi `t` aktif.
  - Sumbu X menampilkan `0s, 2s, 4s, 6s, 8s, 10s, 12s` lengkap (`autoSkip: false` agar tidak hilang).
- **Kontrol:**
  - Kurva contoh: **Naik-turun** (`50 + 20k sin(πt/6)`), **Lurus** (`20 + 3kt`), **Kuadratik** (`10 + 0,3kt²`), dan **Eksponensial / Meluruh** (opsional untuk jembatan ODE).
  - Slider `t` (`0..8 s`, agar `t + Δt ≤ 12 s` tidak pernah terpotong), slider `Δt` (`0,05..4,0 s` + preset `2,0`, `0,5`, `0,05`), dan slider skala `k` (`0,2..2,0`).
  - Toggle `Label grafik`.

### Mode B — Eksplorator Integral (`∫ ṁ dt`)
- **Canvas 2D:**
  - Plot laju `ṁ(t)` pada `0..12 s` dengan garis nol tegas (`0 kg/s`).
  - Arsir **luas eksak bertanda** (hijau di atas `0`, merah di bawah `0`).
  - Balok **jumlah Riemann** (`N = 2..64`, preset `4`, `12`, `48`) dengan pilihan metode: **Kiri**, **Tengah**, **Kanan** agar pengguna bisa membandingkan laju konvergensi galat!
  - Tangki mini di kanan dengan garis putus-putus acuan massa awal `m₀` sehingga `+Δm` dan `−Δm` langsung terlihat secara fisik.
  - Hover/ketuk pada balok Riemann, luas eksak, kurva laju, garis nol, garis batas `t`, dan tangki mini memunculkan tooltip.
- **Grafik Pasangan Chart.js (domain penuh `0..12 s`, statis):**
  - Menampilkan **kurva massa `m(t) = m₀ + ∫₀ᵗ ṁ(τ) dτ`**, garis acuan `m₀` putus-putus, dan titik penanda di batas atas `t`.
- **Kontrol:** Kurva contoh yang sama (`m'(t) = ṁ(t)` konsisten), pilihan metode Riemann (`Kiri`/`Tengah`/`Kanan`), slider `t` (`0,5..12 s`), slider `N` (`2..64`), slider skala `k`.

### Latihan & "Prediksi lalu Buktikan"
- Pada setiap bab inti (Bab 2–7), tambahkan 1–2 soal singkat pilihan ganda atau prediksi konsep dengan umpan balik langsung + penjelasan langkah demi langkah.
- Simpan progres baca/centang bab selesai dan jawaban kuis di `localStorage` (dengan tombol "Reset progres").
- Tidak butuh backend, akun, atau database.

## 6. Panel Persamaan & Penurunan Live

- Selalu tampilkan 4 kartu KPI ringkas (`tabular-nums`):
  - Turunan: `m(t)`, `Δm/Δt` (sekan), `dm/dt` (singgung), dan galat `|Δm/Δt − dm/dt|`.
  - Integral: `Riemann Σ`, `Eksak ∫`, galat `|Σ − ∫|`, dan `m(t) = m₀ + Δm`.
- Panel **Penurunan live (KaTeX)** menampilkan:
  1. Rumus umum.
  2. Substitusi angka saat ini mengikuti slider.
  3. Rumus analitik kurva aktif + 1–2 kalimat kesimpulan bahasa Indonesia.

## 7. Arsitektur File yang Disarankan

```text
index.html
vite.config.js          # base: './', manualChunks untuk react/katex/chart/icons
tailwind.config.js
postcss.config.js
.github/workflows/deploy.yml
src/
  main.jsx
  index.css
  App.jsx
  lib/
    format.js           # fmt1, fmt2, fmtSigned1, fmtTex1, fmtTex2
    useMediaQuery.js    # useIsDesktop (>= 1024px)
    storage.js          # wrapper aman localStorage untuk progres bab & kuis
  data/
    chapters.js         # konten murni Bab 0–9 + preset grafik + soal prediksi
    bridge.js           # tabel pemetaan rumus ke 6 skenario VirtMech-Lab
    texFallback.js      # fallback HTML/CSS bila KaTeX gagal
  math/
    calculus.js         # fungsi murni kurva, turunan, Riemann (kiri/tengah/kanan), series Chart.js, easing tipis
    calculus.test.js    # unit test Vitest untuk seluruh rumus & invarian
  canvas/
    draw.js             # primitif grid, tag, garis, sumbu
    scene.js            # penggambaran eksplorator Turunan, Integral, dan tangki mini
    inspect.js          # hitbox (rect + polyline) & tooltip penjelasan
    chart.js            # konfigurasi & pembaruan Chart.js pasangan (statis)
  components/
    Sidebar.jsx         # navigasi Bab 0–9 + kontrol lab + progres belajar
    MobileChrome.jsx    # header sticky & navigasi chip responsif
    ChapterView.jsx     # pembaca teori statis (tipografi nyaman, tombol "Coba di grafik", soal prediksi)
    BridgeTable.jsx     # tabel jembatan ke VirtMech-Lab
    LabCanvas.jsx       # pembungkus canvas + legenda + tooltip role="status"
    PairedChart.jsx     # bingkai Chart.js pasangan
    KpiStrip.jsx
    EquationPanel.jsx
    Tex.jsx             # wrapper KaTeX + fallback aman
    ErrorBoundary.jsx
    LucideIcon.jsx
```

## 8. Aturan Kualitas & Aksesibilitas

1. **Matematika wajib benar & konsisten:** setiap kurva `wave`, `linear`, `quad`, `exp` mendefinisikan `value`, `rate` (turunan analitik eksak), dan `integral` (`∫₀ᵗ rate(τ) dτ === value(t) - m0`) — uji otomatis dengan **Vitest** (`npm test`).
2. **Performa tenang:** tidak ada `setState` di loop `rAF`. Loop `rAF` hanya berjalan saat nilai easing `calcDisp*` belum mencapai target (atau berhenti merender ulang saat idle).
3. **Aksesibilitas:** tab dengan roving `tabIndex` & navigasi panah (`ArrowLeft/Right/Home/End`), `aria-pressed` pada preset/toggle, `aria-checked` pada switch, `aria-label` deskriptif pada slider/canvas, hormati `prefers-reduced-motion` (matikan easing bila aktif).
4. **URL Hash / Deep Link:** dukung hash sederhana seperti `#bab-4` atau `#lab?mode=integral&curve=quad&n=12&method=mid` agar mudah dibagikan oleh pengajar/teman belajar.
5. **Responsif:** tanpa overflow horizontal pada `1440px`, `768px`, `390px`, `360px`, dan `320px`. Semua target sentuh mobile minimal `40px`.

## 9. Checklist Verifikasi Wajib Sebelum Selesai

1. `npm test` (Vitest) hijau — mencakup akurasi `value`/`rate`/`integral`, Riemann kiri/tengah/kanan (konvergensi saat `N` naik, galat `0` untuk kurva linear), dan `format.js`.
2. `npm run build` sukses tanpa error maupun warning penting.
3. Uji di browser / headless Chromium/Edge (desktop `1440×900` dan mobile `390×844`, `360×800`, `320×700`):
   - Seluruh Bab 0–9 bisa dibuka dan progres tersimpan setelah refresh.
   - Canvas benar-benar diam saat idle (`toDataURL()` tidak berubah setelah 1 detik), berubah halus saat slider/preset/tombol bab digeser.
   - Grafik pasangan Chart.js menampilkan seluruh label sumbu X (`0s..12s`) tanpa hilang/terpotong.
   - Hover (desktop) & ketuk (mobile) elemen kanvas memunculkan tooltip lalu hilang saat keluar / ketuk area kosong.
   - `0` `.katex-error`, `0` console error, `0` uncaught exception, `0` request gagal (`>= 400`).
   - Tidak ada overflow horizontal pada `320px`, `360px`, `390px`, `1440px`.
4. Sertakan `README.md` berbahasa Indonesia yang menjelaskan cara menjalankan lokal, build, test, dan tautan ke VirtMech-Lab.
```
