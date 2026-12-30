/* siswa.js — layar siswa dan orang tua */
const nav5 = [['beranda', 'Beranda', 'rumah'], ['rekap', 'Rekap', 'grafik'], ['acc', 'ACC', 'cek'], ['kalender', 'Kalender', 'kalender'], ['profil', 'Profil', 'orang']];

/* Sama dengan kebiasaanHari_ di server, dipakai agar centang langsung terlihat sebelum server membalas */
function hitungKebiasaan(d, b = BATAS0) {
  return [d.bangunSebelumShubuh, d.haid || (d.shubuh && d.dzuhur && d.ashar && d.maghrib && d.isya && d.halamanTilawah >= b.tilawah), d.olahraga, d.isiPiringku, d.halamanBuku >= b.buku, d.sedekah, d.waktuTidur >= '17:00' && d.waktuTidur <= b.tidur].map((x) => (x ? 1 : 0));
}

/* Penyimpanan optimis: layar berubah seketika, pengiriman digabung di latar */
const Simpan = {
  tunda: {}, tm: null, kirimKe: null, gagal: false,
  ada() { return !!this.kirimKe || Object.keys(this.tunda).length > 0; },
  hari(t) { const b = Data.lihat('amal.beranda'); return (b && b.hari[t]) || Data.lihat('amal.hari', { tanggal: t }); },
  terapkan(t, ubah) { const h = this.hari(t); if (!h) return; Object.assign(h.isi, ubah); h.tersimpan = true; h.bisaAcc = h.bisaIsi; h.kebiasaan = hitungKebiasaan(h.isi, h.batas); Data.simpan(); },
  tandai(t, ubah, langsung) {
    this.tunda[t] = Object.assign(this.tunda[t] || {}, ubah); this.terapkan(t, ubah); clearTimeout(this.tm);
    if (langsung) return this.kirim();
    this.gagal = false; this.tm = setTimeout(() => this.kirim().catch(() => { }), 1500);
  },
  async kirim() {
    clearTimeout(this.tm);
    if (this.kirimKe) await this.kirimKe.catch(() => { });
    const t = Object.keys(this.tunda)[0];
    if (!t) return;
    const isi = this.tunda[t]; delete this.tunda[t];
    this.kirimKe = API.kirim('amal.simpan', { tanggal: t, isi }, true);
    try {
      this.terima(await this.kirimKe, t); this.gagal = false;
    } catch (e) {
      /* Gagal jaringan: isian tetap disimpan di antrean agar bisa dicoba lagi */
      if (e.code === 'JARINGAN' || e.code === 'SERVER_BUSY') { this.tunda[t] = Object.assign(isi, this.tunda[t]); this.gagal = true; } else { Data.buang('amal.'); }
      toast(e.message, true); throw e;
    } finally { this.kirimKe = null; Router.segarkan(true); }
    if (Object.keys(this.tunda).length) return this.kirim();
  },
  terima(d, t) {
    Data.buang('amal.'); Data.isi('amal.beranda', {}, d);
    if (d.hari[t]) Data.isi('amal.hari', { tanggal: t }, d.hari[t]);
    Object.keys(this.tunda).forEach((x) => this.terapkan(x, this.tunda[x]));
  }
};
window.addEventListener('beforeunload', (e) => { if (Simpan.ada()) e.preventDefault(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && Object.keys(Simpan.tunda).length) Simpan.kirim().catch(() => { }); });
window.addEventListener('online', () => { if (Object.keys(Simpan.tunda).length) Simpan.kirim().catch(() => { }); });

