/**
 * =====================================================================
 *  LifeCycleLogger : pencatat siklus hidup objek Transaksi
 * =====================================================================
 *  SESI 4 - LIFE CYCLE OBJEK
 *    LAHIR     -> objek dibuat dengan "new" (constructor dijalankan)
 *    DIGUNAKAN -> objek dimasukkan ke dompet dan dipakai aplikasi
 *    DIUBAH    -> isi objek diperbarui lewat setter
 *    DIHAPUS   -> referensi dilepas; objek nanti dibersihkan otomatis
 *                 oleh Garbage Collector JavaScript
 *
 *  Catatan muncul di Console browser:
 *    Chrome  : klik kanan > Inspect > tab Console
 *    Safari  : Develop > Show JavaScript Console
 *
 *  SESI 4 - STATIC: hanya ada SATU log untuk seluruh aplikasi.
 */
class LifeCycleLogger {
  static #log = [];
  static #warna = {
    LAHIR: '#5E8C31',
    DIGUNAKAN: '#7B5236',
    DIUBAH: '#C08A1E',
    DIHAPUS: '#C0583F',
  };

  static catat(tahap, pesan) {
    const jam = new Date().toLocaleTimeString('id-ID');
    const baris = `[${jam}] ${tahap.padEnd(9)} | ${pesan}`;
    LifeCycleLogger.#log.push(baris);
    const warna = LifeCycleLogger.#warna[tahap] || '#4A3222';
    console.log('%c' + baris, `color:${warna}; font-weight:600`);
  }

  static semua() {
    return [...LifeCycleLogger.#log]; // salinan, supaya log asli tidak bisa diubah
  }
}
