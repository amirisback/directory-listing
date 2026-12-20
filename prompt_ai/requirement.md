## 🧠 Context

- **Nama Website:** Diserahkan ke AI (sesuai contoh portal info kos daerah / direktori vendor pernikahan / portal lowongan kerja lokal)
- **Jenis Website:** Directory / Listing
- **Bentuk:** Database daftar usaha, properti, atau lowongan lengkap dengan filter lokasi dan kategori.
- **Alasan:** Mempertemukan pencari dan penyedia di satu niche spesifik dan menghasilkan uang dari biaya iklan/listing.
- **Cocok Untuk:** Portal info kos daerah, direktori vendor pernikahan, portal lowongan kerja lokal.
- **Objective:** Membangun portal Directory / Listing terstruktur dengan database usaha/properti/lowongan yang mudah dicari melalui filter lokasi & kategori, dilengkapi fitur pasang listing/iklan berbayar (Featured).
- **Project Base:** Repository ini (`Init-nextjs-app`) — sudah ter-setup dengan Next.js 16, Tailwind CSS v4, TypeScript strict, Serwist PWA
- **Target Audience:** Dua sisi pasar — (1) Pencari kos/vendor/lowongan di niche spesifik, dan (2) Penyedia/pemilik usaha yang ingin mempromosikan listing-nya.
- **Tujuan Bisnis:** Mempertemukan pencari dan penyedia di satu niche spesifik secara cepat serta menghasilkan pendapatan dari paket iklan, listing premium (Featured), dan promosi penempatan teratas.

## 📋 Requirements

### Halaman yang dibutuhkan

1. **Homepage** (`/`) — Hero search bar (kata kunci + pilih lokasi + pilih kategori), daftar kategori populer, bagian "Listing Unggulan / Featured", listing terbaru, dan CTA "Pasang Listing / Iklankan di Sini".
2. **Eksplorasi Directory** (`/listing`) — Daftar seluruh listing dengan sidebar/drawer multi-filter (lokasi, kategori, rentang harga/gaji, fasilitas/spesifikasi, status terverifikasi), sorting, dan paginasi.
3. **Detail Listing** (`/listing/[slug]`) — Galeri foto, badge Verified/Featured, informasi lengkap (harga/gaji, lokasi/peta, deskripsi, fasilitas/kualifikasi), ulasan, tombol simpan/favorit, dan CTA hubungi penyedia (WhatsApp/Lamar/Telepon).
4. **Pasang Listing / Paket Iklan** (`/pasang-listing`) — Perbandingan paket (Gratis vs Featured/Sponsored) dan formulir pendaftaran listing baru yang langsung tampil di direktori (simulasi).
5. **Daftar Tersimpan / Favorit** (`/tersimpan`) — Halaman daftar listing yang disimpan pengguna untuk dibandingkan (`localStorage`).

### Fitur Utama
- [ ] Pencarian & multi-filter kombinasi (kata kunci, lokasi, kategori, harga, fasilitas) tersinkron ke URL
- [ ] Penandaan & penempatan prioritas untuk Listing Featured / Sponsored (monetisasi iklan)
- [ ] Detail listing lengkap dengan tombol kontak cepat ke penyedia
- [ ] Form pengajuan listing baru beserta pilihan paket iklan (simulasi langsung tampil)
- [ ] Fitur simpan/bookmark listing favorit untuk perbandingan

### Desain & UI

- **Style:** Clean Marketplace Directory & Utility-First — Serahkan ke AI sesuaikan dengan Thema Website
- **Color Palette:** Rapi, skanabilitas tinggi dengan aksen tegas untuk badge Featured & tombol cari — Serahkan ke AI sesuaikan dengan Thema Website
- **Typography:** Gunakan Geist (sudah setup) atau font lain dari Google Fonts
- **Layout:** Mobile-first, responsive (filter drawer di mobile, sticky filter sidebar di desktop)
- **Dark Mode:** Wajib support

### Referensi Web
- Portal direktori niche modern (info kos, vendor, atau job board lokal) yang menonjolkan kecepatan filter lokasi/kategori dan kemudahan membandingkan opsi.