const muatHari = (t) => (t >= geser(hariIni(), -1) ? [['amal.beranda', {}]] : [['amal.hari', { tanggal: t }]]);
const statusAcc = (h) => (h.acc ? chip('Sudah di-ACC', 'ok', 'cek') : h.tersimpan ? chip('Menunggu ACC', 'warn', 'jam') : chip('Belum diisi', 'abu'));
const ketKebiasaan = (h) => { const d = h.isi, b = h.batas || BATAS0, s = [d.shubuh, d.dzuhur, d.ashar, d.maghrib, d.isya].filter(Boolean).length; return [
  d.waktuBangun ? 'Bangun pukul ' + d.waktuBangun.replace(':', '.') : 'Sebelum Shubuh', d.haid ? 'H (haid)' : `Shalat ${s}/5 · tilawah ${d.halamanTilawah}/${b.tilawah} hal`, 'Gerak badan hari ini', 'Isi Piringku',
  d.halamanBuku ? `${d.halamanBuku}${b.buku > 1 ? '/' + b.buku : ''} halaman buku Islami` : b.buku > 1 ? `Baca buku Islami ${b.buku} halaman` : 'Baca buku Islami', 'Sedekah', d.waktuTidur ? 'Tidur pukul ' + d.waktuTidur.replace(':', '.') : 'Maksimal pukul ' + fJam(b.tidur)]; };
