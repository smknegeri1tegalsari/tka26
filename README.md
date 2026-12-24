# Portal Nilai TKA SMKN 1 Tegalsari 2026

Aplikasi web statis interaktif (React + Vite + Tailwind CSS) untuk pencarian hasil Tes Kemampuan Akademik (TKA) SMK Tahun 2026 SMKN 1 Tegalsari berdasarkan nama lengkap siswa.

Aplikasi ini **tidak memerlukan API key maupun database tambahan**, sehingga siap langsung di-upload ke GitHub dan di-deploy ke Vercel.

## Fitur Utama

- Pencarian instan menggunakan nama lengkap (mendukung pencarian sebagian kata, bebas huruf besar/kecil, dan toleransi salah ketik ringan)
- Seluruh 607 data peserta resmi DKHTKA sudah terbundel di `src/data/students.json`
- Pratinjau & unduh berkas PDF resmi DKHTKA di `public/assets/aistudio/`
- Grafik perbandingan profil nilai, panduan predikat, dan ringkasan agregat 21 mata pelajaran pilihan
- Siap cetak ke PDF dengan format slip hasil individu

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Build produksi:

```bash
npm run build
```

## Deploy ke GitHub & Vercel

1. **Upload ke GitHub**
   - Push seluruh isi proyek ini ke repository GitHub baru (pastikan folder `public/assets/aistudio/` dan `src/data/students.json` ikut ter-upload).
2. **Deploy ke Vercel**
   - Buka [vercel.com](https://vercel.com), login, lalu klik **Add New → Project**.
   - Pilih repository GitHub yang sudah dibuat.
   - Pengaturan build otomatis terbaca dari `vercel.json`:
     - **Framework Preset**: `Vite`
     - **Install Command**: `npm install`
     - **Build Command**: `npm run build`
     - **Output Directory**: `dist`
   - Tidak perlu mengisi Environment Variable apa pun.
   - Klik **Deploy** dan tunggu hingga proses selesai.
