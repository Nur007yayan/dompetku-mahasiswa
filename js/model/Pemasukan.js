/**
 * =====================================================================
 *  CLASS ANAK : Pemasukan extends Transaksi   (SESI 5 - PEWARISAN)
 * =====================================================================
 *  Contoh: uang saku, beasiswa, gaji part-time.
 *  - Mewarisi id, nominal, kategori, tanggal, getter/setter dari Transaksi
 *  - Menambah atribut khusus: rutin (masuk tiap bulan atau tidak)
 *  - Meng-override: jenis, kodeJenis, nilaiEfektif(), status, info()
 */
class Pemasukan extends Transaksi {
  // SESI 4 - STATIC: daftar kategori sama untuk semua objek Pemasukan
  static KATEGORI = ['Uang Saku', 'Beasiswa', 'Gaji Part-time', 'Freelance', 'Hadiah', 'Lainnya'];

  #rutin = false; // atribut tambahan khusus Pemasukan (boolean)

  constructor(kategori, nominal, keterangan, tanggal, rutin = false, id = null) {
    super(kategori, nominal, keterangan, tanggal, id); // SESI 5: panggil constructor induk
    this.rutin = rutin;
  }

  get rutin() { return this.#rutin; }
  set rutin(nilai) { this.#rutin = Boolean(nilai); }

  // ========================= SESI 5 : OVERRIDE =========================
  get jenis() { return 'Pemasukan'; }

  get kodeJenis() { return 'M'; } // M = Masuk

  nilaiEfektif() {
    return this._nominal; // menambah saldo (memakai atribut "protected" milik induk)
  }

  get status() { return this.#rutin ? 'Rutin' : 'Insidental'; }

  info() {
    return `${super.info()} | ${this.status}`; // versi induk + tambahan
  }

  keJSON() {
    return { ...super.keJSON(), rutin: this.#rutin };
  }
}