/* ---------- Isian amal: satu kartu per kebiasaan, dipakai di Beranda (hari ini) dan layar Isi (hari lain) ---------- */
function kartuIsian(h, d) {
  const b = h.batas || BATAS0, sudah = hitungKebiasaan(d, b), kunci = h.bisaIsi ? '' : 'disabled', kali = (n, lain) => (n > 0 ? `Target ${n} kali sepekan` : lain);
  const mundur = (m) => { const [x, y] = b.tidur.split(':').map(Number), z = x * 60 + y - m; return `${String(Math.floor(z / 60)).padStart(2, '0')}:${String(z % 60).padStart(2, '0')}`; };
  const nama = (x, ket, lain = '') => `<div class="baris">${ikonKotak(KEBIASAAN[x][1])}<div class="isi"><b>${KEBIASAAN[x][0]}</b><small>${ket}</small></div>${sudah[x] ? chip('Tercapai', 'ok', 'cek') : ''}${lain}</div>`;
  const cek = (k, nm, ket, i) => `<label class="baris pilih">${i ? ikonKotak(i) : ''}<span class="isi"><b>${nm}</b><small>${ket}</small></span><input type="checkbox" data-f="${k}" ${d[k] ? 'checked' : ''} ${kunci}></label>`;
  const satu = (x, k, ket) => `<section class="kartu">${cek(k, KEBIASAAN[x][0], ket, KEBIASAAN[x][1])}</section>`;
  const angka = (k, nm, ket, mati) => `<div class="baris"><div class="isi"><b>${nm}</b><small>${ket}</small></div>${mati ? '<span class="tanda-h">H</span>' : `<div class="langkah"><button data-a="langkah" data-v="${k}:-1" aria-label="Kurangi ${nm}" ${kunci}>${ik('kurang')}</button><input type="number" inputmode="numeric" min="0" max="700" data-f="${k}" value="${d[k]}" aria-label="${nm}" ${kunci}><button class="utama" data-a="langkah" data-v="${k}:1" aria-label="Tambah ${nm}" ${kunci}>${ik('tambah')}</button></div>`}</div>`;
  const jam = (k, nm, ket, pil) => `<div class="baris"><div class="isi"><b>${nm}</b><small>${ket}</small></div><input type="time" data-f="${k}" value="${d[k]}" aria-label="${nm}" ${kunci}></div><div class="pil">${pil.map((p) => `<button data-a="jam" data-v="${k}=${p}" class="${d[k] === p ? 'aktif' : ''}" ${kunci}>${p.replace(':', '.')}</button>`).join('')}</div>`;
  return `<section class="kartu">${nama(0, 'Sebelum Shubuh')}<hr>${cek('bangunSebelumShubuh', 'Bangun sebelum Shubuh', 'Centang bila sudah')}<hr>${jam('waktuBangun', 'Waktu bangun', 'Jam bangun tidur', ['03:30', '04:00', '04:15', '04:30'])}</section>
    <section class="kartu">${nama(1, d.haid ? 'Shalat dan tilawah ditandai H' : `Shalat 5 waktu dan tilawah ${b.tilawah} halaman`, `<button class="tombol-h ${d.haid ? 'aktif' : ''}" data-a="haid" aria-pressed="${!!d.haid}" aria-label="Tandai haid" title="Tandai H untuk akhwat yang sedang haid" ${kunci}>H</button>`)}
      <div class="shalat">${[['shubuh', 'Shubuh'], ['dzuhur', 'Dzuhur'], ['ashar', 'Ashar'], ['maghrib', 'Maghrib'], ['isya', 'Isya']].map(([k, n]) => `<label class="${d[k] && !d.haid ? 'aktif' : ''}"><input type="checkbox" data-f="${k}" ${d[k] && !d.haid ? 'checked' : ''} ${d.haid ? 'disabled' : kunci}><span>${n}</span></label>`).join('')}</div>
      <hr>${angka('halamanTilawah', 'Tilawah', `Target ${b.tilawah} halaman`, d.haid)}<hr>${cek('dhuha', 'Shalat Dhuha', kali(b.dhuha, 'Centang bila sudah'))}<hr>${cek('qiyamullail', 'Qiyamullail / tahajud', kali(b.tahajud, 'Shalat malam'))}</section>
    ${satu(2, 'olahraga', kali(b.olahraga, 'Gerak badan hari ini'))}${satu(3, 'isiPiringku', 'Isi Piringku')}
    <section class="kartu">${nama(4, 'Membaca buku Islami')}<hr>${angka('halamanBuku', 'Halaman dibaca', `Target ${b.buku} halaman`)}</section>
    ${satu(5, 'sedekah', 'Sedekah · ' + kali(b.sedekah, 'berbagi hari ini').replace('Target', 'target'))}
    <section class="kartu">${nama(6, `Maksimal pukul ${fJam(b.tidur)}`)}<hr>${jam('waktuTidur', 'Waktu tidur', 'Jam mulai tidur', [60, 30, 15, 0].map(mundur))}</section>`;
}
const infoKunci = (h) => (h.acc ? `<div class="info ok">${ik('gembok')}<span>Sudah di-ACC orang tua, jadi isian ini terkunci.</span></div>` : !h.bisaIsi ? `<div class="info warn">${ik('gembok')}<span>Batas pengisian sudah lewat. Hubungi admin sekolah untuk membuka kunci.</span></div>` : '');
const pilihHari = (t) => { const ini = hariIni(), kmr = geser(ini, -1); return `<div class="seg"><a href="#/beranda" class="${t === ini ? 'aktif' : ''}">Hari ini</a><a href="#/isi/${kmr}" class="${t === kmr ? 'aktif' : ''}">Kemarin</a></div>`; };
/* Cara membaca sentuhan pada isian. Tiap layar menentukan sendiri ke mana ubah() menyimpan. */
const ISIAN = {
  masukan(el, q) { const k = el.dataset.f; this.ubah(k, el.type === 'checkbox' ? (el.checked ? 1 : 0) : el.type === 'number' ? Math.max(0, Math.min(700, parseInt(el.value, 10) || 0)) : el.value, q); },
  aksi: {
    langkah(v, q) { const [k, n] = v.split(':'); this.ubah(k, Math.max(0, Math.min(700, this.nilai(k, q) + Number(n))), q); },
    jam(v, q) { const [k, j] = v.split('='); this.ubah(k, j, q); },
    haid(v, q) { this.ubah('haid', !this.nilai('haid', q), q); }
  }
};

