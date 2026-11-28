// Data acuan DompetKeluarga — semua angka dicek dari sumber resmi pada 28 Nov 2026
// dan ditampilkan beserta sumber + tahunnya di halaman Data. Jangan ubah angka
// tanpa memperbarui sumbernya di halaman yang sama.

export const CATEGORIES = [
  { id: 'makanan', label: 'Makanan & dapur', group: 'kebutuhan', hint: 'Belanja harian, beras, lauk, makan di luar' },
  { id: 'tempat_tinggal', label: 'Tempat tinggal', group: 'kebutuhan', hint: 'Sewa, cicilan rumah, iuran RT' },
  { id: 'transportasi', label: 'Transportasi', group: 'kebutuhan', hint: 'Bensin, angkutan umum, ojek, parkir' },
  { id: 'tagihan', label: 'Tagihan & utilitas', group: 'kebutuhan', hint: 'Listrik, air, internet, pulsa' },
  { id: 'pendidikan', label: 'Pendidikan', group: 'kebutuhan', hint: 'SPP, buku, kursus, les anak' },
  { id: 'kesehatan', label: 'Kesehatan', group: 'kebutuhan', hint: 'BPJS, obat, berobat, vitamin' },
  { id: 'hiburan', label: 'Hiburan & gaya hidup', group: 'keinginan', hint: 'Nongkrong, langganan streaming, pakaian' },
  { id: 'lainnya', label: 'Lainnya', group: 'keinginan', hint: 'Hadiah, arisan, keperluan tak terduga' },
];

// BPS, Susenas 2024: rata-rata pengeluaran per kapita sebulan (rupiah).
export const BPS_2024 = {
  total: 1500556,
  makanan: 751789,
  bukanMakanan: 748767,
  pangsaMakanan: 50.1,
  source: 'BPS — Pengeluaran untuk Konsumsi Penduduk Indonesia, Susenas 2024',
};

// BPS: rata-rata pengeluaran per kapita sebulan 2025 (angka sementara dari rilis BPS).
export const BPS_2025_TOTAL = 1569088;

// BPS: garis kemiskinan, Maret 2025 (rupiah per kapita per bulan).
export const POVERTY_LINE = {
  nasional: 609160,
  kota: 629561,
  desa: 580349,
  pendudukMiskinJuta: 23.85,
  persenMiskin: 8.47,
  anggotaRumahTanggaMiskin: 4.72,
  perRumahTangga: 2875235,
  source: 'BPS — Profil Kemiskinan di Indonesia, Maret 2025 (rilis 25 Juli 2025)',
};

// BPS: rata-rata upah/gaji pekerja, Februari 2025.
export const AVG_WAGE_FEB_2025 = 3094818;

// UMP 2025 (rupiah per bulan) — Permenaker No. 16 Tahun 2024; UMP DKI Jakarta
// ditetapkan dengan Keputusan Gubernur DKI Jakarta No. 829 Tahun 2024.
export const UMP_2025 = [
  { provinsi: 'DKI Jakarta', ump: 5396761 },
  { provinsi: 'Papua', ump: 4285850 },
  { provinsi: 'Aceh', ump: 3685615 },
  { provinsi: 'Sumatera Utara', ump: 2992599 },
  { provinsi: 'DI Yogyakarta', ump: 2264080 },
  { provinsi: 'Jawa Barat', ump: 2191232 },
  { provinsi: 'Jawa Tengah', ump: 2169349 },
];

// Aturan 50/30/20: kebutuhan 50%, keinginan 30%, tabungan 20% dari pemasukan.
export const RULE_503020 = { kebutuhan: 50, keinginan: 30, tabungan: 20 };

