/**
 * =====================================================================
 *  CLASS ANAK : Mahasiswa extends Orang
 * =====================================================================
 *  SESI 5 - PEWARISAN:
 *   - "extends" -> Mahasiswa mewarisi atribut _nama dan method milik Orang.
 *   - super(nama) memanggil constructor milik class induk.
 *   - Menambah atribut baru: nim, prodi, semester.
 *   - Meng-override method perkenalan().
 */
class Mahasiswa extends Orang {
  // SESI 3 - PRIVATE (#): benar-benar tidak bisa diakses dari luar class
  #nim = '';         // string
  #prodi = '';       // string
  #semester = 1;     // number (bilangan bulat)

  // SESI 3 - parameter default: prodi & semester boleh tidak diisi.
  // (JavaScript tidak punya constructor overloading seperti Java,
  //  penggantinya adalah parameter default.)
  constructor(nama, nim, prodi = 'Belum diisi', semester = 1) {
    super(nama); // SESI 5: wajib dipanggil sebelum memakai "this"
    this.nim = nim;
    this.prodi = prodi;
    this.semester = semester;
  }

  // ------------------ getter & setter ------------------
  get nim() { return this.#nim; }
  set nim(nilai) {
    const teks = String(nilai ?? '').trim();
    if (teks === '') throw new Error('NIM tidak boleh kosong');
    this.#nim = teks;
  }

  get prodi() { return this.#prodi; }
  set prodi(nilai) {
    const teks = String(nilai ?? '').trim();
    this.#prodi = teks === '' ? 'Belum diisi' : teks;
  }

  get semester() { return this.#semester; }
  set semester(nilai) {
    const angka = Number(nilai);
    if (!Number.isInteger(angka) || angka < 1 || angka > 14) {
      throw new Error('Semester harus 1 sampai 14');
    }
    this.#semester = angka;
  }

  /** Inisial nama untuk avatar, contoh "Nur Aisyah" -> "NA" */
  get inisial() {
    return this.nama.split(/\s+/).slice(0, 2).map((k) => k[0].toUpperCase()).join('');
  }

  // SESI 5 - OVERRIDE: menulis ulang method induk.
  // super.perkenalan() tetap memanggil versi milik Orang.
  perkenalan() {
    return `${super.perkenalan()} (NIM ${this.#nim}), ${this.#prodi} semester ${this.#semester}`;
  }

  // ------------- untuk penyimpanan data (localStorage) -------------
  keJSON() {
    return { nama: this.nama, nim: this.#nim, prodi: this.#prodi, semester: this.#semester };
  }

  // SESI 4 - STATIC METHOD: membuat objek dari data tersimpan
  static dariJSON(data) {
    return new Mahasiswa(data.nama, data.nim, data.prodi, data.semester);
  }
}
