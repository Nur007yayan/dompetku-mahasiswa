# DompetKu Mahasiswa

Aplikasi web pencatat uang saku mahasiswa: pemasukan, pengeluaran, saldo, jatah harian, batas bulanan, dan laporan grafik.
Tugas mata kuliah **Pemrograman Berorientasi Objek**, dibuat dengan HTML, CSS, dan JavaScript (class OOP).

## Cara menjalankan

Tidak perlu instal apa pun. Klik dua kali **`index.html`**, aplikasi terbuka di Safari, Chrome, atau Edge.
Data tersimpan otomatis di browser (localStorage).

## Fitur

- Profil mahasiswa dan uang saku awal
- Dashboard: saldo, jatah harian, pemasukan/pengeluaran bulan ini, batas bulanan
- Catat, ubah, hapus transaksi; cari dan filter per jenis/bulan
- Laporan: grafik pengeluaran harian, per kategori, kebutuhan vs keinginan
- Peringatan saat saldo tidak cukup atau pengeluaran melewati batas

## Penerapan materi PBO

| Sesi | Materi | Lokasi |
|---|---|---|
| 1 | OOP vs prosedural | komentar di `DompetMahasiswa` → `get saldo()` |
| 2 | Class & object | `js/model/*`, objek dibuat di `AplikasiDompet` |
| 3 | Constructor, tipe data, pembatasan akses | `Transaksi`, `Mahasiswa` (`#private`, `_protected`, getter/setter) |
| 4 | Passing parameter, life cycle, static | `DompetMahasiswa.tambahTransaksi()`, `LifeCycleLogger`, `static` di `Transaksi`, `Formatter` |
| 5 | Pewarisan | `Mahasiswa extends Orang`, `Pemasukan`/`Pengeluaran extends Transaksi` |

## Struktur

```
index.html
css/style.css
js/model/   Orang, Mahasiswa, Transaksi, Pemasukan, Pengeluaran, DompetMahasiswa
js/util/    Formatter, LifeCycleLogger, Penyimpanan
js/ui/      Grafik, AplikasiDompet
js/main.js
```