// Tiga contoh anggaran realistis. Jumlah tiap kategori dijumlahkan di bawah dan
// harus sama dengan total yang tertulis — kalkulator di situs menghitung ulang
// semuanya dari angka-angka ini, jadi kesalahan ketik akan ketahuan di halaman.
export const PROFILES = [
  {
    slug: 'lajang-jakarta',
    name: 'Rani, 26 tahun — lajang di Jakarta',
    income: 5396761,
    incomeNote: 'Gaji sebesar UMP DKI Jakarta 2025',
    household: 1,
    city: 'Jakarta',
    story:
      'Rani bekerja sebagai staf administrasi dan tinggal di kos dekat kantor. Gajinya pas UMP Jakarta, jadi setiap rupiah harus jelas tujuannya. Ia menargetkan tabungan 13% dulu — di bawah 20% ideal, tapi realistis untuk kos di Jakarta.',
    expenses: {
      makanan: 1200000,
      tempat_tinggal: 1500000,
      transportasi: 600000,
      tagihan: 450000,
      pendidikan: 200000,
      kesehatan: 150000,
      hiburan: 400000,
      lainnya: 196761,
    },
    notes: [
      'Kos Rp1,5 juta adalah pos terbesar — pindah ke kos Rp1,2 juta membebaskan Rp300 ribu per bulan untuk tabungan.',
      'Makan siang bekal dari rumah 4 hari seminggu memangkas pos makanan sekitar Rp240 ribu.',
      'Kebutuhan 76% dari gaji: di atas patokan 50%, wajar untuk gaji UMP di Jakarta.',
    ],
  },
  {
    slug: 'keluarga-semarang',
    name: 'Budi & Sari — keluarga 4 orang di Semarang',
    income: 6200000,
    incomeNote: 'Penghasilan gabungan, dua kali rata-rata upah nasional (BPS, Feb 2025: Rp3.094.818)',
    household: 4,
    city: 'Semarang',
    story:
      'Budi bekerja di pabrik, Sari berjualan online dari rumah. Dua anak masih SD. Anggarannya ketat: hampir 84% habis untuk kebutuhan, dan tabungan hanya 8%. Prioritas mereka tahun ini adalah dana darurat 3 bulan.',
    expenses: {
      makanan: 1900000,
      tempat_tinggal: 1200000,
      transportasi: 700000,
      tagihan: 550000,
      pendidikan: 600000,
      kesehatan: 250000,
      hiburan: 300000,
      lainnya: 200000,
    },
    notes: [
      'Belanja mingguan di pasar tradisional, bukan harian di minimarket, menahan pos makanan di bawah Rp2 juta.',
      'Cicilan rumah Rp1,2 juta selesai dalam 6 tahun — setelah itu Rp1,2 juta itu bisa dialihkan ke tabungan pendidikan anak.',
      'Dana darurat target: 3 × Rp5,2 juta (pengeluaran kebutuhan) = Rp15,6 juta.',
    ],
  },
  {
    slug: 'keluarga-desa',
    name: 'Keluarga 4 orang di desa, Magelang',
    income: 3500000,
    incomeNote: 'Penghasilan gabungan dari bertani dan kerja serabutan',
    household: 4,
    city: 'Magelang (perdesaan)',
    story:
      'Penghasilan Rp3,5 juta berada di atas garis kemiskinan rumah tangga (Rp2.875.235/bulan untuk 4,72 orang, BPS Maret 2025) tapi tetap pas-pasan. Rumah sendiri menekan biaya tinggal, dan sebagian pangan berasal dari kebun.',
    expenses: {
      makanan: 1400000,
      tempat_tinggal: 150000,
      transportasi: 350000,
      tagihan: 300000,
      pendidikan: 350000,
      kesehatan: 150000,
      hiburan: 100000,
      lainnya: 100000,
    },
    notes: [
      'Rumah milik sendiri: pos tempat tinggal hanya perawatan, Rp150 ribu per bulan.',
      'Tabungan 17% tercapai karena biaya hidup desa lebih rendah — bukti bahwa persentase tabungan bukan soal besarnya gaji.',
      'Arisan Rp100 ribu per bulan dicatat di pos Lainnya, bukan tabungan, karena uangnya berputar.',
    ],
  },
];

export const TIPS = [
  {
    title: 'Bayar dirimu dulu',
    body: 'Pindahkan tabungan di hari gajian, sebelum uang sempat terpakai. Mulai dari 10% kalau 20% terasa berat — yang penting otomatis dan konsisten, bukan besarnya.',
  },
  {
    title: 'Belanja mingguan, bukan harian',
    body: 'Satu kali belanja besar per minggu dengan daftar belanja tertulis. Belanja harian tanpa daftar adalah sumber kebocoran paling umum di pos makanan.',
  },
  {
    title: 'Pisahkan rekening',
    body: 'Satu rekening untuk belanja harian, satu untuk tagihan tetap, satu untuk tabungan yang kartunya tidak dibawa-bawa. Gesekan kecil ini menahan belanja impulsif.',
  },
  {
    title: 'Hitung biaya per porsi, bukan per belanja',
    body: 'Masak di rumah rata-rata jauh lebih murah per porsi daripada beli jadi. Hitung sekali: harga bahan dibagi jumlah porsi, lalu bandingkan dengan harga warteg langgananmu.',
  },
  {
    title: 'Audit langganan tiap 3 bulan',
    body: 'Streaming, aplikasi, paket data — tulis semua langganan dan tanggal tagihnya. Yang tidak dipakai 2 minggu terakhir, berhenti dulu. Rata-rata rumah tangga menemukan 1–2 langganan yang terlupa.',
  },
  {
    title: 'Dana darurat sebelum investasi',
    body: 'Kumpulkan 3–6 bulan pengeluaran kebutuhan di tabungan biasa sebelum memikirkan investasi. Dana darurat menjaga agar satu kejadian — motor rusak, sakit — tidak berubah jadi utang.',
  },
  {
    title: 'Aturan 24 jam untuk keinginan',
    body: 'Barang di luar kebutuhan yang harganya di atas Rp200 ribu: tunggu 24 jam sebelum membeli. Sebagian besar keinginan hilang sendiri dalam sehari.',
  },
  {
    title: 'Catat, jangan dihafal',
    body: 'Otak meremehkan pengeluaran kecil. Catat semua pengeluaran selama 30 hari — kebanyakan orang kaget melihat total jajan dan ongkirnya.',
  },
];
