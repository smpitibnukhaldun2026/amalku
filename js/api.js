/* api.js — klien API dan lapisan data.
   Baca: tampil seketika dari cache, disegarkan di latar. Baca pada saat yang sama digabung jadi satu panggilan. */
function GalatApi(kode, pesan) { this.code = kode || 'SERVER'; this.message = pesan || 'Terjadi kesalahan.'; }
GalatApi.prototype = Object.create(Error.prototype);
const jeda = (ms) => new Promise((ok) => setTimeout(ok, ms));

/* Sesi hanya di sessionStorage: hilang saat tab ditutup, aman untuk HP yang dipakai bergantian */
const Sesi = {
  s: null,
  buka() { try { this.s = JSON.parse(sessionStorage.getItem('amalku.sesi')); } catch (e) { this.s = null; } },
  simpan(s) { this.s = s; try { sessionStorage.setItem('amalku.sesi', JSON.stringify(s)); } catch (e) { /* mode privat */ } },
  hapus() { this.s = null; Data.kosongkan(); try { sessionStorage.clear(); } catch (e) { /* abaikan */ } },
  get boot() { return this.s ? this.s.boot : null; }
};

const API = {
  async kirim(aksi, payload, tulis) {
    if (!/^https?:\/\//.test(CONFIG.GAS_API_URL)) throw new GalatApi('KONFIGURASI', 'Alamat server belum diisi di js/config.js.');
    const token = Sesi.s ? Sesi.s.token : '';
    for (let coba = 0; ; coba++) {
      let res;
      const ctrl = new AbortController(), batas = setTimeout(() => ctrl.abort(), 45000);
      try {
        const r = await fetch(CONFIG.GAS_API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: aksi, token, payload: payload || {} }), signal: ctrl.signal });
        res = JSON.parse(await r.text());
      } catch (e) {
        if (!tulis && coba < 2) { await jeda(600 * (coba + 1)); continue; }
        throw new GalatApi('JARINGAN', 'Tidak dapat terhubung ke server. Periksa internet lalu coba lagi.');
      } finally { clearTimeout(batas); }
      if (res.ok) return res.data;
      const er = res.error || {};
      if (er.code === 'SERVER_BUSY' && coba < 3) { await jeda(800 * (coba + 1)); continue; }
      this.periksa(er, token);
      throw new GalatApi(er.code, er.message);
    }
  },
  periksa(er, token) {
    if (er.code === 'AUTH_REQUIRED' && Sesi.s && Sesi.s.token === token) { Sesi.hapus(); toast(er.message, true); location.hash = '#/masuk'; }
  }
};

const Data = {
  c: {}, jalan: {}, antre: null, epoch: 0, SEGAR: 30000,
  kunci: (a, p) => a + '|' + JSON.stringify(p || {}),
  lihat(a, p) { const e = this.c[this.kunci(a, p)]; return e && e.d; },
  isi(a, p, d) { this.c[this.kunci(a, p)] = { d, t: Date.now() }; this.simpan(); },
  basi(a, p) { const e = this.c[this.kunci(a, p)]; return !e || Date.now() - e.t > this.SEGAR; },
  /* Setelah tulis: buang data yang terpengaruh. awalan: 'amal.' atau 'rekap.' dst. */
  buang(...awalan) { this.epoch++; Object.keys(this.c).forEach((k) => { if (awalan.some((x) => k.startsWith(x))) delete this.c[k]; }); this.jalan = {}; this.simpan(); },
  /* Data tetap tampil, tetapi disegarkan di latar saat dibuka lagi */
  tuakan(...awalan) { this.epoch++; this.jalan = {}; Object.keys(this.c).forEach((k) => { if (awalan.some((x) => k.startsWith(x))) this.c[k].t = 0; }); },
  kosongkan() { this.c = {}; this.jalan = {}; this.epoch++; },
  ambil(a, p, paksa) {
    const k = this.kunci(a, p);
    if (this.jalan[k]) return this.jalan[k];
    const ep = this.epoch;
    const pr = new Promise((ok, gagal) => {
      if (!this.antre) { this.antre = []; setTimeout(() => this.kuras(), 0); }
      this.antre.push({ a, p: paksa ? { ...p, segar: true } : p || {}, ok, gagal });
    }).then((d) => { if (ep === this.epoch) { delete this.jalan[k]; this.isi(a, p, d); } return d; }, (e) => { delete this.jalan[k]; throw e; });
    this.jalan[k] = pr;
    return pr;
  },
  async kuras() {
    const q = this.antre; this.antre = null;
    for (let i = 0; i < q.length; i += 10) {
      const b = q.slice(i, i + 10);
      if (b.length === 1) { API.kirim(b[0].a, b[0].p).then(b[0].ok, b[0].gagal); continue; }
      const token = Sesi.s && Sesi.s.token;
      API.kirim('batch', { calls: b.map((x) => ({ action: x.a, payload: x.p })) }).then((h) => b.forEach((x, j) => {
        if (h[j].ok) return x.ok(h[j].data);
        API.periksa(h[j].error, token); x.gagal(new GalatApi(h[j].error.code, h[j].error.message));
      }), (e) => b.forEach((x) => x.gagal(e)));
    }
  },
  simpan() { clearTimeout(this.tm); this.tm = setTimeout(() => { if (Sesi.s) try { sessionStorage.setItem('amalku.data', JSON.stringify(Object.fromEntries(Object.entries(this.c).slice(-25)))); } catch (e) { /* penuh */ } }, 500); },
  pulihkan() { try { this.c = JSON.parse(sessionStorage.getItem('amalku.data')) || {}; } catch (e) { this.c = {}; } }
};
