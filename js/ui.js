/* ui.js — ikon, format tanggal, dan komponen tampilan */
const Halaman = {};
const $ = (s, r) => (r || document).querySelector(s);
const esc = (s) => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const GAMBAR = {
  bintang: '<path d="M10 4c.8 4.6 2.9 6.7 7.5 7.5-4.6.8-6.7 2.9-7.5 7.5-.8-4.6-2.9-6.7-7.5-7.500C7.1 10.7 9.2 8.6 10 4z"/><path d="M18.5 3v4M20.5 5h-4M19 17v3M20.5 18.500h-3"/>',
  rumah: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>', tambah: '<path d="M12 5v14M5 12h14"/>', kurang: '<path d="M5 12h14"/>',
  grafik: '<path d="M6 20v-7M12 20V4M18 20v-10"/>', kalender: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  orang: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20c.8-3.8 3.7-6 7.5-6s6.7 2.2 7.5 6"/>', orang2: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 19c.6-3.3 3-5 6.5-5s5.9 1.7 6.5 5M16 4.800a3.5 3.5 0 0 1 0 6.400M18 14.500c2 .7 3.2 2.2 3.5 4.5"/>',
  cek: '<path d="M5 12.500l4.5 4.500L19 7.5"/>', silang: '<path d="M6 6l12 12M18 6L6 18"/>', kiri: '<path d="M14.5 6l-6 6 6 6"/>', kanan: '<path d="M9.5 6l6 6-6 6"/>', balik: '<path d="M20 12H5M11 6l-6 6 6 6"/>',
  fajar: '<path d="M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0M12 5v4M4.8 9.800l2 2M19.2 9.800l-2 2"/>', masjid: '<path d="M5 20v-6c0-3.5 5-4.5 7-8 2 3.5 7 4.5 7 8v6zM10 20v-3a2 2 0 0 1 4 0v3M2.5 20h19M12 6V3.5"/>',
  matahari: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.600l1.4 1.400M17 17l1.4 1.400M18.4 5.600L17 7M7 17l-1.4 1.4"/>', bulan: '<path d="M19.5 14.500A8 8 0 0 1 9.5 4.500a8 8 0 1 0 10 10z"/>',
  lari: '<circle cx="14.5" cy="4.5" r="1.8"/><path d="M6 9.500l4-2 3.5 1.5-2.5 5 3.5 2.500V21M10.7 14.500L9 18l-4 .5M13.5 9l2 3H19"/>', makan: '<path d="M7 3v18M4.5 3v5a2.5 2.5 0 0 0 5 0V3M17 21v-7M17 14c-2 0-2.5-2-2.5-5S15.5 3 17 3z"/>',
  buku: '<path d="M12 6.500C10 5 7 4.5 3.5 5v13.500c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.500V5C17 4.5 14 5 12 6.500zM12 6.500V20"/>', beri: '<path d="M12 11.500C8 9 8.5 5 11 5c.7 0 1 .5 1 1 0-.5.3-1 1-1 2.5 0 3 4-1 6.500zM3 14h3l3 1.500h4a1.5 1.5 0 0 1 0 3H9.500M14 16.500l4.5-2a1.5 1.5 0 0 1 1.5 2.500L14 20H8l-2-1H3z"/>',
  jam: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.500V12l3 2"/>', api: '<path d="M12 3c.5 3.5 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-2 1-3.5 2-4.5.2 1.5 1 2.3 1.8 2.500C10 9 10 6 12 3z"/>', perisai: '<path d="M12 3l7 2.500v5.500c0 4.7-3 8-7 9.5-4-1.5-7-4.8-7-9.500V5.500z"/><path d="M9 12l2.2 2.200L15.2 10"/>',
  gembok: '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500M12 14.500v2"/>', buka: '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.500V8a4 4 0 0 1 7.8-1.200M12 14.500v2"/>', kartu: '<rect x="3.5" y="6" width="17" height="13" rx="2"/><circle cx="9" cy="11.5" r="2"/><path d="M6 16c.4-1.3 1.5-2 3-2s2.6.7 3 2M15 11h3M15 14h3"/>',
  mata: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>', topi: '<path d="M12 5L2.5 9.5 12 14l9.5-4.500zM6 11.500V16c3 2.7 9 2.7 12 0v-4.500M21.5 9.500V15"/>', keluar: '<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>', kutip: '<path d="M5 17c2.5-1 4-3 4-6V7H4v5h3M15 17c2.5-1 4-3 4-6V7h-5v5h3"/>',
  sinkron: '<path d="M19.5 9A8 8 0 0 0 5 7.500L3.5 9.500M4.5 15A8 8 0 0 0 19 16.500l1.5-2M3.5 5v4.500H8M20.5 19v-4.500H16"/>', unduh: '<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.500M5 20h14"/>', pensil: '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>', cari: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>', info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.01"/>', tema: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.500v17a8.5 8.5 0 0 0 0-17z" fill="currentColor"/>', daftar: '<path d="M8 6h12M8 12h12M8 18h12M4 6v.01M4 12v.01M4 18v.01"/>', titik: '<path d="M4 12h.01M9.3 12h.01M14.7 12h.01M20 12h.01"/>'
};
const ik = (n) => `<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">${GAMBAR[n]}</svg>`;

