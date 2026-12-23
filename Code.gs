// MATA PEKA v2 - server. Isi sensitif sudah terenkripsi di perangkat; server tidak memegang kuncinya.
const BOLEH = { user: ['baca','input'], admin: ['baca','input','edit'], super: ['baca','input','edit','hapus','akun'] };
const AWAL = {
  instansi: ['Polres Bengkulu Utara','Polres Mukomuko','Polda Bengkulu','Kejaksaan Negeri Bengkulu Utara','Kejaksaan Negeri Mukomuko','Kejaksaan Tinggi Bengkulu',
    'Pengadilan Negeri Arga Makmur','Pengadilan Negeri Mukomuko','Pengadilan Tinggi Bengkulu','Lapas Arga Makmur','LPKA Bengkulu','BNN Provinsi Bengkulu','Dinas Sosial','UPTD PPA','Klien / Keluarga'],
  wilayah: ['Bengkulu Utara','Mukomuko'],
  kategori: [['Litmas Anak ABH',3],['Pembinaan Awal',7],['Pelayanan Tahanan',7],['Integrasi Anak',7],['Integrasi Dewasa',7]] };
function ref() {
  let r = semua('Ref');
  if (!r.length) {
    Object.keys(AWAL).forEach(kat => AWAL[kat].forEach(v => tulis('Ref', Utilities.getUuid(), { kat, nama: [].concat(v)[0], hari: [].concat(v)[1] || 0, aktif: true })));
    r = semua('Ref');
  }
  return r.map(x => Object.assign({ id: x.id }, x.d));
}
function hariRef() { const o = {}; ref().filter(x => x.kat === 'kategori').forEach(x => o[x.nama] = x.hari); return o; }
function tambahRef(q, aktif) {
  const nama = String(q.nama || '').trim().slice(0, 100), r = ref(), lama = r.find(x => x.id === q.id);
  if (!AWAL[q.kat] || !nama) throw new Error('Pilihan tidak sah.');
  const kembar = r.find(x => x.kat === q.kat && x.nama.toLowerCase() === nama.toLowerCase() && x.id !== q.id);
  if (kembar && !aktif) return;
  if (kembar) throw new Error('Pilihan sudah ada.');
  const hari = q.kat === 'kategori' ? Math.floor(Number(q.hari)) : 0;
  if (q.kat === 'kategori' && !(hari > 0 && hari <= 60)) throw new Error('Isi batas 1-60 hari kerja.');
  tulis('Ref', lama ? lama.id : Utilities.getUuid(), { kat: q.kat, nama, hari, aktif });
}
const KAL = 'id.indonesian#holiday@group.v.calendar.google.com';
// SKB 3 Menteri: libur nasional + cuti bersama
const SKB = {
 2026: '01-01 01-16 02-16 02-17 03-18 03-19 03-20 03-21 03-22 03-23 03-24 04-03 04-05 05-01 05-14 05-15 05-27 05-28 05-31 06-01 06-16 08-17 08-25 12-24 12-25',
 2027: '01-01 01-05 02-05 02-06 03-08 03-09 03-10 03-11 03-12 03-15 03-25 03-26 03-28 05-01 05-06 05-17 05-18 05-19 05-20 06-01 06-06 08-15 08-17 12-24 12-25 12-26' };
const prop = () => PropertiesService.getScriptProperties(), cache = () => CacheService.getScriptCache();
const hariIni = () => Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd');

function setup() {
  if (prop().getProperty('SS')) throw new Error('Sudah disiapkan.');
  const root = DriveApp.createFolder('MATA PEKA - Data'), ss = SpreadsheetApp.create('MATA PEKA - Database');
  DriveApp.getFileById(ss.getId()).moveTo(root);
  ['Data','Users','Libur','Log'].forEach(n => ss.insertSheet(n));
  const bk = DriveApp.createFolder('MATA PEKA - Backup');
  prop().setProperties({ SS: ss.getId(), FOTO: root.createFolder('Foto').getId(), BACKUP: bk.getId() });
  Object.keys(SKB).forEach(y => SKB[y].split(' ').forEach(t => tulis('Libur', y + '-' + t, { aktif: true, ket: 'SKB ' + y })));
  ScriptApp.newTrigger('backup').timeBased().everyDays(1).atHour(1).create();
  ScriptApp.newTrigger('ingatkan').timeBased().everyDays(1).atHour(7).create();
  ScriptApp.newTrigger('sinkronLibur').timeBased().everyDays(1).atHour(5).create();
  resetAktivasi();
}
// Hanya dari editor: kode sekali pakai untuk membuat / memulihkan super admin.
function resetAktivasi() {
  const k = Utilities.getUuid(); prop().setProperty('AKTIVASI', k); console.log('Kode aktivasi: ' + k);
}

