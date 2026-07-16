# Thriftify - PHP Native & MySQL (XAMPP / phpMyAdmin)

Panduan instalasi dan menjalankan aplikasi Thriftify Marketplace versi PHP Native di komputer lokal menggunakan XAMPP.

## Persiapan & Prasyarat
1. Pastikan Anda telah menginstal **XAMPP** (versi PHP 7.4 - 8.2 kompatibel penuh).
2. Aktifkan modul **Apache** dan **MySQL** di Control Panel XAMPP Anda.

## Langkah Instalasi & Konfigurasi

### 1. Ekspor & Taruh File Source Code
- Buat sebuah folder baru bernama `thriftify` di dalam direktori `htdocs` XAMPP Anda.
- Jalur direktori default biasanya: `C:\xampp\htdocs\thriftify` (Windows) atau `/Applications/XAMPP/htdocs/thriftify` (macOS).
- Salin seluruh file PHP dari folder ini (`index.php`, `config.php`, `login.php`, `logout.php`, dll.) ke dalam folder `thriftify` baru tersebut.

### 2. Impor Database ke phpMyAdmin
- Buka browser Anda dan akses: `http://localhost/phpmyadmin`
- Buat database baru bernama: `thriftify_db`
- Klik tab **Import** pada database `thriftify_db` yang baru dibuat.
- Pilih file database pendukung yang kami sediakan yaitu `database.sql`.
- Klik tombol **Go** atau **Kirim** di bagian bawah halaman. Database beserta tabel dan data awal simulasi akan diimpor secara otomatis!

### 3. Jalankan Aplikasi
- Akses aplikasi melalui tautan berikut di browser Anda:
  `http://localhost/thriftify/index.php`

---

## Akun Demo Pengujian (Gunakan untuk Login):
- **Super Admin**: `admin@thriftify.com` | Password: `admin123`
- **Penjual (Retro Thrift)**: `vintage@thriftify.com` | Password: `seller123`
- **Pembeli (Yanu)**: `pembeli@thriftify.com` | Password: `buyer123`