/* Beranda: isian hari ini lengkap dan tersimpan otomatis */
const statusSimpan = (h) => (h.acc || !h.bisaIsi ? '' : Simpan.gagal ? 'Belum terkirim, menunggu internet' : Simpan.ada() ? 'Menyimpan…' : h.tersimpan ? 'Tersimpan' : 'Tersimpan otomatis');
Halaman.beranda = {
  peran: 'siswa', muat: () => [['amal.beranda', {}]],
  gambar() {
    const b = Data.lihat('amal.beranda'), h = b.hari[b.hariIni], n = h.kebiasaan.reduce((a, x) => a + x, 0), jam = new Date(Date.now() + 7 * 3600e3).getUTCHours();
    const waktu = jam < 11 ? 'Pagi' : jam < 15 ? 'Siang' : jam < 18 ? 'Sore' : 'Malam', depan = Sesi.boot.nama.split(' ')[0], k = b.hari[b.kemarin];
    return `<div>${chip(waktu, '', jam < 18 && jam > 4 ? 'matahari' : 'bulan')}</div><h1 class="besar">Assalamu'alaikum, ${esc(depan)}</h1>
    <section class="pahlawan"><small>${ik('kalender')} ${fTgl(b.hariIni)}</small><p>${h.kalimat ? esc(h.kalimat) : 'Yuk, isi amalmu hari ini bersama orang tua.'}</p></section>
    ${!k.tersimpan && k.bisaIsi ? `<a class="info warn" href="#/isi/${b.kemarin}">${ik('info')}<span>Amal kemarin belum diisi. Masih bisa dilengkapi hari ini.</span>${ik('kanan')}</a>` : k.bisaAcc ? `<a class="info warn" href="#/acc/${b.kemarin}">${ik('info')}<span>Amal kemarin belum di-ACC orang tua.</span>${ik('kanan')}</a>` : ''}
    <section class="kartu baris lega">${ring(n / 7 * 100, `${n} dari 7`, 'kebiasaan')}<div class="isi"><b>${n === 7 ? 'Masya Allah, lengkap!' : n ? 'Terus semangat!' : 'Ayo mulai!'}</b><small>${n === 7 ? 'Semua kebiasaan hari ini sudah tercapai.' : `Tinggal ${7 - n} kebiasaan lagi hari ini.`}</small></div></section>
    <div class="grid2"><div class="kartu stat">${ikonKotak('api', 'jingga')}<small>Streak</small><b>${b.streak} hari</b></div><a class="kartu stat" href="#/acc">${ikonKotak('perisai')}<small>Status ACC</small>${statusAcc(h)}</a></div>
    <div class="judul"><h2>Amal hari ini</h2><small class="redup" data-status role="status">${statusSimpan(h)}</small></div>
    ${pilihHari(b.hariIni)}${infoKunci(h)}${kartuIsian(h, h.isi)}
    ${h.tersimpan ? `<a class="btn blok" href="#/acc">${ik('perisai')}${h.acc ? 'Lihat status ACC' : 'Lanjut ke ACC orang tua'}</a>` : ''}`;
  },
  status() { const el = $('[data-status]'), b = Data.lihat('amal.beranda'); if (el && b) el.textContent = statusSimpan(b.hari[b.hariIni]); },
  ubah(k, v) { Simpan.tandai(Data.lihat('amal.beranda').hariIni, { [k]: v }); Router.segarkan(); },
  nilai(k) { const b = Data.lihat('amal.beranda'); return b.hari[b.hariIni].isi[k]; },
  masukan: ISIAN.masukan, aksi: ISIAN.aksi
};

/* ---------- Isi amal hari lain (kemarin, atau tanggal yang kuncinya dibuka admin) ---------- */
const Draf = {}; // isian yang belum disimpan, per tanggal
Halaman.isi = {
  peran: 'siswa', kepala: 'Isi Amal', kakiTetap: true,
  muat: (q) => muatHari(q[0] || hariIni()),
  gambar(q) {
    const t = q[0] || hariIni(), h = Simpan.hari(t);
    return `<p class="redup">${fTgl(t)}</p>${t >= geser(hariIni(), -1) ? pilihHari(t) : ''}${infoKunci(h)}${kartuIsian(h, Object.assign({}, h.isi, Draf[t]))}
    <div class="kaki-tetap">${h.bisaIsi ? `<button class="btn blok" data-a="simpan">${h.tersimpan ? 'Simpan perubahan' : 'Simpan amal'}</button>` : `<a class="btn blok" href="#/acc/${t}">Lihat status ACC</a>`}</div>`;
  },
  ubah(k, v, q) { const t = q[0] || hariIni(); (Draf[t] = Draf[t] || {})[k] = v; Router.segarkan(); },
  nilai(k, q) { const t = q[0] || hariIni(); return Object.assign({}, Simpan.hari(t).isi, Draf[t])[k]; },
  masukan: ISIAN.masukan,
  aksi: Object.assign({
    /* Langsung ke layar ACC. Data dikirim di latar; layar ACC menunggu kiriman selesai sebelum ACC. */
    simpan(v, q) { const t = q[0] || hariIni(), u = Object.assign({}, Simpan.hari(t).isi, Draf[t]); delete Draf[t]; Simpan.tandai(t, u, true).then(() => toast('Amal tersimpan'), () => { }); location.hash = '#/acc/' + t; }
  }, ISIAN.aksi)
};

