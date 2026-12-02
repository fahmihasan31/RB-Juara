/* ============================================================
   DATA — Rumah Belajar Juara
   Edit file ini untuk mengubah jenis les, paket, kelas, & riwayat.
   ============================================================ */

// Identitas usaha (dipakai di navbar, footer, dan invoice)
const USAHA = {
  nama: 'Rumah Belajar Juara',
  tagline: 'Les privat & kelompok',
  alamat: 'Jl. Letjend Suprapto No.58b, Kepatihan, Kec. Tulungagung, Kabupaten Tulungagung, Jawa Timur 66219',
  // metode pembayaran: tampil di invoice & jadi pilihan saat tagihan ditandai lunas
  rekening: [
    { bank: 'BCA', nomor: '048 250 6419', atasNama: 'Marcelina Eka Puteri' },
    { bank: 'BRI', nomor: '0110 0105 4654 507', atasNama: 'Elshe Herlina' }
  ]
};

// Logo: file ada di folder image/. Untuk invoice (PNG/PDF) dipakai salinan data-URI dari image/logo-data.js
const LOGO = 'image/logo.jpeg';
const LOGO_INV = (typeof LOGO_DATA !== 'undefined') ? LOGO_DATA : LOGO;

const JENIS = [
  { id: 'all', nama: 'Semua' },
  { id: 'calis', nama: 'Calistung' },
  { id: 'sd', nama: 'SD 1–6' },
  { id: 'sdtka', nama: 'SD TKA' },
  { id: 'smp', nama: 'SMP' },
  { id: 'sma', nama: 'SMA' },
  { id: 'progsus', nama: 'Program Khusus' },
];

// pertemuan: jumlah pertemuan per bulan (kosongkan/null kalau tidak ada). tipe 'Modul' dihitung sekali bayar.
const PAKET = [
  { id: 'c1', jenis: 'calis', nama: 'Calistung Reguler', ket: 'Reguler', harga: 200000, pertemuan: null },
  { id: 'c2', jenis: 'calis', nama: 'Calistung SP', ket: 'SP', harga: 450000, pertemuan: null },
  { id: 's1', jenis: 'sd', nama: 'SD 1–6 Private', ket: 'Private', harga: 750000, pertemuan: 3 },
  { id: 's2', jenis: 'sd', nama: 'SD 1–6 SP', ket: 'SP', harga: 450000, pertemuan: 3 },
  { id: 's3', jenis: 'sd', nama: 'SD 1–6 Reguler', ket: 'Reguler', harga: 200000, pertemuan: 3 },
  { id: 'k1', jenis: 'sdtka', nama: 'SD TKA Private', ket: 'Private', harga: 750000, pertemuan: 3 },
  { id: 'k2', jenis: 'sdtka', nama: 'SD TKA SP', ket: 'SP', harga: 300000, pertemuan: 2 },
  { id: 'k3', jenis: 'sdtka', nama: 'SD TKA Umum', ket: 'Umum', harga: 150000, pertemuan: 2 },
  { id: 'k4', jenis: 'sdtka', nama: 'Modul TKA SD', ket: 'Modul', harga: 100000, pertemuan: null },
  { id: 'm1', jenis: 'smp', nama: 'SMP Private', ket: 'Private', harga: 750000, pertemuan: 3 },
  { id: 'm2', jenis: 'smp', nama: 'SMP SP', ket: 'SP', harga: 450000, pertemuan: 3 },
  { id: 'm3', jenis: 'smp', nama: 'SMP Reguler', ket: 'Reguler', harga: 350000, pertemuan: 3 },
  { id: 'm4', jenis: 'smp', nama: 'TKA SMP', ket: 'Persiapan TKA', harga: 250000, pertemuan: null },
  { id: 'm5', jenis: 'smp', nama: 'Modul TKA SMP', ket: 'Modul', harga: 75000, pertemuan: null },
  { id: 'm6', jenis: 'smp', nama: 'SPP SMP', ket: 'SPP SMP', harga: 500000, pertemuan: null },
  { id: 'a1', jenis: 'sma', nama: 'SMA Private', ket: 'Private', harga: 750000, pertemuan: 3 },
  { id: 'a2', jenis: 'sma', nama: 'SMA SP', ket: 'SP', harga: 450000, pertemuan: 3 },
  { id: 'a3', jenis: 'sma', nama: 'SMA Reguler', ket: 'Reguler', harga: 350000, pertemuan: 3 },
  { id: 'p1', jenis: 'progsus', nama: 'STS', ket: 'Program Khusus', harga: 150000, pertemuan: null },
  { id: 'p2', jenis: 'progsus', nama: 'SAS', ket: 'Program Khusus', harga: 150000, pertemuan: null },
];

