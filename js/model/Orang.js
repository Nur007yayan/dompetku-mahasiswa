/**
 * =====================================================================
 *  CLASS INDUK : Orang
 * =====================================================================
 *  SESI 2 : class = cetakan/blueprint. Objek dibuat dengan: new Orang("Nur")
 *  SESI 3 : constructor + pembatasan akses + getter/setter
 *  SESI 5 : Orang menjadi INDUK dari class Mahasiswa
 */
class Orang {
  // SESI 3 - "protected" (konvensi JavaScript: awalan garis bawah _ )
  // JavaScript tidak punya kata kunci protected. Awalan _ adalah kesepakatan
  // bahwa atribut ini hanya dipakai oleh class ini dan class turunannya.
  _nama = '';

  // SESI 3 - CONSTRUCTOR: dijalankan otomatis saat objek dibuat
  constructor(nama) {
    this.nama = nama; // memanggil setter di bawah, jadi langsung tervalidasi
  }

  // SESI 3 - GETTER: cara membaca atribut
  get nama() {
    return this._nama;
  }

  // SESI 3 - SETTER dengan validasi (enkapsulasi)
  set nama(nilai) {
    if (typeof nilai !== 'string' || nilai.trim() === '') {
      throw new Error('Nama tidak boleh kosong');
    }
    this._nama = nilai.trim();
  }

  // Method yang nanti di-OVERRIDE oleh class anak (SESI 5)
  perkenalan() {
    return `Halo, saya ${this._nama}`;
  }
}
