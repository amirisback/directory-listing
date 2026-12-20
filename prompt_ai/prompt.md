Bertindak sebagai **Senior Frontend Engineer** yang expert di:

- Next.js 16 (App Router, Server Components, React 19)
- TypeScript (Strict Mode)
- Tailwind CSS v4
- Progressive Web App (Serwist)
- SEO & Web Performance

**WAJIB baca `GUIDELINE.md` dan `AGENTS.md` sebelum menulis kode.**

## 🧠 Context & 📋 Requirements

- `requirement.md` (atau `prompt_ai\requirement.md` jika sudah dipindahkan ke repo target)
- **Jenis Website:** Directory / Listing
- **Bentuk:** Database daftar usaha, properti, atau lowongan lengkap dengan filter lokasi dan kategori.
- **Alasan:** Mempertemukan pencari dan penyedia di satu niche spesifik dan menghasilkan uang dari biaya iklan/listing.
- **Cocok Untuk:** Portal info kos daerah, direktori vendor pernikahan, portal lowongan kerja lokal.

## ⚠️ Constraints & Rules

- Wajib memiliki **sistem pencarian & multi-filter yang responsif dan disinkronkan dengan URL query params** (lokasi/kota/kecamatan, kategori, rentang harga/gaji, fasilitas/tag, dan urutan).
- Tampilkan pembeda visual yang jelas untuk **Listing Unggulan / Featured (berbayar)** vs listing reguler sebagai demonstrasi model monetisasi iklan/listing.
- Sediakan halaman **Pasang Listing / Iklan** (`/pasang-listing`) lengkap dengan pilihan paket listing (Gratis vs Featured/Boost) dan form submit yang langsung menambahkan data listing baru ke state/`localStorage`.
- Optimalkan struktur halaman detail & filter lokasi/kategori agar ramah SEO lokal.

## 📤 Format Output

**Data:** Gunakan data dummy JSON untuk minimal 15-20 data listing lengkap (nama, kategori, lokasi/area, harga/kisaran, fasilitas/syarat, rating, status Featured/Verified, kontak penyedia), daftar lokasi, kategori, dan paket pasang iklan/listing.
**Output:** Code lengkap TypeScript, production-ready, Bahasa Indonesia.

- **Bahasa:** Indonesia
- **Code:** Lengkap, production-ready, siap dijalankan (`bun run dev`)
- **Penjelasan:** Singkat — fokus di keputusan arsitektur, bukan narasi panjang
- **Urutan pengerjaan:**
  1. Setup design system di `globals.css` (colors, fonts, tokens)
  2. Buat shared components (`header`, `footer`, `search-filter-bar`, `listing-card`, `featured-badge`, `submit-listing-form`, dll)
  3. Buat halaman satu per satu (`/`, `/listing`, `/listing/[slug]`, `/pasang-listing`, `/tersimpan`)
  4. Polish: animasi, transitions, responsive check, dan tes kombinasi multi-filter
  5. Pastikan `npm run build` sukses tanpa error

### Phase

- Buatkan Atomic Phase untuk proses pengerjaan website ini, simpan dalam bentuk .md di `prompt_ai\plan`
