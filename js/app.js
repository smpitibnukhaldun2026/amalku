/* app.js — router, kerangka menu, dan awal aplikasi */
const Router = {
  seq: 0, id: '', q: [],
  baca() { const b = location.hash.replace(/^#\/?/, '').split('/').map((x) => { try { return decodeURIComponent(x); } catch (e) { return ''; } }); return { id: b[0], q: b.slice(1).filter(Boolean) }; },
  awal() { const b = Sesi.boot; return !b ? 'masuk' : b.ganti ? 'ganti-sandi' : b.peran === 'siswa' ? 'beranda' : 'guru'; },
  boleh(h) { const b = Sesi.boot; if (!h) return false; if (h.publik) return !b; if (!b) return false; if (b.ganti) return h === Halaman['ganti-sandi']; if (h.syarat) return h.syarat(b); return !h.peran || h.peran === b.peran || (h.peran === 'admin' && b.admin); },
  async tampil() {
    let { id, q } = this.baca();
    if (id === 'isi' && (!q[0] || q[0] === hariIni())) { id = 'beranda'; q = []; history.replaceState(null, '', '#/beranda'); } // isian hari ini ada di Beranda
    if (!Object.prototype.hasOwnProperty.call(Halaman, id) || !this.boleh(Halaman[id])) { id = this.awal(); q = []; history.replaceState(null, '', '#/' + id); }
    const h = Halaman[id], seq = ++this.seq, pindah = id !== this.id || q.join('/') !== this.q.join('/');
    this.id = id; this.q = q;
    if (pindah && h.masuk) h.masuk(q);
    kerangkaMenu(h);
    const m = h.muat(q), kurang = m.filter(([a, p]) => Data.lihat(a, p) === undefined || (a === 'amal.beranda' && Data.lihat(a, p).hariIni !== hariIni()));
    const seru = () => seq === this.seq;
    if (kurang.length) {
      /* Kerangka hanya muncul bila data belum datang dalam 90 ms */
      const tm = setTimeout(() => { if (seru()) isiLayar(kerangka()); }, pindah ? 90 : 400);
      try { await Promise.all(kurang.map(([a, p]) => Data.ambil(a, p))); } catch (e) {
        clearTimeout(tm); if (seru() && Sesi.boot) isiLayar(kosong(`${esc(e.message)}</p><button class="btn garis" data-a="ulang">Coba lagi</button><p>`)); return;
      }
      clearTimeout(tm);
      if (!seru()) return;
    }
    this.gambar(pindah);
    const latar = m.filter(([a, p]) => !kurang.some((k) => k[0] === a) && Data.basi(a, p) && !Simpan.ada()).concat((h.nanti ? h.nanti(q) : []).filter(([a, p]) => Data.lihat(a, p) === undefined || Data.basi(a, p)));
    latar.forEach(([a, p]) => { const lama = JSON.stringify(Data.lihat(a, p)); Data.ambil(a, p).then((d) => { if (seru() && !Simpan.ada() && JSON.stringify(d) !== lama) this.segarkan(true); }, () => { }); });
  },
  gambar(baru) { isiLayar(Halaman[this.id].gambar(this.q), baru); },
  /* Gambar ulang dari data di memori: posisi gulir, fokus, dan isian yang sedang diketik tetap */
  segarkan(latar) {
    const h = Halaman[this.id], el = document.activeElement;
    /* Pembaruan dari latar tidak boleh menghapus angka atau jam yang sedang diketik */
    if (latar && el && el.dataset.f && /^(number|time)$/.test(el.type)) { if (h.status) h.status(); return; }
    if (!h || !h.muat(this.q).every(([a, p]) => Data.lihat(a, p) !== undefined)) return this.tampil();
    if (h.form && document.activeElement && document.activeElement.closest('form[data-form]')) return;
    const f = document.activeElement, pilih = f && (f.dataset.f ? `[data-f="${f.dataset.f}"]` : f.hasAttribute('data-cari') ? '[data-cari]' : f.dataset.a ? `[data-a="${f.dataset.a}"][data-v="${CSS.escape(f.dataset.v || '')}"]` : null), kursor = f && f.type === 'search' ? f.selectionStart : null, y = scrollY;
    this.gambar(false); scrollTo(0, y);
    const n = pilih && $(pilih, $('#isi')); if (n) { n.focus({ preventScroll: true }); if (kursor !== null) n.setSelectionRange(kursor, kursor); }
  }
};
function isiLayar(html, baru) { const el = $('#isi'); el.innerHTML = html; el.classList.toggle('masuk', !!baru); if (baru) { scrollTo(0, 0); if (Halaman[Router.id].ketik && $('form', el)) Halaman[Router.id].ketik($('form', el)); } }

/* Menu dipasang ulang hanya bila tata letaknya berubah */
let menuKini = '';
function kerangkaMenu(h) {
  const b = Sesi.boot, polos = h.publik || h.polos, guru = b && b.peran === 'guru', id = Router.id, tab = Router.q[0];
  const m = guru && b.pembinaSaja ? [['guru', 'Rekap', 'grafik'], ['guru/kelompok', 'Kelompok BPI', 'orang2'], ['profil', 'Profil', 'orang']] : guru ? [['guru', 'Rekap', 'grafik'], ['guru/siswa', 'Siswa', 'orang2'], ['guru/kelompok', 'Kelompok', 'daftar']].concat(b.admin ? [['admin', 'Admin', 'perisai']] : [], [['profil', 'Profil', 'orang']]) : nav5;
  const kunci = [polos, guru, b && b.nama, b && b.pembinaSaja, b && b.admin].join('|');
  if (kunci !== menuKini) {
    menuKini = kunci;
    $('#app').innerHTML = polos ? '<main id="isi" class="sempit"></main>' : `${guru ? `<aside class="samping"><div class="merek">${logo}<div><b>Amalku</b><small>SMPIT Ibnu Khaldun</small></div></div><nav>${m.filter((x) => x[0] !== 'admin' && x[0] !== 'profil').map(([u, n, i]) => `<a href="#/${u}">${ik(i)}<span>${n}</span></a>`).join('')}${b.admin ? `<small>Admin</small>${MENU_ADMIN.map(([u, n, i]) => `<a href="#/admin/${u}">${ik(i)}<span>${n}</span></a>`).join('')}` : ''}</nav><div class="bawah"><a href="#/profil">${ik('orang')}<span>${esc(b.nama)}</span></a><button data-a="keluar">${ik('keluar')}<span>Keluar</span></button></div></aside>` : ''}
    <div class="utama"><header id="kepala"></header><main id="isi"></main></div><nav class="navbawah" aria-label="Menu utama">${m.map(([u, n, i]) => `<a href="#/${u}" class="${u === 'acc' ? 'fab' : ''}">${u === 'acc' ? `<span>${ik(i)}</span>` : ik(i)}${n}</a>`).join('')}</nav>`;
  }
  if (polos) return;
  $('#kepala').innerHTML = h.kepala ? `<a class="bulat" href="${h.kembali || '#/' + Router.awal()}" aria-label="Kembali">${ik('balik')}</a><b>${h.kepala}</b>` : `${logo}<b class="merek">Amalku</b>`;
  $('.utama').classList.toggle('lebar', !!h.lebar); document.body.classList.toggle('ada-kaki', !!h.kakiTetap);
  const kini = '#/' + (id === 'isi' ? 'beranda' : id === 'ganti-sandi' ? 'profil' : id === 'detail' ? (b.pembinaSaja ? 'guru/kelompok' : 'guru/siswa') : id === 'guru' && tab ? 'guru/' + tab : id), kiniAdm = '#/admin/' + (tab || 'akun');
  document.querySelectorAll('.navbawah a, .samping a').forEach((a) => { const u = a.getAttribute('href'), on = u === kini || (id === 'admin' && u === kiniAdm); a.classList.toggle('aktif', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
}

function mulaiSesi(d) {
  Data.kosongkan(); Sesi.simpan({ token: d.token, boot: d.boot }); menuKini = ''; Router.id = '';
  if (d.beranda) Data.isi('amal.beranda', {}, d.beranda);
  history.replaceState(null, '', '#/' + Router.awal()); if (document.activeElement) document.activeElement.blur(); Router.tampil(); ambilDulu();
}
async function keluar() {
  if (Simpan.ada()) { try { while (Simpan.ada()) await Simpan.kirim(); } catch (e) { if (!await dialog({ judul: 'Tetap keluar?', isi: '<p>Ada isian yang belum terkirim ke server dan akan hilang.</p>', ya: 'Tetap keluar', bahaya: true })) return; Simpan.tunda = {}; } }
  Object.keys(Draf).forEach((k) => delete Draf[k]); Object.assign(F, { ta: '', semester: '', pekan: '', kelas: '', kelompok: '', cari: '' }); Sesi.hapus(); menuKini = ''; location.hash = '#/masuk'; Router.tampil();
}

/* Ambil lebih dulu data menu lain saat senggang, supaya perpindahan menu terasa instan */
function ambilDulu() {
  const b = Sesi.boot; if (!b || b.ganti) return;
  const d = b.peran === 'siswa' ? [['amal.beranda', {}], ['amal.pekan', { pekan: senin(hariIni()) }], ['amal.bulan', { bulan: hariIni().slice(0, 7) }]] : [...Halaman.guru.muat([])].concat(b.admin ? [['admin.pengguna', {}], ['admin.kelompok', {}], ['admin.akun', {}], ['admin.motivasi', {}], ['admin.master', {}]] : []);
  (window.requestIdleCallback || ((f) => setTimeout(f, 300)))(() => d.forEach(([a, p]) => { if (Data.lihat(a, p) === undefined) Data.ambil(a, p).catch(() => { }); }));
}
/* Kursor atau jari mendekati menu: mulai ambil data sebelum diklik */
['pointerover', 'touchstart'].forEach((ev) => document.addEventListener(ev, (e) => {
  const a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a || !Sesi.boot) return;
  const [id, ...q] = a.getAttribute('href').slice(2).split('/').map(decodeURIComponent), h = Halaman[id];
  if (h && Router.boleh(h)) h.muat(q).forEach(([x, p]) => { if (Data.lihat(x, p) === undefined) Data.ambil(x, p).catch(() => { }); });
}, { passive: true }));

document.addEventListener('click', (e) => {
  const mata = e.target.closest('[data-mata]');
  if (mata) { const i = mata.parentNode.querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; mata.classList.toggle('aktif', i.type === 'text'); return; }
  const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
  const a = el.dataset.a, h = Halaman[Router.id];
  if (a === 'keluar') return void keluar();
  if (a === 'pasang') return void pasangAplikasi();
  if (a === 'ulang') return void Router.tampil();
  if (h.aksi && h.aksi[a]) h.aksi[a].call(h, el.dataset.v, Router.q, el);
});
document.addEventListener('change', (e) => { const h = Halaman[Router.id]; if ((e.target.dataset.f || e.target.dataset.pembina) && h.masukan) h.masukan(e.target, Router.q); });
let tmCari;
document.addEventListener('input', (e) => {
  const h = Halaman[Router.id];
  if (e.target.hasAttribute('data-cari')) { clearTimeout(tmCari); tmCari = setTimeout(() => h.cari(e.target.value), 120); } else if (h.ketik && e.target.form) h.ketik(e.target.form);
});
document.addEventListener('submit', async (e) => {
  const f = e.target.closest('form[data-form]'); if (!f) return;
  e.preventDefault();
  const b = $('.btn:not([type=button])', f), g = $('.galat', f); g.textContent = ''; sibuk(b, true);
  try { await Halaman[Router.id].form[f.dataset.form](Object.fromEntries(new FormData(f))); } catch (er) { g.textContent = er.message; }
  if (b.isConnected) sibuk(b, false);
});
window.addEventListener('hashchange', () => Router.tampil());
document.addEventListener('visibilitychange', () => { if (!document.hidden && Sesi.boot && !Simpan.ada()) Router.tampil(); });

/* ---------- Awal ---------- */
(async function mulai() {
  Sesi.buka(); if (Sesi.s) Data.pulihkan();
  const q = new URLSearchParams(location.search), kode = q.get('sso_kode');
  if (kode) {
    let w = null; try { w = JSON.parse(localStorage.getItem('amalku.sso')); localStorage.removeItem('amalku.sso'); } catch (e) { /* abaikan */ }
    history.replaceState(null, '', location.pathname); Sesi.hapus(); kerangkaMenu(Halaman.masuk);
    $('#isi').innerHTML = `<div class="tengah">${logo}<h1>Memeriksa akun guru…</h1></div>`;
    try {
      if (!w || w.s !== q.get('sso_state') || Date.now() - w.t > 900000) throw new GalatApi('', 'Login guru kedaluwarsa. Silakan coba lagi.');
      return mulaiSesi(await API.kirim('auth.sso', { kode }, true));
    } catch (e) { toast(e.message, true); }
  }
  Router.tampil();
  if (Sesi.s) {
    ambilDulu();
    API.kirim('auth.boot').then((b) => { if (Sesi.s && JSON.stringify(b) !== JSON.stringify(Sesi.boot)) { Sesi.simpan({ token: Sesi.s.token, boot: b }); menuKini = ''; Router.tampil(); } }, () => { });
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
})();
