# Product Overview — To-Do List Life Dashboard

## Deskripsi Proyek

Life Dashboard adalah aplikasi web satu halaman (single-page) yang berfungsi sebagai dasbor produktivitas pribadi. Pengguna dapat memantau waktu, mengelola tugas harian, mencatat tautan penting, dan menyesuaikan tampilan — semuanya tanpa perlu koneksi server atau proses instalasi.

## Tujuan

Menyediakan antarmuka yang bersih dan cepat untuk mendukung rutinitas harian pengguna, dengan data yang tersimpan secara lokal di browser sehingga privasi terjaga.

## Tech Stack

| Lapisan | Teknologi |
|---|---|
| Struktur | HTML5 |
| Tampilan | CSS3 (Custom Properties, Grid, Flexbox) |
| Logika | Vanilla JavaScript (ES6+) |
| Penyimpanan | Browser `localStorage` |
| Backend | Tidak ada |

## Fitur Utama

### Wajib

- **Greeting** — Sapaan dinamis (pagi/siang/sore/malam) berdasarkan jam, disertai jam digital yang diperbarui tiap detik.
- **Focus Timer** — Timer hitung mundur bergaya Pomodoro dengan tombol Mulai, Jeda, dan Reset. Tersedia preset durasi (25, 15, 5 menit) dan notifikasi browser saat waktu habis.
- **To-Do List** — Tambah, centang, dan hapus tugas. Mendukung hapus massal tugas yang sudah selesai. Hitungan tugas tersisa ditampilkan secara real-time. Data persisten via `localStorage`.
- **Quick Links** — Simpan tautan favorit dengan label dan URL. Kartu tautan menampilkan favicon otomatis. Data persisten via `localStorage`.

### Challenge (3 fitur tambahan)

- **Light / Dark Mode** — Toggle tema terang/gelap di header. Menggunakan CSS custom properties. Menghormati preferensi sistem (`prefers-color-scheme`). Pilihan tersimpan di `localStorage`.
- **Custom Name** — Pengguna dapat mengubah nama sapaan melalui form inline. Nama tersimpan di `localStorage` dan langsung ditampilkan.
- **Sort Tasks** — Dropdown untuk mengurutkan daftar tugas: Default, A→Z, Z→A, Selesai dulu, atau Belum selesai dulu.

## Struktur File

```
/
├── index.html          # Markup utama (header, timer, to-do, quick links)
├── css/
│   └── style.css       # Seluruh styling + CSS custom properties tema
├── js/
│   └── script.js       # Seluruh logika aplikasi
└── .kiro/
    └── steering/
        └── product.md  # Dokumen ini
```

## Penyimpanan Data (localStorage keys)

| Key | Isi |
|---|---|
| `userName` | Nama pengguna (string) |
| `theme` | Tema aktif: `"light"` atau `"dark"` |
| `tasks` | Array objek tugas `{ id, text, done, createdAt }` |
| `links` | Array objek tautan `{ id, label, url }` |

## Batasan & Keputusan Desain

- Tidak ada framework JS — semua logika ditulis dengan Vanilla JS murni sesuai ketentuan proyek.
- Tidak ada backend atau database — data hanya hidup di browser pengguna.
- Tidak ada sistem autentikasi — aplikasi dirancang untuk penggunaan pribadi di perangkat sendiri.
- Kompatibel dengan Chrome, Firefox, dan Edge versi modern.
- Dapat dijalankan langsung dengan membuka `index.html` di browser (tidak perlu server lokal).

## Target Pengguna

Individu yang menginginkan dasbor produktivitas ringan dan cepat tanpa kerumitan setup atau ketergantungan layanan eksternal.
