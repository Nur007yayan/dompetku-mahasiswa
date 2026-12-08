/**
 * =====================================================================
 *  CLASS ANAK : Pengeluaran extends Transaksi   (SESI 5 - PEWARISAN)
 * =====================================================================
 *  Contoh: makan, kos, fotokopi, kuota internet.
 *  - Menambah atribut khusus: kebutuhanPokok (kebutuhan atau keinginan)
 *  - Meng-override nilaiEfektif() agar MENGURANGI saldo
 */
class Pengeluaran extends Transaksi {
  static KATEGORI = ['Makan & Minum', 'Kos / Sewa', 'Transportasi', 'Buku & Alat Kuliah',
    'Fotokopi & Print', 'Pulsa & Internet', 'Hiburan', 'Kesehatan', 'Lainnya'];

  #kebutuhanPokok = true; // true = kebutuhan, false = keinginan

  constructor(kategori, nominal, keterangan, tanggal, kebutuhanPokok = true, id = null) {
    super(kategori, nominal, keterangan, tanggal, id);
    this.kebutuhanPokok = kebutuhanPokok;
  }

  get kebutuhanPokok() { return this.#kebutuhanPokok; }
  set kebutuhanPokok(nilai) { this.#kebutuhanPokok = Boolean(nilai); }

  // ========================= SESI 5 : OVERRIDE =========================
  get jenis() { return 'Pengeluaran'; }

  get kodeJenis() { return 'K'; } // K = Keluar

  nilaiEfektif() {
    return -this._nominal; // mengurangi saldo
  }

  get status() { return this.#kebutuhanPokok ? 'Kebutuhan' : 'Keinginan'; }

  info() {
    return `${super.info()} | ${this.status}`;
  }

  keJSON() {
    return { ...super.keJSON(), kebutuhanPokok: this.#kebutuhanPokok };
  }
}