const KELAS = ['TK A', 'TK B', 'SD 1', 'SD 2', 'SD 3', 'SD 4', 'SD 5', 'SD 6', 'SMP 7', 'SMP 8', 'SMP 9', 'SMA 10', 'SMA 11', 'SMA 12'];

const BIAYA_LAIN = [
  { id: 'daftar', nama: 'Biaya pendaftaran', harga: 100000 }
];

// Riwayat tagihan contoh (muncul di dashboard). Tagihan baru dari form ditambahkan otomatis.
// Ubah angka DATA_VERSION kalau Anda mengedit data di bawah, agar browser memuat ulang data contoh.
const DATA_VERSION = 7;
const RIWAYAT_AWAL = [
  // { no: 'INV-20261001-001', tanggal: '2026-10-01', nama: 'Aisyah Putri', kelas: 'SD 5', sekolah: 'SDN Gubeng 1',
  //   bulan: 'Oktober 2026', total: 350000,
  //   items: [
  //     {nama: 'SD 1–6 Reguler', harga: 200000, qty: 1, diskon: 0, dpersen: 0, jenis: 'sd', key: '2026-10', bulan: 'Oktober 2026'},
  //     {nama: 'SD TKA Umum', harga: 150000, qty: 1, diskon: 0, dpersen: 0, jenis: 'sdtka', key: '2026-10', bulan: 'Oktober 2026'}
  //   ] },
  // { no: 'INV-20261002-001', tanggal: '2026-10-02', nama: 'Rafi Pratama', kelas: 'SMP 8', sekolah: 'SMPN 6 Surabaya',
  //   bulan: 'Oktober 2026', total: 350000,
  //   items: [
  //     {nama: 'SMP Reguler', harga: 350000, qty: 1, diskon: 0, dpersen: 0, jenis: 'smp', key: '2026-10', bulan: 'Oktober 2026'}
  //   ] },
  // { no: 'INV-20261003-001', tanggal: '2026-10-03', nama: 'Nadia Salsabila', kelas: 'SD 2', sekolah: 'SD Al-Hikmah',
  //   bulan: 'Oktober 2026', total: 450000,
  //   items: [
  //     {nama: 'SD 1–6 SP', harga: 450000, qty: 1, diskon: 0, dpersen: 0, jenis: 'sd', key: '2026-10', bulan: 'Oktober 2026'}
  //   ] },
  // { no: 'INV-20261005-001', tanggal: '2026-10-05', nama: 'Bima Aditya', kelas: 'SMP 7', sekolah: 'SMPN 12 Surabaya',
  //   bulan: 'Oktober 2026', total: 575000,
  //   items: [
  //     {nama: 'Biaya pendaftaran', harga: 100000, qty: 1, diskon: 50000, dpersen: 0, jenis: 'lain', key: '2026-10', bulan: 'Oktober 2026'},
  //     {nama: 'SMP SP', harga: 450000, qty: 1, diskon: 0, dpersen: 0, jenis: 'smp', key: '2026-10', bulan: 'Oktober 2026'},
  //     {nama: 'Modul TKA SMP', harga: 75000, qty: 1, diskon: 0, dpersen: 0, jenis: 'smp', key: '2026-10', bulan: 'Oktober 2026'}
  //   ] },
  // { no: 'INV-20261007-001', tanggal: '2026-10-07', nama: 'Keisha Maharani', kelas: 'SD 4', sekolah: 'SDN Ketabang 2',
  //   bulan: 'Oktober 2026', total: 750000,
  //   items: [
  //     {nama: 'SD 1–6 Private', harga: 750000, qty: 1, diskon: 0, dpersen: 0, jenis: 'sd', key: '2026-10', bulan: 'Oktober 2026'}
  //   ] },
  // { no: 'INV-20261009-001', tanggal: '2026-10-09', nama: 'Dimas Wicaksono', kelas: 'SMP 9', sekolah: 'SMP Muhammadiyah 4',
  //   bulan: 'Oktober 2026', total: 925000,
  //   items: [
  //     {nama: 'SMP Private', harga: 750000, qty: 1, diskon: 75000, dpersen: 10, jenis: 'smp', key: '2026-10', bulan: 'Oktober 2026'},
  //     {nama: 'TKA SMP', harga: 250000, qty: 1, diskon: 0, dpersen: 0, jenis: 'smp', key: '2026-10', bulan: 'Oktober 2026'}
  //   ] },
  // { no: 'INV-20261012-001', tanggal: '2026-10-12', nama: 'Salma Zahira', kelas: 'SD 6', sekolah: 'SD Hang Tuah 3',
  //   bulan: 'Oktober 2026', total: 400000,
  //   items: [
  //     {nama: 'SD TKA SP', harga: 300000, qty: 1, diskon: 0, dpersen: 0, jenis: 'sdtka', key: '2026-10', bulan: 'Oktober 2026'},
  //     {nama: 'Modul TKA SD', harga: 100000, qty: 1, diskon: 0, dpersen: 0, jenis: 'sdtka', key: '2026-10', bulan: 'Oktober 2026'}
  //   ] },
  // { no: 'INV-20261014-001', tanggal: '2026-10-14', nama: 'Zahra Kamila', kelas: 'SMA 10', sekolah: 'SMAN 5 Surabaya',
  //   bulan: 'Oktober 2026', total: 350000,
  //   items: [
  //     {nama: 'SMA Reguler', harga: 350000, qty: 1, diskon: 0, dpersen: 0, jenis: 'sma', key: '2026-10', bulan: 'Oktober 2026'}
  //   ] },
  // { no: 'INV-20261101-001', tanggal: '2026-11-01', nama: 'Aisyah Putri', kelas: 'SD 5', sekolah: 'SDN Gubeng 1',
  //   bulan: 'November 2026', total: 350000,
  //   items: [
  //     {nama: 'SD 1–6 Reguler', harga: 200000, qty: 1, diskon: 0, dpersen: 0, jenis: 'sd', key: '2026-11', bulan: 'November 2026'},
  //     {nama: 'SD TKA Umum', harga: 150000, qty: 1, diskon: 0, dpersen: 0, jenis: 'sdtka', key: '2026-11', bulan: 'November 2026'}
  //   ] },
  // { no: 'INV-20261102-001', tanggal: '2026-11-02', nama: 'Rafi Pratama', kelas: 'SMP 8', sekolah: 'SMPN 6 Surabaya',
  //   bulan: 'November 2026', total: 350000,
  //   items: [
  //     {nama: 'SMP Reguler', harga: 350000, qty: 1, diskon: 0, dpersen: 0, jenis: 'smp', key: '2026-11', bulan: 'November 2026'}
  //   ] },
  // { no: 'INV-20261103-001', tanggal: '2026-11-03', nama: 'Nadia Salsabila', kelas: 'SD 2', sekolah: 'SD Al-Hikmah',
  //   bulan: 'November 2026', total: 450000,
  //   items: [
  //     {nama: 'SD 1–6 SP', harga: 450000, qty: 1, diskon: 0, dpersen: 0, jenis: 'sd', key: '2026-11', bulan: 'November 2026'}
  //   ] },
  // { no: 'INV-20261104-001', tanggal: '2026-11-04', nama: 'Bima Aditya', kelas: 'SMP 7', sekolah: 'SMPN 12 Surabaya',
  //   bulan: 'November 2026', total: 450000,
  //   items: [
  //     {nama: 'SMP SP', harga: 450000, qty: 1, diskon: 0, dpersen: 0, jenis: 'smp', key: '2026-11', bulan: 'November 2026'}
  //   ] },
  // { no: 'INV-20261105-001', tanggal: '2026-11-05', nama: 'Keisha Maharani', kelas: 'SD 4', sekolah: 'SDN Ketabang 2',
  //   bulan: 'November 2026', total: 750000,
  //   items: [
  //     {nama: 'SD 1–6 Private', harga: 750000, qty: 1, diskon: 0, dpersen: 0, jenis: 'sd', key: '2026-11', bulan: 'November 2026'}
  //   ] },
  // { no: 'INV-20261106-001', tanggal: '2026-11-06', nama: 'Dimas Wicaksono', kelas: 'SMP 9', sekolah: 'SMP Muhammadiyah 4',
  //   bulan: 'November 2026', total: 925000,
  //   items: [
  //     {nama: 'SMP Private', harga: 750000, qty: 1, diskon: 75000, dpersen: 10, jenis: 'smp', key: '2026-11', bulan: 'November 2026'},
  //     {nama: 'TKA SMP', harga: 250000, qty: 1, diskon: 0, dpersen: 0, jenis: 'smp', key: '2026-11', bulan: 'November 2026'}
  //   ] },
  // { no: 'INV-20261109-001', tanggal: '2026-11-09', nama: 'Farhan Alamsyah', kelas: 'SD 1', sekolah: 'SDN Darmo 3',
  //   bulan: 'November 2026', total: 300000,
  //   items: [
  //     {nama: 'Biaya pendaftaran', harga: 100000, qty: 1, diskon: 0, dpersen: 0, jenis: 'lain', key: '2026-11', bulan: 'November 2026'},
  //     {nama: 'Calistung Reguler', harga: 200000, qty: 1, diskon: 0, dpersen: 0, jenis: 'calis', key: '2026-11', bulan: 'November 2026'}
  //   ] },
  // { no: 'INV-20261111-001', tanggal: '2026-11-11', nama: 'Zahra Kamila', kelas: 'SMA 10', sekolah: 'SMAN 5 Surabaya',
  //   bulan: 'November 2026', total: 350000,
  //   items: [
  //     {nama: 'SMA Reguler', harga: 350000, qty: 1, diskon: 0, dpersen: 0, jenis: 'sma', key: '2026-11', bulan: 'November 2026'}
  //   ] },
  // { no: 'INV-20261113-001', tanggal: '2026-11-13', nama: 'Salma Zahira', kelas: 'SD 6', sekolah: 'SD Hang Tuah 3',
  //   bulan: 'November 2026 – Desember 2026', total: 580000,
  //   items: [
  //     {nama: 'SD TKA SP', harga: 300000, qty: 1, diskon: 0, dpersen: 0, jenis: 'sdtka', key: '2026-11', bulan: 'November 2026'},
  //     {nama: 'SD TKA SP', harga: 300000, qty: 1, diskon: 20000, dpersen: 0, jenis: 'sdtka', key: '2026-12', bulan: 'Desember 2026'}
  //   ] },
  // { no: 'INV-20261116-001', tanggal: '2026-11-16', nama: 'Rizky Ananda', kelas: 'SMA 11', sekolah: 'SMAN 2 Surabaya',
  //   bulan: 'November 2026', total: 550000,
  //   items: [
  //     {nama: 'Biaya pendaftaran', harga: 100000, qty: 1, diskon: 0, dpersen: 0, jenis: 'lain', key: '2026-11', bulan: 'November 2026'},
  //     {nama: 'SMA SP', harga: 450000, qty: 1, diskon: 0, dpersen: 0, jenis: 'sma', key: '2026-11', bulan: 'November 2026'}
  //   ] },
  // { no: 'INV-20261117-001', tanggal: '2026-11-17', nama: 'Calista Dewi', kelas: 'TK A', sekolah: 'TK Tunas Bangsa',
  //   bulan: 'November 2026', total: 450000,
  //   items: [
  //     {nama: 'Calistung SP', harga: 450000, qty: 1, diskon: 0, dpersen: 0, jenis: 'calis', key: '2026-11', bulan: 'November 2026'}
  //   ] }
];
