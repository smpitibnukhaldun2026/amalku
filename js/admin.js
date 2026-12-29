/* admin.js — menu admin */
const MENU_ADMIN = [['akun', 'Akun dan Penugasan', 'orang'], ['kelompok', 'Kelompok BPI', 'orang2'], ['kunci', 'Buka Kunci', 'gembok'], ['sandi', 'Sandi Siswa', 'titik'], ['target', 'Target Amal', 'grafik'], ['motivasi', 'Kalimat Motivasi', 'kutip'], ['master', 'Master Data', 'sinkron'], ['log', 'Log Perubahan', 'daftar']];
const Adm = { jenis: '', cari: '', kelas: '', tanggal: '', kelasBebas: '', saring: 'semua', buka: '', batas: 40, periksa: null };
const BATAS = 40;

/* Kirim perubahan; server membalas data terbaru sehingga tidak perlu memuat ulang */
async function ubahAdmin(aksi, p, baca, pBaca, pesan, btn) {
  sibuk(btn, true);
  try { const d = await API.kirim(aksi, p, true); Data.tuakan('admin.', 'rekap.'); Data.isi(baca, pBaca, d); toast(pesan); Router.segarkan(); return d; } catch (e) { toast(e.message, true); sibuk(btn, false); return null; }
}
const cocok = (s) => { const c = Adm.cari.toLowerCase(); return (!Adm.kelas || s.kelas === Adm.kelas) && (!c || s.nama.toLowerCase().includes(c) || String(s.nis || '').includes(c) || String(s.email || '').includes(c)); };
const kotakCari = (ph) => `<div class="inp isi">${ik('cari')}<input type="search" data-cari placeholder="${ph}" aria-label="${ph}" value="${esc(Adm.cari)}"></div>`;
const pilihKelas = (l) => { const k = [...new Set(l.map((s) => s.kelas))].filter(Boolean).sort(); return `<label class="pilihan"><span>Kelas</span><select data-f="kelas"><option value="">Semua kelas</option>${k.map((x) => `<option ${Adm.kelas === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>`; };
const potong = (l, fn) => l.slice(0, Adm.batas).map(fn).join('') + (l.length > Adm.batas ? `<button class="btn garis blok" data-a="lagi">Tampilkan lagi (${l.length - Adm.batas})</button>` : '');
const pilihanGuru = (g, a) => `<option value="">Belum ada pembina</option>${g.map((x) => `<option value="${esc(x.id)}" ${x.id === a ? 'selected' : ''}>${esc(x.nama)}</option>`).join('')}`;

/* Admin, Kepala Sekolah, Kesiswaan, dan Koordinator Ekskul hanya diangkat atau dicabut oleh admin utama */
const PERAN_TINGGI = ['admin', 'kepsek', 'kesiswaan', 'ekskul'];
const LayarAdmin = {
  akun: { muat: () => [['admin.pengguna', {}]], ket: 'Wali kelas terisi otomatis dari Master Data. Guru yang tidak ada di Master Data, misalnya guru Quran, ditambahkan sebagai pembina luar.', tombol: `<button class="btn" data-a="pembinaBaru">${ik('tambah')}Tambah Pembina Luar</button>`, gambar() {
    const d = Data.lihat('admin.pengguna'), l = d.guru.filter((g) => (!Adm.jenis || g.luar === (Adm.jenis === 'luar')) && (!Adm.cari || [g.nama, g.email, g.akun, g.jabatan].join(' ').toLowerCase().includes(Adm.cari.toLowerCase())));
    if (!d.guru.length) return kosong('Belum ada data guru. <a href="#/admin/master">Hubungkan Master Data</a> dulu.', 'orang');
    return `<div class="saring"><div class="seg kecil">${[['', 'Semua'], ['master', 'Guru sekolah'], ['luar', 'Pembina luar']].map(([k, n]) => `<button data-a="jenis" data-v="${k}" class="${Adm.jenis === k ? 'aktif' : ''}">${n}</button>`).join('')}</div>${kotakCari('Cari guru')}</div><div class="daftar dua">${potong(l, (g) => `<section class="kartu"><div class="baris"><span class="ava">${inisial(g.nama)}</span><div class="isi"><b>${esc(g.nama)}</b><small>${esc(g.jabatan || g.email)}${g.luar ? ` · ${esc(g.akun)}` : ''}</small></div>${g.luar ? chip(g.aktif ? 'Luar' : 'Nonaktif', g.aktif ? 'warn' : 'abu') : `<button class="btn garis kecil" data-a="tugas" data-v="${esc(g.id)}">${ik('tambah')}Tugas</button>`}</div><div class="chips">${g.tugas.map((t) => (t.peran === 'pembina' || (!Sesi.boot.inti && PERAN_TINGGI.includes(t.peran)) ? chip(t.label) : `<span class="chip">${esc(t.label)}<button data-a="cabut" data-v="${esc(JSON.stringify([g.id, t.peran, t.scope]))}" aria-label="Cabut ${esc(t.label)}">${ik('silang')}</button></span>`)).join('') || `<small class="redup">${g.luar ? 'Belum punya kelompok, jadi belum bisa masuk' : 'Belum ada tugas'}</small>`}</div>${g.luar ? `<div class="kaki">${g.aktif ? `<button class="btn garis kecil" data-a="pembinaUbah" data-v="${esc(g.id)}">Ubah</button><button class="btn garis kecil" data-a="pembinaSandi" data-v="${esc(g.id)}">Reset sandi</button><button class="btn garis kecil teks-bahaya" data-a="pembinaAktif" data-v="${esc(g.id)}">Nonaktifkan</button>` : `<button class="btn garis kecil" data-a="pembinaAktif" data-v="${esc(g.id)}">Aktifkan lagi</button>`}</div>` : ''}</section>`) || kosong('Tidak ada guru untuk pilihan ini.', 'orang')}</div>`;
  } },
  kelompok: { muat: () => [['admin.kelompok', {}]], ket: 'Atur kelompok, kelas di dalamnya, dan anggotanya. Satu kelompok boleh berisi beberapa kelas.', tombol: `<button class="btn" data-a="kelBaru">${ik('tambah')}Buat Kelompok</button>`, gambar() {
    const d = Data.lihat('admin.kelompok'), bebas = d.siswa.filter((s) => !s.idKelompok), buka = d.kelompok.find((k) => k.id === Adm.buka);
    if (!d.siswa.length) return kosong('Belum ada data siswa. <a href="#/admin/master">Hubungkan Master Data</a> dulu.', 'orang2');
    const c = Adm.cari.toLowerCase(), kb = buka ? buka.kelas.filter((x) => !Adm.kelasBebas || x === Adm.kelasBebas) : null;
    const l = bebas.filter((s) => (kb ? kb.includes(s.kelas) : !Adm.kelas || s.kelas === Adm.kelas) && (!c || s.nama.toLowerCase().includes(c) || s.nis.includes(c)));
    return `<div class="saring">${pilihKelas(d.siswa)}<span class="redup">Tahun ajaran ${d.ta.replace('-', '/')}</span></div><div class="kolom2"><div class="daftar">${d.kelompok.filter((k) => !Adm.kelas || k.kelas.includes(Adm.kelas)).map((k) => { const a = d.siswa.filter((s) => s.idKelompok === k.id).sort((x, y) => (x.kelas < y.kelas ? -1 : x.kelas > y.kelas ? 1 : 0)), on = k.id === Adm.buka; return `<section class="kartu ${on ? 'terpilih' : ''}"><div class="judul"><div><h2>${esc(k.nama)}</h2><div class="chips">${k.kelas.map((x) => chip(`${x} · ${a.filter((s) => s.kelas === x).length}`)).join('')}${k.kelas.length > 1 ? chip('Campuran', 'warn') : ''}</div></div>${chip(a.length + ' siswa')}</div>
      <label class="pilihan"><span>Pembina</span><select data-pembina="${esc(k.id)}">${pilihanGuru(d.guru, k.pembina)}</select></label>
      ${on ? `<div class="anggota">${a.map((s) => `<div class="baris"><span class="ava kecil">${inisial(s.nama)}</span><div class="isi"><b>${esc(s.nama)}</b><small>Kelas ${esc(s.kelas)} · NIS ${esc(s.nis)}${k.kelas.includes(s.kelas) ? '' : ' · sudah pindah kelas'}</small></div><button class="bulat" data-a="keluarkan" data-v="${esc(s.nis)}" aria-label="Keluarkan ${esc(s.nama)}">${ik('silang')}</button></div>`).join('') || '<p class="redup">Belum ada anggota. Pilih dari daftar siswa belum terkelompok.</p>'}</div>` : ''}
      <div class="kaki"><button class="btn garis kecil" data-a="bukaKel" data-v="${esc(k.id)}">${on ? 'Tutup' : 'Kelola anggota'}</button><button class="btn garis kecil" data-a="kelUbah" data-v="${esc(k.id)}">Kelola kelas</button>${a.length ? '' : `<button class="btn garis kecil teks-bahaya" data-a="kelHapus" data-v="${esc(k.id)}">Hapus</button>`}</div></section>`; }).join('') || kosong('Belum ada kelompok. Klik Buat Kelompok.', 'orang2')}</div>
      <section class="kartu lengket"><div class="judul"><h2>Siswa belum terkelompok</h2>${chip(bebas.length + ' siswa', bebas.length ? 'warn' : 'ok')}</div><p class="redup">${buka ? `Klik Masukkan untuk menambah ke <b>${esc(buka.nama)}</b>. Yang tampil hanya siswa dari kelas kelompok ini.` : 'Klik Kelola anggota pada sebuah kelompok untuk mulai memasukkan siswa.'}</p>${buka && buka.kelas.length > 1 ? `<div class="pil">${['', ...buka.kelas].map((x) => `<button data-a="kelasBebas" data-v="${esc(x)}" class="${Adm.kelasBebas === x ? 'aktif' : ''}">${esc(x || 'Semua')}</button>`).join('')}</div>` : ''}${kotakCari('Cari nama atau NIS')}
      <div class="anggota">${potong(l, (s) => `<div class="baris"><span class="ava kecil">${inisial(s.nama)}</span><div class="isi"><b>${esc(s.nama)}</b><small>Kelas ${esc(s.kelas)} · NIS ${esc(s.nis)}</small></div>${buka ? `<button class="btn garis kecil" data-a="masukkan" data-v="${esc(s.nis)}">${ik('tambah')}Masukkan</button>` : ''}</div>`) || '<p class="redup">Tidak ada siswa.</p>'}</div></section></div>`;
  } },
  kunci: { muat: () => [['admin.kunci', { tanggal: Adm.tanggal || geser(hariIni(), -2) }]], ket: 'Membuka kunci juga membatalkan ACC lama. Orang tua memberi ACC lagi setelah isian diperbaiki.', gambar() {
    const t = Adm.tanggal || geser(hariIni(), -2), d = Data.lihat('admin.kunci', { tanggal: t }), l = d.daftar.filter((s) => cocok(s) && (Adm.saring === 'semua' || (Adm.saring === 'kunci' ? s.terkunci : s.dibuka))), tk = l.filter((s) => s.terkunci);
    return `<div class="saring"><label class="pilihan"><span>Tanggal</span><input type="date" data-f="tanggal" value="${t}" max="${hariIni()}"></label>${pilihKelas(d.daftar)}<div class="seg kecil">${[['semua', 'Semua'], ['kunci', 'Terkunci'], ['buka', 'Dibuka']].map(([k, n]) => `<button data-a="saring" data-v="${k}" class="${Adm.saring === k ? 'aktif' : ''}">${n}</button>`).join('')}</div>${kotakCari('Cari nama atau NIS')}</div>
    <div class="judul"><p class="redup">${fTgl(t)} · ${l.length} siswa</p>${tk.length ? `<button class="btn garis kecil" data-a="bukaSemua">${ik('buka')}Buka semua (${tk.length})</button>` : ''}</div>
    <div class="daftar">${potong(l, (s) => `<div class="kartu baris"><span class="ava">${inisial(s.nama)}</span><div class="isi"><b>${esc(s.nama)}</b><small>Kelas ${esc(s.kelas)} · NIS ${esc(s.nis)} · ${s.acc ? 'sudah di-ACC' : s.isi ? 'terisi, belum ACC' : 'belum diisi'}</small></div>${s.terkunci ? `<button class="btn garis kecil" data-a="bukaKunci" data-v="${esc(s.nis)}">${ik('buka')}Buka</button>` : s.dibuka ? chip('Dibuka', 'ok') : chip('Masih bisa diisi', 'abu')}</div>`) || kosong('Tidak ada siswa untuk pilihan ini.', 'gembok')}</div>`;
  } },
  sandi: { muat: () => [['admin.akun', {}]], ket: 'Siswa wajib mengganti sandi standar saat pertama kali masuk.', tombol: `<button class="btn" data-a="sandiStandar">${ik('gembok')}Ubah Sandi Standar</button>`, gambar() {
    const d = Data.lihat('admin.akun'), l = d.daftar.filter(cocok), n = d.daftar.filter((s) => s.standar).length;
    return `${d.standarLemah ? `<div class="info warn">${ik('info')}<span>Sandi standar saat ini mudah ditebak. ${n} siswa belum menggantinya, sehingga siapa pun yang tahu NIS-nya bisa masuk lebih dulu. Sebaiknya pakai sandi standar yang lebih sulit.</span></div>` : ''}${d.standarDiubah ? `<p class="redup">Terakhir diubah ${esc(d.standarDiubah)}</p>` : ''}
    <div class="saring">${pilihKelas(d.daftar)}${kotakCari('Cari nama atau NIS')}</div><div class="daftar dua">${potong(l, (s) => `<div class="kartu baris"><span class="ava">${inisial(s.nama)}</span><div class="isi"><b>${esc(s.nama)}</b><small>Kelas ${esc(s.kelas)} · NIS ${esc(s.nis)}</small></div>${s.standar && !s.terkunci ? chip('Sandi standar', 'warn') : `<button class="btn garis kecil" data-a="reset" data-v="${esc(s.nis)}">${s.terkunci ? 'Buka & reset' : 'Reset'}</button>`}</div>`) || kosong('Tidak ada siswa.', 'orang')}</div>`;
  } },
  target: { muat: () => [['admin.target', {}]], ket: 'Jenjang tanpa target khusus memakai target umum. Perubahan berlaku mulai pekan yang dipilih, dan rekap pekan sebelumnya tidak berubah.', gambar() {
    const d = Data.lihat('admin.target'), kali = (n) => (n > 0 ? `${n}× sepekan` : 'Tanpa target'), rinci = (n) => `<dl class="target">${ISIAN_TARGET.map(([k, nm]) => `<div><dt>${nm}</dt><dd>${k === 'tidur' ? 'maks. ' + fJam(n[k]) : k === 'tilawah' || k === 'buku' ? `${n[k]} hal/hari` : kali(n[k])}</dd></div>`).join('')}</dl>`;
    return `${d.tanpaJenjang.length ? `<div class="info warn">${ik('info')}<span>Jenjang kelas ${esc(d.tanpaJenjang.join(', '))} tidak terbaca dari namanya, jadi memakai target umum. Awali nama kelas dengan angka atau angka Romawi di Master Data.</span></div>` : ''}<div class="daftar dua">${d.daftar.map((j) => { const u = j.jenjang === 'SEMUA'; return `<section class="kartu ${u ? 'terpilih' : ''}"><div class="judul"><div><h2>${u ? 'Target umum' : 'Jenjang ' + esc(j.jenjang)}</h2><small class="redup">${u ? 'Untuk semua jenjang tanpa target khusus' : 'Kelas ' + esc(j.kelas.join(', '))}</small></div>${u ? '' : j.khusus ? chip('Khusus', 'warn') : chip('Ikut umum', 'abu')}</div>${rinci(j.nilai)}
      ${j.nanti ? `<div class="info">${ik('kalender')}<span>Mulai ${fTgl(j.nanti.mulai)}: ${j.nanti.ikut ? 'kembali ikut target umum' : ISIAN_TARGET.filter(([k]) => j.nanti.nilai[k] !== j.nilai[k]).map(([k, nm]) => `${nm} ${k === 'tidur' ? fJam(j.nanti.nilai[k]) : j.nanti.nilai[k]}`).join(', ') || 'tidak ada perubahan'}</span></div>` : ''}
      <div class="kaki"><button class="btn garis kecil" data-a="targetUbah" data-v="${esc(j.jenjang)}">${ik('pensil')}${u || j.khusus ? 'Ubah' : 'Buat target khusus'}</button>${!u && j.khusus ? `<button class="btn garis kecil" data-a="targetIkut" data-v="${esc(j.jenjang)}">Ikut target umum</button>` : ''}</div></section>`; }).join('')}</div>`;
  } },
  motivasi: { muat: () => [['admin.motivasi', {}]], ket: 'Tampil acak setelah ACC orang tua. Kalimat berisi ayat atau hadis harus diperiksa sekolah sebelum diaktifkan.', tombol: `<button class="btn" data-a="kalimat" data-v="">${ik('tambah')}Tambah Kalimat</button>`, gambar() {
    return `<div class="daftar">${Data.lihat('admin.motivasi').map((m) => `<div class="kartu baris"><p class="isi">${esc(m.teks)}</p><button class="sakelar ${m.aktif ? 'ya' : ''}" data-a="aktif" data-v="${esc(m.id)}" role="switch" aria-checked="${m.aktif}" aria-label="Aktif"></button><button class="bulat" data-a="kalimat" data-v="${esc(m.id)}" aria-label="Ubah kalimat">${ik('pensil')}</button></div>`).join('')}</div>`;
  } },
  master: { muat: () => [['admin.master', {}]], ket: 'Nama, kelas, dan wali kelas diubah di Master Data, bukan di sini.', gambar() {
    const d = Data.lihat('admin.master'), h = Adm.periksa || d.terakhir, x = (n, l) => `<div><b>${n}</b><small>${l}</small></div>`;
    return `<div class="kolom2">${Sesi.boot.inti ? `<form class="kartu" data-form="master"><h2>Sambungan</h2>
      <div class="field"><label for="url">URL Master Data (/exec)</label><input id="url" name="url" type="url" required value="${esc(d.url)}" placeholder="https://script.google.com/macros/s/…/exec"></div>
      <div class="field"><label for="kunci">Kunci API</label><input id="kunci" name="kunci" type="password" autocomplete="off" placeholder="${d.kunci ? 'Tersimpan: ' + esc(d.kunci) : 'mds_APP-…'}"><small>${d.kunci ? 'Kosongkan bila tidak diganti.' : 'Dari Master Data → Aplikasi Konsumen.'}</small></div>
      <div class="field"><label for="situs">Alamat situs Master Data (untuk SSO guru)</label><input id="situs" name="situs" type="url" value="${esc(d.situs)}" placeholder="https://…"></div>
      <div class="field"><label for="unit">Unit (opsional)</label><input id="unit" name="unit" value="${esc(d.unit)}" placeholder="mis. SMPIT"><small>Isi bila Master Data memuat lebih dari satu sekolah.</small></div>
      <label class="baris pilih"><span class="isi"><b>Sinkron otomatis</b><small>Setiap hari sekitar pukul 03.00</small></span><input type="checkbox" name="harian" ${d.harian ? 'checked' : ''}></label><p class="galat" role="alert"></p><button class="btn blok">Simpan dan periksa</button></form>` : `<section class="kartu"><h2>Sambungan</h2><p class="redup">${d.kunci ? 'Master Data sudah terhubung.' : 'Master Data belum terhubung.'} Alamat dan kunci API hanya bisa diubah oleh admin utama.</p></section>`}
      <section class="kartu"><h2>${Adm.periksa ? 'Hasil pemeriksaan (belum disimpan)' : 'Sinkron terakhir'}</h2>${h ? `<p class="redup">${esc(h.waktu)}</p><div class="angka6">${x(h.siswaBaru, 'Siswa baru')}${x(h.siswaBerubah, 'Siswa berubah')}${x(h.siswaKeluar, 'Siswa keluar')}${x(h.guruBaru, 'Guru baru')}${x(h.guruBerubah, 'Guru berubah')}${x(h.waliBaru, 'Wali kelas baru')}</div>${h.tidakAda ? `<div class="info warn">${ik('info')}<span>${h.tidakAda} siswa ada di Amalku tetapi tidak ada di Master Data. Datanya dibiarkan.</span></div>` : ''}${h.catatan ? `<div class="info warn">${ik('info')}<span>${esc(h.catatan)}</span></div>` : ''}${h.lewati.length ? `<details><summary>${h.lewati.length} baris dilewati</summary><ul>${h.lewati.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></details>` : ''}` : '<p class="redup">Belum pernah sinkron.</p>'}
      ${d.kunci ? `<div class="kaki"><button class="btn garis" data-a="periksa">Periksa perubahan</button><button class="btn" data-a="sinkron">${ik('sinkron')}Sinkronkan sekarang</button></div>` : ''}</section></div>`;
  } },
  log: { muat: () => [['admin.log', {}]], ket: '100 perubahan terakhir oleh admin.', gambar() {
    const l = Data.lihat('admin.log'); return l.length ? `<section class="kartu">${l.map((x) => `<div class="baris garis"><div class="isi"><b>${esc(x.aksi)}</b><small>${esc(x.ringkas)}</small></div><small class="redup">${esc(x.oleh)}<br>${esc(x.waktu)}</small></div>`).join('')}</section>` : kosong('Belum ada perubahan.', 'daftar');
  } }
};

const ISIAN_TARGET = [['dhuha', 'Dhuha'], ['tahajud', 'Tahajud'], ['sedekah', 'Sedekah'], ['olahraga', 'Olahraga'], ['tilawah', 'Tilawah'], ['buku', 'Buku Islami'], ['tidur', 'Tidur']];
const pilihMulai = (d) => `<div class="field"><label for="tm">Berlaku mulai</label><select id="tm" name="mulai"><option value="${d.pekanIni}">Pekan ini (Senin, ${fRentang(d.pekanIni, geser(d.pekanIni, 6))})</option><option value="${d.pekanDepan}">Pekan depan (Senin, ${fRentang(d.pekanDepan, geser(d.pekanDepan, 6))})</option></select></div>`;
async function formTarget(id) {
  const d = Data.lihat('admin.target'), j = d.daftar.find((x) => x.jenjang === id), n = (j.nanti && !j.nanti.ikut ? j.nanti : j).nilai;
  const angka = (k, nm, sat, a, b) => `<div class="field"><label for="t-${k}">${nm}</label><input id="t-${k}" name="${k}" type="number" inputmode="numeric" required min="${a}" max="${b}" value="${n[k]}"><small>${sat}</small></div>`;
  const f = await dialog({ judul: id === 'SEMUA' ? 'Target umum' : 'Target jenjang ' + id, isi: `<div class="grid2">${angka('dhuha', 'Dhuha', 'kali per pekan', 0, 7)}${angka('tahajud', 'Tahajud', 'kali per pekan', 0, 7)}${angka('sedekah', 'Sedekah', 'kali per pekan', 0, 7)}${angka('olahraga', 'Olahraga', 'kali per pekan', 0, 7)}${angka('tilawah', 'Tilawah', 'halaman per hari', 1, 100)}${angka('buku', 'Buku Islami', 'halaman per hari', 1, 100)}</div><div class="field"><label for="t-tidur">Tidur paling lambat</label><input id="t-tidur" name="tidur" type="time" required min="19:00" max="23:59" value="${n.tidur}"></div><p class="redup">Isi 0 bila amal pekanan tidak ditargetkan.</p>${pilihMulai(d)}` });
  if (f) ubahAdmin('admin.targetSimpan', { jenjang: id, mulai: f.mulai, nilai: Object.fromEntries(ISIAN_TARGET.map(([k]) => [k, k === 'tidur' ? f[k] : Number(f[k])])) }, 'admin.target', {}, 'Target disimpan');
}
const kel = (id) => Data.lihat('admin.kelompok').kelompok.find((k) => k.id === id);
const guruAdm = (id) => Data.lihat('admin.pengguna').guru.find((x) => x.id === id);
/* Sandi awal hanya tampil sekali di sini, tidak disimpan di peramban */
async function kirimPembina(aksi, p, btn) {
  sibuk(btn, true);
  try {
    const h = await API.kirim(aksi, p, true);
    Data.tuakan('admin.', 'rekap.'); Data.isi('admin.pengguna', {}, h.data); Router.segarkan();
    if (!h.sandi) return toast('Data pembina disimpan');
    const alamat = location.origin === 'null' || !/^http/.test(location.origin) ? '' : location.origin + location.pathname + '#/masuk/pembina', teks = `Akun Amalku untuk ${h.nama}\n${alamat ? 'Alamat: ' + alamat + '\n' : ''}Nama pengguna: ${h.akun}\nSandi awal: ${h.sandi}\nSandi wajib diganti saat pertama masuk.`;
    await dialog({ judul: 'Akun siap dipakai', ya: 'Sudah saya catat', tanpaBatal: true, isi: `<div class="info warn">${ik('info')}<span>Sandi ini hanya tampil sekali. Salin sekarang lalu kirim langsung ke pembinanya.</span></div><div class="akunbaru"><small>Nama</small><b>${esc(h.nama)}</b><small>Nama pengguna</small><b>${esc(h.akun)}</b><small>Sandi awal</small><b class="mono">${esc(h.sandi)}</b></div><button type="button" class="btn garis blok" data-salin="${esc(teks)}">Salin semua</button>` });
  } catch (e) { toast(e.message, true); }
  sibuk(btn, false);
}
async function formPembina(g) {
  const bebas = Data.lihat('admin.pengguna').kelompokBebas, a = g || { nama: '', akun: '', jabatan: 'Guru Quran' };
  const f = await dialog({ judul: g ? 'Ubah pembina luar' : 'Tambah pembina luar', ya: g ? 'Simpan' : 'Buat akun', isi: `<div class="field"><label for="pn">Nama lengkap</label><input id="pn" name="nama" required maxlength="80" value="${esc(a.nama)}"></div><div class="field"><label for="pj">Keterangan</label><input id="pj" name="jabatan" maxlength="60" value="${esc(a.jabatan)}" placeholder="mis. Guru Quran"></div><div class="field"><label for="pa">Nama pengguna untuk masuk</label><input id="pa" name="akun" required minlength="4" maxlength="30" pattern="[A-Za-z0-9._\\-]*[A-Za-z][A-Za-z0-9._\\-]*" title="Huruf, angka, titik, atau garis. Minimal satu huruf." autocapitalize="none" autocomplete="off" value="${esc(a.akun)}" placeholder="mis. yusuf.quran"></div>
  <div class="field" data-banyak="kelompok" role="group" aria-label="Kelompok"><label>${g ? 'Tambah kelompok binaan' : 'Kelompok yang dibina'}</label>${bebas.length ? `<div class="pilkelas">${bebas.map((k) => `<label><input type="checkbox" name="kelompok" value="${esc(k.id)}"><span>${esc(k.nama)}<small>${esc(k.kelas)}</small></span></label>`).join('')}</div>` : ''}<small>${bebas.length ? 'Yang tampil hanya kelompok tanpa pembina.' : 'Semua kelompok sudah punya pembina.'} Untuk mengganti pembina, buka menu Kelompok BPI.</small></div>` });
  if (f) kirimPembina('admin.pembinaSimpan', Object.assign(f, { id: g ? g.id : '' }), $('[data-a=pembinaBaru]'));
}
async function formKelompok(k) {
  const d = Data.lihat('admin.kelompok'), kelas = [...new Set(d.siswa.map((s) => s.kelas))].filter(Boolean).sort(), a = k || { nama: '', kelas: Adm.kelas ? [Adm.kelas] : [], pembina: '' }, n = (x) => (k ? d.siswa.filter((s) => s.idKelompok === k.id && s.kelas === x).length : 0);
  const f = await dialog({ judul: k ? 'Kelola kelompok dan kelas' : 'Buat kelompok baru', isi: `<div class="field"><label for="dn">Nama kelompok</label><input id="dn" name="nama" required maxlength="60" value="${esc(a.nama)}" placeholder="mis. 7A-1 Al-Fatih"></div><div class="field" data-min1="kelas" role="group" aria-label="Kelas"><label>Kelas di kelompok ini</label><div class="pilkelas">${[...new Set([...kelas, ...a.kelas])].sort().map((x) => `<label><input type="checkbox" name="kelas" value="${esc(x)}" ${a.kelas.includes(x) ? 'checked' : ''}><span>${esc(x)}${n(x) ? `<small>${n(x)} anggota</small>` : ''}</span></label>`).join('')}</div><small>Centang lebih dari satu untuk kelompok campuran. Kelas yang masih punya anggota tidak bisa dilepas.</small><p class="galat" role="alert"></p></div><div class="field"><label for="dp">Pembina</label><select id="dp" name="pembina">${pilihanGuru(d.guru, a.pembina)}</select></div>` });
  if (!f) return;
  const h = await ubahAdmin('admin.kelompokSimpan', Object.assign(f, { id: k ? k.id : '' }), 'admin.kelompok', {}, 'Kelompok disimpan');
  if (h) Adm.kelasBebas = '';
  if (h && !k) { Adm.buka = (h.kelompok.find((x) => x.nama === f.nama.trim()) || {}).id || ''; Router.segarkan(); }
}
async function anggota(nis, id, btn) {
  /* Optimis: nama langsung berpindah, server menyusul */
  const d = Data.lihat('admin.kelompok'), s = d.siswa.find((x) => x.nis === nis), lama = s.idKelompok; s.idKelompok = id; Router.segarkan();
  try { const h = await API.kirim('admin.kelompokSiswa', { idKelompok: id, nis: [nis] }, true); anggota.n--; Data.tuakan('rekap.'); if (!anggota.n) Data.isi('admin.kelompok', {}, h); } catch (e) { anggota.n--; s.idKelompok = lama; toast(e.message, true); }
  Router.segarkan();
}
anggota.n = 0;
const bukaKunci = (nis, btn) => { const t = Adm.tanggal || geser(hariIni(), -2); return ubahAdmin('admin.bukaKunci', { tanggal: t, nis }, 'admin.kunci', { tanggal: t }, 'Kunci dibuka', btn); };

Halaman.admin = {
  peran: 'admin', lebar: true, muat: (q) => (LayarAdmin[q[0]] || LayarAdmin.akun).muat(),
  masuk() { Adm.cari = ''; Adm.batas = BATAS; Adm.periksa = null; },
  gambar(q) {
    const k = LayarAdmin[q[0]] ? q[0] : 'akun', l = LayarAdmin[k], m = MENU_ADMIN.find((x) => x[0] === k);
    return `<nav class="tab-admin" aria-label="Menu admin">${MENU_ADMIN.map(([id, n]) => `<a href="#/admin/${id}" class="${id === k ? 'aktif' : ''}">${n}</a>`).join('')}</nav><div class="judul"><div><h1>${m[1]}</h1><p class="redup">${l.ket}</p></div>${l.tombol || ''}</div>${l.gambar()}`;
  },
  masukan(el) {
    if (el.dataset.pembina) { const k = kel(el.dataset.pembina); return ubahAdmin('admin.kelompokSimpan', { id: k.id, nama: k.nama, kelas: k.kelas, pembina: el.value }, 'admin.kelompok', {}, 'Pembina disimpan', el); }
    if (el.dataset.f === 'tanggal' && !el.value) return;
    Adm[el.dataset.f] = el.value; Adm.batas = BATAS; if (el.dataset.f === 'tanggal') Router.tampil(); else Router.segarkan();
  },
  cari(v) { Adm.cari = v; Adm.batas = BATAS; Router.segarkan(); },
  form: {
    async master(d) {
      Data.isi('admin.master', {}, await API.kirim('admin.masterSimpan', Object.assign(d, { harian: d.harian === 'on' }), true)); toast('Sambungan disimpan, memeriksa…');
      Adm.periksa = await API.kirim('admin.sinkronPeriksa'); Router.segarkan();
    }
  },
  aksi: {
    lagi() { Adm.batas += BATAS; Router.segarkan(); }, saring(v) { Adm.saring = v; Router.segarkan(); },
    jenis(v) { Adm.jenis = v; Adm.batas = BATAS; Router.segarkan(); }, pembinaBaru() { formPembina(null); }, pembinaUbah(v) { formPembina(guruAdm(v)); },
    async pembinaSandi(v, q, btn) { const g = guruAdm(v); if (await dialog({ judul: `Reset sandi ${g.nama}?`, isi: '<p>Sandi lama langsung tidak berlaku. Sandi awal yang baru tampil sekali setelah ini.</p>', ya: 'Reset' })) kirimPembina('admin.pembinaSandi', { id: v }, btn); },
    async pembinaAktif(v) { const g = guruAdm(v); if (!g.aktif || await dialog({ judul: `Nonaktifkan ${g.nama}?`, isi: '<p>Ia langsung tidak bisa membuka data, dan kelompok binaannya menjadi tanpa pembina. Data siswa tidak berubah.</p>', ya: 'Nonaktifkan', bahaya: true })) ubahAdmin('admin.pembinaAktif', { id: v, aktif: !g.aktif }, 'admin.pengguna', {}, g.aktif ? 'Pembina dinonaktifkan' : 'Pembina diaktifkan'); },
    async tugas(id) {
      const d = Data.lihat('admin.pengguna'), g = d.guru.find((x) => x.id === id);
      const f = await dialog({ judul: 'Tugas untuk ' + g.nama, ya: 'Beri tugas', isi: `<div class="field"><label for="dr">Peran</label><select id="dr" name="peran"><option value="wali">Wali kelas</option><option value="koordinator">Koordinator BPI</option>${Sesi.boot.inti ? '<option value="kesiswaan">Kesiswaan</option><option value="kepsek">Kepala Sekolah</option><option value="ekskul">Koordinator Ekskul</option><option value="admin">Admin</option>' : ''}</select></div><div class="field"><label for="dk">Kelas (khusus wali kelas)</label><select id="dk" name="kelas">${d.kelas.map((x) => `<option>${esc(x)}</option>`).join('')}</select></div><p class="redup">Koordinator BPI hanya melihat rekap semua kelas. ${Sesi.boot.inti ? 'Kesiswaan, Kepala Sekolah, dan Koordinator Ekskul bisa membuka semua menu admin, kecuali mengubah sambungan Master Data dan mengangkat admin.' : 'Kesiswaan, Kepala Sekolah, Koordinator Ekskul, dan Admin hanya bisa diangkat oleh admin utama.'}</p>` });
      if (f) ubahAdmin('admin.penugasan', Object.assign(f, { id }), 'admin.pengguna', {}, 'Tugas disimpan');
    },
    async cabut(v) { const [id, peran, scope] = JSON.parse(v); if (await dialog({ judul: 'Cabut tugas ini?', isi: '<p>Guru tidak bisa lagi melihat data yang terkait dengan tugas ini.</p>', ya: 'Cabut', bahaya: true })) ubahAdmin('admin.penugasan', { id, peran, kelas: scope, hapus: true }, 'admin.pengguna', {}, 'Tugas dicabut'); },
    kelBaru() { if (Data.lihat('admin.kelompok').siswa.length) formKelompok(null); else toast('Hubungkan Master Data dulu.', true); }, kelUbah(v) { formKelompok(kel(v)); }, kelasBebas(v) { Adm.kelasBebas = v; Router.segarkan(); }, bukaKel(v) { Adm.kelasBebas = ''; Adm.batas = BATAS; Adm.buka = Adm.buka === v ? '' : v; Router.segarkan(); },
    async kelHapus(v) { if (await dialog({ judul: `Hapus kelompok ${kel(v).nama}?`, isi: '<p>Kelompok kosong ini akan dihapus.</p>', ya: 'Hapus', bahaya: true })) ubahAdmin('admin.kelompokHapus', { id: v }, 'admin.kelompok', {}, 'Kelompok dihapus'); },
    masukkan(v) { anggota.n++; anggota(v, Adm.buka); }, keluarkan(v) { anggota.n++; anggota(v, ''); },
    bukaKunci(v, q, btn) { bukaKunci([v], btn); },
    async bukaSemua() { const t = Adm.tanggal || geser(hariIni(), -2), l = Data.lihat('admin.kunci', { tanggal: t }).daftar.filter((s) => s.terkunci && cocok(s)); if (await dialog({ judul: `Buka kunci ${l.length} siswa?`, isi: `<p>Isian ${fTgl(t)} bisa diubah lagi dan ACC yang sudah ada dibatalkan.</p>`, ya: 'Buka semua' })) bukaKunci(l.map((s) => s.nis)); },
    targetUbah(v) { formTarget(v); },
    async targetIkut(v) { const d = Data.lihat('admin.target'), f = await dialog({ judul: `Jenjang ${v} ikut target umum?`, isi: `<p>Target khusus jenjang ini tidak dipakai lagi mulai pekan yang dipilih.</p>${pilihMulai(d)}`, ya: 'Ikut target umum' }); if (f) ubahAdmin('admin.targetSimpan', { jenjang: v, mulai: f.mulai, ikut: true }, 'admin.target', {}, 'Target disimpan'); },
    async sandiStandar() {
      const f = await dialog({ judul: 'Ubah sandi standar', isi: `${kolomSandi('sandi', 'Sandi standar baru', 'off')}<p class="redup">Minimal 6 karakter. Langsung berlaku untuk semua siswa yang belum mengganti sandinya, jadi beri tahu mereka.</p>` });
      if (f) ubahAdmin('admin.sandiStandar', { sandi: f.sandi }, 'admin.akun', {}, 'Sandi standar diubah');
    },
    async reset(v) { const s = Data.lihat('admin.akun').daftar.find((x) => x.nis === v); if (await dialog({ judul: `Reset sandi ${s.nama}?`, isi: '<p>Sandinya kembali ke sandi standar dan wajib diganti saat masuk.</p>', ya: 'Reset' })) ubahAdmin('admin.resetSandi', { nis: v }, 'admin.akun', {}, 'Sandi direset'); },
    aktif(v) { const m = Data.lihat('admin.motivasi').find((x) => x.id === v); m.aktif = !m.aktif; Router.segarkan(); API.kirim('admin.motivasiSimpan', { id: v, teks: m.teks, aktif: m.aktif }, true).then(() => toast(m.aktif ? 'Kalimat diaktifkan' : 'Kalimat dinonaktifkan'), (e) => { m.aktif = !m.aktif; toast(e.message, true); Router.segarkan(); }); },
    async kalimat(v) {
      const m = Data.lihat('admin.motivasi').find((x) => x.id === v) || { teks: '', aktif: false };
      const f = await dialog({ judul: v ? 'Ubah kalimat' : 'Tambah kalimat', isi: `<div class="field"><label for="dt">Isi kalimat</label><textarea id="dt" name="teks" rows="4" required minlength="5" maxlength="250">${esc(m.teks)}</textarea></div><label class="baris pilih"><span class="isi"><b>Aktifkan</b><small>Centang bila sudah diperiksa sekolah</small></span><input type="checkbox" name="aktif" ${m.aktif ? 'checked' : ''}></label>` });
      if (f) ubahAdmin('admin.motivasiSimpan', { id: v, teks: f.teks, aktif: f.aktif === 'on' }, 'admin.motivasi', {}, 'Kalimat disimpan');
    },
    async periksa(v, q, btn) { sibuk(btn, true); try { Adm.periksa = await API.kirim('admin.sinkronPeriksa'); } catch (e) { toast(e.message, true); } sibuk(btn, false); Router.segarkan(); },
    async sinkron(v, q, btn) { sibuk(btn, true); try { const h = await API.kirim('admin.sinkron', {}, true); Data.buang('admin.', 'rekap.'); Adm.periksa = null; toast(`Sinkron selesai: ${h.siswaBaru} siswa baru, ${h.siswaBerubah} berubah`); Router.tampil(); } catch (e) { toast(e.message, true); sibuk(btn, false); } }
  }
};
