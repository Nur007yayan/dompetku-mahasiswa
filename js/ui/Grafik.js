/**
 * =====================================================================
 *  Grafik : menggambar grafik donat & batang dengan <canvas>
 * =====================================================================
 *  Digambar sendiri tanpa library, jadi aplikasi tetap jalan offline.
 *  SESI 4 - STATIC: Grafik.donat(...) dan Grafik.batang(...)
 */
class Grafik {
  static #FONT = 'ui-rounded, "SF Pro Rounded", system-ui, -apple-system, "Segoe UI", sans-serif';

  /** Warna tetap untuk setiap kategori pengeluaran */
  static WARNA_KATEGORI = {
    'Makan & Minum': '#F2C14E',
    'Kos / Sewa': '#7B5236',
    'Transportasi': '#5E8C31',
    'Buku & Alat Kuliah': '#B08968',
    'Fotokopi & Print': '#E39B3B',
    'Pulsa & Internet': '#C0583F',
    'Hiburan': '#D9B26F',
    'Kesehatan': '#8FA864',
    'Lainnya': '#CDB9A0',
  };

  static warna(kategori) {
    return Grafik.WARNA_KATEGORI[kategori] || '#CDB9A0';
  }

  /** Menyesuaikan ukuran kanvas dengan layar (tajam di layar Retina) */
  static #siapkan(kanvas) {
    const dpr = window.devicePixelRatio || 1;
    const kotak = kanvas.getBoundingClientRect();
    const w = Math.max(1, kotak.width);
    const h = Math.max(1, kotak.height);
    kanvas.width = Math.round(w * dpr);
    kanvas.height = Math.round(h * dpr);
    const ctx = kanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }

  /** data: [{ label, nilai, warna }] */
  static donat(kanvas, data, teksAtas, teksBawah) {
    const { ctx, w, h } = Grafik.#siapkan(kanvas);
    const total = data.reduce((a, d) => a + d.nilai, 0);
    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(w, h) / 2 - 4;
    const tebal = r * 0.34;

    if (total <= 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, r - tebal / 2, 0, Math.PI * 2);
      ctx.strokeStyle = '#F1E2C2';
      ctx.lineWidth = tebal;
      ctx.stroke();
      Grafik.#teksTengah(ctx, cx, cy, 'Belum ada', 'pengeluaran');
      return;
    }

    let sudut = -Math.PI / 2;
    for (const d of data) {
      const besar = (d.nilai / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, sudut, sudut + besar);
      ctx.arc(cx, cy, r - tebal, sudut + besar, sudut, true);
      ctx.closePath();
      ctx.fillStyle = d.warna;
      ctx.fill();
      if (data.length > 1) {
        ctx.strokeStyle = '#FFFDF8';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      sudut += besar;
    }
    Grafik.#teksTengah(ctx, cx, cy, teksAtas, teksBawah);
  }

  static #teksTengah(ctx, cx, cy, atas, bawah) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#4A3222';
    ctx.font = `800 15px ${Grafik.#FONT}`;
    ctx.fillText(atas, cx, cy - 8);
    ctx.fillStyle = '#B08968';
    ctx.font = `600 11px ${Grafik.#FONT}`;
    ctx.fillText(bawah, cx, cy + 10);
  }

  /** Grafik batang: label[] dan nilai[] sama panjang */
  static batang(kanvas, label, nilai, indeksSorot = -1) {
    const { ctx, w, h } = Grafik.#siapkan(kanvas);
    const kiri = 64, kanan = 8, atas = 12, bawah = 26;
    const lebarArea = w - kiri - kanan;
    const tinggiArea = h - atas - bawah;
    const maks = Grafik.#angkaBulat(Math.max(...nilai, 1));

    // garis bantu + label sumbu Y
    ctx.font = `600 11px ${Grafik.#FONT}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 4; i++) {
      const y = atas + tinggiArea - (tinggiArea * i) / 4;
      ctx.strokeStyle = i === 0 ? '#E8D5AE' : '#F4E8CF';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(kiri, Math.round(y) + 0.5);
      ctx.lineTo(w - kanan, Math.round(y) + 0.5);
      ctx.stroke();
      ctx.fillStyle = '#B08968';
      ctx.fillText(Grafik.#singkat((maks * i) / 4), kiri - 8, y);
    }

    // batang
    const slot = lebarArea / nilai.length;
    const lebarBatang = Math.max(3, Math.min(26, slot * 0.62));
    const loncat = nilai.length > 16 ? Math.ceil(nilai.length / 10) : 1;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    nilai.forEach((v, i) => {
      const x = kiri + slot * i + (slot - lebarBatang) / 2;
      const tinggi = (v / maks) * tinggiArea;
      if (v > 0) {
        ctx.fillStyle = i === indeksSorot ? '#7B5236' : '#F2C14E';
        Grafik.#kotakBulat(ctx, x, atas + tinggiArea - tinggi, lebarBatang, tinggi, Math.min(6, lebarBatang / 2));
      }
      if (i % loncat === 0 || i === indeksSorot) {
        ctx.fillStyle = i === indeksSorot ? '#4A3222' : '#B08968';
        ctx.fillText(label[i], kiri + slot * i + slot / 2, h - bawah + 8);
      }
    });
  }

  static #kotakBulat(ctx, x, y, w, h, r) {
    r = Math.min(r, h);
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
  }

  /** 73.500 -> 80.000 (batas atas sumbu yang rapi) */
  static #angkaBulat(n) {
    const pangkat = Math.pow(10, Math.floor(Math.log10(n)));
    const langkah = [1, 2, 2.5, 5, 10].find((k) => k * pangkat >= n);
    return langkah * pangkat;
  }

  /** 1500000 -> "1,5jt", 25000 -> "25rb" */
  static #singkat(n) {
    if (n >= 1e6) return (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + 'jt';
    if (n >= 1e3) return (n / 1e3).toLocaleString('id-ID', { maximumFractionDigits: 0 }) + 'rb';
    return String(Math.round(n));
  }
}
