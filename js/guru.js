/* guru.js — rekap kelas/kelompok dan detail siswa untuk wali kelas, pembina, dan pimpinan */
const F = { ta: '', semester: '', pekan: '', kelas: '', kelompok: '', cari: '', urut: 'nama' };
const pOpsi = () => (F.ta ? { ta: F.ta, semester: F.semester } : {});
const pDaftar = () => ({ pekan: F.pekan || senin(hariIni()), kelas: F.kelas, kelompok: F.kelompok });
const WARNA = ['#5B5BD6', '#22C55E', '#F59E0B', '#64748B', '#EC4899'];

function grafikGaris(t) {
  if (t.pekan.length < 2) return '<p class="redup">Tren muncul setelah ada dua pekan data.</p>';
  const L = 34, W = 340, H = 170, x = (i) => L + i * (W - L - 12) / (t.pekan.length - 1), y = (v) => 10 + (100 - v) * (H - 36) / 100, lb = (s) => `${tgl(s).getUTCDate()}/${tgl(s).getUTCMonth() + 1}`;
  if (t.seri.length > 5) return `<div class="geser"><table class="tabel rapat"><tr><th>Kelompok</th>${t.pekan.map((s) => `<th>${lb(s)}</th>`).join('')}</tr>${t.seri.map((s) => `<tr><td>${esc(s.nama)}</td>${s.nilai.map((v) => `<td class="${v >= 75 ? 't-ok' : v >= 50 ? 't-warn' : 't-bad'}">${v}%</td>`).join('')}</tr>`).join('')}</table></div>`;
  return `<svg class="garis" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik tren capaian per pekan">${[0, 25, 50, 75, 100].map((v) => `<line x1="${L}" x2="${W - 8}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 6}" y="${y(v) + 3}" text-anchor="end">${v}%</text>`).join('')}${t.pekan.map((s, i) => `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${lb(s)}</text>`).join('')}
  ${t.seri.map((s, k) => `<polyline points="${s.nilai.map((v, i) => `${x(i)},${y(v)}`).join(' ')}" stroke="${WARNA[k]}"/>${s.nilai.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="${WARNA[k]}"><title>${esc(s.nama)}, pekan ${lb(t.pekan[i])}: ${v}%</title></circle>`).join('')}`).join('')}</svg>
  <div class="legenda">${t.seri.map((s, k) => `<span><i style="background:${WARNA[k]}"></i>${esc(s.nama)} · ${s.nilai[s.nilai.length - 1]}%</span>`).join('')}</div>`;
}
function donat(jml) {
  const total = jml.reduce((a, b) => a + b, 0), k = 2 * Math.PI * 38, w = ['#5B5BD6', '#22C55E', '#F59E0B', '#64748B', '#EC4899', '#06B6D4', '#A78BFA']; let g = 0;
  if (!total) return '<p class="redup">Belum ada isian pada pekan ini.</p>';
  return `<div class="donat"><svg viewBox="0 0 100 100" role="img" aria-label="Komposisi kebiasaan">${jml.map((v, i) => { const p = v / total * k, s = `<circle cx="50" cy="50" r="38" stroke="${w[i]}" stroke-dasharray="${p} ${k}" stroke-dashoffset="${-g}"/>`; g += p; return s; }).join('')}</svg><ul>${jml.map((v, i) => `<li><i style="background:${w[i]}"></i>${KEBIASAAN[i][0]}<b>${Math.round(v / total * 100)}%</b></li>`).join('')}</ul></div>`;
}

function saringan() {
  const o = Data.lihat('rekap.opsi', pOpsi()), s = F.pekan || senin(hariIni()), pil = (id, label, arr) => `<label class="pilihan"><span>${label}</span><select data-f="${id}">${arr}</select></label>`, op = (v, t, a) => `<option value="${esc(v)}" ${v === a ? 'selected' : ''}>${esc(t)}</option>`;
  return `<div class="saring">${pil('ta', 'Tahun ajaran', o.daftarTa.map((t) => op(t, t.replace('-', '/'), o.ta)).join(''))}<div class="seg kecil">${['Ganjil', 'Genap'].map((x) => `<button data-a="semester" data-v="${x}" class="${o.semester === x ? 'aktif' : ''}">${x}</button>`).join('')}</div>
  ${o.kelas.length > 1 ? pil('kelas', 'Kelas', op('', 'Semua kelas', F.kelas) + o.kelas.map((k) => op(k, k, F.kelas)).join('')) : ''}${o.kelompok.length > 1 ? pil('kelompok', 'Kelompok', op('', 'Semua kelompok', F.kelompok) + o.kelompok.map((k) => op(k.id, k.nama, F.kelompok)).join('')) : ''}</div>
  ${o.pekan.length ? navPekan(s, geser(s, 7) <= o.pekan[0], s > o.pekan[o.pekan.length - 1]) : ''}`;
}

const barisSiswa = (s) => { const t = (n, [a, b]) => `<span class="mini ${a >= b ? 'ok' : 'bad'}">${n} ${a}/${b}</span>`; return `<a class="kartu baris" href="#/detail/${encodeURIComponent(s.nis)}"><span class="ava">${inisial(s.nama)}</span><div class="isi"><b>${esc(s.nama)}</b><small>Kelas ${esc(s.kelas)} · terisi ${s.r.terisi} · ACC ${s.r.acc}</small><div>${daftarTarget(s.r.target).map((x) => t(x[0], x[2])).join('')}</div></div><b class="angka">${s.r.persen}%</b></a>`; };
/* Guru yang tugasnya hanya pembina: menunya Rekap dan Kelompok BPI miliknya saja */
const pembinaSaja = () => !!(Sesi.boot && Sesi.boot.pembinaSaja);

Halaman.guru = {
  peran: 'guru', lebar: true, muat: () => [['rekap.opsi', pOpsi()], ['rekap.daftar', pDaftar()]],
  nanti: (q) => (q[0] ? [] : [['rekap.tren', pDaftar()]]),
  gambar(q) {
    const pb = pembinaSaja(), tab = pb && q[0] ? 'binaan' : q[0] || 'ringkas', d = Data.lihat('rekap.daftar', pDaftar()), o = Data.lihat('rekap.opsi', pOpsi()), tabs = [['ringkas', 'Ringkasan'], ['siswa', 'Siswa'], ['kelompok', 'Kelompok']];
    let isi;
    if (!o.pekan.length) isi = kosong('Belum ada pekan pada semester ini.', 'kalender');
    else if (!d.daftar.length) isi = kosong('Belum ada siswa untuk pilihan ini.', 'orang2');
    else isi = this[tab] ? this[tab](d) : this.ringkas(d);
    return `<div class="judul"><div><h1>${tab === 'binaan' ? 'Kelompok BPI Saya' : pb ? 'Rekap Kelompok BPI' : `Rekap ${F.kelas ? 'Kelas ' + esc(F.kelas) : 'Kelas'}`}</h1><p class="redup">${pb ? 'Pantauan amal harian siswa binaan Anda' : 'Pantauan amal harian siswa'}</p></div>${chip(Sesi.boot.inti ? 'Admin' : Sesi.boot.admin ? (Sesi.boot.tugas.find((x) => PERAN_TINGGI.includes(x.peran)) || {}).label : pb ? 'Pembina BPI' : Sesi.boot.tugas[0] ? Sesi.boot.tugas[0].label : 'Guru', '', 'topi')}</div>${saringan()}
    ${pb ? '' : `<div class="seg penuh">${tabs.map(([k, n]) => `<a href="#/guru${k === 'ringkas' ? '' : '/' + k}" class="${tab === k ? 'aktif' : ''}">${n}</a>`).join('')}</div>`}${isi}`;
  },
  ringkas(d) {
    const r = d.ringkas, s = r.persen - r.persenLalu, t = Data.lihat('rekap.tren', pDaftar()), jml = d.daftar.reduce((a, x) => a.map((v, i) => v + x.r.kebiasaan[i]), [0, 0, 0, 0, 0, 0, 0]);
    const st = (i, n, l, k) => `<div class="kartu baris">${ikonKotak(i, k)}<div class="isi"><b class="angka">${n}</b><small>${l}</small></div></div>`;
    return `<div class="kolom2"><section class="kartu baris lega">${ring(r.persen, r.persen + '%', 'rata-rata')}<div class="isi">${chip(`${s > 0 ? '+' : ''}${s}% dari pekan lalu`, s >= 0 ? 'ok' : 'warn')}<b>Capaian ${F.kelas ? 'kelas ' + esc(F.kelas) : 'siswa'}</b><small>Rata-rata 7 kebiasaan pada hari yang sudah berjalan.</small></div></section>
    <div class="grid2">${st('orang2', r.jumlah, 'Siswa')}${st('pensil', r.mengisi, 'Sudah mengisi')}${st('perisai', r.acc, 'Lengkap di-ACC', 'hijau')}${st('info', r.jumlah - r.mengisi, 'Belum mengisi', 'merah')}</div>
    <section class="kartu"><h2>Tren capaian per pekan</h2>${t ? grafikGaris(t) : '<div class="kerangka"><i style="height:150px"></i></div>'}</section><section class="kartu"><h2>Komposisi kebiasaan</h2>${donat(jml)}</section></div>
    <div class="grid2">${['xlsx', 'pdf'].map((f, i) => `<button class="btn blok ${i ? '' : 'garis'}" data-a="unduh" data-v="${f}">${ik('unduh')}Unduh ${i ? 'PDF' : 'Excel'}</button>`).join('')}</div>`;
  },
  /* Kelompok binaan beserta anggotanya */
  binaan(d) {
    const c = F.cari.toLowerCase(), l = d.daftar.filter((s) => !c || s.nama.toLowerCase().includes(c) || s.nis.includes(c));
    return `<div class="saring"><div class="inp isi">${ik('cari')}<input type="search" data-cari placeholder="Cari nama atau NIS" aria-label="Cari siswa" value="${esc(F.cari)}"></div></div>${d.kelompok.map((k) => { const a = l.filter((s) => s.idKelompok === k.id); return `<section class="kartu"><div class="baris">${ikonKotak('orang2')}<div class="isi"><b>${esc(k.nama)}</b><small>Kelas ${esc(k.kelas)} · ${k.jumlah} siswa</small><span class="bar"><i style="width:${k.persen}%"></i></span></div><b class="angka">${k.persen}%</b></div></section><div class="daftar dua">${a.map(barisSiswa).join('') || kosong('Tidak ada nama yang cocok.', 'cari')}</div>`; }).join('')}`;
  },
  siswa(d) {
    const c = F.cari.toLowerCase(), l = d.daftar.filter((s) => !c || s.nama.toLowerCase().includes(c) || s.nis.includes(c)).sort((a, b) => (F.urut === 'nama' ? 0 : F.urut === 'rendah' ? a.r.persen - b.r.persen : b.r.persen - a.r.persen));
    return `<div class="saring"><div class="inp isi">${ik('cari')}<input type="search" data-cari placeholder="Cari nama atau NIS" aria-label="Cari siswa" value="${esc(F.cari)}"></div><label class="pilihan"><span>Urutkan</span><select data-f="urut">${[['nama', 'Nama'], ['tinggi', 'Capaian tertinggi'], ['rendah', 'Capaian terendah']].map(([v, n]) => `<option value="${v}" ${F.urut === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
    <div class="daftar dua">${l.map(barisSiswa).join('') || kosong('Tidak ada nama yang cocok.', 'cari')}</div>`;
  },
  kelompok(d) {
    return `<div class="daftar dua">${d.kelompok.map((k) => `<button class="kartu baris" data-a="kelompok" data-v="${esc(k.id)}">${ikonKotak('orang2')}<span class="isi"><b>${esc(k.nama)}</b><small>Kelas ${esc(k.kelas)} · ${k.jumlah < k.total ? `${k.jumlah} dari ${k.total}` : k.jumlah} siswa · ${esc(k.pembina || 'belum ada pembina')}</small><span class="bar"><i style="width:${k.persen}%"></i></span></span><b class="angka">${k.persen}%</b></button>`).join('') || kosong('Belum ada kelompok BPI pada pilihan ini.', 'orang2')}</div>`;
  },
  async pilihTa(ta, sem) {
    F.kelas = F.kelompok = '';
    const p = { ta, semester: sem }, o = Data.lihat('rekap.opsi', p) || await Data.ambil('rekap.opsi', p), ini = senin(hariIni());
    F.ta = ta; F.semester = sem; F.pekan = o.pekan.includes(ini) ? ini : o.pekan[0] || ini; Router.tampil();
  },
  masukan(el) {
    const k = el.dataset.f;
    if (k === 'ta') return this.pilihTa(el.value, Data.lihat('rekap.opsi', pOpsi()).semester).catch((e) => toast(e.message, true));
    F[k] = el.value; if (k === 'kelas') F.kelompok = ''; Router.tampil();
  },
  cari(v) { F.cari = v; Router.segarkan(); },
  aksi: {
    pekan(v) { F.pekan = v; Router.tampil(); }, semester(v) { this.pilihTa(Data.lihat('rekap.opsi', pOpsi()).ta, v).catch((e) => toast(e.message, true)); },
    kelompok(v) { F.kelompok = v; F.kelas = ''; location.hash = '#/guru/siswa'; },
    async unduh(v, q, btn) {
      sibuk(btn, true);
      try {
        const f = await API.kirim('rekap.unduh', Object.assign({ format: v }, pDaftar())), u = URL.createObjectURL(new Blob([Uint8Array.from(atob(f.base64), (c) => c.charCodeAt(0))], { type: f.mime })), a = document.createElement('a');
        a.href = u; a.download = f.nama; a.click(); setTimeout(() => URL.revokeObjectURL(u), 10000); toast('Berkas siap');
      } catch (e) { toast(e.message, true); }
      sibuk(btn, false);
    }
  }
};

