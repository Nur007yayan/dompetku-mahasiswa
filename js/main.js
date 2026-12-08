/**
 * Titik awal aplikasi DompetKu Mahasiswa.
 * Setelah halaman selesai dimuat, satu objek AplikasiDompet dibuat lalu dijalankan.
 */
document.addEventListener('DOMContentLoaded', () => {
  const aplikasi = new AplikasiDompet();
  aplikasi.mulai();
});
