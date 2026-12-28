/**
 * Konten murni Calculus-Lab: Bab 0–9, preset grafik, dan soal "Prediksi lalu Buktikan".
 *
 * Teks memakai markup ringan:
 *   $...$        notasi matematika inline (dirender lewat komponen Tex/KaTeX)
 *   **teks**     tebal
 *   [teks](url)  tautan
 *
 * Blok yang didukung ChapterView:
 *   lead, p, h, formula, callout, list, steps, table, example, labCta, actions, bridge, keyPoints
 */

import { VIRTMECH_LAB_URL } from './bridge.js';

const r = String.raw;

/**
 * @typedef {Object} QuizQuestion
 * @property {string} id
 * @property {string} prompt
 * @property {string[]} options
 * @property {number} answer indeks opsi yang benar
 * @property {string[]} explanation langkah demi langkah
 */

/**
 * @typedef {Object} Chapter
 * @property {number} id
 * @property {string} title
 * @property {string} shortTitle
 * @property {string} summary
 * @property {number} minutes
 * @property {Record<string, any>[]} blocks
 * @property {QuizQuestion[]} quiz
 */

/** @type {Chapter[]} */
export const CHAPTERS = [
  {
    id: 0,
    title: 'Peta & Cara Belajar',
    shortTitle: 'Peta & cara belajar',
    summary:
      'Kenali tujuan buku ini, alur belajarnya, dan hubungan kalkulus dengan rumus-rumus di VirtMech-Lab.',
    minutes: 4,
    blocks: [
      {
        type: 'lead',
        text: 'Selamat datang di **Calculus-Lab**. Buku ini menuntunmu dari aljabar paling dasar sampai bisa membaca rumus-rumus kalkulus yang dipakai di VirtMech-Lab: Control Volume, Control Surface, neraca massa, Momentum Flow, persamaan roket, sampai Power Balance.',
      },
      {
        type: 'p',
        text: 'Materi disusun berurutan seperti buku teori. Kamu tidak perlu terburu-buru: satu bab biasanya cukup 5–10 menit, dan setiap ide langsung bisa diuji di grafik statis yang kamu atur sendiri.',
      },
      { type: 'h', text: 'Yang akan kamu pelajari' },
      {
        type: 'steps',
        items: [
          {
            title: 'Perubahan dan laju',
            text: 'Mulai dari kemiringan garis lurus, laju rata-rata $\\Delta m/\\Delta t$, limit, sampai turunan $dm/dt = \\dot m$.',
          },
          {
            title: 'Akumulasi',
            text: 'Membalik arah: dari laju kembali ke total. Jumlah Riemann, integral $\\int \\dot m\\,dt$, dan Teorema Dasar Kalkulus.',
          },
          {
            title: 'Jembatan ke mesin',
            text: 'Memakai turunan dan integral untuk membaca control volume, momentum, persamaan roket Tsiolkovsky, dan neraca daya hidrolik di VirtMech-Lab.',
          },
        ],
      },
      { type: 'h', text: 'Kenapa kalkulus penting untuk teknik mesin?' },
      {
        type: 'p',
        text: 'Hampir semua rumus di VirtMech-Lab menjawab dua pertanyaan: **berapa cepat sesuatu berubah?** dan **berapa banyak yang terkumpul?** Contohnya, neraca massa control volume $\\dfrac{dm_{CV}}{dt} = \\dot m_{in} - \\dot m_{out}$ memakai turunan di sisi kiri, sedangkan persamaan roket $\\Delta v = v_e \\ln(m_0/m)$ lahir dari integral.',
      },
      {
        type: 'callout',
        tone: 'idea',
        title: 'Buku ini tenang',
        text: 'Tidak ada animasi yang berjalan sendiri. Grafik hanya berubah saat kamu menggeser slider, memilih kurva, atau menekan tombol contoh—lalu langsung diam. Kamu yang memegang kendali.',
      },
      { type: 'h', text: 'Cara belajar yang disarankan' },
      {
        type: 'list',
        items: [
          'Pahami ide di setiap bab lewat penjelasan dan contoh.',
          'Baca rumus secara bertahap: rumus umum, substitusi angka, lalu rumus analitik kurva.',
          'Buka **Laboratorium Grafik** lewat tombol **Coba di grafik**. Ubah satu hal dulu (misalnya selang waktu) sambil memperhatikan apa yang berubah.',
          'Lihat pemakaiannya di fisika/mesin pada catatan bertanda **Di mesin**.',
          'Uji pemahaman di bagian **Prediksi lalu Buktikan** di akhir setiap bab inti.',
        ],
      },
      {
        type: 'callout',
        tone: 'note',
        title: 'Tentang progres belajar',
        text: 'Centang bab yang sudah selesai dan jawab kuisnya. Semua progres tersimpan di browser ini saja lewat localStorage—tidak perlu akun, tidak ada server. Tombol **Reset progres** ada di navigasi.',
      },
      {
        type: 'actions',
        items: [
          { label: 'Mulai dari Bab 1', href: '#bab-1', variant: 'primary', icon: 'ArrowRight' },
          { label: 'Buka Lab Turunan', preset: { mode: 'derivative' }, icon: 'ChartLine' },
          { label: 'Buka Lab Integral', preset: { mode: 'integral' }, icon: 'ChartArea' },
        ],
      },
    ],
    quiz: [],
  },
  {
    id: 1,
    title: 'Prasyarat Dasar: Aljabar & Geometri',
    shortTitle: 'Prasyarat dasar',
    summary:
      'Lima bekal yang akan sering dipakai: pecahan, pangkat, kemiringan garis, luas, serta radian dan grafik sinus-kosinus.',
    minutes: 8,
    blocks: [
      {
        type: 'lead',
        text: 'Sebelum masuk kalkulus, kita segarkan dulu lima bekal aljabar dan geometri. Tidak ada yang rumit di sini—hanya alat hitung yang akan kita pakai berulang kali.',
      },
      { type: 'h', text: '1. Pecahan dan rasio' },
      {
        type: 'p',
        text: 'Pecahan $a/b$ menyatakan rasio: $a$ bagian dari $b$ bagian yang sama besar. Untuk mengubahnya ke desimal, bagi pembilang dengan penyebut: $3/4 = 0{,}75$. Dua pecahan senilai jika perkalian silangnya sama: $a/b = c/d \\iff ad = bc$.',
      },
      {
        type: 'p',
        text: 'Rasio sering muncul sebagai **laju**, misalnya $12\\ \\text{kg} / 4\\ \\text{s} = 3\\ \\text{kg/s}$. Selalu bawa satuannya; satuan memberi tahu arti angkanya.',
      },
      {
        type: 'example',
        title: 'Menyederhanakan rasio',
        problem: 'Sebuah pompa memindahkan $18\\ \\text{kg}$ air dalam $6\\ \\text{s}$. Berapa laju alirannya?',
        steps: [
          'Bagi massa dengan waktu: $18/6 = 3$.',
          'Bawa satuannya: kg dibagi s menjadi kg/s.',
          'Jadi laju alirannya $3\\ \\text{kg/s}$.',
        ],
        result: '$\\dot m = 3\\ \\text{kg/s}$',
      },
      { type: 'h', text: '2. Pangkat dan akar' },
      {
        type: 'p',
        text: 'Pangkat adalah perkalian berulang: $t^3 = t \\cdot t \\cdot t$. Aturan yang paling sering dipakai:',
      },
      {
        type: 'formula',
        tex: r`t^a \cdot t^b = t^{a+b}, \qquad \frac{t^a}{t^b} = t^{a-b}, \qquad (t^a)^b = t^{ab}`,
        caption: 'Aturan pangkat untuk basis yang sama.',
      },
      {
        type: 'list',
        items: [
          '$t^0 = 1$ untuk $t \\neq 0$.',
          '$t^{-1} = 1/t$ dan $t^{-2} = 1/t^2$.',
          'Akar adalah pangkat pecahan: $\\sqrt{t} = t^{1/2}$.',
          '$t^{1/2} \\cdot t^{1/2} = t$.',
        ],
      },
      {
        type: 'p',
        text: 'Contoh cepat: $t^2 \\cdot t^3 = t^5$ dan $(t^2)^3 = t^6$. Aturan ini nanti membuat turunan dan integral pangkat jadi mudah.',
      },
      { type: 'h', text: '3. Kemiringan garis lurus' },
      {
        type: 'p',
        text: 'Kemiringan mengukur seberapa cepat garis naik atau turun. Untuk garis lurus yang melalui dua titik $(t_1, m_1)$ dan $(t_2, m_2)$:',
      },
      {
        type: 'formula',
        tex: r`\text{kemiringan} = \frac{\Delta m}{\Delta t} = \frac{m_2 - m_1}{t_2 - t_1}`,
        caption: 'Kemiringan = perubahan vertikal dibagi perubahan horizontal.',
      },
      {
        type: 'p',
        text: 'Contoh: garis lewat $(0, 20)$ dan $(4, 32)$ punya kemiringan $(32-20)/(4-0) = 12/4 = 3$. Artinya, setiap kali $t$ bertambah 1, $m$ bertambah 3. Bentuk ini sama dengan kurva **Lurus** di Laboratorium: $m(t) = 20 + 3kt$.',
      },
      {
        type: 'p',
        text: 'Kalau garisnya mendatar, $\\Delta m = 0$ sehingga kemiringannya nol. Kalau garisnya menurun dari kiri ke kanan, $\\Delta m$ negatif sehingga kemiringannya negatif.',
      },
      { type: 'h', text: '4. Luas persegi panjang dan segitiga' },
      {
        type: 'p',
        text: 'Luas persegi panjang adalah panjang dikali lebar. Luas segitiga adalah setengah kali alas kali tinggi:',
      },
      {
        type: 'formula',
        tex: r`L_{\text{persegi panjang}} = p \cdot l, \qquad L_{\text{segitiga}} = \tfrac{1}{2} \cdot a \cdot t`,
      },
      {
        type: 'p',
        text: 'Ide ini akan menjadi jantung integral: **luas di bawah kurva laju = jumlah massa yang terkumpul**. Balok-balok pada jumlah Riemann tidak lain adalah persegi panjang-persegi panjang tipis.',
      },
      { type: 'h', text: '5. Radian, sinus, dan kosinus' },
      {
        type: 'p',
        text: 'Di kalkulus, sudut diukur dalam **radian**, bukan derajat. Satu putaran penuh adalah $2\\pi$ radian, jadi:',
      },
      {
        type: 'formula',
        tex: r`\pi\ \text{rad} = 180^\circ, \qquad \frac{\pi}{2}\ \text{rad} = 90^\circ, \qquad \frac{\pi}{6}\ \text{rad} = 30^\circ`,
      },
      {
        type: 'p',
        text: 'Fungsi $\\sin\\theta$ dan $\\cos\\theta$ memberi koordinat titik pada lingkaran satuan: $\\cos\\theta$ koordinat horizontal, $\\sin\\theta$ koordinat vertikal. Nilai penting yang sering dipakai:',
      },
      {
        type: 'table',
        headers: ['$\\theta$ (rad)', '$0$', '$\\pi/6$', '$\\pi/2$', '$\\pi$', '$3\\pi/2$', '$2\\pi$'],
        rows: [
          ['$\\sin\\theta$', '$0$', '$1/2$', '$1$', '$0$', '$-1$', '$0$'],
          ['$\\cos\\theta$', '$1$', '$\\sqrt{3}/2$', '$0$', '$-1$', '$0$', '$1$'],
        ],
      },
      {
        type: 'p',
        text: 'Kurva **Naik-turun** di Laboratorium memakai $\\sin(\\pi t/6)$. Karena $\\pi t/6 = \\pi/2$ saat $t = 3$, puncak pertamanya terjadi di $t = 3$ s. Satu gelombang penuh butuh $t = 12$ s.',
      },
      {
        type: 'callout',
        tone: 'idea',
        title: 'Jembatan ke grafik',
        text: 'Semua bahan di bab ini langsung terpakai: kemiringan untuk turunan, luas untuk integral, dan sinus/kosinus untuk kurva contoh.',
      },
      {
        type: 'labCta',
        label: 'Coba di grafik: lihat kurva Naik-turun',
        preset: { mode: 'derivative', curveId: 'wave', t: 2, dt: 1, k: 1 },
      },
      {
        type: 'keyPoints',
        items: [
          'Pecahan dan rasio bisa diubah menjadi laju dengan membawa satuannya.',
          'Aturan pangkat: saat mengalikan, jumlahkan pangkat; pangkat di atas pangkat, kalikan pangkat.',
          'Kemiringan garis lurus = $\\Delta m/\\Delta t$.',
          'Luas persegi panjang dan segitiga adalah dasar jumlah Riemann.',
          'Sudut di kalkulus memakai radian; sinus dan kosinus membaca koordinat lingkaran satuan.',
        ],
      },
    ],
    quiz: [
      {
        id: 'b1q1',
        prompt: 'Garis lurus melalui titik $(1, 5)$ dan $(5, 17)$. Berapa kemiringannya?',
        options: ['$2$', '$3$', '$4$', '$12$'],
        answer: 1,
        explanation: [
          'Gunakan rumus kemiringan: $\\Delta m/\\Delta t = (17-5)/(5-1)$.',
          'Hitung: $12/4 = 3$.',
          'Jadi setiap kenaikan 1 satuan pada sumbu horizontal, garis naik 3 satuan.',
        ],
      },
      {
        id: 'b1q2',
        prompt: 'Nilai $\\sin(\\pi/2)$ adalah ...',
        options: ['$0$', '$1/2$', '$1$', '$-1$'],
        answer: 2,
        explanation: [
          'Sudut $\\pi/2$ radian sama dengan $90^\\circ$.',
          'Di lingkaran satuan, titik pada sudut $90^\\circ$ adalah $(0, 1)$.',
          'Koordinat vertikalnya adalah sinus, jadi $\\sin(\\pi/2) = 1$.',
        ],
      },
    ],
  },
  {
    id: 2,
    title: 'Fungsi & Cara Membaca Grafik',
    shortTitle: 'Fungsi & grafik',
    summary:
      'Membaca fungsi m(t) sebagai mesin input-output, mengenali titik (t, m(t)), serta membedakan nilai kurva dan kemiringannya.',
    minutes: 7,
    blocks: [
      {
        type: 'lead',
        text: 'Kalkulus adalah bahasa tentang perubahan. Sebelum bicara perubahan, kita perlu bisa membaca **fungsi** dan **grafiknya** dengan tenang.',
      },
      { type: 'h', text: 'Fungsi: mesin input-output' },
      {
        type: 'p',
        text: 'Fungsi menghubungkan setiap input dengan tepat satu output. Di buku ini, inputnya sering waktu $t$ (detik) dan outputnya massa $m$ (kg) di dalam tangki. Kita menulis:',
      },
      { type: 'formula', tex: r`m = m(t)`, caption: 'Dibaca: massa m adalah fungsi dari waktu t.' },
      {
        type: 'p',
        text: 'Contoh: $m(t) = 50 + 20k\\sin(\\pi t/6)$. Kalau $k = 1$ dan $t = 3$, maka $m(3) = 50 + 20\\sin(\\pi/2) = 50 + 20 = 70$ kg. Artinya, pada detik ketiga ada 70 kg fluida di dalam tangki.',
      },
      {
        type: 'callout',
        tone: 'note',
        title: 'Variabel dan nilai',
        text: '$t$ adalah variabel (boleh berapa saja dalam domain), sedangkan $m(t)$ adalah nilai fungsi pada saat itu. Jangan tertukar antara **nilai** $m(t)$ dan **kemiringan** kurva.',
      },
      { type: 'h', text: 'Membaca grafik' },
      {
        type: 'list',
        items: [
          '**Sumbu horizontal** menunjukkan waktu $t$ dalam detik.',
          '**Sumbu vertikal** menunjukkan massa $m$ dalam kilogram.',
          'Setiap titik pada kurva adalah pasangan $(t, m(t))$: ke kanan dulu sejauh $t$, lalu naik atau turun ke nilai $m(t)$.',
          'Kurva **naik** berarti massa bertambah; **datar** berarti tidak berubah sesaat; **turun** berarti massa berkurang.',
        ],
      },
      { type: 'h', text: 'Contoh membaca kurva Naik-turun' },
      {
        type: 'p',
        text: 'Ambil $k = 1$ sehingga $m(t) = 50 + 20\\sin(\\pi t/6)$. Tabel berikut membantu kita melihat polanya:',
      },
      {
        type: 'table',
        headers: ['$t$ (s)', '$0$', '$3$', '$6$', '$9$', '$12$'],
        rows: [
          ['$m(t)$ (kg)', '$50$', '$70$', '$50$', '$30$', '$50$'],
          ['sedang...', 'naik', 'di puncak', 'turun', 'di lembah', 'naik'],
        ],
      },
      {
        type: 'p',
        text: 'Perhatikan: dari $t=0$ ke $t=3$ kurva naik dari 50 ke 70 kg. Setelah $t=3$ kurva justru turun, walaupun nilainya masih tinggi. Di titik puncak $t=3$, kurva **datar sesaat**—massa berhenti bertambah lalu mulai berkurang.',
      },
      { type: 'h', text: 'Dua pertanyaan berbeda tentang grafik' },
      { type: 'p', text: 'Saat melihat grafik $m(t)$, biasakan memisahkan dua pertanyaan:' },
      {
        type: 'list',
        ordered: true,
        items: [
          '**Berapa nilainya?** Baca tinggi kurva: $m(t)$. Ini adalah isi tangki saat ini.',
          '**Seberapa cepat berubah?** Baca kemiringan kurva di titik itu. Ini nanti disebut $\\dot m(t)$ atau $dm/dt$.',
        ],
      },
      {
        type: 'p',
        text: 'Dua kurva bisa punya nilai sama di suatu titik tetapi kemiringan berbeda. Misalnya di $t=6$ kurva Naik-turun bernilai 50 kg dan sedang menurun tajam; di $t=0$ nilainya juga 50 kg tetapi sedang naik tajam.',
      },
      {
        type: 'example',
        title: 'Membaca nilai dan arah',
        problem: 'Pada kurva $m(t) = 10 + 0{,}3t^2$, berapa massa saat $t = 4$ s dan apakah saat itu massa sedang naik atau turun?',
        steps: [
          'Substitusi $t=4$: $m(4) = 10 + 0{,}3(4^2) = 10 + 4{,}8 = 14{,}8$ kg.',
          'Lihat bentuk kurva: untuk $t > 0$, nilai $0{,}3t^2$ makin besar, jadi kurva selalu naik.',
          'Di $t=4$ kurva jelas menanjak, sehingga massa sedang bertambah.',
        ],
        result: '$m(4) = 14{,}8$ kg dan kurva sedang naik.',
      },
      {
        type: 'callout',
        tone: 'engine',
        title: 'Di mesin',
        text: 'Grafik $m(t)$ seperti ini adalah cara paling langsung membaca isi control volume. Di VirtMech-Lab, tinggi fluida di tangki adalah $m_{CV}(t)$; laju perubahan tinggi itu ditulis $dm_{CV}/dt$.',
      },
      {
        type: 'labCta',
        label: 'Coba di grafik: bandingkan tinggi kurva dan kemiringannya',
        preset: { mode: 'derivative', curveId: 'wave', t: 2, dt: 1, k: 1 },
      },
      {
        type: 'keyPoints',
        items: [
          'Fungsi memberi satu output untuk setiap input; di sini sering $m = m(t)$.',
          'Titik pada grafik adalah pasangan $(t, m(t))$.',
          'Naik, datar, dan turun menggambarkan bagaimana nilai berubah.',
          'Nilai kurva dan kemiringan kurva adalah dua informasi yang berbeda.',
        ],
      },
    ],
    quiz: [
      {
        id: 'b2q1',
        prompt: 'Pada kurva $m(t) = 50 + 20\\sin(\\pi t/6)$, di mana kurva mencapai puncak pertama untuk $t \\ge 0$?',
        options: ['$t = 0$ s', '$t = 3$ s', '$t = 6$ s', '$t = 9$ s'],
        answer: 1,
        explanation: [
          'Nilai $\\sin(\\pi t/6)$ paling besar, yaitu 1, saat $\\pi t/6 = \\pi/2$.',
          'Kalikan silang: $t = 3$ s.',
          'Saat itu $m(3) = 50 + 20 = 70$ kg, nilai terbesar pada satu gelombang.',
        ],
      },
      {
        id: 'b2q2',
        prompt: 'Di titik puncak kurva $m(t)$, bagaimana kemiringan kurva tepat di titik itu?',
        options: ['Positif besar', 'Nol', 'Negatif besar', 'Tidak terdefinisi'],
        answer: 1,
        explanation: [
          'Sebelum puncak kurva naik, sesudah puncak kurva turun.',
          'Tepat di puncak, kurva mendatar sesaat.',
          'Kemiringan garis singgung di puncak adalah 0. Di Bab 5 kita tulis $\\dot m = 0$.',
        ],
      },
    ],
  },
  {
    id: 3,
    title: 'Perubahan & Laju Rata-Rata',
    shortTitle: 'Perubahan & laju rata-rata',
    summary:
      'Memahami simbol Δ, menghitung Δm/Δt sebagai kemiringan garis sekan, dan melihat kenapa rata-rata bisa meleset pada kurva melengkung.',
    minutes: 8,
    blocks: [
      {
        type: 'lead',
        text: 'Sekarang kita masuk ide pertama kalkulus: **laju perubahan**. Kita mulai dari yang paling mudah dihitung—perubahan rata-rata antara dua waktu.',
      },
      { type: 'h', text: 'Arti simbol Δ' },
      {
        type: 'p',
        text: 'Huruf Yunani besar $\\Delta$ (delta) berarti **selisih**: nilai akhir dikurangi nilai awal. Untuk massa:',
      },
      {
        type: 'formula',
        tex: r`\Delta m = m(t + \Delta t) - m(t)`,
        caption: 'Perubahan massa selama selang waktu Δt.',
      },
      {
        type: 'p',
        text: 'Perhatikan urutannya: **akhir minus awal**. Kalau massa turun dari 70 kg menjadi 60 kg, maka $\\Delta m = 60 - 70 = -10$ kg. Tanda negatif itu penting: ia mengatakan massa berkurang.',
      },
      { type: 'h', text: 'Laju rata-rata = Δm / Δt' },
      {
        type: 'p',
        text: 'Laju perubahan rata-rata pada selang $[t, t+\\Delta t]$ adalah perubahan massa dibagi lamanya waktu:',
      },
      {
        type: 'formula',
        tex: r`\frac{\Delta m}{\Delta t} = \frac{m(t+\Delta t) - m(t)}{\Delta t}`,
        caption: 'Laju rata-rata perubahan massa (kg/s).',
      },
      {
        type: 'p',
        text: 'Bentuk ini persis kemiringan garis yang menghubungkan dua titik di grafik: $(t, m(t))$ dan $(t+\\Delta t, m(t+\\Delta t))$. Garis yang memotong kurva di dua titik seperti ini disebut **garis sekan**.',
      },
      {
        type: 'callout',
        tone: 'idea',
        title: 'Membaca grafik',
        text: 'Di Laboratorium Turunan, garis sekan berwarna kuning putus-putus. Segitiga siku-siku di bawahnya punya sisi mendatar $\\Delta t$ dan sisi tegak $\\Delta m$. Kemiringan sisi miring atau garis sekannya adalah $\\Delta m/\\Delta t$.',
      },
      {
        type: 'p',
        text: 'Untuk garis lurus, laju rata-rata sama di selang mana pun. Untuk kurva melengkung, hasilnya bergantung pada pilihan $t$ dan $\\Delta t$.',
      },
      {
        type: 'example',
        title: 'Laju rata-rata pada garis lurus',
        problem: 'Kurva Lurus $m(t) = 20 + 3kt$ dengan $k = 1$. Berapa laju rata-rata dari $t = 2$ ke $t = 4$?',
        steps: [
          '$m(2) = 20 + 3(2) = 26$ kg dan $m(4) = 20 + 3(4) = 32$ kg.',
          '$\\Delta m = 32 - 26 = 6$ kg dan $\\Delta t = 4 - 2 = 2$ s.',
          '$\\Delta m/\\Delta t = 6/2 = 3$ kg/s.',
        ],
        result: 'Laju rata-rata $= 3$ kg/s, sama dengan kemiringan garis di setiap titik.',
      },
      { type: 'h', text: 'Kenapa rata-rata bisa meleset?' },
      {
        type: 'p',
        text: 'Ambil kurva Kuadratik $m(t) = 10 + 0{,}3t^2$. Dari $t = 2$ ke $t = 4$:',
      },
      {
        type: 'formula',
        tex: r`\frac{\Delta m}{\Delta t} = \frac{m(4) - m(2)}{4 - 2} = \frac{14{,}8 - 11{,}2}{2} = \frac{3{,}6}{2} = 1{,}8\ \text{kg/s}`,
      },
      {
        type: 'p',
        text: 'Angka $1{,}8$ kg/s adalah **rata-rata** selama dua detik itu. Padahal laju sesaatnya terus berubah: di $t = 2$ lajunya $1{,}2$ kg/s, di $t = 3$ lajunya $1{,}8$ kg/s, dan di $t = 4$ lajunya $2{,}4$ kg/s. Laju rata-rata hanya cocok dengan laju sesaat di tengah selang.',
      },
      {
        type: 'p',
        text: 'Makin lebar selang $\\Delta t$, makin besar kemungkinan kurva berbelok di dalamnya sehingga garis sekan makin jauh dari arah kurva di titik $t$. Pertanyaan berikutnya wajar: apa yang terjadi kalau $\\Delta t$ kita perkecil terus?',
      },
      {
        type: 'labCta',
        label: 'Coba di grafik: kecilkan Δt dan lihat garis sekan mendekati garis singgung',
        preset: { mode: 'derivative', curveId: 'wave', t: 2, dt: 2, k: 1 },
      },
      {
        type: 'keyPoints',
        items: [
          '$\\Delta$ selalu berarti akhir minus awal.',
          'Laju rata-rata $= \\Delta m/\\Delta t =$ kemiringan garis sekan.',
          'Pada kurva melengkung, laju rata-rata berbeda dari laju sesaat di setiap titik.',
          'Memperkecil $\\Delta t$ membuat garis sekan makin mendekati garis singgung.',
        ],
      },
    ],
    quiz: [
      {
        id: 'b3q1',
        prompt: 'Massa di tangki berubah dari 64 kg menjadi 58 kg dalam 3 detik. Berapa laju rata-ratanya?',
        options: ['$+2$ kg/s', '$−2$ kg/s', '$+6$ kg/s', '$−6$ kg/s'],
        answer: 1,
        explanation: [
          'Hitung perubahan: $\\Delta m = 58 - 64 = -6$ kg.',
          'Bagi dengan selang waktu: $\\Delta t = 3$ s.',
          '$\\Delta m/\\Delta t = -6/3 = -2$ kg/s. Tanda negatif berarti massa berkurang.',
        ],
      },
      {
        id: 'b3q2',
        prompt: 'Pada kurva Kuadratik $m(t) = 10 + 0{,}3t^2$, laju rata-rata dari $t=0$ ke $t=2$ adalah ...',
        options: ['$0{,}6$ kg/s', '$1{,}2$ kg/s', '$2{,}4$ kg/s', '$3{,}0$ kg/s'],
        answer: 0,
        explanation: [
          '$m(0) = 10$ kg dan $m(2) = 10 + 0{,}3(4) = 11{,}2$ kg.',
          '$\\Delta m = 1{,}2$ kg dan $\\Delta t = 2$ s.',
          'Laju rata-rata $= 1{,}2/2 = 0{,}6$ kg/s. Laju sesaat di $t=2$ adalah $1{,}2$ kg/s, jadi keduanya berbeda.',
        ],
      },
    ],
  },
  {
    id: 4,
    title: 'Limit: Menuju Δt → 0',
    shortTitle: 'Limit',
    summary:
      'Mengatasi bentuk 0/0 dengan gagasan limit: melihat nilai yang didekati saat Δt mengecil, lalu garis sekan berubah menjadi garis singgung.',
    minutes: 8,
    blocks: [
      {
        type: 'lead',
        text: 'Gagasan paling penting di kalkulus adalah **limit**: mendekati sesuatu sedekat mungkin untuk melihat ke mana arahnya, tanpa harus benar-benar sampai di sana.',
      },
      { type: 'h', text: 'Masalah 0/0' },
      { type: 'p', text: 'Ingat rumus laju rata-rata:' },
      {
        type: 'formula',
        tex: r`\frac{\Delta m}{\Delta t} = \frac{m(t+\Delta t) - m(t)}{\Delta t}`,
      },
      {
        type: 'p',
        text: 'Kalau $\\Delta t$ dibuat makin kecil, pembilang $\\Delta m$ juga makin kecil. Di titik batasnya, kita mendapat $0/0$—bentuk yang tidak terdefinisi. Kita tidak bisa membagi 0 dengan 0.',
      },
      {
        type: 'p',
        text: 'Tapi kita tidak harus mensubstitusi $\\Delta t = 0$. Kita bisa melihat **pola** saat $\\Delta t$ mendekati 0 dari nilai-nilai yang masih positif. Itulah ide limit.',
      },
      { type: 'h', text: 'Mendekati, bukan menyentuh' },
      {
        type: 'p',
        text: 'Notasi $\\lim_{\\Delta t \\to 0}$ dibaca: limit saat $\\Delta t$ menuju 0. Artinya kita amati nilai $\\Delta m/\\Delta t$ untuk $\\Delta t$ yang makin kecil, lalu melihat bilangan apa yang didekati.',
      },
      {
        type: 'table',
        headers: ['$\\Delta t$ (s)', '$2{,}0$', '$0{,}5$', '$0{,}1$', '$0{,}05$', '$0{,}01$', '$\\to 0$'],
        rows: [
          ['$\\Delta m/\\Delta t$ (kg/s)', '$2{,}4$', '$1{,}95$', '$1{,}83$', '$1{,}815$', '$1{,}803$', '$\\to 1{,}8$'],
        ],
        caption: 'Contoh pada kurva Kuadratik m(t) = 10 + 0,3t² di t = 3 s.',
      },
      {
        type: 'p',
        text: 'Tabel di atas bisa dihitung dari rumus: untuk kurva Kuadratik di $t=3$,',
      },
      {
        type: 'formula',
        tex: r`\frac{\Delta m}{\Delta t} = 1{,}8 + 0{,}3\,\Delta t`,
      },
      {
        type: 'p',
        text: 'Makin kecil $\\Delta t$, makin kecil suku $0{,}3\\Delta t$, sehingga hasilnya makin dekat ke $1{,}8$. Kita tidak perlu $\\Delta t = 0$; cukup melihat ke mana nilainya menuju. Hasil limitnya adalah $1{,}8$ kg/s.',
      },
      { type: 'h', text: 'Dari garis sekan ke garis singgung' },
      {
        type: 'p',
        text: 'Secara visual, titik $P_2$ bergeser sepanjang kurva mendekati $P_1$ saat $\\Delta t \\to 0$. Garis sekan yang memotong di $P_1$ dan $P_2$ ikut berputar, lalu hampir berimpit dengan **garis singgung** di $P_1$.',
      },
      {
        type: 'p',
        text: 'Gagasan "hampir berimpit tapi tidak pernah benar-benar mencapai" inilah yang ditangkap limit. Garis singgung adalah posisi batas dari garis sekan.',
      },
      {
        type: 'callout',
        tone: 'idea',
        title: 'Coba sendiri',
        text: 'Buka Laboratorium Turunan, pilih kurva Kuadratik, atur $t = 3$, lalu tekan preset $\\Delta t$: 2,0 lalu 0,5 lalu 0,05. Perhatikan garis sekan (kuning putus-putus) berputar mendekati garis singgung (cyan), dan angka galat di kartu KPI makin kecil.',
      },
      { type: 'h', text: 'Definisi turunan (awal)' },
      { type: 'p', text: 'Dengan ide limit, kita bisa menuliskan laju sesaat secara resmi:' },
      {
        type: 'formula',
        tex: r`\frac{dm}{dt} = \lim_{\Delta t \to 0} \frac{m(t+\Delta t) - m(t)}{\Delta t}`,
        caption: 'Turunan m terhadap t: laju perubahan sesaat.',
      },
      {
        type: 'p',
        text: 'Simbol $dm/dt$ dibaca "turunan m terhadap t". Ia bukan pecahan biasa, melainkan satu simbol utuh untuk hasil limit di atas. Nanti kita akan melihat cara cepat menghitungnya tanpa tabel limit.',
      },
      {
        type: 'p',
        text: 'Kapan limit ini ada? Untuk kurva yang **mulus** (tidak punya sudut tajam atau lompatan), limitnya ada dan sama dengan kemiringan garis singgung. Keempat kurva contoh kita semuanya mulus.',
      },
      {
        type: 'example',
        title: 'Menghitung limit sederhana',
        problem: 'Hitung $\\lim_{\\Delta t \\to 0} (1{,}8 + 0{,}3\\Delta t)$.',
        steps: [
          'Substitusi langsung $\\Delta t = 0$ di sini aman karena tidak ada pembagian nol: $1{,}8 + 0{,}3(0) = 1{,}8$.',
          'Secara intuitif, saat $\\Delta t$ makin kecil, suku $0{,}3\\Delta t$ menghilang.',
          'Limitnya adalah $1{,}8$.',
        ],
        result: '$\\lim_{\\Delta t\\to 0}(1{,}8+0{,}3\\Delta t)=1{,}8$',
      },
      {
        type: 'labCta',
        label: 'Coba di grafik: ubah Δt dari 2,0 ke 0,05 pada kurva Kuadratik',
        preset: { mode: 'derivative', curveId: 'quad', t: 3, dt: 2, k: 1 },
      },
      {
        type: 'keyPoints',
        items: [
          'Limit melihat nilai yang didekati, bukan nilai yang dicapai.',
          'Bentuk $0/0$ diatasi dengan melihat pola saat $\\Delta t \\to 0$.',
          'Saat $\\Delta t \\to 0$, garis sekan menjadi garis singgung.',
          'Turunan $dm/dt$ adalah limit dari $\\Delta m/\\Delta t$ saat $\\Delta t \\to 0$.',
        ],
      },
    ],
    quiz: [
      {
        id: 'b4q1',
        prompt: 'Saat $\\Delta t \\to 0$, garis sekan antara $P_1$ dan $P_2$ mendekati ...',
        options: ['garis vertikal di $P_1$', 'garis singgung kurva di $P_1$', 'garis horizontal selalu', 'sumbu $t$'],
        answer: 1,
        explanation: [
          'Garis sekan menghubungkan dua titik pada kurva.',
          'Saat $P_2$ makin dekat ke $P_1$, arah garis sekan mengikuti arah kurva di $P_1$.',
          'Posisi batasnya adalah garis singgung di $P_1$.',
        ],
      },
      {
        id: 'b4q2',
        prompt: 'Untuk kurva Kuadratik di $t=3$, laju rata-rata pada selang $[3, 3+\\Delta t]$ adalah $1{,}8 + 0{,}3\\Delta t$. Berapa limitnya saat $\\Delta t \\to 0$?',
        options: ['$0$', '$0{,}3$', '$1{,}8$', '$2{,}1$'],
        answer: 2,
        explanation: [
          'Saat $\\Delta t \\to 0$, suku $0{,}3\\Delta t \\to 0$.',
          'Tinggal bilangan konstan $1{,}8$.',
          'Jadi laju sesaat di $t=3$ adalah $1{,}8$ kg/s.',
        ],
      },
    ],
  },
  {
    id: 5,
    title: 'Turunan & Notasi Teknik',
    shortTitle: 'Turunan & notasi',
    summary:
      'Definisi formal turunan, arti tanda +/0/−, aturan praktis (pangkat, sin/cos, exp/ln, aturan rantai), dan kamus notasi titik Newton.',
    minutes: 11,
    blocks: [
      {
        type: 'lead',
        text: 'Limit sudah kita pahami. Sekarang kita beri nama dan alat hitung cepat untuk hasilnya: **turunan**. Di teknik mesin, turunan terhadap waktu sering ditulis dengan titik di atas simbol.',
      },
      { type: 'h', text: 'Definisi dan arti tanda' },
      {
        type: 'formula',
        tex: r`\frac{dm}{dt} = \lim_{\Delta t \to 0} \frac{m(t+\Delta t) - m(t)}{\Delta t}`,
        caption: 'Turunan = laju perubahan sesaat = kemiringan garis singgung.',
      },
      { type: 'p', text: 'Tanda $dm/dt$ di setiap titik memberi tahu arah perubahan massa:' },
      {
        type: 'table',
        headers: ['Tanda $dm/dt$', 'Arti', 'Bentuk kurva $m(t)$'],
        rows: [
          ['$+$', 'massa bertambah', 'menanjak dari kiri ke kanan'],
          ['$0$', 'massa tidak berubah sesaat', 'mendatar; bisa puncak, lembah, atau datar'],
          ['$-$', 'massa berkurang', 'menurun dari kiri ke kanan'],
        ],
      },
      {
        type: 'p',
        text: 'Perubahan tanda juga bercerita: kalau $dm/dt$ berubah dari $+$ ke $-$ saat melewati suatu titik, titik itu **puncak** (maksimum lokal). Kalau dari $-$ ke $+$, titik itu **lembah** (minimum lokal).',
      },
      {
        type: 'example',
        title: 'Membaca tanda pada kurva Naik-turun',
        problem: 'Untuk $m(t) = 50 + 20k\\sin(\\pi t/6)$ dengan $k=1$, di mana saja $dm/dt = 0$ pada $0 \\le t \\le 12$, dan apa jenis titiknya?',
        steps: [
          'Turunannya adalah $\\dot m(t) = 20k(\\pi/6)\\cos(\\pi t/6)$.',
          'Nilai kosinus nol saat argumennya $\\pi/2$ atau $3\\pi/2$: $\\pi t/6 = \\pi/2$ memberi $t=3$, dan $\\pi t/6 = 3\\pi/2$ memberi $t=9$.',
          'Di sekitar $t=3$: sebelum 3 kosinus positif ($\\dot m>0$), sesudah 3 negatif ($\\dot m<0$), jadi $t=3$ adalah puncak.',
          'Di sekitar $t=9$: sebelum 9 negatif, sesudah 9 positif, jadi $t=9$ adalah lembah.',
        ],
        result: '$\\dot m = 0$ di $t=3$ s (puncak, $m=70$ kg) dan $t=9$ s (lembah, $m=30$ kg).',
      },
      { type: 'h', text: 'Aturan praktis turunan' },
      {
        type: 'p',
        text: 'Kita tidak perlu menghitung limit untuk setiap soal. Berikut aturan yang cukup untuk semua kurva di buku ini. Semua fungsi dianggap mulus dan $t>0$ bila ada $\\ln t$.',
      },
      {
        type: 'steps',
        items: [
          {
            title: 'Konstanta',
            text: '$\\dfrac{d}{dt}(c) = 0$. Contoh: $\\dfrac{d}{dt}(50) = 0$.',
          },
          {
            title: 'Pangkat',
            text: '$\\dfrac{d}{dt}(t^n) = n\\,t^{n-1}$. Contoh: $\\dfrac{d}{dt}(t^3) = 3t^2$ dan $\\dfrac{d}{dt}(t^2) = 2t$. Untuk $n=1$: $\\dfrac{d}{dt}(t) = 1$.',
          },
          {
            title: 'Jumlah dan kelipatan konstanta',
            text: r`$\dfrac{d}{dt}(f+g) = f' + g'$ dan $\dfrac{d}{dt}(c\,f) = c\,f'$. Contoh: $\dfrac{d}{dt}(10 + 0{,}3t^2) = 0 + 0{,}3(2t) = 0{,}6t$.`,
          },
          {
            title: 'Sinus dan kosinus',
            text: '$\\dfrac{d}{dt}(\\sin t) = \\cos t$ dan $\\dfrac{d}{dt}(\\cos t) = -\\sin t$. Sudut harus dalam radian.',
          },
          {
            title: 'Eksponensial dan logaritma natural',
            text: '$\\dfrac{d}{dt}(e^t) = e^t$ dan $\\dfrac{d}{dt}(\\ln t) = \\dfrac{1}{t}$. Untuk $e^{at}$: turunannya $a e^{at}$.',
          },
          {
            title: 'Aturan rantai',
            text: 'Jika $m(t) = f(g(t))$, maka $\\dfrac{dm}{dt} = f\'(g(t)) \\cdot g\'(t)$. Turunkan kulit luar dulu, lalu kalikan turunan isi dalam.',
          },
        ],
      },
      {
        type: 'p',
        text: 'Aturan rantai adalah yang paling sering dipakai di teknik. Contoh: untuk $\\sin(\\pi t/6)$, kulit luarnya $\\sin(\\cdot)$ dengan turunan $\\cos(\\cdot)$, dan isi dalamnya $\\pi t/6$ dengan turunan $\\pi/6$. Maka:',
      },
      {
        type: 'formula',
        tex: r`\frac{d}{dt}\sin\!\left(\frac{\pi t}{6}\right) = \cos\!\left(\frac{\pi t}{6}\right)\cdot\frac{\pi}{6} = \frac{\pi}{6}\cos\!\left(\frac{\pi t}{6}\right)`,
      },
      {
        type: 'callout',
        tone: 'warning',
        title: 'Jangan lupa radian',
        text: 'Turunan $\\sin$ dan $\\cos$ hanya sesederhana itu jika sudutnya dalam radian. Itu sebabnya semua sudut di Calculus-Lab memakai radian.',
      },
      { type: 'h', text: 'Turunan keempat kurva contoh' },
      {
        type: 'p',
        text: 'Mari kita turunkan laju $\\dot m(t) = dm/dt$ untuk setiap kurva di Laboratorium. Faktor $k$ hanyalah pengali konstanta.',
      },
      {
        type: 'table',
        headers: ['Kurva', '$m(t)$', '$\\dot m(t) = dm/dt$', 'Catatan'],
        rows: [
          [
            'Naik-turun',
            '$50 + 20k\\sin(\\pi t/6)$',
            '$20k\\,\\dfrac{\\pi}{6}\\cos(\\pi t/6) = \\dfrac{10\\pi k}{3}\\cos(\\pi t/6)$',
            'laju berosilasi, nol di $t=3$ dan $t=9$',
          ],
          ['Lurus', '$20 + 3kt$', '$3k$', 'laju konstan'],
          ['Kuadratik', '$10 + 0{,}3kt^2$', '$0{,}6kt$', 'laju naik linear terhadap $t$'],
          [
            'Eksponensial',
            '$80e^{-kt/6}$',
            '$-\\dfrac{80k}{6}e^{-kt/6} = -\\dfrac{40k}{3}e^{-kt/6}$',
            'laju negatif, makin mendekati nol',
          ],
        ],
      },
      {
        type: 'example',
        title: 'Turunan dengan aturan rantai',
        problem: 'Tentukan $\\dot m(t)$ untuk $m(t) = 80e^{-kt/6}$.',
        steps: [
          'Tulis ulang sebagai $80\\,e^{u}$ dengan $u = -kt/6$.',
          'Turunan $e^u$ terhadap $u$ adalah $e^u$; turunan $u$ terhadap $t$ adalah $-k/6$.',
          'Kalikan: $\\dot m = 80\\,e^{-kt/6}\\cdot(-k/6) = -\\dfrac{40k}{3}e^{-kt/6}$.',
          'Karena $e^{-kt/6}$ selalu positif dan $k>0$, laju selalu negatif: massa selalu berkurang.',
        ],
        result: '$\\dot m(t) = -\\dfrac{40k}{3}e^{-kt/6}$ kg/s',
      },
      { type: 'h', text: 'Kamus notasi titik Newton' },
      {
        type: 'p',
        text: 'Di fisika dan teknik mesin, turunan terhadap waktu sering ditulis dengan **titik di atas simbol** (notasi Newton). Satu titik berarti turunan pertama terhadap waktu; dua titik berarti turunan kedua.',
      },
      {
        type: 'table',
        headers: ['Notasi', 'Dibaca', 'Arti', 'Satuan umum'],
        rows: [
          ['$\\dot m = \\dfrac{dm}{dt}$', 'm titik', 'laju aliran massa (mass flow rate)', 'kg/s'],
          ['$\\dot P = \\dfrac{dP}{dt}$', 'P titik', 'laju perubahan momentum; $\\dot{\\vec P}$ juga dipakai untuk momentum flow', 'kg·m/s² = N'],
          ['$v_p = \\dfrac{dx_p}{dt}$', 'v indeks p', 'kecepatan piston: turunan posisi piston $x_p$ terhadap waktu', 'm/s'],
          ['$a = \\dfrac{dv}{dt} = \\dfrac{d^2x}{dt^2}$', 'a', 'percepatan: turunan kecepatan, atau turunan kedua posisi', 'm/s²'],
          ['$\\ddot x = \\dfrac{d^2x}{dt^2}$', 'x titik dua', 'percepatan sebagai turunan kedua posisi', 'm/s²'],
          ['$\\dot V = \\dfrac{dV}{dt}$', 'V titik', 'laju perubahan volume', 'm³/s'],
        ],
      },
      {
        type: 'p',
        text: 'Jadi kalau di VirtMech-Lab kamu melihat $\\dot m_{in}$, itu sama dengan $dm_{in}/dt$: laju massa yang masuk. Kalau melihat $\\dot{\\vec P}_{out}$, itu laju momentum yang keluar. Titik di atas hanyalah cara singkat menulis "turunan terhadap waktu".',
      },
      {
        type: 'callout',
        tone: 'engine',
        title: 'Di mesin',
        text: 'Neraca massa control volume di VirtMech-Lab ditulis $dm_{CV}/dt = \\dot m_{in} - \\dot m_{out}$. Sisi kiri adalah turunan (berapa cepat massa di dalam CV berubah); sisi kanan adalah selisih laju aliran massa masuk dan keluar.',
      },
      {
        type: 'labCta',
        label: 'Coba di grafik: bandingkan Δm/Δt dengan dm/dt untuk keempat kurva',
        preset: { mode: 'derivative', curveId: 'wave', t: 2, dt: 1, k: 1 },
      },
      {
        type: 'keyPoints',
        items: [
          'Turunan $dm/dt$ = laju perubahan sesaat = kemiringan garis singgung.',
          'Tanda turunan menunjukkan naik ($+$), datar ($0$), atau turun ($-$).',
          'Aturan pangkat, jumlah, kelipatan, sin/cos, exp/ln, dan aturan rantai cukup untuk semua kurva di sini.',
          'Notasi titik Newton: $\\dot m = dm/dt$, $\\dot P = dP/dt$, $a = dv/dt = d^2x/dt^2$.',
        ],
      },
    ],
    quiz: [
      {
        id: 'b5q1',
        prompt: 'Tentukan turunan $m(t) = 10 + 0{,}3t^2$ terhadap $t$.',
        options: ['$0{,}3t$', '$0{,}6t$', '$10 + 0{,}6t$', '$0{,}6t^2$'],
        answer: 1,
        explanation: [
          'Turunkan tiap suku: turunan konstanta 10 adalah 0.',
          'Untuk $0{,}3t^2$, pakai aturan pangkat: $0{,}3 \\cdot 2t^{2-1} = 0{,}6t$.',
          'Jadi $\\dot m(t) = 0{,}6t$.',
        ],
      },
      {
        id: 'b5q2',
        prompt: 'Pada kurva Naik-turun $m(t)=50+20k\\sin(\\pi t/6)$, jika $\\dot m(t)$ berubah dari negatif ke positif saat melewati $t=9$, maka $t=9$ adalah ...',
        options: ['puncak (maksimum lokal)', 'lembah (minimum lokal)', 'titik belok', 'garis datar permanen'],
        answer: 1,
        explanation: [
          'Sebelum $t=9$, $\\dot m<0$: massa berkurang.',
          'Sesudah $t=9$, $\\dot m>0$: massa bertambah.',
          'Nilai $m$ berhenti turun lalu naik, jadi $t=9$ adalah lembah (minimum lokal).',
        ],
      },
    ],
  },
  {
    id: 6,
    title: 'Integral & Jumlah Riemann',
    shortTitle: 'Integral & Riemann',
    summary:
      'Membalik turunan: dari laju ke total. Jumlah Riemann kiri/tengah/kanan, luas bertanda, aturan integral dasar, dan perluasan ke integral volume.',
    minutes: 12,
    blocks: [
      {
        type: 'lead',
        text: 'Turunan membawa kita dari total ke laju. Sekarang kita berjalan ke arah sebaliknya: dari laju yang diketahui menuju **total yang terkumpul**. Alatnya adalah integral.',
      },
      { type: 'h', text: 'Masalah kebalikan' },
      {
        type: 'p',
        text: 'Misalkan kita tahu laju aliran massa $\\dot m(t)$ (kg/s) di setiap saat, dan ingin tahu berapa massa yang masuk ke tangki selama selang $0$ sampai $t$. Kalau lajunya konstan, mudah: massa = laju × waktu. Kalau lajunya berubah-ubah, kita potong waktunya menjadi bagian-bagian kecil.',
      },
      {
        type: 'formula',
        tex: r`\Delta m \approx \dot m(t)\,\Delta t`,
        caption: 'Untuk selang sangat pendek, laju hampir konstan sehingga perubahan massa ≈ laju × selang waktu.',
      },
      {
        type: 'p',
        text: 'Setiap potongan menghasilkan persegi panjang kecil: lebar $\\Delta t$, tinggi $\\dot m$ di suatu titik. Jumlahkan semua persegi panjang itu, dan kita mendapat **jumlah Riemann**.',
      },
      { type: 'h', text: 'Jumlah Riemann: membagi menjadi N balok' },
      { type: 'p', text: 'Bagi selang $[0, t]$ menjadi $N$ bagian sama lebar:' },
      {
        type: 'formula',
        tex: r`\Delta t = \frac{t}{N}, \qquad \sum_{i=1}^{N} \dot m(t_i^{*})\,\Delta t`,
        caption: 'Jumlah Riemann: total luas balok aproksimasi (kg).',
      },
      { type: 'p', text: 'Titik sampel $t_i^{*}$ menentukan dari mana tinggi balok diambil. Ada tiga pilihan:' },
      {
        type: 'list',
        items: [
          '**Kiri**: $t_i^{*}$ adalah ujung kiri balok ke-$i$. Untuk laju yang naik, hasilnya cenderung kurang dari nilai sebenarnya.',
          '**Tengah**: $t_i^{*}$ adalah titik tengah balok. Biasanya paling akurat untuk jumlah balok yang sama.',
          '**Kanan**: $t_i^{*}$ adalah ujung kanan balok. Untuk laju yang naik, hasilnya cenderung lebih dari nilai sebenarnya.',
        ],
      },
      { type: 'p', text: 'Semakin besar $N$, semakin tipis balok, dan semakin dekat jumlah Riemann ke luas sebenarnya. Saat $N \\to \\infty$, jumlah Riemann menjadi **integral tentu**:' },
      {
        type: 'formula',
        tex: r`\Delta m = \int_0^t \dot m(\tau)\,d\tau = \lim_{N \to \infty} \sum_{i=1}^{N} \dot m(t_i^{*})\,\Delta t`,
        caption: 'Simbol ∫ menyatakan penjumlahan kontinu; τ adalah variabel boneka.',
      },
      {
        type: 'p',
        text: 'Kenapa memakai $\\tau$ di dalam integral? Supaya tidak tertukar dengan batas atas $t$. Huruf $\\tau$ hanya nama sementara untuk waktu di dalam penjumlahan; hasil integralnya bergantung pada $t$.',
      },
      { type: 'h', text: 'Luas bertanda: positif menambah, negatif mengurangi' },
      {
        type: 'p',
        text: 'Kalau kurva laju berada **di atas garis nol** ($\\dot m > 0$), luasnya positif: massa bertambah. Kalau kurva berada **di bawah garis nol** ($\\dot m < 0$), luasnya negatif: massa berkurang. Integral menjumlahkan keduanya dengan tandanya masing-masing.',
      },
      {
        type: 'p',
        text: 'Contoh kurva Naik-turun dengan $k=1$: $\\dot m(t) = \\frac{10\\pi}{3}\\cos(\\pi t/6)$. Lajunya positif pada $0 < t < 3$, negatif pada $3 < t < 9$, dan positif lagi pada $9 < t < 12$.',
      },
      {
        type: 'list',
        items: [
          'Dari $t=0$ ke $t=3$: luas positif $+20$ kg (tangki terisi 20 kg).',
          'Dari $t=0$ ke $t=9$: $+20 - 40 = -20$ kg (massa turun 20 kg dari nilai awal).',
          'Dari $t=0$ ke $t=12$: $+20 - 40 + 20 = 0$ kg (kembali ke massa awal).',
        ],
      },
      {
        type: 'callout',
        tone: 'idea',
        title: 'Membaca grafik',
        text: 'Di Laboratorium Integral, luas hijau adalah area positif (menambah massa) dan luas merah adalah area negatif (mengurangi massa). Balok kuning adalah jumlah Riemann. Tangki mini di kanan menunjukkan hasil fisiknya: tinggi fluida $m(t)$ dan garis putus-putus massa awal $m_0$.',
      },
      { type: 'h', text: 'Aturan integral dasar' },
      {
        type: 'p',
        text: 'Karena integral adalah kebalikan turunan, setiap aturan turunan punya pasangan integral. Semua rumus di bawah berlaku untuk $n \\neq -1$ kecuali disebut lain; $C$ adalah konstanta integrasi.',
      },
      {
        type: 'formula',
        tex: r`\int c\,dt = ct + C, \qquad \int t^n\,dt = \frac{t^{n+1}}{n+1} + C`,
      },
      {
        type: 'formula',
        tex: r`\int \sin t\,dt = -\cos t + C, \qquad \int \cos t\,dt = \sin t + C`,
        caption: 'Untuk sinus atau kosinus dengan faktor di dalam, gunakan substitusi atau aturan rantai terbalik.',
      },
      {
        type: 'formula',
        tex: r`\int \frac{1}{t}\,dt = \ln|t| + C, \qquad \int e^t\,dt = e^t + C`,
      },
      {
        type: 'list',
        items: [
          '**Kelipatan konstanta**: $\\int c\\,f(t)\\,dt = c\\int f(t)\\,dt$.',
          '**Jumlah atau selisih**: $\\int (f(t) \\pm g(t))\\,dt = \\int f(t)\\,dt \\pm \\int g(t)\\,dt$.',
          '**Integral tentu**: $\\int_a^b f(t)\\,dt$ menghasilkan bilangan (luas bertanda antara $a$ dan $b$).',
          '**Selang terbalik**: $\\int_b^a f(t)\\,dt = -\\int_a^b f(t)\\,dt$.',
          '**Selang nol**: $\\int_a^a f(t)\\,dt = 0$.',
        ],
      },
      { type: 'h', text: 'Integral keempat kurva contoh' },
      { type: 'p', text: 'Dengan $\\Delta m(t) = \\int_0^t \\dot m(\\tau)\\,d\\tau$, kita peroleh:' },
      {
        type: 'table',
        headers: ['Kurva', '$\\dot m(t)$', '$\\Delta m(t) = \\int_0^t \\dot m(\\tau)\\,d\\tau$', '$m(t) = m_0 + \\Delta m(t)$'],
        rows: [
          ['Naik-turun', '$\\frac{10\\pi k}{3}\\cos(\\pi\\tau/6)$', '$20k\\sin(\\pi t/6)$', '$50 + 20k\\sin(\\pi t/6)$'],
          ['Lurus', '$3k$', '$3kt$', '$20 + 3kt$'],
          ['Kuadratik', '$0{,}6k\\tau$', '$0{,}3kt^2$', '$10 + 0{,}3kt^2$'],
          ['Eksponensial', '$-\\frac{40k}{3}e^{-k\\tau/6}$', '$80\\left(e^{-kt/6}-1\\right)$', '$80e^{-kt/6}$'],
        ],
      },
      {
        type: 'example',
        title: 'Integral tentu sederhana',
        problem: 'Hitung $\\int_0^4 3k\\,dt$ untuk $k=2$.',
        steps: [
          'Keluarkan konstanta: $3k\\int_0^4 dt$.',
          'Antiturunan dari 1 adalah $t$, jadi $\\left[3k\\,t\\right]_0^4 = 3k(4) - 3k(0) = 12k$.',
          'Substitusi $k=2$: $12(2) = 24$.',
        ],
        result: '$\\int_0^4 3(2)\\,dt = 24$ kg. Untuk kurva Lurus dengan $k=2$, massa bertambah 24 kg selama 4 detik.',
      },
      {
        type: 'callout',
        tone: 'note',
        title: 'Uji galat di Laboratorium',
        text: 'Pada kurva Lurus, lajunya konstan sehingga aturan Kiri, Tengah, dan Kanan sama-sama memberi galat nol berapa pun $N$-nya. Pada kurva melengkung seperti Kuadratik atau Naik-turun, aturan Kiri dan Kanan sama-sama meleset dan galatnya mengecil saat $N$ dinaikkan; aturan Tengah biasanya paling cepat mendekati nilai eksak.',
      },
      { type: 'h', text: 'Perluasan ke integral volume' },
      {
        type: 'p',
        text: 'Ide "potong, kalikan, jumlahkan" tidak berhenti di satu dimensi waktu. Untuk menghitung massa fluida di dalam control volume dengan massa jenis $\\rho$ yang mungkin berbeda di setiap titik:',
      },
      {
        type: 'formula',
        tex: r`m_{CV} = \iiint_{CV} \rho\,dV`,
        caption: 'Integral volume: jumlahkan massa jenis × elemen volume kecil dV.',
      },
      {
        type: 'p',
        text: 'Kalau $\\rho$ konstan (fluida inkompresibel), $\\rho$ bisa dikeluarkan dari integral sehingga $m_{CV} = \\rho V_{CV}$—rumus yang sudah kamu kenal. Kalau $\\rho$ berubah-ubah terhadap posisi, integral volume-lah yang menghitung totalnya.',
      },
      {
        type: 'labCta',
        label: 'Coba di grafik: bandingkan metode Kiri, Tengah, dan Kanan',
        preset: { mode: 'integral', curveId: 'wave', t: 8, k: 1, n: 12, method: 'mid' },
      },
      {
        type: 'keyPoints',
        items: [
          'Integral menjumlahkan kontribusi kecil laju × waktu untuk mendapat total perubahan.',
          'Jumlah Riemann dengan $N$ balok: Kiri, Tengah, atau Kanan; semuanya konvergen saat $N \\to \\infty$.',
          'Luas di atas nol menambah massa; luas di bawah nol mengurangi massa.',
          'Aturan integral adalah kebalikan aturan turunan.',
          'Integral volume $m_{CV} = \\iiint \\rho\\,dV$ menjumlahkan massa di seluruh control volume.',
        ],
      },
    ],
    quiz: [
      {
        id: 'b6q1',
        prompt: 'Sebuah tangki menerima air dengan laju $4$ kg/s konstan selama 5 detik. Berapa massa yang masuk?',
        options: ['$4$ kg', '$9$ kg', '$20$ kg', '$0{,}8$ kg'],
        answer: 2,
        explanation: [
          'Untuk laju konstan, massa = laju × waktu.',
          '$\\Delta m = 4 \\times 5 = 20$ kg.',
          'Dalam bahasa integral: $\\int_0^5 4\\,dt = [4t]_0^5 = 20$.',
        ],
      },
      {
        id: 'b6q2',
        prompt: 'Laju aliran $\\dot m(t)$ bernilai negatif pada suatu selang. Apa yang terjadi pada massa total $\\Delta m$ pada selang itu?',
        options: ['Bertambah', 'Berkurang', 'Tetap', 'Selalu nol'],
        answer: 1,
        explanation: [
          'Luas di bawah garis nol dihitung negatif.',
          'Integral pada selang itu negatif, sehingga $\\Delta m < 0$.',
          'Massa di tangki berkurang selama laju negatif.',
        ],
      },
    ],
  },
  {
    id: 7,
    title: 'Teorema Dasar Kalkulus',
    shortTitle: 'Teorema Dasar Kalkulus',
    summary:
      'Melihat bukti intuitif bahwa turunan dan integral saling membalikkan, serta hubungan visual puncak/lembah m(t) dengan titik nol ṁ(t).',
    minutes: 9,
    blocks: [
      {
        type: 'lead',
        text: 'Turunan dan integral ternyata dua sisi dari satu koin. **Teorema Dasar Kalkulus** (FTC) menjelaskan kenapa: keduanya saling membatalkan.',
      },
      { type: 'h', text: 'Dua arah pembalikan' },
      {
        type: 'p',
        text: 'Mulai dari massa awal $m_0$. Kalau kita tahu laju $\\dot m(\\tau)$, massa pada saat $t$ adalah massa awal ditambah akumulasi:',
      },
      {
        type: 'formula',
        tex: r`m(t) = m_0 + \int_0^t \dot m(\tau)\,d\tau`,
        caption: 'Akumulasi: massa sekarang = massa awal + total perubahan.',
      },
      { type: 'p', text: 'Sekarang balik arahnya: kalau kita tahu massa $m(t)$ di setiap saat, lajunya adalah turunan:' },
      { type: 'formula', tex: r`\dot m(t) = \frac{dm}{dt}`, caption: 'Laju sesaat = turunan massa terhadap waktu.' },
      {
        type: 'p',
        text: 'Teorema Dasar Kalkulus mengatakan kedua operasi ini **invers**: mendiferensialkan hasil integral mengembalikan fungsi asal, dan mengintegralkan turunan mengembalikan perubahan total.',
      },
      { type: 'h', text: 'Bagian 1: turunan dari akumulasi' },
      {
        type: 'p',
        text: 'Definisikan fungsi akumulasi $A(t) = \\int_0^t \\dot m(\\tau)\\,d\\tau$. Berapa $dA/dt$? Tambahkan selang sangat kecil $\\Delta t$:',
      },
      {
        type: 'formula',
        tex: r`A(t+\Delta t) - A(t) = \int_t^{t+\Delta t} \dot m(\tau)\,d\tau \approx \dot m(t)\,\Delta t`,
      },
      {
        type: 'p',
        text: 'Untuk selang yang sangat pendek, laju hampir konstan di sekitar $t$, jadi tambahan luasnya kira-kira persegi panjang $\\dot m(t)\\,\\Delta t$. Bagi dengan $\\Delta t$ lalu ambil limit:',
      },
      {
        type: 'formula',
        tex: r`\frac{dA}{dt} = \lim_{\Delta t \to 0} \frac{A(t+\Delta t)-A(t)}{\Delta t} = \dot m(t)`,
      },
      {
        type: 'p',
        text: 'Artinya: **laju pertumbuhan akumulasi pada saat $t$ sama dengan laju aliran pada saat itu**. Kalau $\\dot m$ positif, akumulasi naik; kalau $\\dot m$ negatif, akumulasi turun; kalau $\\dot m = 0$, akumulasi datar.',
      },
      { type: 'h', text: 'Bagian 2: integral dari turunan' },
      {
        type: 'p',
        text: 'Sebaliknya, kalau $F(t)$ adalah antiturunan dari $f(t)$ (artinya $F\'(t) = f(t)$), maka:',
      },
      {
        type: 'formula',
        tex: r`\int_a^b f(t)\,dt = F(b) - F(a)`,
        caption: 'Integral tentu = perubahan total antiturunan dari a ke b.',
      },
      { type: 'p', text: 'Karena itu untuk massa:' },
      {
        type: 'formula',
        tex: r`\int_0^t \dot m(\tau)\,d\tau = m(t) - m(0) = m(t) - m_0 \quad\Longleftrightarrow\quad m(t) = m_0 + \int_0^t \dot m(\tau)\,d\tau`,
      },
      {
        type: 'p',
        text: 'Kedua rumus di atas ekuivalen. Satu menyatakan "integral adalah perubahan total"; satu lagi menyatakan "perubahan total adalah akumulasi laju".',
      },
      {
        type: 'callout',
        tone: 'idea',
        title: 'Aturan praktis',
        text: 'Untuk menghitung $\\int_a^b f(t)\\,dt$: cari satu antiturunan $F$ (fungsi yang turunannya $f$), lalu hitung $F(b) - F(a)$. Hati-hati dengan tanda kurung saat mengurangkan bilangan negatif.',
      },
      {
        type: 'example',
        title: 'FTC pada kurva Kuadratik',
        problem: 'Verifikasi bahwa $\\int_0^t 0{,}6k\\tau\\,d\\tau = 0{,}3kt^2$.',
        steps: [
          'Cari antiturunan $0{,}6k\\tau$: karena turunan $\\tau^2$ adalah $2\\tau$, antiturunannya $0{,}6k \\cdot \\frac{\\tau^2}{2} = 0{,}3k\\tau^2$.',
          'Evaluasi dari 0 sampai $t$: $F(t) - F(0) = 0{,}3kt^2 - 0$.',
          'Hasilnya $0{,}3kt^2 = m(t) - m(0)$. Cocok dengan $m(t) = 10 + 0{,}3kt^2$.',
        ],
        result: '$\\int_0^t 0{,}6k\\tau\\,d\\tau = 0{,}3kt^2$',
      },
      { type: 'h', text: 'Sinkronisasi visual: puncak/lembah dan titik nol' },
      { type: 'p', text: 'FTC terlihat jelas saat kita meletakkan grafik $m(t)$ dan $\\dot m(t)$ berdampingan:' },
      {
        type: 'table',
        headers: ['Saat $t$', '$m(t)$ (Naik-turun, $k=1$)', 'Bentuk $m$', '$\\dot m(t)$', 'Tanda'],
        rows: [
          ['$0$ s', '$50$ kg', 'menanjak paling cepat', '$+10{,}47$ kg/s', '$+$'],
          ['$3$ s', '$70$ kg', 'puncak, mendatar', '$0$ kg/s', '$0$'],
          ['$6$ s', '$50$ kg', 'menurun paling cepat', '$-10{,}47$ kg/s', '$-$'],
          ['$9$ s', '$30$ kg', 'lembah, mendatar', '$0$ kg/s', '$0$'],
          ['$12$ s', '$50$ kg', 'menanjak paling cepat', '$+10{,}47$ kg/s', '$+$'],
        ],
      },
      {
        type: 'p',
        text: 'Perhatikan polanya: **setiap kali $m(t)$ mencapai puncak atau lembah, $\\dot m(t)$ memotong nol**. Setiap kali $m(t)$ menanjak paling curam, $\\dot m(t)$ mencapai nilai paling besar (positif). Setiap kali $m(t)$ menurun paling curam, $\\dot m(t)$ mencapai nilai paling negatif.',
      },
      {
        type: 'p',
        text: 'Selain itu, luas bertanda di bawah $\\dot m$ dari 0 sampai $t$ selalu sama dengan selisih tinggi $m(t) - m(0)$. Dari $t=0$ ke $t=3$, area $\\dot m$ positif sebesar 20 kg, dan $m$ naik dari 50 ke 70 kg. Dari $t=3$ ke $t=9$, area negatif 40 kg membuat $m$ turun ke 30 kg.',
      },
      {
        type: 'callout',
        tone: 'engine',
        title: 'Di mesin',
        text: 'FTC adalah alasan kita bebas memilih sudut pandang di VirtMech-Lab: mau menghitung perubahan massa dari selisih laju aliran (turunan), atau menghitung massa dari riwayat aliran (integral). Keduanya memberi jawaban yang sama.',
      },
      {
        type: 'labCta',
        label: 'Coba di grafik: lihat ṁ(t) memotong nol tepat di puncak dan lembah m(t)',
        preset: { mode: 'derivative', curveId: 'wave', t: 3, dt: 0.5, k: 1 },
      },
      {
        type: 'labCta',
        label: 'Lalu bandingkan dengan luas akumulasinya di Lab Integral',
        preset: { mode: 'integral', curveId: 'wave', t: 9, k: 1, n: 12, method: 'mid' },
      },
      {
        type: 'keyPoints',
        items: [
          'FTC: turunan dan integral saling membalikkan.',
          'Jika $A(t) = \\int_0^t \\dot m(\\tau)\\,d\\tau$, maka $dA/dt = \\dot m(t)$.',
          '$\\int_a^b f(t)\\,dt = F(b) - F(a)$ dengan $F\' = f$.',
          'Puncak atau lembah $m(t)$ bersesuaian dengan $\\dot m(t) = 0$; kemiringan paling curam bersesuaian dengan $|\\dot m|$ terbesar.',
        ],
      },
    ],
    quiz: [
      {
        id: 'b7q1',
        prompt: 'Jika $\\dot m(t) > 0$ pada suatu selang, apa yang dilakukan $m(t)$ pada selang itu?',
        options: ['Naik', 'Turun', 'Datar', 'Selalu nol'],
        answer: 0,
        explanation: [
          '$\\dot m$ adalah turunan $m$ terhadap waktu.',
          'Turunan positif berarti laju perubahan positif.',
          'Maka $m(t)$ naik pada selang tersebut.',
        ],
      },
      {
        id: 'b7q2',
        prompt: 'Pada kurva Naik-turun, $\\dot m(t)$ memotong nol (dari positif ke negatif) di $t=3$ s. Apa yang terjadi pada $m(t)$ di sekitar titik itu?',
        options: ['Mencapai lembah', 'Mencapai puncak', 'Terus naik makin cepat', 'Bernilai nol'],
        answer: 1,
        explanation: [
          'Sebelum $t=3$, $\\dot m>0$ sehingga $m$ naik.',
          'Sesudah $t=3$, $\\dot m<0$ sehingga $m$ turun.',
          'Naik lalu turun berarti $t=3$ adalah puncak (maksimum lokal).',
        ],
      },
    ],
  },
  {
    id: 8,
    title: 'ODE Ringan & Kalkulus Multivariabel',
    shortTitle: 'ODE & multivariabel',
    summary:
      'Sepelunya untuk teknik mesin: persamaan diferensial orde-1, turunan biasa vs parsial, serta intuisi integral volume dan integral permukaan.',
    minutes: 11,
    blocks: [
      {
        type: 'lead',
        text: 'Di VirtMech-Lab, beberapa rumus memakai persamaan diferensial dan turunan parsial. Kita tidak perlu mempelajari seluruh teori ODE atau kalkulus multivariabel—cukup mengenali idenya dan cara membacanya.',
      },
      { type: 'h', text: 'Persamaan diferensial orde-1' },
      {
        type: 'p',
        text: 'Persamaan diferensial adalah persamaan yang memuat fungsi dan turunannya. Orde-1 berarti turunan tertingginya turunan pertama. Contoh paling penting di teknik adalah model tangki atau kompresi udara menuju nilai target $m_{target}$:',
      },
      {
        type: 'formula',
        tex: r`\tau\,\frac{dm}{dt} + m = m_{target}`,
        caption: 'ODE orde-1 linear dengan konstanta waktu τ (detik).',
      },
      { type: 'p', text: 'Solusinya bisa ditebak lalu diperiksa:' },
      {
        type: 'formula',
        tex: r`m(t) = m_{target} + (m_0 - m_{target})\,e^{-t/\tau}`,
      },
      { type: 'p', text: 'Mari kita periksa dengan menurunkan solusinya:' },
      {
        type: 'formula',
        tex: r`\frac{dm}{dt} = -\frac{m_0 - m_{target}}{\tau}\,e^{-t/\tau} = \frac{m_{target} - m}{\tau}`,
      },
      {
        type: 'p',
        text: 'Kalikan dengan $\\tau$: $\\tau\\,dm/dt = m_{target} - m$, lalu pindahkan $m$ ke kiri: $\\tau\\,dm/dt + m = m_{target}$. Cocok! Interpretasinya: kalau $m < m_{target}$, maka $dm/dt > 0$ sehingga massa naik menuju target; kalau $m > m_{target}$, massa turun menuju target.',
      },
      {
        type: 'p',
        text: 'Konstanta waktu $\\tau$ menentukan kecepatan menuju target. Setelah $t = \\tau$, selisih terhadap target tinggal sekitar 37% ($e^{-1} \\approx 0{,}368$); setelah $t = 3\\tau$, tinggal sekitar 5% ($e^{-3} \\approx 0{,}05$).',
      },
      {
        type: 'callout',
        tone: 'idea',
        title: 'Hubungan dengan kurva Eksponensial',
        text: 'Kurva **Eksponensial** di Laboratorium adalah kasus khusus dengan target nol: $m(t) = 80e^{-kt/6}$. Bandingkan dengan solusi di atas: $m_0 = 80$, $m_{target}=0$, dan $\\tau = 6/k$. Lajunya $\\dot m = -(k/6)m$, selalu negatif dan makin kecil saat $m$ makin kecil.',
      },
      { type: 'h', text: 'Contoh kedua: percepatan roket' },
      { type: 'p', text: 'Untuk roket, gaya dorong $F$ dan massa $m(t)$ yang terus berkurang memberi:' },
      {
        type: 'formula',
        tex: r`m(t)\,\frac{dv}{dt} = F \quad\Longrightarrow\quad a = \frac{dv}{dt} = \frac{F}{m(t)}`,
      },
      {
        type: 'p',
        text: 'Selama massa berkurang, $F/m(t)$ makin besar sehingga percepatan naik. Kalau gaya dorong $F$ berasal dari semburan gas dengan kecepatan keluar $v_e$, maka $F = -v_e\\,dm/dt$ (positif karena $dm/dt < 0$). Substitusi ke persamaan gerak:',
      },
      {
        type: 'formula',
        tex: r`\frac{dv}{dt} = -\frac{v_e}{m}\frac{dm}{dt} \quad\Longrightarrow\quad dv = -v_e\,\frac{dm}{m}`,
      },
      { type: 'p', text: 'Integralkan kedua sisi dari massa awal $m_0$ (kecepatan awal $v_0$) sampai massa akhir $m$ (kecepatan $v$):' },
      {
        type: 'formula',
        tex: r`\int_{v_0}^{v} dv = -v_e \int_{m_0}^{m} \frac{dm}{m} \quad\Longrightarrow\quad \Delta v = v - v_0 = v_e \ln\!\left(\frac{m_0}{m}\right)`,
      },
      {
        type: 'p',
        text: 'Inilah persamaan roket Tsiolkovsky. Hasilnya tidak bergantung pada seberapa cepat bahan bakar dibakar, melainkan pada **rasio massa** $m_0/m$. Kita akan bertemu lagi di Bab 9.',
      },
      { type: 'h', text: 'Turunan biasa vs turunan parsial' },
      {
        type: 'p',
        text: 'Simbol $d/dt$ dipakai saat fungsinya hanya bergantung pada satu variabel, misalnya $m(t)$. Kalau fungsinya bergantung pada beberapa variabel—misalnya suhu $T(x, t)$ yang berbeda di setiap posisi $x$ dan waktu $t$—kita memakai simbol $\\partial$ (dibaca "del") untuk **turunan parsial**: turunkan terhadap satu variabel sambil menganggap variabel lain tetap.',
      },
      {
        type: 'formula',
        tex: r`\frac{\partial f}{\partial t} = \text{turunan } f \text{ terhadap } t \text{ dengan } x, y, z \text{ dianggap konstan}`,
      },
      { type: 'p', text: 'Contoh: untuk $f(x,t) = 3x^2 + 2t$, maka:' },
      { type: 'formula', tex: r`\frac{\partial f}{\partial t} = 2 \qquad \text{dan} \qquad \frac{\partial f}{\partial x} = 6x` },
      {
        type: 'p',
        text: 'Membedakan keduanya penting di control volume. $\\partial \\rho/\\partial t$ adalah laju perubahan massa jenis di **titik tetap** $(x,y,z)$. Sedangkan $d/dt$ dari suatu besaran yang mengikuti partikel atau keseluruhan CV bisa memuat perubahan karena posisi sekaligus waktu.',
      },
      {
        type: 'callout',
        tone: 'engine',
        title: 'Di mesin',
        text: 'Di VirtMech-Lab, $\\partial/\\partial t$ muncul saat membicarakan perubahan lokal di dalam CV, sedangkan $d/dt$ muncul saat menghitung laju total besaran CV seperti $dm_{CV}/dt$ dan $d\\vec P_{CV}/dt$.',
      },
      { type: 'h', text: 'Intuisi integral volume dan integral permukaan' },
      { type: 'p', text: 'Kita sudah melihat integral volume untuk massa:' },
      { type: 'formula', tex: r`m_{CV} = \iiint_{CV} \rho\,dV` },
      {
        type: 'p',
        text: 'Cara membacanya: bagi volume menjadi kubus-kubus kecil bervolume $dV$; tiap kubus bermassa $\\rho\\,dV$; jumlahkan untuk semua kubus di dalam CV. Tanda $\\iiint$ hanya menegaskan bahwa kita menjumlah dalam tiga dimensi ruang. Untuk geometri sederhana, hasilnya kembali ke rumus biasa: balok $V = p\\,l\\,t$, silinder $V = \\pi R^2 h$.',
      },
      { type: 'p', text: 'Sekarang bagaimana fluida **melalui** permukaan batas CV? Untuk itu kita memakai integral permukaan (integral fluks):' },
      {
        type: 'formula',
        tex: r`Q = \iint_{CS} \vec v \cdot \hat n\,dA`,
        caption: 'Debit volumetrik yang keluar melewati control surface CS; n̂ adalah vektor normal satuan yang mengarah keluar.',
      },
      {
        type: 'p',
        text: 'Tiap potongan kecil permukaan $dA$ punya arah normal keluar $\\hat n$. Hasil kali titik $\\vec v \\cdot \\hat n$ mengukur seberapa besar kecepatan mengarah keluar permukaan:',
      },
      {
        type: 'list',
        items: [
          'Jika fluida keluar ($\\vec v \\cdot \\hat n > 0$), kontribusinya positif.',
          'Jika fluida masuk ($\\vec v \\cdot \\hat n < 0$), kontribusinya negatif.',
          'Jika fluida mengalir sejajar permukaan ($\\vec v \\cdot \\hat n = 0$), tidak ada fluida yang menembus.',
        ],
      },
      {
        type: 'p',
        text: 'Untuk aliran seragam yang tegak lurus permukaan berluas $A$ dengan laju $v$, integralnya menyederhana menjadi $Q = vA$—rumus debit yang sudah dikenal. Untuk massa, ganti $\\vec v$ dengan $\\rho \\vec v$ sehingga satuannya kg/s:',
      },
      { type: 'formula', tex: r`\dot m = \iint_{CS} \rho\,\vec v \cdot \hat n\,dA` },
      {
        type: 'p',
        text: 'Di VirtMech-Lab, besaran seperti $\\dot m_{in}$ dan $\\dot m_{out}$ adalah hasil integral fluks semacam ini pada permukaan masuk dan keluar CV.',
      },
      {
        type: 'labCta',
        label: 'Coba di grafik: lihat kurva Eksponensial meluruh sesuai model τ dm/dt + m = m_target',
        preset: { mode: 'derivative', curveId: 'exp', t: 2, dt: 2, k: 1 },
      },
      {
        type: 'labCta',
        label: 'Lab Integral: akumulasi laju negatif pada kurva Eksponensial',
        preset: { mode: 'integral', curveId: 'exp', t: 8, k: 1, n: 12, method: 'mid' },
      },
      {
        type: 'keyPoints',
        items: [
          'ODE orde-1 menghubungkan fungsi dan turunan pertamanya; solusi $\\tau\\,dm/dt + m = m_{target}$ adalah $m(t) = m_{target} + (m_0 - m_{target})e^{-t/\\tau}$.',
          'Percepatan roket $a = dv/dt = F/m(t)$; dengan $F = -v_e\\,dm/dt$, integrasi memberi $\\Delta v = v_e\\ln(m_0/m)$.',
          '$\\partial/\\partial t$ menurunkan terhadap $t$ sambil menganggap variabel lain tetap; $d/dt$ untuk fungsi satu variabel atau laju total.',
          '$\\iiint \\rho\\,dV$ menjumlahkan massa di seluruh volume; $\\iint \\rho\\,\\vec v \\cdot \\hat n\\,dA$ menghitung laju massa yang menembus permukaan.',
        ],
      },
    ],
    quiz: [
      {
        id: 'b8q1',
        prompt: 'Untuk $f(x,t) = 3x^2 + 2t$, berapa $\\partial f/\\partial t$?',
        options: ['$6x$', '$2$', '$3x^2 + 2$', '$6x + 2$'],
        answer: 1,
        explanation: [
          'Turunan parsial terhadap $t$ menganggap $x$ konstan.',
          'Suku $3x^2$ dianggap konstanta sehingga turunannya 0.',
          'Turunan $2t$ terhadap $t$ adalah 2. Jadi $\\partial f/\\partial t = 2$.',
        ],
      },
      {
        id: 'b8q2',
        prompt: 'Pada model $\\tau\\,dm/dt + m = m_{target}$, ke mana massa $m(t)$ menuju dalam jangka panjang?',
        options: ['Ke nol', 'Ke $m_0$', 'Ke $m_{target}$', 'Naik tanpa batas'],
        answer: 2,
        explanation: [
          'Solusinya $m(t) = m_{target} + (m_0 - m_{target})e^{-t/\\tau}$.',
          'Karena $\\tau > 0$, suku $e^{-t/\\tau} \\to 0$ saat $t \\to \\infty$.',
          'Maka $m(t) \\to m_{target}$, yaitu nilai kesetimbangan tangki.',
        ],
      },
    ],
  },
  {
    id: 9,
    title: 'Jembatan ke VirtMech-Lab',
    shortTitle: 'Jembatan ke VirtMech-Lab',
    summary:
      'Tabel lengkap dan penjelasan per skenario: tangki statis, pipa rem hidrolik 4 roda, piston bergerak, jet & elbow, roket (moving CV), serta pompa & silinder hidrolik (Power Balance).',
    minutes: 12,
    blocks: [
      {
        type: 'lead',
        text: 'Saatnya panen. Semua yang sudah kamu pelajari—kemiringan, radian, turunan, integral, dan ODE—dipakai di enam skenario VirtMech-Lab. Mari kita bedah satu per satu rumusnya.',
      },
      {
        type: 'p',
        text: 'Tabel berikut memetakan setiap skenario ke ide kalkulus yang mendasarinya. Setelah tabel, kita bahas tiap skenario dengan lebih detail.',
      },
      { type: 'bridge' },
      { type: 'h', text: '1. Tangki statis' },
      {
        type: 'formula',
        tex: r`\frac{dm_{CV}}{dt} = \dot m_{in} - \dot m_{out}, \qquad m_{CV} = \iiint_{CV} \rho\,dV`,
      },
      {
        type: 'p',
        text: 'Sisi kiri adalah **turunan**: berapa cepat massa di dalam control volume berubah. Sisi kanan adalah selisih laju massa yang masuk dan keluar. Kalau $\\dot m_{in} > \\dot m_{out}$, maka $dm_{CV}/dt > 0$: isi tangki bertambah. Kalau sama besar, turunannya nol: massa di dalam CV tetap (tunak) walaupun fluida terus mengalir.',
      },
      { type: 'p', text: 'Kalau kita ingin tahu massa setelah selang waktu, kita **mengintegralkan** neraca ini:' },
      {
        type: 'formula',
        tex: r`m_{CV}(t) = m_{CV}(0) + \int_0^t \bigl(\dot m_{in}(\tau) - \dot m_{out}(\tau)\bigr)\,d\tau`,
      },
      {
        type: 'p',
        text: 'Bentuk ini persis seperti $m(t) = m_0 + \\int_0^t \\dot m\\,d\\tau$ di Bab 7. Di Laboratorium Integral, kurva Naik-turun adalah contoh tangki yang mula-mula terisi lalu terkuras kembali.',
      },
      { type: 'h', text: '2. Pipa rem hidrolik' },
      { type: 'formula', tex: r`\frac{d(\rho V)}{dt} = V\frac{d\rho}{dt} + \rho\frac{dV}{dt}` },
      {
        type: 'p',
        text: 'Di sini kita menurunkan **hasil kali** massa jenis $\\rho$ dan volume $V$. Untuk cairan rem yang inkompresibel di dalam pipa kaku, $\\rho$ dan $V$ sama-sama konstan, sehingga $d(\\rho V)/dt = 0$: massa fluida di dalam pipa tidak berubah.',
      },
      {
        type: 'p',
        text: 'Situasinya berbeda jika ada **kebocoran** pada manifold rem 4 roda (FL, FR, BL, BR) atau **gelembung udara** yang ikut terkompresi. Volume gelembung bisa menyusut saat tekanan naik, dan massa jenis udara berubah terhadap tekanan. Maka $d(\\rho V)/dt \\neq 0$: massa jenis atau volume berubah terhadap waktu. Di sinilah turunan dan aturan hasil kali dipakai untuk menjelaskan mengapa rem terasa "kenyal" saat ada udara.',
      },
      {
        type: 'callout',
        tone: 'note',
        title: 'Kapan nol, kapan tidak',
        text: 'Untuk fluida inkompresibel dalam volume tetap: $d(\\rho V)/dt = 0$. Begitu ada gas yang bisa dimampatkan atau dinding yang bergerak: $d(\\rho V)/dt \\neq 0$ dan kita harus memperhitungkan perubahan $\\rho$ atau $V$.',
      },
      { type: 'h', text: '3. Piston bergerak' },
      {
        type: 'formula',
        tex: r`V_{CV} = A_p\,x_p \quad\Longrightarrow\quad \frac{dV_{CV}}{dt} = A_p\,\frac{dx_p}{dt} = A_p\,v_p`,
      },
      {
        type: 'p',
        text: 'Volume silinder = luas penampang piston $A_p$ dikali posisi piston $x_p$. Karena $A_p$ konstan, turunannya tinggal $A_p$ dikali turunan $x_p$, yaitu kecepatan piston $v_p = dx_p/dt$. Jika piston bergerak keluar ($v_p > 0$), volume CV bertambah; jika masuk ($v_p < 0$), volume CV menyusut.',
      },
      {
        type: 'p',
        text: 'Rumus ini adalah penerapan langsung aturan kelipatan konstanta dan notasi Newton: satu titik di atas $x$ berarti turunan terhadap waktu.',
      },
      { type: 'h', text: '4. Jet dan elbow' },
      { type: 'formula', tex: r`\sum \vec F = \frac{d\vec P_{CV}}{dt} + \dot{\vec P}_{out} - \dot{\vec P}_{in}` },
      {
        type: 'p',
        text: 'Ini adalah neraca momentum untuk control volume. $\\vec P_{CV}$ adalah momentum total fluida di dalam CV, sehingga $d\\vec P_{CV}/dt$ adalah laju perubahan momentum di dalamnya. Suku $\\dot{\\vec P}_{out}$ dan $\\dot{\\vec P}_{in}$ adalah **momentum flow**: momentum yang dibawa fluida keluar dan masuk setiap detik.',
      },
      {
        type: 'p',
        text: 'Untuk aliran tunak (steady) di dalam CV, $d\\vec P_{CV}/dt = 0$, sehingga gaya total pada CV sama dengan selisih momentum keluar dan momentum masuk. Karena besaran-besaran ini vektor, jumlah gayanya dihitung per komponen (misalnya $x$ dan $y$) di VirtMech-Lab—baik pada sub-mode jet ke pelat/Pelton maupun belokan pipa (elbow 45°/90°/135°).',
      },
      {
        type: 'formula',
        tex: r`\dot{\vec P} = \dot m\,\vec v \quad\Longrightarrow\quad \dot{\vec P}_{out} - \dot{\vec P}_{in} = \dot m_{out}\vec v_{out} - \dot m_{in}\vec v_{in}`,
      },
      {
        type: 'p',
        text: 'Perhatikan bahwa $\\dot{\\vec P} = d(m\\vec v)/dt$ adalah turunan momentum terhadap waktu. Untuk aliran dengan laju massa $\\dot m$ dan kecepatan $\\vec v$, laju momentum yang menembus permukaan adalah $\\dot m\\vec v$.',
      },
      { type: 'h', text: '5. Roket (Moving CV)' },
      {
        type: 'formula',
        tex: r`a = \frac{dv}{dt} = \frac{F}{m(t)}, \qquad F = -v_e\,\frac{dm}{dt}`,
      },
      {
        type: 'p',
        text: 'Pada roket, massa $m(t)$ berkurang karena gas dibuang ke belakang. Gaya dorong $F$ positif karena $dm/dt < 0$ dan $v_e$ adalah kecepatan gas keluar relatif terhadap roket. Percepatan $a$ adalah turunan kecepatan terhadap waktu.',
      },
      { type: 'p', text: 'Substitusi $F$ ke $a = F/m$, lalu integralkan:' },
      {
        type: 'formula',
        tex: r`\frac{dv}{dt} = -\frac{v_e}{m}\frac{dm}{dt} \quad\Longrightarrow\quad \Delta v = \int_{m_0}^{m} -v_e\,\frac{dm}{m} = v_e \ln\!\left(\frac{m_0}{m}\right)`,
      },
      {
        type: 'p',
        text: 'Langkah terakhir memakai aturan integral $\\int (1/m)\\,dm = \\ln|m|$. Hasilnya, perubahan kecepatan $\\Delta v$ hanya bergantung pada kecepatan semburan $v_e$ dan rasio massa awal terhadap massa akhir $m_0/m$.',
      },
      { type: 'h', text: '6. Pompa & silinder hidrolik (Power Balance)' },
      {
        type: 'formula',
        tex: r`\sum P_{in} = \sum P_{out} + \sum P_{loss} + \frac{dE_{stored}}{dt}`,
      },
      {
        type: 'p',
        text: 'Skenario keenam di VirtMech-Lab (mengacu pada contoh I–III MIT PSDAM Lab) menerapkan prinsip laju energi atau **daya**. Suku $dE_{stored}/dt$ adalah turunan energi yang tersimpan terhadap waktu. Pada operasi tunak, $dE_{stored}/dt = 0$, sehingga daya masuk sama dengan daya keluar ditambah rugi daya $P_{loss}$.',
      },
      {
        type: 'formula',
        tex: r`P_{poros} = T\omega, \qquad P_{cyl} = F_{cyl}\,v_{cyl} = A_{cyl}(p_3 - p_4)\,v_{cyl}`,
      },
      {
        type: 'p',
        text: 'Di sini radian dari Bab 1 langsung terpakai: kecepatan sudut poros $\\omega$ wajib diubah dari rpm ke rad/s agar $T\\omega$ menghasilkan satuan daya yang benar. Sementara itu, kontinuitas debit $Q = A_{cyl}v_{cyl} = \\omega D$ (dengan perpindahan pompa/motor $D$ per radian, atau $\\omega D/(2\\pi)$ bila $D$ per putaran) menghubungkan pompa, motor, dan silinder. Dengan memasang pengukur tekanan $p_1$–$p_5$ pada Ex III, kita juga dapat memilih CS lokal untuk menghitung rugi pencekikan katup $(p_3 - p_4)Q$.',
      },
      {
        type: 'callout',
        tone: 'engine',
        title: 'Cara membaca rumus VirtMech-Lab',
        text: '1) Tanyakan: ini turunan (laju) atau integral (total)? 2) Tentukan besaran mana yang dianggap konstan. 3) Ingat arti tanda: positif menambah, negatif mengurangi. 4) Untuk besaran vektor, kerjakan per komponen.',
      },
      {
        type: 'p',
        text: 'Sekarang buka situs VirtMech-Lab dan coba baca keenam skenario dengan bekal ini. Kalau ada rumus yang terasa asing, kembali ke bab yang relevan—biasanya jawabannya ada di aturan turunan (Bab 5), aturan integral (Bab 6), atau FTC (Bab 7).',
      },
      {
        type: 'actions',
        items: [
          { label: 'Buka VirtMech-Lab', href: VIRTMECH_LAB_URL, external: true, variant: 'primary', icon: 'ExternalLink' },
          { label: 'Ulangi Lab Turunan', preset: { mode: 'derivative' }, icon: 'ChartLine' },
          { label: 'Ulangi Lab Integral', preset: { mode: 'integral' }, icon: 'ChartArea' },
        ],
      },
      {
        type: 'keyPoints',
        items: [
          'Keenam skenario VirtMech-Lab bertumpu pada turunan (laju), integral (akumulasi), dan neraca besaran di batas CS.',
          'Tangki statis: $dm_{CV}/dt = \\dot m_{in} - \\dot m_{out}$.',
          'Pipa rem (4 roda): $d(\\rho V)/dt$ nol untuk fluida inkompresibel, tidak nol saat ada udara terkompresi.',
          'Piston: $dV_{CV}/dt = A_p v_p$.',
          'Jet dan elbow: $\\sum \\vec F = d\\vec P_{CV}/dt + \\dot{\\vec P}_{out} - \\dot{\\vec P}_{in}$.',
          'Roket: $a = dv/dt = F/m(t)$ dan $\\Delta v = v_e \\ln(m_0/m)$.',
          'Pompa & silinder hidrolik: $\\sum P_{in} = \\sum P_{out} + \\sum P_{loss} + dE_{stored}/dt$ dengan $P_{poros} = T\\omega$ dan $P_{cyl} = F_{cyl}v_{cyl}$.',
        ],
      },
    ],
    quiz: [
      {
        id: 'b9q1',
        prompt: 'Skenario mana yang secara langsung memakai rumus $dV_{CV}/dt = A_p v_p$?',
        options: ['Tangki statis', 'Pipa rem hidrolik', 'Piston bergerak', 'Roket'],
        answer: 2,
        explanation: [
          'Volume silinder $V_{CV} = A_p x_p$.',
          'Turunkan terhadap waktu: $dV_{CV}/dt = A_p\\,dx_p/dt = A_p v_p$.',
          'Ini adalah skenario piston bergerak.',
        ],
      },
      {
        id: 'b9q2',
        prompt: 'Pada roket dengan $v_e = 2000$ m/s, $m_0 = 1000$ kg, dan massa akhir $m = 500$ kg, berapa $\\Delta v$?',
        options: [
          '$2000 \\ln 2 \\approx 1386$ m/s',
          '$2000 \\ln(1/2) \\approx -1386$ m/s',
          '$2000 \\cdot 2 = 4000$ m/s',
          '$2000/2 = 1000$ m/s',
        ],
        answer: 0,
        explanation: [
          'Gunakan $\\Delta v = v_e \\ln(m_0/m)$.',
          'Rasio massa $m_0/m = 1000/500 = 2$.',
          '$\\Delta v = 2000\\ln 2 \\approx 2000(0{,}693) \\approx 1386$ m/s.',
        ],
      },
    ],
  },
];

/**
 * @param {number} id
 * @returns {Chapter | undefined}
 */
export function getChapter(id) {
  return CHAPTERS.find((chapter) => chapter.id === id);
}