/* Tabel satu pekan seperti formulir kertas: 7 kebiasaan, rincian isian per hari, dan jumlahnya */
function tabelPekan(d) {
  const H = d.hari, ini = hariIni(), titik = (x) => String(x).replace(':', '.'), isi = H.filter((h) => h.tersimpan);
  /* Sel kosong: hari yang akan datang dibiarkan kosong, hari yang belum diisi diberi garis */
  const sel = (fn) => H.map((h) => (h.tanggal > ini ? '<td class="nanti"></td>' : !h.tersimpan ? '<td class="tak" title="Belum diisi">–</td>' : fn(h))).join('');
  const ya = '<td class="ya" aria-label="ya">' + ik('cek') + '</td>', tidak = '<td class="tdk" aria-label="tidak">' + ik('silang') + '</td>', hd = '<td class="h">H</td>';
  const jml = (n, sat, t) => `<td class="jml ${t ? (t[0] >= t[1] ? 't-ok' : 't-bad') : ''}">${n}${sat}</td>`;
  /* bisaH: pada hari haid, yang tidak dicentang ditulis H */
  const cek = (nm, k, bisaH, target, t) => { const n = isi.filter((h) => h.isi[k] && !(bisaH === 'wajib' && h.isi.haid)).length, nh = bisaH ? isi.filter((h) => h.isi.haid && (bisaH === 'wajib' || !h.isi[k])).length : 0; return `<tr><th scope="row">${nm}</th>${sel((h) => (h.isi.haid && bisaH && (bisaH === 'wajib' || !h.isi[k]) ? hd : h.isi[k] ? ya : tidak))}${jml(n, '×', t)}<td class="tgt">${nh ? `${nh} hari H${target ? ' · ' : ''}` : ''}${target || ''}</td></tr>`; };
  const hal = (nm, k, bisaH, target) => `<tr><th scope="row">${nm}</th>${sel((h) => (bisaH && h.isi.haid ? hd : `<td>${h.isi[k] || 0}</td>`))}${jml(isi.reduce((a, h) => a + (bisaH && h.isi.haid ? 0 : h.isi[k] || 0), 0), ' hal')}<td class="tgt">${bisaH && isi.some((h) => h.isi.haid) ? isi.filter((h) => h.isi.haid).length + ' hari H · ' : ''}${target}</td></tr>`;
  const bangun = isi.filter((h) => h.isi.waktuBangun).map((h) => { const [j, m] = h.isi.waktuBangun.split(':'); return j * 60 + Number(m); }), rt = bangun.length ? Math.round(bangun.reduce((a, b) => a + b, 0) / bangun.length) : null, p2 = (n) => String(n).padStart(2, '0');
  const jam = (nm, k, jumlah, target) => `<tr><th scope="row">${nm}</th>${sel((h) => `<td>${h.isi[k] ? titik(h.isi[k]) : '<span class="tak">–</span>'}</td>`)}<td class="jml">${jumlah}</td><td class="tgt">${target}</td></tr>`;
  const T = d.ringkas.target, B = d.ringkas.batas || BATAS0, min = (n) => (n > 0 ? `Min. ${n}× sepekan` : ''), tg = (x) => (x && x[1] > 0 ? x : null), rinci = [
    cek('Bangun sebelum Shubuh', 'bangunSebelumShubuh') + jam('Waktu bangun', 'waktuBangun', rt === null ? '–' : `${p2(Math.floor(rt / 60))}.${p2(rt % 60)}`, 'Jumlah = rata-rata'),
    [['Shubuh', 'shubuh'], ['Dzuhur', 'dzuhur'], ['Ashar', 'ashar'], ['Maghrib', 'maghrib'], ['Isya', 'isya']].map(([n, k]) => cek('Shalat ' + n, k, 'wajib')).join('') + cek('Dhuha', 'dhuha', 'boleh', min(B.dhuha), tg(T.dhuha)) + hal('Tilawah', 'halamanTilawah', true, `Min. ${B.tilawah} hal/hari`) + cek('Qiyamullail / tahajud', 'qiyamullail', 'boleh', min(B.tahajud), tg(T.tahajud)),
    cek('Olahraga', 'olahraga', '', min(B.olahraga), tg(T.olahraga)), cek('Isi Piringku', 'isiPiringku'), hal('Buku Islami', 'halamanBuku', false, `Min. ${B.buku} hal/hari`), cek('Sedekah', 'sedekah', '', min(B.sedekah), tg(T.sedekah)),
    jam('Waktu tidur', 'waktuTidur', `${d.ringkas.kebiasaan[6]}×`, `Jumlah = tidur maks. ${fJam(B.tidur)}`)];
  return `<section class="kartu"><div class="judul"><div><h2>Rincian amal yaumiyah sepekan</h2><small class="redup">Sesuai yang diisi siswa. Baris berwarna menunjukkan kebiasaan itu tercapai atau belum.</small></div>${chip(`Terisi ${isi.length} dari ${H.filter((h) => h.tanggal <= ini).length} hari`)}</div>
  <div class="geser" tabindex="0" role="region" aria-label="Tabel rincian amal sepekan"><table class="yaum"><thead><tr><th scope="col">Amal</th>${H.map((h) => { const x = tgl(h.tanggal); return `<th scope="col" class="${h.tanggal === ini ? 'ini' : ''}">${HARI[x.getUTCDay()].slice(0, 3)}<small>${x.getUTCDate()}/${x.getUTCMonth() + 1}</small></th>`; }).join('')}<th scope="col">Jumlah</th><th scope="col" class="kiri">Keterangan</th></tr></thead>
  ${KEBIASAAN.map(([n, i], x) => `<tbody><tr class="kb"><th scope="rowgroup"><span>${ik(i)}${x + 1}. ${n}</span></th>${sel((h) => (h.kebiasaan[x] ? ya : tidak))}<td class="jml">${d.ringkas.kebiasaan[x]} hari</td><td class="tgt">tercapai, dari ${d.ringkas.hari} hari</td></tr>${rinci[x]}</tbody>`).join('')}
  <tfoot><tr><th scope="row">Kebiasaan tercapai</th>${sel((h) => `<td>${h.kebiasaan.reduce((a, b) => a + b, 0)}/7</td>`)}<td class="jml">${d.ringkas.kebiasaan.reduce((a, b) => a + b, 0)}</td><td class="tgt">dari ${7 * d.ringkas.hari} (${d.ringkas.persen}%)</td></tr><tr><th scope="row">ACC orang tua</th>${sel((h) => (h.acc ? ya : '<td class="tunggu">' + ik('jam') + '</td>'))}<td class="jml">${d.ringkas.acc} hari</td><td class="tgt"></td></tr></tfoot></table></div>
  <div class="legenda kiri"><span>${ik('cek')} ya</span><span>${ik('silang')} tidak</span><span><b>H</b> haid</span><span><b>–</b> belum diisi</span><span>${ik('jam')} menunggu ACC</span></div></section>`;
}

