/**
 * =====================================================================
 *  Penyimpanan : menyimpan & memuat data dompet di browser
 * =====================================================================
 *  Data disimpan di localStorage, jadi tidak hilang saat browser ditutup.
 *  SESI 4 - STATIC: dipanggil tanpa objek, contoh Penyimpanan.simpan(dompet)
 */
class Penyimpanan {
  static #KUNCI = 'dompetku-mahasiswa-v1';

  static simpan(dompet) {
    try {
      localStorage.setItem(Penyimpanan.#KUNCI, JSON.stringify(dompet.keJSON()));
      return true;
    } catch (e) {
      console.warn('Data tidak bisa disimpan:', e);
      return false;
    }
  }

  static muat() {
    try {
      const teks = localStorage.getItem(Penyimpanan.#KUNCI);
      return teks ? DompetMahasiswa.dariJSON(JSON.parse(teks)) : null;
    } catch (e) {
      console.warn('Data tersimpan tidak bisa dibaca:', e);
      return null;
    }
  }

  static hapus() {
    try {
      localStorage.removeItem(Penyimpanan.#KUNCI);
    } catch (e) {
      console.warn('Data tidak bisa dihapus:', e);
    }
  }
}
