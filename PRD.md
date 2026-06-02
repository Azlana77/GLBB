# Product Requirements Document
## Smart Motion Track

## Ringkasan Produk
Smart Motion Track adalah dashboard web IoT untuk memantau hasil praktikum Gerak Lurus Berubah Beraturan (GLBB). Dashboard menerima data dari alat berbasis ESP32 atau menghasilkan data simulasi saat Supabase belum dikonfigurasi.

## Latar Belakang
Praktikum GLBB memerlukan pengukuran waktu yang cukup presisi untuk memahami perubahan kecepatan dan percepatan. Smart Motion Track menggunakan tiga sensor infrared sebagai gerbang waktu: sensor A sebagai titik awal, sensor B sebagai titik tengah, dan sensor C sebagai titik akhir. Dashboard membantu guru dan siswa melihat hasil pengukuran secara cepat melalui laptop maupun ponsel.

## Tujuan
- Menampilkan hasil pengukuran alat GLBB secara jelas dan mudah dibaca.
- Menghitung waktu tempuh, kecepatan, percepatan, dan status gerak secara konsisten.
- Menyediakan simulasi praktikum agar dashboard tetap dapat digunakan tanpa perangkat keras.
- Menyimpan dan memantau riwayat percobaan melalui Supabase saat sudah dikonfigurasi.
- Memudahkan ekspor data percobaan ke CSV untuk kebutuhan laporan.

## Pengguna Utama
- Siswa yang melakukan praktikum GLBB.
- Guru atau dosen yang memantau dan menjelaskan hasil pengukuran.
- Pengembang alat yang melakukan demonstrasi atau pengujian awal.

## Fitur Utama
1. Dashboard ringkasan hasil percobaan terbaru.
2. Status sumber data, koneksi Supabase, dan status realtime.
3. Strip lintasan sensor A-B-C untuk membaca alur pengukuran.
4. Form simulasi data GLBB dipercepat atau diperlambat.
5. Tabel riwayat percobaan.
6. Grafik hubungan kecepatan terhadap waktu (v-t).
7. Grafik hubungan posisi terhadap waktu (s-t).
8. Ekspor riwayat percobaan ke CSV.
9. Panel informasi komponen alat.
10. Mode fallback simulasi dengan data awal jika Supabase belum dikonfigurasi.

## User Flow
1. Pengguna membuka dashboard.
2. Dashboard memeriksa konfigurasi Supabase.
3. Jika Supabase tersedia, dashboard mengambil data dan berlangganan perubahan realtime.
4. Jika Supabase belum tersedia, dashboard menampilkan peringatan dan menggunakan data simulasi lokal.
5. Pengguna membaca percobaan terbaru, metrik GLBB, grafik, dan riwayat data.
6. Pengguna dapat menambahkan satu atau lima data simulasi, mengatur parameter simulasi, atau mereset data.
7. Pengguna dapat mengekspor riwayat menjadi CSV.

## Kebutuhan Fungsional
- Dashboard menampilkan status konfigurasi Supabase dan realtime.
- Dashboard menghitung `tAB`, `tBC`, `v1`, `v2`, percepatan, total waktu, dan total jarak.
- Dashboard menentukan status gerak: `GLBB Dipercepat`, `GLBB Diperlambat`, atau `Kecepatan Konstan`.
- Pengguna dapat mengatur jarak A-B, jarak B-C, kecepatan awal, besar percepatan, noise sensor, dan arah perubahan kecepatan.
- Dashboard menambahkan data simulasi ke local state dan mencoba menyimpan ke Supabase jika dikonfigurasi.
- Dashboard menampilkan data terbaru lebih dahulu pada tabel.
- Dashboard membuat CSV dari data riwayat yang sedang tampil.
- Dashboard tetap dapat digunakan tanpa environment variable Supabase.

## Kebutuhan Non-Fungsional
- Dibangun dengan React, Vite, Tailwind CSS v4, Supabase JS, Recharts, dan Lucide React.
- Responsif untuk layar laptop dan ponsel.
- Struktur kode modular agar mudah dikembangkan.
- Antarmuka memiliki kontras yang jelas, label eksplisit, dan status yang mudah dipahami.
- Build production harus berhasil dijalankan dengan `npm run build`.

## Struktur Data
Tabel `glbb_experiments` menyimpan:
- `id`: UUID percobaan.
- `experiment_code`: kode singkat percobaan.
- `created_at`: waktu pencatatan.
- `sensor_a_time`, `sensor_b_time`, `sensor_c_time`: cap waktu sensor.
- `t_ab`, `t_bc`: waktu tempuh antar sensor.
- `distance_ab`, `distance_bc`: jarak antar sensor.
- `velocity_1`, `velocity_2`: kecepatan pada segmen lintasan.
- `acceleration`: percepatan hasil perhitungan.
- `status`: klasifikasi gerak.
- `source`: sumber data.
- `note`: catatan opsional.

## Integrasi Supabase
- Konfigurasi menggunakan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.
- Data dibaca dari tabel `glbb_experiments`.
- Perubahan tabel dipantau melalui Supabase Realtime.
- Jika konfigurasi kosong atau operasi jaringan gagal, aplikasi tetap berjalan dengan data lokal dan memberi informasi kepada pengguna.

## Batasan Versi Awal
- Belum ada autentikasi pengguna.
- Policy Row Level Security masih terbuka untuk demo praktikum.
- Belum ada pengaturan jarak sensor dari perangkat keras.
- Dashboard berfokus pada satu alat dan satu lintasan.
- Reset pada dashboard hanya mereset data lokal, tidak menghapus tabel Supabase.

## Kriteria Keberhasilan
- Dashboard dapat dibuka dan digunakan tanpa konfigurasi Supabase.
- Dummy data langsung terlihat pada kunjungan pertama.
- Data simulasi dapat ditambahkan, diringkas, digrafikkan, dan diekspor.
- Saat Supabase dikonfigurasi, data cloud dapat dimuat dan data baru dapat masuk secara realtime.
- Tampilan nyaman digunakan melalui laptop dan ponsel.
- Build production berhasil tanpa error.
