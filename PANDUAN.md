# MATA PEKA - cara memasang

## 1. Server dan Google Drive
Pemasangan baru. Jika versi 1 sudah terpasang, buat proyek Apps Script baru (format datanya berbeda).
1. Gunakan akun Google yang disetujui, dengan verifikasi 2 langkah.
2. script.google.com > proyek baru > tempel `Code.gs`. Project Settings > zona waktu Asia/Jakarta.
3. Jalankan `setup`, beri izin, salin **kode aktivasi** dari log.
4. Deploy > Web app. Execute as: Me. Who has access: Anyone. Salin URL `/exec`.
5. Jangan bagikan folder data dan backup.

## 2. Versi browser (PC dan HP)
1. Di `index.html`, ganti `TEMPEL_URL_EXEC_DI_SINI` dan periksa baris `KOP` sesuai nomenklatur resmi.
2. Unggah semua berkas kecuali `Code.gs` dan `PANDUAN.md` ke hosting HTTPS (Netlify, Firebase Hosting, atau server instansi).
3. Buka alamatnya, lakukan aktivasi super admin, CATAT kunci pemulihan, masuk, lalu buat akun petugas.

## 3. APK Android
1. Buka pwabuilder.com, masukkan alamat hosting, pilih Package for Android, unduh.
2. Simpan berkas kunci tanda tangan (keystore) dengan aman; diperlukan untuk pembaruan.
3. Ikuti petunjuk `assetlinks.json` dari paket unduhan agar bilah alamat hilang.
Tanpa APK pun bisa: di Chrome Android pilih "Tambahkan ke layar utama".

## 4. Uji dengan data contoh
Tiap peran, OTP email, GPS, foto, mode offline (mode pesawat), hari libur, fungsi `ingatkan` dan `backup`.

## Keamanan
- Terenkripsi (AES-256-GCM): nama, register, alamat, wilayah, PK, keterangan, lokasi, foto.
- Tidak terenkripsi: jenis, kategori, tanggal, batas, status, nama pengguna, akun.
- Sandi semua akun DAN kunci pemulihan hilang = data tidak bisa dibuka.
- Petugas keluar: nonaktifkan akunnya. Kunci data tidak otomatis diganti.
- Hari libur 2026-2027 sudah terisi. Tiap tahun, masukkan SKB baru.

## Pembaruan bila versi 2 sudah berjalan (data tetap)
1. Unduh cadangan dulu (jalankan `backup`).
2. Ganti isi `Code.gs`, lalu Deploy > Manage deployments > Edit > Version: New version. URL tidak berubah. Jangan jalankan `setup` lagi.
3. Ganti `index.html` di hosting, isi kembali baris `API` dan `KOP`.

## Mengubah pilihan saat aplikasi berjalan
Super admin > Pilihan instansi, wilayah, kategori. Nonaktifkan yang tidak dipakai. Instansi yang diketik manual petugas muncul sebagai "belum aktif" untuk disetujui.
