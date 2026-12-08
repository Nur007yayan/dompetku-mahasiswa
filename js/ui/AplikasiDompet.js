/**
 * =====================================================================
 *  AplikasiDompet : pengendali tampilan (UI)
 * =====================================================================
 *  Menghubungkan halaman HTML dengan objek-objek model.
 *  Class ini tidak menghitung apa pun sendiri; semua perhitungan diminta
 *  ke objek DompetMahasiswa (pemisahan tampilan dan logika).
 */
class AplikasiDompet {
  #dompet = null;              // objek DompetMahasiswa
  #halaman = 'dashboard';
  #jenisForm = 'Pengeluaran';
  #idEdit = null;              // null = tambah baru, angka = sedang edit
  #jawabKonfirmasi = null;     // fungsi resolve untuk modal konfirmasi

  static #JUDUL = {
    dashboard: ['Dashboard', 'Ringkasan uang sakumu bulan ini'],
    transaksi: ['Transaksi', 'Semua catatan pemasukan dan pengeluaran'],
    laporan: ['Laporan', 'Lihat ke mana saja uangmu pergi'],
    profil: ['Profil', 'Atur data diri dan batas pengeluaran'],
  };

  // ============================== mulai ==============================
  mulai() {
    this.#isiPilihanSemester();
    this.#pasangEvent();
    this.#dompet = Penyimpanan.muat();
    if (this.#dompet) {
      this.#tampilkanAplikasi();
    } else {
      AplikasiDompet.#el('#onboarding').hidden = false;
    }
  }

  // =========================== helper kecil ===========================
  static #el(selector) {
    return document.querySelector(selector);
  }

  /** Mencegah teks dari pengguna dibaca sebagai HTML */
  static #aman(teks) {
    return String(teks).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  static #kini() {
    const d = new Date();
    return { tahun: d.getFullYear(), bulan: d.getMonth(), hari: d.getDate(), tanggal: d };
  }

  #simpan() {
    if (!Penyimpanan.simpan(this.#dompet)) {
      this.#toast('Data tidak bisa disimpan di browser ini', true);
    }
  }

  #toast(pesan, peringatan = false) {
    const t = document.createElement('div');
    t.className = 'toast' + (peringatan ? ' peringatan' : '');
    t.textContent = pesan;
    const wadah = AplikasiDompet.#el('#toast-wadah');
    wadah.appendChild(t);
    while (wadah.children.length > 3) wadah.firstElementChild.remove();
    setTimeout(() => t.remove(), 3200);
  }

  #konfirmasi(judul, pesan, teksYa = 'Ya') {
    AplikasiDompet.#el('#konfirmasi-judul').textContent = judul;
    AplikasiDompet.#el('#konfirmasi-pesan').textContent = pesan;
    AplikasiDompet.#el('#konfirmasi-ya').textContent = teksYa;
    AplikasiDompet.#el('#modal-konfirmasi').hidden = false;
    return new Promise((resolve) => { this.#jawabKonfirmasi = resolve; });
  }

  #tutupKonfirmasi(jawaban) {
    AplikasiDompet.#el('#modal-konfirmasi').hidden = true;
    if (this.#jawabKonfirmasi) this.#jawabKonfirmasi(jawaban);
    this.#jawabKonfirmasi = null;
  }

  #isiPilihanSemester() {
    const opsi = Array.from({ length: 14 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('');
    document.querySelectorAll('select[name=semester]').forEach((s) => { s.innerHTML = opsi; });
    AplikasiDompet.#el('#form-onboarding select[name=semester]').value = '3';
  }

  // ============================== event ==============================
  #pasangEvent() {
    // format otomatis titik ribuan pada input rupiah
    document.querySelectorAll('[data-rupiah]').forEach((input) => {
      input.addEventListener('input', () => {
        const angka = input.value.replace(/[^0-9]/g, '');
        input.value = angka ? Formatter.angka(Number(angka)) : '';
      });
    });

    AplikasiDompet.#el('#form-onboarding').addEventListener('submit', (e) => {
      e.preventDefault();
      this.#prosesOnboarding(e.target);
    });

    document.querySelectorAll('.menu-item').forEach((b) =>
      b.addEventListener('click', () => this.#bukaHalaman(b.dataset.halaman)));
    document.querySelectorAll('[data-buka]').forEach((b) =>
      b.addEventListener('click', () => this.#bukaHalaman(b.dataset.buka)));

    AplikasiDompet.#el('#btn-tambah').addEventListener('click', () => this.#bukaModalTransaksi());

    // modal transaksi
    AplikasiDompet.#el('#segmen-jenis').addEventListener('click', (e) => {
      const tombol = e.target.closest('button[data-jenis]');
      if (tombol && this.#idEdit === null) this.#aturJenisForm(tombol.dataset.jenis, true);
    });
    AplikasiDompet.#el('#form-transaksi').addEventListener('submit', (e) => {
      e.preventDefault();
      this.#simpanTransaksi(e.target);
    });
    AplikasiDompet.#el('#modal-transaksi [data-tutup]').addEventListener('click', () => this.#tutupModalTransaksi());
    AplikasiDompet.#el('#modal-transaksi').addEventListener('click', (e) => {
      if (e.target.id === 'modal-transaksi') this.#tutupModalTransaksi();
    });

    // modal konfirmasi
    AplikasiDompet.#el('#konfirmasi-ya').addEventListener('click', () => this.#tutupKonfirmasi(true));
    AplikasiDompet.#el('#konfirmasi-batal').addEventListener('click', () => this.#tutupKonfirmasi(false));

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (!AplikasiDompet.#el('#modal-konfirmasi').hidden) this.#tutupKonfirmasi(false);
      else if (!AplikasiDompet.#el('#modal-transaksi').hidden) this.#tutupModalTransaksi();
    });

    // halaman transaksi: cari & filter
    ['#t-cari', '#t-jenis', '#t-bulan'].forEach((s) =>
      AplikasiDompet.#el(s).addEventListener('input', () => this.#renderTransaksi()));
    AplikasiDompet.#el('#t-isi').addEventListener('click', (e) => {
      const tombol = e.target.closest('button[data-aksi]');
      if (!tombol) return;
      const id = Number(tombol.dataset.id);
      if (tombol.dataset.aksi === 'edit') this.#bukaModalTransaksi(id);
      else this.#hapusTransaksi(id);
    });

    AplikasiDompet.#el('#l-bulan').addEventListener('input', () => this.#renderLaporan());

    // profil
    AplikasiDompet.#el('#form-profil').addEventListener('submit', (e) => {
      e.preventDefault();
      this.#simpanProfil(e.target);
    });
    AplikasiDompet.#el('#btn-contoh').addEventListener('click', () => this.#isiDataContoh());
    AplikasiDompet.#el('#btn-reset').addEventListener('click', () => this.#resetData());

    window.addEventListener('resize', () => this.#renderGrafikHalaman());
  }

  // ============================ onboarding ============================
  #prosesOnboarding(form) {
    const error = form.querySelector('[data-error]');
    try {
      const f = new FormData(form);
      // SESI 2: membuat objek dengan "new"
      const mahasiswa = new Mahasiswa(f.get('nama'), f.get('nim'), f.get('prodi'), Number(f.get('semester')));
      const uangSaku = Formatter.parseNominal(f.get('uangSaku'));
      const dompet = new DompetMahasiswa(mahasiswa, Formatter.parseNominal(f.get('batas')));
      dompet.tambahTransaksi(new Pemasukan('Uang Saku', uangSaku, 'Uang saku awal', new Date(), true));
      this.#dompet = dompet;
      this.#simpan();
      AplikasiDompet.#el('#onboarding').hidden = true;
      this.#tampilkanAplikasi();
      this.#toast(`Halo ${mahasiswa.nama}, dompetmu siap dipakai!`);
    } catch (err) {
      error.textContent = err.message;
    }
  }

  #tampilkanAplikasi() {
    AplikasiDompet.#el('#app').hidden = false;
    this.#renderSidebar();
    this.#bukaHalaman('dashboard');
  }

  // ============================== navigasi ==============================
  #bukaHalaman(nama) {
    this.#halaman = nama;
    document.querySelectorAll('.menu-item').forEach((b) => b.classList.toggle('aktif', b.dataset.halaman === nama));
    document.querySelectorAll('.halaman').forEach((h) => { h.hidden = h.id !== `halaman-${nama}`; });
    const [judul, sub] = AplikasiDompet.#JUDUL[nama];
    AplikasiDompet.#el('#judul-halaman').textContent = judul;
    AplikasiDompet.#el('#sub-halaman').textContent = sub;
    this.#renderHalaman();
  }

  #renderHalaman() {
    this.#renderSidebar();
    if (this.#halaman === 'dashboard') this.#renderDashboard();
    else if (this.#halaman === 'transaksi') this.#renderTransaksi(true);
    else if (this.#halaman === 'laporan') this.#renderLaporan(true);
    else if (this.#halaman === 'profil') this.#renderProfil();
  }

  #renderGrafikHalaman() {
    if (!this.#dompet) return;
    if (this.#halaman === 'dashboard') this.#renderDashboard();
    else if (this.#halaman === 'laporan') this.#renderLaporan();
  }

  #renderSidebar() {
    const m = this.#dompet.pemilik;
    AplikasiDompet.#el('#sidebar-avatar').textContent = m.inisial;
    AplikasiDompet.#el('#sidebar-nama').textContent = m.nama;
    AplikasiDompet.#el('#sidebar-nim').textContent = m.nim;
  }

  // ============================== dashboard ==============================
  #renderDashboard() {
    const d = this.#dompet;
    const { tahun, bulan, hari, tanggal } = AplikasiDompet.#kini();
    const sisaHari = new Date(tahun, bulan + 1, 0).getDate() - hari + 1;

    AplikasiDompet.#el('#sub-halaman').textContent = d.pemilik.perkenalan(); // SESI 5: method override

    const saldo = d.saldo;
    const elSaldo = AplikasiDompet.#el('#d-saldo');
    elSaldo.textContent = Formatter.rupiah(saldo);
    elSaldo.classList.toggle('teks-merah', saldo < 0);
    AplikasiDompet.#el('#d-jatah').textContent =
      `Jatah harian ${Formatter.rupiah(d.hitungJatahHarian(sisaHari))} untuk ${sisaHari} hari lagi`;

    const bulanIni = d.transaksiBulan(tahun, bulan);
    AplikasiDompet.#el('#d-masuk').textContent = Formatter.rupiah(d.totalPemasukan(tahun, bulan));
    AplikasiDompet.#el('#d-masuk-sub').textContent = `${bulanIni.filter((t) => t instanceof Pemasukan).length} transaksi masuk`;
    AplikasiDompet.#el('#d-keluar').textContent = Formatter.rupiah(d.totalPengeluaran(tahun, bulan));
    AplikasiDompet.#el('#d-keluar-sub').textContent = `${bulanIni.filter((t) => t instanceof Pengeluaran).length} transaksi keluar`;

    const persen = d.persenPemakaian(tahun, bulan);
    const lewat = d.melebihiBatas(tahun, bulan);
    AplikasiDompet.#el('#d-persen').textContent = `${Math.round(persen)}% terpakai`;
    const bar = AplikasiDompet.#el('#d-bar');
    bar.style.width = `${Math.min(100, persen)}%`;
    bar.style.background = lewat ? 'var(--merah)' : persen >= 80 ? 'var(--coklat-muda)' : 'var(--kuning)';
    AplikasiDompet.#el('#d-batas-sub').textContent = `dari batas ${Formatter.rupiah(d.batasBulanan)}`;

    const banner = AplikasiDompet.#el('#banner-batas');
    banner.hidden = !lewat;
    if (lewat) {
      banner.textContent = `Pengeluaran bulan ini sudah melewati batas sebesar ${Formatter.rupiah(d.totalPengeluaran(tahun, bulan) - d.batasBulanan)}. Yuk, rem dulu belanja keinginan.`;
    }

    // transaksi terbaru
    const terbaru = this.#urutkan([...d.daftarTransaksi]).slice(0, 5);
    AplikasiDompet.#el('#d-terbaru').innerHTML = terbaru.length
      ? terbaru.map((t) => this.#itemDaftar(t)).join('')
      : '<li class="daftar-kosong">Belum ada transaksi. Klik "Catat transaksi" untuk mulai.</li>';

    AplikasiDompet.#el('#d-bulan').textContent = Formatter.bulan(tanggal);
    this.#gambarDonat('#d-donat', '#d-legenda', d.pengeluaranPerKategori(tahun, bulan));
  }

  #itemDaftar(t) {
    const masuk = t instanceof Pemasukan;
    const aman = AplikasiDompet.#aman;
    const judul = t.keterangan !== '-' ? t.keterangan : t.kategori;
    return `<li>
      <div class="ikon-jenis ${masuk ? 'masuk' : 'keluar'}">${masuk ? '+' : '−'}</div>
      <div class="isi-transaksi"><b>${aman(judul)}</b><small>${aman(t.kategori)} · ${Formatter.tanggal(t.tanggal)}</small></div>
      <span class="nominal ${masuk ? 'teks-hijau' : 'teks-merah'}">${masuk ? '+' : '−'} ${Formatter.rupiah(t.nominal)}</span>
    </li>`;
  }

  #urutkan(daftar) {
    return daftar.sort((a, b) => b.tanggal - a.tanggal || b.id - a.id);
  }

  #gambarDonat(selKanvas, selLegenda, peta) {
    const data = [...peta.entries()].map(([label, nilai]) => ({ label, nilai, warna: Grafik.warna(label) }));
    const total = data.reduce((a, x) => a + x.nilai, 0);
    const teksTotal = total >= 1e6
      ? (total / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt'
      : Formatter.angka(Math.round(total / 1000)) + ' rb';
    Grafik.donat(AplikasiDompet.#el(selKanvas), data, total ? teksTotal : '', 'total keluar');
    AplikasiDompet.#el(selLegenda).innerHTML = data.length
      ? data.map((x) => `<li><i class="titik" style="background:${x.warna}"></i><span>${AplikasiDompet.#aman(x.label)}</span><b>${Math.round((x.nilai / total) * 100)}%</b></li>`).join('')
      : '<li class="teks-redup">Belum ada pengeluaran bulan ini.</li>';
  }

  // ============================== transaksi ==============================
  #isiPilihanBulan(select, denganSemua) {
    const nilaiLama = select.value;
    const kini = AplikasiDompet.#kini();
    const peta = new Map(this.#dompet.daftarBulan().map((d) => [Formatter.kunciBulan(d), d]));
    peta.set(Formatter.kunciBulan(kini.tanggal), new Date(kini.tahun, kini.bulan, 1));
    const daftar = [...peta.entries()].sort((a, b) => b[1] - a[1]);
    select.innerHTML = (denganSemua ? '<option value="semua">Semua bulan</option>' : '') +
      daftar.map(([k, d]) => `<option value="${k}">${Formatter.bulan(d)}</option>`).join('');
    if ([...select.options].some((o) => o.value === nilaiLama)) select.value = nilaiLama;
  }

  #renderTransaksi(isiUlangBulan = false) {
    if (isiUlangBulan) this.#isiPilihanBulan(AplikasiDompet.#el('#t-bulan'), true);
    const cari = AplikasiDompet.#el('#t-cari').value.trim().toLowerCase();
    const jenis = AplikasiDompet.#el('#t-jenis').value;
    const bulan = AplikasiDompet.#el('#t-bulan').value;

    const hasil = this.#urutkan(this.#dompet.daftarTransaksi.filter((t) =>
      (jenis === 'Semua' || t.jenis === jenis) &&
      (bulan === 'semua' || Formatter.kunciBulan(t.tanggal) === bulan) &&
      (cari === '' || `${t.keterangan} ${t.kategori}`.toLowerCase().includes(cari))
    ));

    const aman = AplikasiDompet.#aman;
    AplikasiDompet.#el('#t-isi').innerHTML = hasil.map((t) => {
      const masuk = t instanceof Pemasukan;
      const lembut = t.status === 'Keinginan' || t.status === 'Insidental';
      return `<tr>
        <td>${Formatter.tanggal(t.tanggal)}</td>
        <td><b>${aman(t.keterangan !== '-' ? t.keterangan : t.kategori)}</b><small>${aman(t.kategori)}</small></td>
        <td><span class="lencana ${masuk ? 'masuk' : 'keluar'}">${t.jenis}</span></td>
        <td class="${lembut ? 'status-lembut' : ''}">${t.status}</td>
        <td class="kanan nominal ${masuk ? 'teks-hijau' : 'teks-merah'}">${masuk ? '+' : '−'} ${Formatter.rupiah(t.nominal)}</td>
        <td class="kanan"><span class="aksi-baris">
          <button class="ikon-btn" title="Ubah" data-aksi="edit" data-id="${t.id}"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4z"/></svg></button>
          <button class="ikon-btn hapus" title="Hapus" data-aksi="hapus" data-id="${t.id}"><svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button>
        </span></td>
      </tr>`;
    }).join('');

    AplikasiDompet.#el('#t-kosong').hidden = hasil.length > 0;
    const masuk = hasil.filter((t) => t instanceof Pemasukan).reduce((a, t) => a + t.nominal, 0);
    const keluar = hasil.filter((t) => t instanceof Pengeluaran).reduce((a, t) => a + t.nominal, 0);
    AplikasiDompet.#el('#t-ringkas').textContent = hasil.length
      ? `${hasil.length} transaksi · masuk ${Formatter.rupiah(masuk)} · keluar ${Formatter.rupiah(keluar)}`
      : '';
  }

  // =========================== modal transaksi ===========================
  #aturJenisForm(jenis, aturCentangDefault) {
    this.#jenisForm = jenis;
    const form = AplikasiDompet.#el('#form-transaksi');
    document.querySelectorAll('#segmen-jenis button').forEach((b) => b.classList.toggle('aktif', b.dataset.jenis === jenis));
    // SESI 4: KATEGORI adalah atribut static milik class Pemasukan / Pengeluaran
    const daftar = jenis === 'Pemasukan' ? Pemasukan.KATEGORI : Pengeluaran.KATEGORI;
    form.kategori.innerHTML = daftar.map((k) => `<option>${k}</option>`).join('');
    AplikasiDompet.#el('#label-khusus').textContent = jenis === 'Pemasukan'
      ? 'Pemasukan rutin (setiap bulan)'
      : 'Kebutuhan pokok (bukan keinginan)';
    if (aturCentangDefault) form.khusus.checked = jenis === 'Pengeluaran';
  }

  #bukaModalTransaksi(id = null) {
    const form = AplikasiDompet.#el('#form-transaksi');
    form.reset();
    form.querySelector('[data-error]').textContent = '';
    this.#idEdit = id;
    AplikasiDompet.#el('#segmen-jenis').classList.toggle('terkunci', id !== null);

    if (id === null) {
      AplikasiDompet.#el('#modal-judul').textContent = 'Catat transaksi';
      this.#aturJenisForm('Pengeluaran', true);
      form.tanggal.value = Formatter.keInputTanggal(new Date());
    } else {
      const t = this.#dompet.cariTransaksi(id);
      AplikasiDompet.#el('#modal-judul').textContent = `Ubah ${t.jenis.toLowerCase()} #${t.id}`;
      this.#aturJenisForm(t.jenis, false);
      form.nominal.value = Formatter.angka(t.nominal);
      if (!t.constructor.KATEGORI.includes(t.kategori)) {
        form.kategori.insertAdjacentHTML('beforeend', `<option>${AplikasiDompet.#aman(t.kategori)}</option>`);
      }
      form.kategori.value = t.kategori;
      form.tanggal.value = Formatter.keInputTanggal(t.tanggal);
      form.keterangan.value = t.keterangan === '-' ? '' : t.keterangan;
      form.khusus.checked = t instanceof Pemasukan ? t.rutin : t.kebutuhanPokok;
    }
    AplikasiDompet.#el('#modal-transaksi').hidden = false;
    setTimeout(() => form.nominal.focus(), 50);
  }

  #tutupModalTransaksi() {
    AplikasiDompet.#el('#modal-transaksi').hidden = true;
    this.#idEdit = null;
  }

  async #simpanTransaksi(form) {
    const error = form.querySelector('[data-error]');
    error.textContent = '';
    const d = this.#dompet;
    const { tahun, bulan } = AplikasiDompet.#kini();
    try {
      const data = {
        nominal: Formatter.parseNominal(form.nominal.value),
        tanggal: Formatter.dariInputTanggal(form.tanggal.value),
        kategori: form.kategori.value,
        keterangan: form.keterangan.value,
        khusus: form.khusus.checked,
      };
      const sudahLewat = d.melebihiBatas(tahun, bulan);

      if (this.#idEdit !== null) {
        d.ubahTransaksi(this.#idEdit, data);
        this.#toast('Transaksi berhasil diubah');
      } else {
        if (this.#jenisForm === 'Pengeluaran' && data.nominal > d.saldo) {
          AplikasiDompet.#el('#modal-transaksi').hidden = true;
          const lanjut = await this.#konfirmasi('Saldo tidak cukup',
            `Saldomu tinggal ${Formatter.rupiah(d.saldo)}. Tetap catat pengeluaran ${Formatter.rupiah(data.nominal)}?`,
            'Tetap catat');
          if (!lanjut) {
            AplikasiDompet.#el('#modal-transaksi').hidden = false;
            return;
          }
        }
        // SESI 5: variabel bisa berisi objek Pemasukan atau Pengeluaran (anak Transaksi)
        const transaksi = this.#jenisForm === 'Pemasukan'
          ? new Pemasukan(data.kategori, data.nominal, data.keterangan, data.tanggal, data.khusus)
          : new Pengeluaran(data.kategori, data.nominal, data.keterangan, data.tanggal, data.khusus);
        d.tambahTransaksi(transaksi); // SESI 4: passing objek sebagai parameter
        this.#toast(`${transaksi.jenis} ${Formatter.rupiah(transaksi.nominal)} tercatat`);
      }

      this.#simpan();
      this.#tutupModalTransaksi();
      this.#renderHalaman();
      if (!sudahLewat && d.melebihiBatas(tahun, bulan)) {
        this.#toast(`Pengeluaran bulan ini melewati batas ${Formatter.rupiah(d.batasBulanan)}!`, true);
      }
    } catch (err) {
      AplikasiDompet.#el('#modal-transaksi').hidden = false;
      error.textContent = err.message; // pesan dari validasi setter (enkapsulasi)
    }
  }

  async #hapusTransaksi(id) {
    const t = this.#dompet.cariTransaksi(id);
    if (!t) return;
    const ya = await this.#konfirmasi('Hapus transaksi?',
      `${t.jenis} "${t.keterangan !== '-' ? t.keterangan : t.kategori}" sebesar ${Formatter.rupiah(t.nominal)} akan dihapus.`, 'Hapus');
    if (!ya) return;
    this.#dompet.hapusTransaksi(id); // SESI 4: passing primitif (number)
    this.#simpan();
    this.#renderHalaman();
    this.#toast('Transaksi dihapus');
  }

  // ============================== laporan ==============================
  #renderLaporan(isiUlangBulan = false) {
    const select = AplikasiDompet.#el('#l-bulan');
    if (isiUlangBulan || select.options.length === 0) this.#isiPilihanBulan(select, false);
    const [tahun, bulanKe] = select.value.split('-').map(Number);
    const bulan = bulanKe - 1;
    const d = this.#dompet;

    const masuk = d.totalPemasukan(tahun, bulan);
    const keluar = d.totalPengeluaran(tahun, bulan);
    AplikasiDompet.#el('#l-masuk').textContent = Formatter.rupiah(masuk);
    AplikasiDompet.#el('#l-keluar').textContent = Formatter.rupiah(keluar);
    const elSelisih = AplikasiDompet.#el('#l-selisih');
    elSelisih.textContent = Formatter.rupiah(masuk - keluar);
    elSelisih.className = masuk - keluar < 0 ? 'teks-merah' : 'teks-hijau';

    const perHari = d.pengeluaranPerHari(tahun, bulan);
    const kini = AplikasiDompet.#kini();
    const sorot = kini.tahun === tahun && kini.bulan === bulan ? kini.hari - 1 : -1;
    const hariBerjalan = sorot >= 0 ? kini.hari : perHari.length;
    AplikasiDompet.#el('#l-rata').textContent = `rata-rata ${Formatter.rupiah(keluar / hariBerjalan)} / hari`;
    Grafik.batang(AplikasiDompet.#el('#l-batang'), perHari.map((_, i) => String(i + 1)), perHari, sorot);

    this.#gambarDonat('#l-donat', '#l-legenda', d.pengeluaranPerKategori(tahun, bulan));

    const ingin = d.totalKeinginan(tahun, bulan);
    const butuh = keluar - ingin;
    const pButuh = keluar ? (butuh / keluar) * 100 : 0;
    AplikasiDompet.#el('#l-split-butuh').style.width = `${pButuh}%`;
    AplikasiDompet.#el('#l-split-ingin').style.width = `${keluar ? 100 - pButuh : 0}%`;
    AplikasiDompet.#el('#l-butuh').textContent = Formatter.rupiah(butuh);
    AplikasiDompet.#el('#l-ingin').textContent = Formatter.rupiah(ingin);

    const pIngin = keluar ? Math.round((ingin / keluar) * 100) : 0;
    let tips = 'Belum ada pengeluaran di bulan ini.';
    if (keluar > 0 && pIngin > 30) tips = `${pIngin}% pengeluaranmu untuk keinginan. Coba tahan sebagian supaya jatah harian lebih longgar.`;
    else if (keluar > 0) tips = `Mantap! Hanya ${pIngin}% pengeluaran untuk keinginan. Pertahankan kebiasaan ini.`;
    AplikasiDompet.#el('#l-tips').textContent = tips;
  }

  // ============================== profil ==============================
  #renderProfil() {
    const m = this.#dompet.pemilik;
    const form = AplikasiDompet.#el('#form-profil');
    form.nama.value = m.nama;
    form.nim.value = m.nim;
    form.prodi.value = m.prodi;
    form.semester.value = String(m.semester);
    form.batas.value = Formatter.angka(this.#dompet.batasBulanan);
    form.querySelector('[data-error]').textContent = '';

    const daftar = this.#dompet.daftarTransaksi;
    AplikasiDompet.#el('#p-jumlah').textContent = daftar.length;
    const pertama = daftar.length ? new Date(Math.min(...daftar.map((t) => t.tanggal.getTime()))) : null;
    AplikasiDompet.#el('#p-pertama').textContent = pertama ? Formatter.tanggal(pertama) : '-';
  }

  #simpanProfil(form) {
    const error = form.querySelector('[data-error]');
    const m = this.#dompet.pemilik;
    const cadangan = m.keJSON();
    const batasLama = this.#dompet.batasBulanan;
    try {
      const batas = Formatter.parseNominal(form.batas.value);
      m.nama = form.nama.value;            // setter tervalidasi
      m.nim = form.nim.value;
      m.prodi = form.prodi.value;
      m.semester = Number(form.semester.value);
      this.#dompet.batasBulanan = batas;
      this.#simpan();
      this.#renderHalaman();
      this.#toast('Profil tersimpan');
    } catch (err) {
      // kembalikan data lama bila ada yang tidak valid
      m.nama = cadangan.nama; m.nim = cadangan.nim; m.prodi = cadangan.prodi; m.semester = cadangan.semester;
      this.#dompet.batasBulanan = batasLama;
      error.textContent = err.message;
    }
  }

  #isiDataContoh() {
    const { tahun, bulan, hari } = AplikasiDompet.#kini();
    const tgl = (h) => new Date(tahun, bulan, Math.max(1, Math.min(h, hari)));
    const contoh = [
      new Pemasukan('Beasiswa', 750000, 'Beasiswa PPA', tgl(1), true),
      new Pengeluaran('Kos / Sewa', 600000, 'Bayar kos bulan ini', tgl(1), true),
      new Pengeluaran('Buku & Alat Kuliah', 85000, 'Buku Pemrograman Java', tgl(2), true),
      new Pengeluaran('Transportasi', 20000, 'Bensin motor', tgl(3), true),
      new Pengeluaran('Pulsa & Internet', 55000, 'Kuota 25 GB', tgl(4), true),
      new Pengeluaran('Makan & Minum', 18000, 'Nasi ayam kantin', tgl(hari - 1), true),
      new Pengeluaran('Hiburan', 45000, 'Nonton bareng teman', tgl(hari - 1), false),
      new Pengeluaran('Fotokopi & Print', 12500, 'Print laporan PBO', tgl(hari), true),
      new Pengeluaran('Makan & Minum', 22000, 'Kopi susu & roti', tgl(hari), false),
      new Pemasukan('Freelance', 200000, 'Desain poster himpunan', tgl(hari), false),
    ];
    contoh.forEach((t) => this.#dompet.tambahTransaksi(t));
    this.#simpan();
    this.#renderHalaman();
    this.#toast(`${contoh.length} transaksi contoh ditambahkan`);
  }

  async #resetData() {
    const ya = await this.#konfirmasi('Hapus semua data?',
      'Profil dan semua transaksi akan dihapus dari browser ini. Tindakan ini tidak bisa dibatalkan.', 'Hapus semua');
    if (!ya) return;
    Penyimpanan.hapus();
    location.reload();
  }
}