/* ---------- Tanggal (WIB) ---------- */
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const tgl = (s) => new Date(s + 'T12:00:00Z');
const iso = (d) => d.toISOString().slice(0, 10);
const hariIni = () => iso(new Date(Date.now() + 7 * 3600e3));
const geser = (s, n) => iso(new Date(tgl(s).getTime() + n * 864e5));
const senin = (s) => geser(s, -((tgl(s).getUTCDay() + 6) % 7));
const fTgl = (s) => { const d = tgl(s); return `${HARI[d.getUTCDay()]}, ${d.getUTCDate()} ${BULAN[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const fRentang = (a, b) => { const x = tgl(a), y = tgl(b), m = (d) => BULAN[d.getUTCMonth()].slice(0, 3); return `${x.getUTCDate()}${x.getUTCMonth() === y.getUTCMonth() ? '' : ' ' + m(x)}–${y.getUTCDate()} ${m(y)} ${y.getUTCFullYear()}`; };
const jamDari = (s) => String(s || '').slice(11, 16).replace(':', '.');
const inisial = (n) => String(n || '?').split(/\s+/).filter((x) => !/^(ustadz|ustadzah|ust\.?)$/i.test(x)).slice(0, 2).map((x) => x[0]).join('').toUpperCase() || '?';

/* ---------- Umpan balik ---------- */
let tmToast;
function toast(pesan, galat) {
  const t = $('#toast'); t.innerHTML = ik(galat ? 'info' : 'cek') + `<span>${esc(pesan)}</span>`; t.className = 'toast' + (galat ? ' galat' : ''); t.hidden = false;
  clearTimeout(tmToast); tmToast = setTimeout(() => { t.hidden = true; }, galat ? 5000 : 2200);
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-salin]'); if (!b) return;
  const gagal = () => toast('Tidak bisa menyalin otomatis. Blok teksnya lalu salin manual.', true);
  try { navigator.clipboard.writeText(b.dataset.salin).then(() => toast('Tersalin'), gagal); } catch (x) { gagal(); }
});
/* Dialog: mengembalikan data formulir, atau null bila dibatalkan */
function dialog({ judul, isi, ya = 'Simpan', bahaya, tanpaBatal }) {
  return new Promise((selesai) => {
    const d = $('#dialog'), asal = document.activeElement;
    d.innerHTML = `<form class="kotak" role="dialog" aria-modal="true" aria-labelledby="djudul"><h2 id="djudul">${esc(judul)}</h2>${isi}<div class="kaki">${tanpaBatal ? '' : '<button type="button" class="btn garis" data-batal>Batal</button>'}<button class="btn ${bahaya ? 'bahaya' : ''}">${esc(ya)}</button></div></form>`;
    d.hidden = false;
    const tutup = (h) => { d.hidden = true; d.innerHTML = ''; d.onclick = d.onkeydown = null; if (asal && asal.focus) asal.focus(); selesai(h); };
    d.onclick = (e) => { if ((e.target === d && !tanpaBatal) || e.target.closest('[data-batal]')) tutup(null); };
    d.onkeydown = (e) => { if (e.key === 'Escape') tutup(null); };
    $('form', d).onsubmit = (e) => {
      e.preventDefault();
      const m = $('[data-min1]', d), b = $('[data-banyak]', d), fd = new FormData(e.target);
      if (m && !$('input:checked', m)) { $('.galat', m).textContent = 'Pilih minimal satu.'; return; }
      tutup(Object.assign(Object.fromEntries(fd), b ? { [b.dataset.banyak]: fd.getAll(b.dataset.banyak) } : {}, m ? { [m.dataset.min1]: fd.getAll(m.dataset.min1) } : {}));
    };
    ($('input,select,textarea', d) || $('.btn:not(.garis)', d)).focus();
  });
}
const sibuk = (btn, ya) => { if (!btn) return; btn.disabled = ya; btn.classList.toggle('sibuk', ya); };

/* ---------- Komponen ---------- */
const chip = (t, k, i) => `<span class="chip ${k || ''}">${i ? ik(i) : ''}${esc(t)}</span>`;
const ikonKotak = (i, k) => `<span class="ikotak ${k || ''}">${ik(i)}</span>`;
function ring(persen, tengah, bawah) {
  const k = 2 * Math.PI * 42, p = Math.max(0, Math.min(100, persen));
  return `<div class="ring" role="img" aria-label="${esc(tengah)} ${esc(bawah || '')}"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" class="alas"/>${p ? `<circle cx="50" cy="50" r="42" class="isi" stroke-dasharray="${k * p / 100} ${k}"/>` : ''}</svg><div><b>${esc(tengah)}</b>${bawah ? `<small>${esc(bawah)}</small>` : ''}</div></div>`;
}
const kosong = (t, i = 'info') => `<div class="kosong">${ik(i)}<p>${t}</p></div>`;
const kerangka = () => '<div class="kerangka" aria-label="Memuat"><i style="height:34px;width:55%"></i><i style="height:120px"></i><i style="height:72px"></i><i style="height:72px"></i><i style="height:72px"></i></div>';
const navPekan = (s, bisaMaju, bisaMundur = true) => `<div class="kartu navpekan"><button class="bulat" data-a="pekan" data-v="${geser(s, -7)}" aria-label="Pekan sebelumnya" ${bisaMundur ? '' : 'disabled'}>${ik('kiri')}</button><b>${fRentang(s, geser(s, 6))}</b><button class="bulat" data-a="pekan" data-v="${geser(s, 7)}" aria-label="Pekan berikutnya" ${bisaMaju ? '' : 'disabled'}>${ik('kanan')}</button></div>`;