Halaman.detail = {
  peran: 'guru', lebar: true, kepala: 'Detail Siswa', get kembali() { return pembinaSaja() ? '#/guru/kelompok' : '#/guru/siswa'; }, muat: (q) => [['rekap.siswa', { nis: q[0], pekan: F.pekan || senin(hariIni()) }]],
  gambar(q) {
    const s = F.pekan || senin(hariIni()), d = Data.lihat('rekap.siswa', { nis: q[0], pekan: s }), r = d.ringkas;
    return `<div class="atas"><section class="kartu baris lega"><span class="ava besar">${inisial(d.nama)}</span><div class="isi"><h1>${esc(d.nama)}</h1><small>NIS: ${esc(d.nis)}</small><div class="chips">${chip('Kelas ' + d.kelas)}${d.kelompok ? chip(d.kelompok) : ''}</div></div></section>
    <div class="grid3">${[['kalender', r.terisi, 'Hari terisi'], ['perisai', r.acc, 'Di-ACC'], ['api', d.streak + ' hari', 'Streak']].map(([i, n, l]) => `<div class="kartu stat pusat">${ikonKotak(i)}<b>${n}</b><small>${l}</small></div>`).join('')}</div></div>${navPekan(s, geser(s, 7) <= hariIni())}
    <div class="daftar tiga">${kartuTarget(r)}</div>${tabelPekan(d)}<h2 class="sela">Riwayat harian</h2>
    <div class="daftar dua">${d.hari.filter((h) => h.tanggal <= hariIni()).reverse().map((h) => { const i = h.isi; return `<section class="kartu"><div class="judul"><div><b>${fTgl(h.tanggal)}</b><small class="redup">${h.tersimpan ? `Diisi pukul ${jamDari(h.waktuIsi)}` : 'Belum diisi'}</small></div>${statusAcc(h)}</div>${h.tersimpan ? `<div class="judul">${deretKebiasaan(h.kebiasaan)}<span>${h.kebiasaan.reduce((a, b) => a + b, 0)}/7</span></div><small class="redup">${i.haid ? 'H' : `Shalat ${[i.shubuh, i.dzuhur, i.ashar, i.maghrib, i.isya].filter(Boolean).length}/5 · Tilawah ${i.halamanTilawah} hal`} · Buku ${i.halamanBuku} hal · Bangun ${esc(i.waktuBangun || '–')} · Tidur ${esc(i.waktuTidur || '–')}</small>` : ''}</section>`; }).join('')}</div>`;
  },
  aksi: { pekan(v) { F.pekan = v; Router.tampil(); } }
};