/* ---------- ACC orang tua ---------- */
Halaman.acc = {
  peran: 'siswa', kepala: 'Konfirmasi Orang Tua', muat: (q) => muatHari(q[0] || hariIni()),
  gambar(q) {
    const t = q[0] || hariIni(), h = Simpan.hari(t), n = h.kebiasaan.reduce((a, x) => a + x, 0), ket = ketKebiasaan(h), depan = esc(Sesi.boot.nama.split(' ')[0]);
    return `<div class="judul"><p class="redup">${fTgl(t)}</p>${statusAcc(h)}</div>
    ${h.acc ? `<section class="pahlawan kalimat">${ik('kutip')}<p>${esc(h.kalimat)}</p><small>Di-ACC pukul ${jamDari(h.waktuAcc)} WIB</small></section>` : ''}
    <section class="kartu"><div class="judul"><div><h2>Ringkasan 7 kebiasaan</h2><small class="redup">${esc(Sesi.boot.nama)} · Kelas ${esc(Sesi.boot.kelas)}</small></div>${chip(n + '/7')}</div>
    ${KEBIASAAN.map(([nm, i], x) => `<div class="baris garis">${ikonKotak(i)}<div class="isi"><b>${nm}</b><small>${esc(ket[x])}</small></div><span class="kotakcek ${h.kebiasaan[x] ? 'ya' : ''}">${ik('cek')}</span></div>`).join('')}</section>
    ${h.bisaAcc ? `<div class="acc"><button data-a="acc" aria-label="ACC amal ${depan}">${ik('cek')}</button><b>ACC Orang Tua</b><small>Ayah/Bunda, ketuk untuk mengonfirmasi amal ${depan}. Setelah itu isian terkunci.</small></div>` : ''}
    ${h.bisaIsi ? `<a class="btn garis blok" href="${t === hariIni() ? '#/beranda' : '#/isi/' + t}">${ik('pensil')}${h.tersimpan ? 'Ubah isian' : 'Isi amal dulu'}</a>` : ''}`;
  },
  aksi: {
    async acc(v, q, btn) {
      const t = q[0] || hariIni(); sibuk(btn, true);
      try {
        while (Simpan.ada()) await Simpan.kirim();
        Simpan.terima(await API.kirim('amal.acc', { tanggal: t }, true), t); toast('Alhamdulillah, sudah di-ACC'); scrollTo({ top: 0, behavior: 'smooth' });
      } catch (e) { if (e.code !== 'JARINGAN') Data.buang('amal.'); toast(e.message, true); }
      sibuk(btn, false); Router.segarkan();
    }
  }
};

