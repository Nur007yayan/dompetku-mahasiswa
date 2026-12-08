/**
 * =====================================================================
 *  Formatter : kumpulan fungsi bantu format angka & tanggal
 * =====================================================================
 *  SESI 4 - STATIC:
 *  Semua method di class ini "static", artinya dipanggil langsung lewat
 *  NAMA CLASS tanpa membuat objek. Contoh: Formatter.rupiah(15000)
 */
class Formatter {
  // atribut static private (#) -> milik class, tidak bisa diakses dari luar
  static #formatAngka = new Intl.NumberFormat('id-ID');
  static #formatTanggal = new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  static #formatBulan = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' });

  /** 1500000 -> "Rp 1.500.000" */
  static rupiah(nilai) {
    const tanda = nilai < 0 ? '-' : '';
    return tanda + 'Rp ' + Formatter.#formatAngka.format(Math.abs(Math.round(nilai)));
  }

  /** 1500000 -> "1.500.000" */
  static angka(nilai) {
    return Formatter.#formatAngka.format(Math.round(nilai));
  }

  /** Date -> "08 Des 2026" */
  static tanggal(tgl) {
    return Formatter.#formatTanggal.format(tgl);
  }

  /** Date -> "Desember 2026" */
  static bulan(tgl) {
    return Formatter.#formatBulan.format(tgl);
  }

  /** "Rp 1.500.000" -> 1500000. Melempar Error bila tidak ada angka. */
  static parseNominal(teks) {
    const bersih = String(teks ?? '').replace(/[^0-9]/g, '');
    if (bersih === '') {
      throw new Error('Nominal harus berupa angka, contoh: 25000');
    }
    return Number(bersih);
  }

  /** Date -> "2026-12-08" (untuk <input type="date">) */
  static keInputTanggal(tgl) {
    const y = tgl.getFullYear();
    const m = String(tgl.getMonth() + 1).padStart(2, '0');
    const d = String(tgl.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  /** "2026-12-08" -> Date (jam 00:00 waktu lokal) */
  static dariInputTanggal(teks) {
    const cocok = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(teks ?? ''));
    if (!cocok) {
      throw new Error('Tanggal belum diisi dengan benar');
    }
    return new Date(Number(cocok[1]), Number(cocok[2]) - 1, Number(cocok[3]));
  }

  /** Date -> "2026-12" (kunci bulan) */
  static kunciBulan(tgl) {
    return `${tgl.getFullYear()}-${String(tgl.getMonth() + 1).padStart(2, '0')}`;
  }
}
