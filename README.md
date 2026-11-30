# Katalog & Daftar Tontonan Anime (Tugas Pertemuan 8)

Aplikasi web Single Page Application (SPA) untuk menjelajahi katalog anime, melihat detail lengkap beserta lagu tema, menyimpan daftar tontonan (_Watchlist_) ke dalam kategori kustom, serta mencatat ulasan pribadi secara lokal.

- **Nama:** Ferdinan Mahrus
- **NIM:** 1247050064
- **Live Demo:** [https://ferdinanmahrus.vercel.app/tugas-8]

---

## Fitur Utama

1. **Eksplorasi Katalog & Filter (`/`):**
   - Pencarian judul anime secara _real-time_.
   - Filter berdasarkan **Tipe/Format** (`TV`, `Movie`, `ONA`, `OVA`, `Music`, `Special`).
   - Pengurutan (_Sorting_) berdasarkan popularitas, skor tertinggi/terendah, dan abjad judul (`A-Z` / `Z-A`).
   - Navigasi halaman (_Pagination_) dengan sinkronisasi penuh ke parameter URL (`useSearchParams`).
2. **Halaman Detail Lengkap (`/anime/:id`):**
   - Menampilkan poster resolusi tinggi, skor rata-rata, studio produksi, jumlah & durasi episode, tahun rilis, daftar genre, sinopsis, serta tautan trailer YouTube.
   - Menampilkan **Related Entries** (sekuel, prekuel, adaptasi) yang dapat diklik langsung.
   - Integrasi **Jikan REST API v4** untuk menampilkan daftar lagu **Opening Theme** dan **Ending Theme**.
   - **Form Ulasan Pribadi** dengan validasi input (rating & komentar minimal 5 karakter) yang tersimpan lokal menggunakan `localStorage`.
3. **Manajemen Watchlist & Kategori Kustom (`/watchlist`):**
   - Tampilan grid kartu visual dengan fitur pencarian internal dan filter tipe.
   - Pembuatan dan penghapusan folder/kategori daftar tontonan kustom (contoh: _Watchlist Utama_, _Musik_, dll.) dengan validasi nama daftar.

---

## Arsitektur & Penerapan Konsep React

Proyek ini dibangun menggunakan **React + Vite** dan **React Router DOM** dengan pemisahan struktur kode (_separation of concerns_):

- **Routing & Navigasi:** `BrowserRouter` dengan nested route (`Layout` berisi `Navbar` + `Outlet`) serta dynamic route `/anime/:id` menggunakan `useParams()`.
- **5 Jenis State Management:**
  1. **Local State (`useState`):** Kontrol buka/tutup menu navigasi responsif (`Navbar`) dan tab kategori aktif (`WatchlistPage`).
  2. **Global State (`Context API`):** `WatchlistContext` untuk berbagi data watchlist dan daftar kategori kustom lintas halaman.
  3. **Server State (Custom Hook):** `useAnimeSearch.js` mengelola status `animeList`, `pagination`, `loading`, dan `error`.
  4. **URL State (`useSearchParams`):** Menyimpan state pencarian (`q`), filter tipe (`type`), `sortBy`, dan `page` langsung pada URL.
  5. **Form State (Controlled Components):** Input terkontrol dengan validasi error pada form ulasan pribadi (`AnimeDetailPage`) dan form buat kategori daftar (`WatchlistPage`).
- **Service Layer (`src/services/animeService.js`):** Memisahkan logika pengambilan data dari **AniList GraphQL API** (`https://graphql.anilist.co`) dan **Jikan REST API v4** (`https://api.jikan.moe/v4`).

---

## Struktur Folder

```text
src/
├── components/
│   ├── AnimeCard.jsx        # Kartu anime reusable dengan tombol tambah/hapus watchlist
│   ├── FilterControls.jsx   # Komponen pencarian, filter tipe, dan sorting
│   ├── Layout.jsx           # Kerangka utama halaman (Navbar + Outlet)
│   ├── Navbar.jsx           # Navigasi utama dengan indikator jumlah watchlist
│   └── Pagination.jsx       # Navigasi halaman katalog
├── context/
│   └── WatchlistContext.jsx # Global state & persistensi localStorage untuk watchlist
├── hooks/
│   └── useAnimeSearch.js    # Custom hook untuk fetching & state API
├── pages/
│   ├── AnimeDetailPage.jsx  # Halaman detail anime, tema lagu, related entries, & ulasan
│   ├── HomePage.jsx         # Halaman utama katalog anime
│   └── WatchlistPage.jsx    # Halaman manajemen daftar tontonan & kategori
├── services/
│   └── animeService.js      # Integrasi AniList GraphQL API & Jikan API
├── App.jsx                  # Konfigurasi routing client-side
└── main.jsx                 # Entry point aplikasi
```

---

## 🚀 Cara Menjalankan Secara Lokal

1. **Clone repositori ini:**

   ```bash
   git clone https://github.com/pikaxell/anime-list-app
   cd anime-list-app
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
