/**
 * =====================================================================
 *  CLASS : DompetMahasiswa
 * =====================================================================
 *  Objek pengelola yang menyimpan semua objek Transaksi milik satu
 *  Mahasiswa, lalu menghitung saldo, total, laporan, dan batas bulanan.
 *
 *  SESI 2 : relasi antar objek (dompet punya Mahasiswa & banyak Transaksi)
 *  SESI 3 : semua atribut private (#) + getter (enkapsulasi)
 *  SESI 4 : passing parameter (objek & primitif), life cycle
 *  SESI 5 : satu array bertipe induk berisi objek anak
 */
class DompetMahasiswa {
  #;            // objek Mahasiswa
  #daftarTransaksi = []; // berisi objek Pemasukan & Pengeluaran
  #batasBulanan = 0;   // number
pemilik
  constructor(pemilik, batasBulanan) {
    if (!(pemilik instanceof Mahasiswa)) {
      throw new Error('Pemilik dompet harus objek Mahasiswa');
    }
    this.#pemilik = pemilik;
    this.batasBulanan = batasBulanan;
  }

  // ========================= getter & setter =========================
  get pemilik() { return this.#pemilik; }

  get batasBulanan() { return this.#batasBulanan; }
  set batasBulanan(nilai) {
    if (typeof nilai !== 'number' || !Number.isFinite(nilai) || nilai <= 0) {
      throw new Error('Batas pengeluaran harus lebih dari 0');
    }
    this.#batasBulanan = nilai;
  }

  /** Salinan read-only: dari luar tidak bisa menambah/menghapus langsung */
  get daftarTransaksi() {
    return Object.freeze([...this.#daftarTransaksi]);
  }

  get jumlahTransaksi() {
    return this.#daftarTransaksi.length;
  }

  // ============== SESI 4 : PASSING PARAMETER BERUPA OBJEK ==============
  // Yang dikirim adalah REFERENSI objek. Jadi objek yang disimpan di array
  // adalah objek yang sama persis dengan yang dibuat di form, bukan salinan.
  tambahTransaksi(transaksi) {
    if (!(transaksi instanceof Transaksi)) {
      throw new Error('Yang ditambahkan harus objek Transaksi');
    }
    this.#daftarTransaksi.push(transaksi);
    transaksi._tandaiDigunakan();
  }

  // ============== SESI 4 : PASSING PARAMETER PRIMITIF ==============
  // Nilai "id" disalin ke parameter; mengubahnya di sini tidak mengubah
  // variabel milik pemanggil.
  hapusTransaksi(id) {
    const indeks = this.#daftarTransaksi.findIndex((t) => t.id === id);
    if (indeks === -1) return false;
    const [transaksi] = this.#daftarTransaksi.splice(indeks, 1);
    transaksi._akhiriSiklusHidup(); // SESI 4: akhir siklus hidup objek
    return true;
  }

  cariTransaksi(id) {
    return this.#daftarTransaksi.find((t) => t.id === id) || null;
  }

  /** Mengubah isi objek yang sudah ada lewat setter (tervalidasi) */
  ubahTransaksi(id, data) {
    const t = this.cariTransaksi(id);
    if (!t) throw new Error('Transaksi tidak ditemukan');
    t.nominal = data.nominal; // validasi nominal dulu
    t.tanggal = data.tanggal;
    t.kategori = data.kategori;
    t.keterangan = data.keterangan;
    if (t instanceof Pemasukan) t.rutin = data.khusus;
    else if (t instanceof Pengeluaran) t.kebutuhanPokok = data.khusus;
    LifeCycleLogger.catat('DIUBAH', `${t.jenis} #${t.id} diperbarui lewat setter`);
  }

  // ============================ perhitungan ============================

  // SESI 1 - OOP vs PROSEDURAL:
  //   Prosedural: data disimpan di array terpisah (jenis[], nominal[]) lalu
  //   satu fungsi besar mengecek "if jenis == MASUK tambah, else kurangi".
  //   OOP (di bawah): setiap objek tahu cara menghitung dirinya sendiri,
  //   jadi dompet cukup meminta nilainya. Kalau nanti ada jenis baru,
  //   cukup buat class anak baru dan kode ini tidak perlu diubah.
  // SESI 5: nilaiEfektif() otomatis menjalankan versi milik Pemasukan (+)
  //   atau Pengeluaran (-) sesuai objek aslinya.
  get saldo() {
    return this.#daftarTransaksi.reduce((jumlah, t) => jumlah + t.nilaiEfektif(), 0);
  }

  /** Transaksi pada bulan tertentu. bulan: 0 = Januari */
  transaksiBulan(tahun, bulan) {
    return this.#daftarTransaksi.filter(
      (t) => t.tanggal.getFullYear() === tahun && t.tanggal.getMonth() === bulan
    );
  }

  totalPemasukan(tahun, bulan) {
    return this.transaksiBulan(tahun, bulan)
      .filter((t) => t instanceof Pemasukan)
      .reduce((a, t) => a + t.nominal, 0);
  }

  totalPengeluaran(tahun, bulan) {
    return this.transaksiBulan(tahun, bulan)
      .filter((t) => t instanceof Pengeluaran)
      .reduce((a, t) => a + t.nominal, 0);
  }

  totalKeinginan(tahun, bulan) {
    return this.transaksiBulan(tahun, bulan)
      .filter((t) => t instanceof Pengeluaran && !t.kebutuhanPokok)
      .reduce((a, t) => a + t.nominal, 0);
  }

  persenPemakaian(tahun, bulan) {
    return (this.totalPengeluaran(tahun, bulan) / this.#batasBulanan) * 100;
  }

  melebihiBatas(tahun, bulan) {
    return this.totalPengeluaran(tahun, bulan) > this.#batasBulanan;
  }

  // SESI 4: parameter primitif number
  hitungJatahHarian(sisaHari) {
    if (sisaHari <= 0) {
      sisaHari = 1; // hanya mengubah salinan lokal
    }
    return Math.max(0, this.saldo) / sisaHari;
  }

  /** Map kategori -> total pengeluaran, diurutkan dari terbesar */
  pengeluaranPerKategori(tahun, bulan) {
    const hasil = new Map();
    for (const t of this.transaksiBulan(tahun, bulan)) {
      if (t instanceof Pengeluaran) {
        hasil.set(t.kategori, (hasil.get(t.kategori) || 0) + t.nominal);
      }
    }
    return new Map([...hasil.entries()].sort((a, b) => b[1] - a[1]));
  }

  /** Array total pengeluaran per tanggal dalam satu bulan */
  pengeluaranPerHari(tahun, bulan) {
    const jumlahHari = new Date(tahun, bulan + 1, 0).getDate();
    const hasil = new Array(jumlahHari).fill(0);
    for (const t of this.transaksiBulan(tahun, bulan)) {
      if (t instanceof Pengeluaran) hasil[t.tanggal.getDate() - 1] += t.nominal;
    }
    return hasil;
  }

  /** Daftar bulan (Date tgl 1) yang punya transaksi, terbaru dulu */
  daftarBulan() {
    const kunci = new Map();
    for (const t of this.#daftarTransaksi) {
      kunci.set(Formatter.kunciBulan(t.tanggal), new Date(t.tanggal.getFullYear(), t.tanggal.getMonth(), 1));
    }
    return [...kunci.values()].sort((a, b) => b - a);
  }

  // ======================== penyimpanan data ========================
  keJSON() {
    return {
      pemilik: this.#pemilik.keJSON(),
      batasBulanan: this.#batasBulanan,
      transaksi: this.#daftarTransaksi.map((t) => t.keJSON()),
    };
  }

  static dariJSON(data) {
    const dompet = new DompetMahasiswa(Mahasiswa.dariJSON(data.pemilik), data.batasBulanan);
    for (const item of data.transaksi || []) {
      dompet.tambahTransaksi(Transaksi.dariJSON(item));
    }
    return dompet;
  }
}