const KEBIASAAN = [['Bangun Pagi', 'fajar'], ['Beribadah', 'masjid'], ['Berolahraga', 'lari'], ['Makan Sehat', 'makan'], ['Gemar Belajar', 'buku'], ['Bermasyarakat', 'beri'], ['Tidur Cepat', 'bulan']];
const deretKebiasaan = (k) => `<div class="deret">${k.map((v, i) => `<span class="${v ? 'ya' : ''}" title="${KEBIASAAN[i][0]}: ${v ? 'ya' : 'belum'}">${ik(v ? 'cek' : 'kurang')}</span>`).join('')}</div>`;
/* Target bawaan, dipakai bila data lama di peramban belum memuat target */
const BATAS0 = { dhuha: 5, tahajud: 1, sedekah: 1, olahraga: 0, tilawah: 4, buku: 1, tidur: '21:00' };
const fJam = (j) => String(j).replace(':', '.');
/* Target pekan yang aktif saja: [nama, ikon, [capaian, target]] */
const daftarTarget = (t) => [['Dhuha', 'matahari', t.dhuha], ['Tahajud', 'bulan', t.tahajud], ['Sedekah', 'beri', t.sedekah], ['Olahraga', 'lari', t.olahraga]].filter((x) => x[2] && x[2][1] > 0);
function kartuTarget(r) {
  return daftarTarget(r.target).map(([n, i, [a, b]]) =>
    `<div class="kartu baris">${ikonKotak(i)}<div class="isi"><b>${n}</b><small>Target ${b}× · ${a}/${b}</small></div>${a >= b ? chip('Tercapai', 'ok') : chip('Belum tercapai', 'bad')}</div>`).join('');
}
const barKebiasaan = (k, n, satuan) => k.map((v, i) => `<div class="barbaris"><span>${KEBIASAAN[i][0]}</span><em>${v}/${n}${satuan}</em><div class="bar"><i style="width:${n ? v / n * 100 : 0}%"></i></div></div>`).join('');

