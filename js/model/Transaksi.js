/**
 * =====================================================================
 *  CLASS INDUK : Transaksi
 * =====================================================================
 *  Mewakili satu catatan uang. Diwarisi oleh Pemasukan dan Pengeluaran.
 *
 *  SESI 2 : class, atribut, method, objek
 *  SESI 3 : constructor, tipe data, pembatasan akses, getter/setter
 *  SESI 4 : static (ID otomatis & counter), life cycle objek
 *  SESI 5 : method yang di-override oleh class anak
 */
class Transaksi {
  // ========================= SESI 4 : STATIC =========================
  // Milik CLASS, bukan milik objek. Semua objek berbagi satu nilai.
  static #idBerikutnya = 1;        // generator ID otomatis
  static #jumlahObjekDibuat = 0;   // berapa objek pernah dibuat
  static MATA_UANG = 'Rp';         // konstanta publik

  // ======================= SESI 3 : TIPE DATA =======================
  #id = 0;              // number  : bilangan bulat
  #dibuatPada = 0;      // number  : waktu (milidetik sejak 1970)
  _nominal = 0;         // number  : bisa desimal          ("protected")
  _kategori = '';       // string  : teks                  ("protected")
  _keterangan = '-';    // string                           ("protected")
  _tanggal = null;      // Date    : objek tanggal         ("protected")
  #aktif = false;       // boolean : true / false          (private)

  // ===================== SESI 3 : CONSTRUCTOR =====================
  // Parameter default (= ...) membuat constructor bisa dipanggil dengan
  // jumlah argumen berbeda, mirip constructor overloading di Java:
  //   new Pengeluaran('Makan', 15000)
  //   new Pengeluaran('Makan', 15000, 'Nasi ayam', new Date(), true)
  constructor(kategori, nominal, keterangan = '-', tanggal = new Date(), id = null) {
    // Validasi DULU lewat setter. Kalau gagal, Error dilempar,
    // objek batal dibuat, dan nomor ID tidak ikut terpakai.
    this.nominal = nominal;
    this.kategori = kategori;
    this.keterangan = keterangan;
    this.tanggal = tanggal;

    if (id === null) {
      this.#id = Transaksi.#idBerikutnya++;        // SESI 4: pakai variabel static
    } else {
      // objek dari data tersimpan: pakai ID lama, generator dilanjutkan
      this.#id = id;
      Transaksi.#idBerikutnya = Math.max(Transaksi.#idBerikutnya, id + 1);
    }
    this.#dibuatPada = Date.now();
    this.#aktif = true;
    Transaksi.#jumlahObjekDibuat++;

    // SESI 4 - LIFE CYCLE tahap 1: objek LAHIR
    LifeCycleLogger.catat('LAHIR', `${this.jenis} #${this.#id} dibuat lewat constructor (${Formatter.rupiah(this._nominal)})`);
  }

  // ===================== SESI 3 : GETTER & SETTER =====================
  get id() { return this.#id; }
  get dibuatPada() { return this.#dibuatPada; }
  get aktif() { return this.#aktif; }

  get nominal() { return this._nominal; }
  set nominal(nilai) {
    if (typeof nilai !== 'number' || !Number.isFinite(nilai) || nilai <= 0) {
      throw new Error('Nominal harus lebih dari 0');
    }
    this._nominal = nilai;
  }

  get kategori() { return this._kategori; }
  set kategori(nilai) {
    const teks = String(nilai ?? '').trim();
    this._kategori = teks === '' ? 'Lainnya' : teks;
  }

  get keterangan() { return this._keterangan; }
  set keterangan(nilai) {
    const teks = String(nilai ?? '').trim();
    this._keterangan = teks === '' ? '-' : teks;
  }

  get tanggal() { return this._tanggal; }
  set tanggal(nilai) {
    if (!(nilai instanceof Date) || Number.isNaN(nilai.getTime())) {
      throw new Error('Tanggal tidak valid');
    }
    // disimpan tanpa jam, supaya urutan & laporan per hari konsisten
    this._tanggal = new Date(nilai.getFullYear(), nilai.getMonth(), nilai.getDate());
  }

  // ============ SESI 3 : AKSES "INTERNAL" (konvensi awalan _ ) ============
  // Di Java ini setara akses default (package-private). JavaScript tidak
  // memilikinya, jadi dipakai kesepakatan: method berawalan _ hanya
  // dipanggil oleh class model lain, yaitu DompetMahasiswa.

  // SESI 4 - LIFE CYCLE tahap 2
  _tandaiDigunakan() {
    LifeCycleLogger.catat('DIGUNAKAN', `${this.jenis} #${this.#id} masuk ke dompet (${this._kategori})`);
  }

  // SESI 4 - LIFE CYCLE tahap akhir
  _akhiriSiklusHidup() {
    this.#aktif = false;
    LifeCycleLogger.catat('DIHAPUS', `${this.jenis} #${this.#id} dihapus. Referensi dilepas, siap dibersihkan Garbage Collector`);
  }

  // ============== Method yang di-OVERRIDE class anak (SESI 5) ==============
  get jenis() { return 'Transaksi'; }

  get kodeJenis() { return 'T'; }

  /** Pengaruh ke saldo. Induk = 0; anak menentukan + atau - */
  nilaiEfektif() { return 0; }

  /** Status khusus milik anak (Rutin/Insidental, Kebutuhan/Keinginan) */
  get status() { return '-'; }

  info() {
    return `[${this.kodeJenis}-${this.#id}] ${this._kategori} | ${Formatter.rupiah(this._nominal)} | ${Formatter.tanggal(this._tanggal)}`;
  }

  keJSON() {
    return {
      jenis: this.jenis,
      id: this.#id,
      kategori: this._kategori,
      nominal: this._nominal,
      keterangan: this._keterangan,
      tanggal: Formatter.keInputTanggal(this._tanggal),
    };
  }

  // ======================= SESI 4 : STATIC METHOD =======================
  static get jumlahObjekDibuat() {
    return Transaksi.#jumlahObjekDibuat;
  }

  /** Membuat objek anak yang tepat dari data tersimpan */
  static dariJSON(data) {
    const tanggal = Formatter.dariInputTanggal(data.tanggal);
    if (data.jenis === 'Pemasukan') {
      return new Pemasukan(data.kategori, data.nominal, data.keterangan, tanggal, data.rutin, data.id);
    }
    return new Pengeluaran(data.kategori, data.nominal, data.keterangan, tanggal, data.kebutuhanPokok, data.id);
  }
}
