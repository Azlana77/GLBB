# Smart Motion Track

Smart Motion Track adalah dashboard web IoT untuk alat praktikum Gerak Lurus Berubah Beraturan (GLBB). Aplikasi memvisualisasikan data dari tiga sensor infrared pada lintasan: sensor A sebagai gerbang awal, sensor B sebagai titik tengah, dan sensor C sebagai titik akhir.

Dashboard dirancang untuk digunakan guru dan siswa melalui laptop maupun ponsel. Saat Supabase belum dikonfigurasi, aplikasi tetap berjalan dengan data contoh dan mode simulasi lokal.

## Fitur

- Ringkasan percobaan terbaru dengan visual lintasan sensor A-B-C.
- Perhitungan waktu tempuh, kecepatan, percepatan, dan status gerak.
- Status koneksi Supabase, mode simulasi, dan realtime.
- Form simulasi GLBB dipercepat atau diperlambat dengan noise sensor.
- Penambahan satu atau lima data simulasi sekaligus.
- Grafik hubungan kecepatan terhadap waktu (v-t).
- Grafik hubungan posisi terhadap waktu (s-t).
- Tabel riwayat percobaan responsif.
- Export riwayat data menjadi CSV.
- Panel informasi perangkat ESP32 dan komponen alat.

## Tech Stack

- React 19
- Vite
- Tailwind CSS v4
- Supabase JS
- Recharts
- Lucide React

## Instalasi

Pastikan Node.js dan npm sudah tersedia, lalu jalankan:

```bash
npm install
```

## Menjalankan Project

Jalankan development server:

```bash
npm run dev
```

Buka alamat yang muncul pada terminal, biasanya `http://localhost:5173`.

Untuk membuat build production:

```bash
npm run build
```

## Konfigurasi Supabase

1. Buat project baru di [Supabase](https://supabase.com).
2. Duplikasi `.env.example` menjadi `.env`.
3. Isi environment variable berikut:

```env
VITE_SUPABASE_URL=https://project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

4. Buka SQL Editor pada dashboard Supabase.
5. Jalankan seluruh isi file `supabase/schema.sql`.
6. Jalankan ulang development server setelah mengubah `.env`.

Schema SQL membuat tabel `glbb_experiments`, mengaktifkan Row Level Security (RLS), menambahkan policy select dan insert untuk demo, serta mendaftarkan tabel ke Supabase Realtime.

> Policy RLS pada project ini sengaja sederhana agar mudah digunakan untuk demo dan praktikum. Untuk production, tambahkan autentikasi dan batasi akses berdasarkan pengguna atau perangkat yang terdaftar.

## Mode Simulasi

Jika `VITE_SUPABASE_URL` atau `VITE_SUPABASE_ANON_KEY` belum diisi, dashboard otomatis masuk ke mode simulasi. Peringatan akan tampil pada halaman utama dan seluruh fitur visual tetap dapat digunakan dengan local state.

Form simulasi menyediakan:

- Jarak A-B dan B-C dalam meter.
- Kecepatan awal dalam meter per detik.
- Besar percepatan simulasi.
- Noise sensor dalam persen.
- Pilihan gerak dipercepat atau diperlambat.

Tombol **Reset** mengembalikan tampilan lokal ke dummy data awal. Tombol ini tidak menghapus data cloud pada Supabase.

## Export CSV

Klik tombol **Export CSV** pada panel riwayat percobaan. Browser akan mengunduh file bernama `smart-motion-track-YYYY-MM-DD.csv`.

## Rumus GLBB

Dashboard menggunakan rumus berikut:

```text
tAB = waktu sensor A ke sensor B
tBC = waktu sensor B ke sensor C
v1 = jarakAB / tAB
v2 = jarakBC / tBC
totalWaktu = tAB + tBC
percepatan = (v2 - v1) / totalWaktu
```

Status gerak ditentukan berdasarkan nilai percepatan:

- Nilai positif: `GLBB Dipercepat`
- Nilai negatif: `GLBB Diperlambat`
- Mendekati nol: `Kecepatan Konstan`

## Struktur Project

```text
.
|-- PRD.md
|-- TASKLIST.md
|-- README.md
|-- .env.example
|-- supabase/
|   `-- schema.sql
`-- src/
    |-- components/
    |   |-- ChartsPanel.jsx
    |   |-- DeviceInfo.jsx
    |   |-- ExperimentTable.jsx
    |   |-- MetricCard.jsx
    |   `-- SimulationPanel.jsx
    |-- lib/
    |   |-- glbbCalculator.js
    |   `-- supabaseClient.js
    |-- services/
    |   `-- experimentService.js
    |-- App.jsx
    |-- index.css
    `-- main.jsx
```

## Catatan Integrasi ESP32

Versi awal dashboard menerima struktur data yang sama dengan tabel `glbb_experiments`. Saat perangkat ESP32 sudah siap, perangkat dapat mengirim hasil pembacaan sensor melalui endpoint atau integrasi Supabase yang sesuai dengan kebijakan keamanan project.