/* ---------- Rekap pekan, kalender ---------- */
Halaman.rekap = {
  peran: 'siswa', muat: (q) => [['amal.pekan', { pekan: q[0] || senin(hariIni()) }]],
  gambar(q) {
    const s = q[0] || senin(hariIni()), d = Data.lihat('amal.pekan', { pekan: s }), r = d.ringkas;
    return `<div class="judul"><h1>Rekap Pekan</h1>${chip('Semester ' + d.semester)}</div>${navPekan(s, geser(s, 7) <= hariIni())}
    <section class="kartu baris lega">${ring(r.persen, r.persen + '%', 'capaian')}<div class="isi"><b>${r.persen >= 80 ? 'Sangat baik!' : r.persen >= 50 ? 'Bagus, teruskan!' : r.terisi ? 'Sedikit demi sedikit' : 'Belum ada isian'}</b><small>${r.terisi} hari terisi, ${r.acc} hari sudah di-ACC.</small></div></section>
    <section class="kartu"><h2>Status harian</h2>${stripHari(d.hari, true)}</section>
    <h2 class="sela">Target mingguan</h2><div class="daftar">${kartuTarget(r)}</div>
    <section class="kartu"><h2>Capaian per kebiasaan</h2>${barKebiasaan(r.kebiasaan, r.hari, ' hari')}</section>`;
  },
  aksi: { pekan(v) { location.hash = '#/rekap/' + v; } }
};
function stripHari(hari, tautan) {
  return `<div class="strip">${hari.map((h) => { const x = tgl(h.tanggal), k = h.acc ? 'ok' : h.tersimpan ? 'warn' : '', isi = `<small>${HARI[x.getUTCDay()].slice(0, 3)}</small><b>${x.getUTCDate()}</b><i class="${k}"></i>`; return tautan && h.tanggal <= hariIni() ? `<a href="#/acc/${h.tanggal}">${isi}</a>` : `<span>${isi}</span>`; }).join('')}</div>
  <div class="legenda"><span><i class="ok"></i>Sudah ACC</span><span><i class="warn"></i>Menunggu ACC</span><span><i></i>Kosong</span></div>`;
}
Halaman.kalender = {
  peran: 'siswa', muat: (q) => [['amal.bulan', { bulan: q[0] || hariIni().slice(0, 7) }]],
  gambar(q) {
    const b = q[0] || hariIni().slice(0, 7), d = Data.lihat('amal.bulan', { bulan: b }).hari, awal = tgl(b + '-01'), n = new Date(Date.UTC(awal.getUTCFullYear(), awal.getUTCMonth() + 1, 0)).getUTCDate(), geserB = (x) => iso(new Date(Date.UTC(awal.getUTCFullYear(), awal.getUTCMonth() + x, 1))).slice(0, 7), isi = Object.values(d);
    const sel = Array((awal.getUTCDay() + 6) % 7).fill('<span></span>');
    for (let i = 1; i <= n; i++) { const t = `${b}-${String(i).padStart(2, '0')}`, x = d[t]; sel.push(t > hariIni() ? `<span class="nanti">${i}</span>` : `<a href="#/acc/${t}" class="${t === hariIni() ? 'ini' : ''}" aria-label="${fTgl(t)}${x ? `, ${x[0]} dari 7` : ', kosong'}">${i}<i class="${x ? (x[1] ? 'ok' : 'warn') : ''}"></i></a>`); }
    return `<h1>Kalender</h1><section class="kartu"><div class="navpekan"><button class="bulat" data-a="bulan" data-v="${geserB(-1)}" aria-label="Bulan sebelumnya">${ik('kiri')}</button><b>${BULAN[awal.getUTCMonth()]} ${awal.getUTCFullYear()}</b><button class="bulat" data-a="bulan" data-v="${geserB(1)}" aria-label="Bulan berikutnya" ${geserB(1) > hariIni().slice(0, 7) ? 'disabled' : ''}>${ik('kanan')}</button></div>
    <div class="kal">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((x) => `<small>${x}</small>`).join('')}${sel.join('')}</div><div class="legenda"><span><i class="ok"></i>Sudah ACC</span><span><i class="warn"></i>Menunggu ACC</span><span><i></i>Kosong</span></div></section>
    <div class="grid2"><div class="kartu stat">${ikonKotak('kalender')}<small>Hari terisi</small><b>${isi.length}</b></div><div class="kartu stat">${ikonKotak('perisai')}<small>Hari di-ACC</small><b>${isi.filter((x) => x[1]).length}</b></div></div>`;
  },
  aksi: { bulan(v) { location.hash = '#/kalender/' + v; } }
};