/* Kekuatan sandi */
function nilaiSandi(s, nis) {
  const syarat = [s.length >= 8, /[A-Za-z]/.test(s) && /\d/.test(s), !!s && s !== nis && !/^(123456|12345678|password|qwerty)/i.test(s)];
  const skor = !s ? 0 : syarat.every(Boolean) ? (s.length >= 12 || /[^A-Za-z0-9]/.test(s) ? 4 : 3) : Math.min(2, syarat.filter(Boolean).length);
  return { syarat, skor, kata: ['–', 'Lemah', 'Kurang', 'Kuat', 'Sangat kuat'][skor], lolos: skor >= 3 };
}
const kolomSandi = (id, label, auto) => `<div class="field"><label for="${id}">${label}</label><div class="inp">${ik('gembok')}<input id="${id}" name="${id}" type="password" autocomplete="${auto}" required><button type="button" class="mata" data-mata aria-label="Tampilkan sandi">${ik('mata')}</button></div></div>`;

/* ---------- Pasang ke layar utama ---------- */
let tawaranPasang = null;
const terpasang = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const tombolPasang = () => (terpasang() ? '' : `<button type="button" class="btn garis blok" data-a="pasang">${ik('unduh')}Pasang aplikasi</button>`);
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); tawaranPasang = e; });
window.addEventListener('appinstalled', () => { tawaranPasang = null; document.querySelectorAll('[data-a="pasang"]').forEach((b) => b.remove()); toast('Amalku sudah terpasang'); });
/* Chrome, Edge, dan Android memakai jendela bawaan. iPhone dan peramban lain tidak menyediakannya, jadi diberi langkahnya. */
async function pasangAplikasi() {
  if (tawaranPasang) { const t = tawaranPasang; tawaranPasang = null; t.prompt(); return; }
  const ua = navigator.userAgent, apel = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const langkah = apel ? ['Buka halaman ini di <b>Safari</b>.', 'Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas).', 'Pilih <b>Tambah ke Layar Utama</b>, lalu <b>Tambah</b>.']
    : /Android/.test(ua) ? ['Buka halaman ini di <b>Chrome</b>.', 'Ketuk menu <b>titik tiga</b> di kanan atas.', 'Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.']
      : ['Buka halaman ini di <b>Chrome</b> atau <b>Edge</b>.', 'Klik ikon <b>pasang</b> di ujung kanan kolom alamat, atau buka menu peramban.', 'Pilih <b>Instal Amalku</b>.'];
  await dialog({ judul: 'Pasang Amalku', isi: `<ol class="langkah">${langkah.map((x) => `<li>${x}</li>`).join('')}</ol><p class="redup">Bila pilihannya tidak ada, Amalku mungkin sudah terpasang di perangkat ini.</p>`, ya: 'Mengerti', tanpaBatal: true });
}