function sheet(n) { const ss = SpreadsheetApp.openById(prop().getProperty('SS')); return ss.getSheetByName(n) || ss.insertSheet(n); }
function semua(n) {
  const s = sheet(n); if (!s.getLastRow()) return [];
  return s.getRange(1, 1, s.getLastRow(), 2).getValues().map((r, i) => ({ baris: i + 1, id: String(r[0]).replace(/^k:/, ''), d: JSON.parse(r[1]) }));
}
function cari(n, id) { return semua(n).find(x => x.id === String(id)); }
function tulis(n, id, d) {
  const x = cari(n, id);
  sheet(n).getRange(x ? x.baris : sheet(n).getLastRow() + 1, 1, 1, 2).setValues([['k:' + id, JSON.stringify(d)]]);
}
function log(u, aksi, id) { sheet('Log').appendRow([new Date().toISOString(), u, aksi, id || '']); }
const sha = s => Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s));

// ---------- Hari kerja ----------
function libur() { return new Set(semua('Libur').filter(x => x.d.aktif).map(x => x.id)); }
function kerja(tgl, set) { const h = new Date(tgl + 'T00:00:00Z').getUTCDay(); return h > 0 && h < 6 && !set.has(tgl); }
function maju(tgl, n, set) {
  const t = new Date(tgl + 'T00:00:00Z');
  while (n > 0) { t.setUTCDate(t.getUTCDate() + 1); if (kerja(t.toISOString().slice(0, 10), set)) n--; }
  return t.toISOString().slice(0, 10);
}
function batas(d, set, hari) {
  return d.jenis === 'Litmas' && hari[d.kategori] && /^\d{4}-\d\d-\d\d$/.test(d.tanggal) ? maju(d.tanggal, hari[d.kategori], set) : '';
}
function hitungUlang() {
  const set = libur(), hari = hariRef();
  semua('Data').filter(x => x.d.jenis === 'Litmas' && x.d.status !== 'Selesai').forEach(x => { x.d.batas = batas(x.d, set, hari); tulis('Data', x.id, x.d); });
}
// Temuan baru dari Kalender Google hanya USULAN sampai disetujui super admin.
function sinkronLibur() {
  const kal = CalendarApp.getCalendarById(KAL) || CalendarApp.subscribeToCalendar(KAL, { hidden: true });
  const ada = new Set(semua('Libur').map(x => x.id)); let baru = 0;
  kal.getEvents(new Date(), new Date(Date.now() + 400 * 864e5)).forEach(e => {
    const t = Utilities.formatDate(e.getAllDayStartDate(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
    if (ada.has(t) || /perayaan|observance/i.test(e.getDescription())) return;
    tulis('Libur', t, { aktif: false, ket: 'Usulan Google: ' + e.getTitle() }); ada.add(t); baru++;
  });
  if (baru) semua('Users').filter(x => x.d.peran === 'super' && x.d.aktif).forEach(x =>
    MailApp.sendEmail(x.d.email, 'MATA PEKA: usulan hari libur', baru + ' tanggal menunggu persetujuan di aplikasi.'));
}
function ingatkan() {
  const set = libur(), hari = hariIni(); if (!kerja(hari, set)) return;
  const besok = maju(hari, 1, set), akun = semua('Users').map(x => x.d).filter(a => a.aktif);
  const perlu = semua('Data').map(x => x.d).filter(d => !d.dihapus && d.batas && d.status !== 'Selesai' && d.batas <= besok);
  akun.forEach(a => {
    const m = perlu.filter(d => a.peran !== 'user' || d.oleh === a.u); if (!m.length) return;
    MailApp.sendEmail(a.email, 'MATA PEKA: ' + m.length + ' Litmas jatuh tempo',
      m.map(d => d.kategori + ', batas ' + d.batas + ', kode ' + d.id.slice(0, 8)).join('\n'));
  });
}
function backup() {
  const f = DriveApp.getFolderById(prop().getProperty('BACKUP'));
  DriveApp.getFileById(prop().getProperty('SS')).makeCopy('Backup ' + hariIni(), f);
  const lama = f.getFiles(), batasWaktu = Date.now() - 30 * 864e5;
  while (lama.hasNext()) { const x = lama.next(); if (x.getName().indexOf('Backup ') === 0 && x.getDateCreated().getTime() < batasWaktu) x.setTrashed(true); }
  const foto = DriveApp.getFolderById(prop().getProperty('FOTO')).getFiles();
  while (foto.hasNext()) { const x = foto.next(); if (!f.getFilesByName(x.getName()).hasNext()) x.makeCopy(x.getName(), f); }
}

// ---------- API ----------
function doGet() { return ContentService.createTextOutput('MATA PEKA aktif'); }
function doPost(e) {
  let out;
  try { out = { ok: true, data: proses(JSON.parse(e.postData.contents)) }; }
  catch (err) { out = { ok: false, pesan: err.message }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
function batasi(k) {
  const n = Number(cache().get(k) || 0); if (n >= 5) throw new Error('Terlalu banyak percobaan. Tunggu 15 menit.');
  cache().put(k, String(n + 1), 900);
}
function sesi(a) {
  const token = Utilities.getUuid(); cache().put(token, JSON.stringify({ u: a.u, v: a.v }), 21600); log(a.u, 'login');
  return { token, u: a.u, nama: a.nama, peran: a.peran, kunci: a.kunci };
}
function susun(q, lama) {
  const u = String(q.u || '').toLowerCase(), email = String(q.email || '').trim();
  if (!/^[a-z0-9_.]{3,30}$/.test(u)) throw new Error('Nama pengguna: 3-30 huruf kecil/angka.');
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Email wajib diisi dengan benar.');
  const d = Object.assign({ u }, lama, { nama: String(q.nama || u), email, peran: q.peran, aktif: !!q.aktif, v: Date.now() });
  if (q.auth) { d.salt = Utilities.getUuid(); d.hash = sha(d.salt + q.auth); d.kunci = q.kunci; }
  if (!d.hash || !d.kunci) throw new Error('Akun baru wajib memiliki kata sandi.');
  if (!BOLEH[d.peran]) throw new Error('Peran tidak dikenal.');
  return d;
}
function proses(q) {
  if (q.aksi === 'aktivasi') {
    batasi('aktivasi');
    if (!q.kode || q.kode !== prop().getProperty('AKTIVASI')) throw new Error('Kode aktivasi salah.');
    const d = susun(Object.assign(q, { peran: 'super', aktif: true }), (cari('Users', q.u) || {}).d);
    tulis('Users', d.u, d); prop().deleteProperty('AKTIVASI'); return true;
  }
  if (q.aksi === 'login') {
    const u = String(q.u || '').toLowerCase().slice(0, 30); batasi('g_' + u);
    const x = cari('Users', u);
    if (!x || !x.d.aktif || sha(x.d.salt + q.auth) !== x.d.hash) throw new Error('Nama pengguna atau kata sandi salah.');
    cache().remove('g_' + u);
    if (x.d.peran === 'user') return sesi(x.d);
    const tiket = Utilities.getUuid(), kode = String(parseInt(Utilities.getUuid().slice(0, 8), 16) % 1e6).padStart(6, '0');
    cache().put('otp_' + tiket, JSON.stringify({ u, kode }), 300);
    MailApp.sendEmail(x.d.email, 'Kode masuk MATA PEKA', 'Kode: ' + kode + ' (berlaku 5 menit)');
    return { otp: tiket };
  }
  if (q.aksi === 'otp') {
    batasi('o_' + q.tiket);
    const o = JSON.parse(cache().get('otp_' + q.tiket) || 'null');
    if (!o || o.kode !== String(q.kode)) throw new Error('Kode salah atau kedaluwarsa.');
    cache().remove('otp_' + q.tiket); return sesi(cari('Users', o.u).d);
  }
  const s = JSON.parse(cache().get(String(q.token)) || 'null'), x = s && cari('Users', s.u);
  if (!x || !x.d.aktif || x.d.v !== s.v) throw new Error('Sesi berakhir. Silakan masuk lagi.');
  const saya = x.d, boleh = h => { if (!BOLEH[saya.peran].includes(h)) throw new Error('Akses ditolak.'); };
  const lihat = d => d && !d.dihapus && (saya.peran !== 'user' || d.jenis === 'Klien' || d.oleh === saya.u);
  if (q.aksi === 'daftar') {
    return { ref: ref().filter(r => saya.peran === 'super' || r.aktif), data: semua('Data').map(r => r.d).filter(lihat).reverse(),
      libur: saya.peran === 'super' ? semua('Libur').map(r => Object.assign({ t: r.id }, r.d)).filter(l => l.t >= hariIni()) : [] };
  }
  if (q.aksi === 'foto') {
    const r = cari('Data', q.id); if (!r || !lihat(r.d) || !r.d.foto) throw new Error('Foto tidak tersedia.');
    return Utilities.base64Encode(DriveApp.getFileById(r.d.foto).getBlob().getBytes());
  }
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (q.aksi === 'simpan') return simpan(q, saya, boleh);
    if (q.aksi === 'hapus') {
      boleh('hapus'); const r = cari('Data', q.id); if (!r) throw new Error('Data tidak ditemukan.');
      r.d.dihapus = new Date().toISOString(); tulis('Data', r.id, r.d); log(saya.u, 'hapus', r.id); return true;
    }
    if (q.aksi === 'akun') {
      boleh('akun');
      if (String(q.u).toLowerCase() === saya.u) throw new Error('Akun sendiri diubah lewat Ganti sandi.');
      const d = susun(q, (cari('Users', String(q.u).toLowerCase()) || {}).d);
      tulis('Users', d.u, d); log(saya.u, 'akun', d.u); return true;
    }
    if (q.aksi === 'ref') { boleh('akun'); tambahRef(q, !!q.aktif); hitungUlang(); log(saya.u, 'pilihan', q.nama); return true; }
    if (q.aksi === 'usul') { boleh('input'); tambahRef({ kat: 'instansi', nama: q.nama }, false); return true; }
    if (q.aksi === 'libur') {
      boleh('akun'); if (!/^\d{4}-\d\d-\d\d$/.test(q.t)) throw new Error('Tanggal tidak sah.');
      tulis('Libur', q.t, { aktif: !!q.aktif, ket: String(q.ket || 'Manual') }); hitungUlang(); log(saya.u, 'libur', q.t); return true;
    }
    if (q.aksi === 'sandi') {
      if (sha(saya.salt + q.lama) !== saya.hash) throw new Error('Kata sandi lama salah.');
      tulis('Users', saya.u, susun(Object.assign({}, saya, { auth: q.auth, kunci: q.kunci }), saya)); return true;
    }
    throw new Error('Perintah tidak dikenal.');
  } finally { lock.releaseLock(); }
}
function simpan(q, saya, boleh) {
  if (!/^[0-9a-f-]{36}$/.test(q.id)) throw new Error('ID tidak sah.');
  const r = cari('Data', q.id);
  boleh(q.ubah ? 'edit' : 'input');
  if (!q.ubah && r) { if (r.d.oleh === saya.u) return q.id; throw new Error('ID sudah dipakai.'); } // kiriman ulang antrean
  if (q.ubah && (!r || r.d.dihapus)) throw new Error('Data tidak ditemukan.');
  const d = r ? r.d : { id: q.id, oleh: saya.u, waktu: String(q.waktu || new Date().toISOString()), diterima: new Date().toISOString() };
  ['jenis','kategori','tanggal','status'].forEach(k => d[k] = String(q[k] || '').slice(0, 50));
  if (!d.jenis || !q.isi || q.isi.length > 20000) throw new Error('Data tidak lengkap atau terlalu besar.');
  d.isi = q.isi; d.batas = batas(d, libur(), hariRef());
  d.selesai = d.status === 'Selesai' ? d.selesai || hariIni() : '';
  if (q.foto) {
    if (q.foto.length > 2.8e6) throw new Error('Foto terlalu besar.');
    d.foto = DriveApp.getFolderById(prop().getProperty('FOTO'))
      .createFile(Utilities.newBlob(Utilities.base64Decode(q.foto), 'application/octet-stream', d.id + '-' + Date.now() + '.enc')).getId();
  }
  if (r) { d.diubahOleh = saya.u; d.diubah = new Date().toISOString(); }
  tulis('Data', d.id, d); log(saya.u, r ? 'edit' : 'input', d.id); return d.id;
}