/* ---------- Masuk, sandi, profil ---------- */
const logo = `<span class="logo">${ik('bintang')}</span>`;
Halaman.masuk = {
  publik: true, muat: () => [],
  gambar(q) {
    const darurat = q[0] === 'darurat', pembina = q[0] === 'pembina', guru = darurat || pembina; let nis = ''; try { nis = localStorage.getItem('amalku.nis') || ''; } catch (e) { /* abaikan */ } if (nis.toLowerCase() === 'darurat') nis = '';
    return `<div class="tengah">${logo}<p class="merek">SMPIT Ibnu Khaldun</p><h1>${darurat ? 'Admin Darurat' : pembina ? 'Masuk Pembina BPI' : 'Selamat datang di Amalku'}</h1><p class="redup">${darurat ? 'Hanya untuk penyiapan awal atau saat SSO bermasalah' : pembina ? 'Untuk pembina dari luar sekolah, dengan akun dari admin' : 'Masuk dengan NIS dan sandi'}</p></div>
    <form class="kartu" data-form="${darurat ? 'darurat' : pembina ? 'pembina' : 'masuk'}"><div class="field"><label for="nis">${guru ? 'Nama pengguna' : 'NIS'}</label><div class="inp">${ik('kartu')}<input id="nis" name="nis" ${guru ? '' : 'inputmode="numeric"'} autocomplete="username" autocapitalize="none" required value="${darurat ? 'darurat' : pembina ? '' : esc(nis)}"></div></div>
    ${kolomSandi('sandi', 'Sandi', 'current-password')}<p class="galat" role="alert"></p><button class="btn blok">Masuk</button>
    ${guru ? '<a class="btn garis blok" href="#/masuk">Kembali</a>' : `<div class="atau">atau</div><button type="button" class="btn garis blok" data-a="sso">${ik('topi')}Masuk dengan akun guru (SSO)</button><a class="btn garis blok" href="#/masuk/pembina">${ik('orang')}Masuk pembina BPI</a>`}</form>
    ${guru ? '' : tombolPasang()}${darurat ? '' : `<p class="redup pusat">Lupa sandi? Hubungi admin sekolah.${pembina ? '' : '<br><a class="tautan" href="#/masuk/darurat">Masuk admin</a>'}</p>`}`;
  },
  form: {
    /* Admin sering mengetik nama pengguna darurat di form utama, jadi langsung diarahkan ke akun admin */
    async masuk(d) { const nis = d.nis.trim(); if (nis.toLowerCase() === 'darurat') return this.darurat({ nis: 'darurat', sandi: d.sandi }); try { localStorage.setItem('amalku.nis', nis); } catch (e) { /* abaikan */ } mulaiSesi(await API.kirim('auth.login', { nis, sandi: d.sandi }, true)); },
    async pembina(d) { mulaiSesi(await API.kirim('auth.pembina', { pengguna: d.nis.trim(), sandi: d.sandi }, true)); },
    async darurat(d) { mulaiSesi(await API.kirim('auth.darurat', { pengguna: d.nis.trim(), sandi: d.sandi }, true)); }
  },
  aksi: {
    async sso(v, q, btn) {
      sibuk(btn, true);
      try {
        const c = await API.kirim('auth.config');
        if (!c.ssoAlamat) throw new GalatApi('', 'Login guru belum disiapkan. Admin perlu menghubungkan Master Data dulu.');
        const s = Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => ('0' + x.toString(16)).slice(-2)).join('');
        localStorage.setItem('amalku.sso', JSON.stringify({ s, t: Date.now() })); location.href = c.ssoAlamat + s;
      } catch (e) { toast(e.message, true); sibuk(btn, false); }
    }
  }
};
Halaman['ganti-sandi'] = {
  polos: true, syarat: (b) => b.peran === 'siswa' || b.lokal, muat: () => [],
  gambar() {
    const w = Sesi.boot.ganti, sis = Sesi.boot.peran === 'siswa';
    return `<div class="tengah kiri">${ikonKotak('gembok')}<h1>Buat sandi baru</h1><p class="redup">${sis ? `Dipakai bersama oleh ${esc(Sesi.boot.nama)} dan orang tua.` : `Untuk akun ${esc(Sesi.boot.akun)}.`}</p></div>
    <form class="kartu" data-form="sandi">${w ? `<div class="info warn">${ik('info')}<span>${sis ? 'Sandi standar' : 'Sandi awal dari admin'} harus diganti sebelum melanjutkan.</span></div>` : kolomSandi('lama', 'Sandi lama', 'current-password')}
    ${kolomSandi('baru', 'Sandi baru', 'new-password')}<div class="kuat"><div><span>Kekuatan sandi</span><b>–</b></div><div class="garis4"><i></i><i></i><i></i><i></i></div><ul><li>Minimal 8 karakter</li><li>Mengandung huruf dan angka</li><li>Tidak sama dengan ${sis ? 'NIS' : 'nama pengguna'} atau sandi umum</li></ul></div>
    ${kolomSandi('ulang', 'Ulangi sandi baru', 'new-password')}<p class="galat" role="alert"></p><button class="btn blok" disabled>Simpan sandi</button>${w ? '<button type="button" class="btn garis blok" data-a="keluar">Keluar</button>' : '<a class="btn garis blok" href="#/profil">Batal</a>'}</form>`;
  },
  ketik(f) {
    const n = nilaiSandi(f.baru.value, Sesi.boot.akun || Sesi.boot.id), k = $('.kuat', f); k.dataset.skor = n.skor; $('b', k).textContent = n.kata;
    k.querySelectorAll('li').forEach((li, i) => li.classList.toggle('ya', !!f.baru.value && n.syarat[i]));
    $('.btn', f).disabled = !(n.lolos && f.ulang.value === f.baru.value); $('.galat', f).textContent = f.ulang.value && !f.baru.value.startsWith(f.ulang.value) ? 'Kedua sandi belum sama.' : '';
  },
  form: { async sandi(d) { mulaiSesi(await API.kirim('auth.gantiSandi', { sandiLama: d.lama || '', sandiBaru: d.baru }, true)); toast('Sandi berhasil diganti'); } }
};
Halaman.profil = {
  muat: () => (Sesi.boot.peran === 'siswa' ? [['amal.beranda', {}]] : []),
  gambar() {
    const b = Sesi.boot, sis = b.peran === 'siswa', d = sis && Data.lihat('amal.beranda'), gelap = document.documentElement.dataset.tema === 'gelap';
    return `<section class="profil"><div class="baris"><span class="ava besar">${inisial(b.nama)}</span><div class="isi"><h1>${esc(b.nama)}</h1><small>${sis ? `NIS: ${esc(b.id)}` : b.lokal ? `Nama pengguna: ${esc(b.akun)}` : 'SMPIT Ibnu Khaldun'}</small>${sis ? `<small>Kelas ${esc(b.kelas)} · SMPIT Ibnu Khaldun</small>` : ''}</div></div>
    ${sis ? `<div class="grid3"><div><b>${d.terisiBulan}</b><small>Terisi bulan ini</small></div><div><b class="jingga">${d.streak} hari</b><small>Streak</small></div><div><b>${esc(b.kelompok || '–')}</b><small>Kelompok BPI</small></div></div>` : `<div class="chips">${b.tugas.map((t) => chip(t.label)).join('')}</div>`}</section>
    <section class="kartu">${sis || b.lokal ? `<a class="baris" href="#/ganti-sandi">${ikonKotak('gembok')}<b class="isi">Ganti sandi</b>${ik('kanan')}</a><hr>` : ''}<button class="baris" data-a="tema" role="switch" aria-checked="${gelap}">${ikonKotak('tema')}<span class="isi"><b>Tema</b><small>${gelap ? 'Gelap' : 'Terang'}</small></span><span class="sakelar ${gelap ? 'ya' : ''}"></span></button></section>
    ${tombolPasang()}
    <button class="btn garis blok teks-bahaya" data-a="keluar">${ik('keluar')}Keluar</button><p class="redup pusat">Amalku versi 1.6.0</p>`;
  },
  aksi: { tema() { const t = document.documentElement.dataset.tema === 'gelap' ? 'terang' : 'gelap'; document.documentElement.dataset.tema = t; try { localStorage.setItem('amalku.tema', t); } catch (e) { /* abaikan */ } Router.segarkan(); } }
};
