# WebGIS Papua Selatan

WebGIS berbasis web yang menampilkan peta wilayah administrasi kecamatan di Kabupaten Merauke, Papua Selatan, lengkap dengan data kependudukan dan wilayah. Peta dibuat dengan QGIS, diekspor ke web, lalu dilengkapi sistem login dan form input data lokasi.

**Demo:** https://github.com/pubgcod8-design/proyek-webGIS

## Fitur

- Peta interaktif hasil ekspor QGIS (zoom, geser, pop-up informasi per kecamatan).
- Login dan pendaftaran akun sebelum masuk ke WebGIS.
- Form input data lokasi lewat web: pengguna mengklik peta untuk menentukan titik, mengisi nama dan keterangan, lalu menyimpannya.
- Titik yang diinput tampil langsung sebagai marker di peta utama.
- Tampilan halaman login bertema Papua Selatan (fajar di savana Merauke, rumah semut musamus, dan motif Asmat).

## Data

Data atribut pada peta berasal dari BPS Kabupaten Merauke dan Kemendikdasmen.

| Atribut | Keterangan |
|---|---|
| WADMKC | Nama wilayah administrasi kecamatan |
| Kode kecamatan | Kode wilayah kecamatan |
| Jumlah penduduk | Jumlah penduduk per kecamatan |
| Kepadatan penduduk | Jumlah penduduk per satuan luas wilayah |
| Luas wilayah | Luas kecamatan |
| Jumlah desa | Banyaknya desa/kelurahan di kecamatan |

Sumber data:

- BPS Kabupaten Merauke
- Kemendikdasmen (Kementerian Pendidikan Dasar dan Menengah)

Data diolah untuk keperluan tugas perkuliahan. Seluruh hak atas data asli tetap dimiliki oleh sumbernya.

## Teknologi

- **QGIS**: pengolahan data spasial dan pembuatan peta
- **Leaflet**: pustaka peta web (hasil ekspor QGIS)
- **Supabase**: autentikasi (login) dan database titik lokasi
- **HTML, CSS, JavaScript**: antarmuka web
- **GitHub Pages**: hosting

## Struktur folder

```
.
├── index.html            # Halaman peta utama (hasil ekspor QGIS, diproteksi login)
├── login.html            # Halaman masuk
├── daftar.html           # Halaman pendaftaran akun
├── input.html            # Form input data lokasi
├── config.js             # Konfigurasi Supabase (URL dan anon key)
├── guard.js              # Proteksi halaman (cek login, logout)
├── layer-supabase.js     # Menampilkan data Supabase di peta
├── tema.css, latar.js    # Tema tampilan login dan daftar
├── supabase.sql          # Skrip pembuatan tabel database
├── data/, js/, css/ ...  # Berkas hasil ekspor QGIS
└── README.md
```

## Akun percobaan

Untuk mencoba tanpa mendaftar, gunakan akun berikut:

- Akun Admin
- **Email:** abcd@gmail.com
- **Password:** 12345678
- Akun Member
- **Email:** efgh@gmail.com
- **Password:** 12345678

Anda juga bisa membuat akun sendiri lewat halaman **Daftar**.

## Cara menjalankan secara lokal

1. Unduh atau clone repositori ini.
2. Buka folder di Visual Studio Code, lalu jalankan ekstensi **Live Server**.
3. Buka `index.html`. Anda akan diarahkan ke halaman login.

## Konfigurasi Supabase (untuk yang ingin memakai backend sendiri)

1. Buat project di [supabase.com](https://supabase.com).
2. Jalankan isi `supabase.sql` di **SQL Editor**.
3. Salin **Project URL** dan **anon public key** dari *Settings → API* ke `config.js`.
4. Atur pendaftaran akun di *Authentication → Sign In / Providers → Email*.
5. Isi **Site URL** di *Authentication → URL Configuration* dengan alamat GitHub Pages Anda.

## Catatan keamanan

- Akses data di Supabase dibatasi dengan Row Level Security: hanya pengguna yang sudah login yang dapat membaca dan menambah data.
- Proteksi login pada GitHub Pages berjalan di sisi browser. Berkas peta di folder `data/` tetap dapat diakses langsung lewat URL karena GitHub Pages bersifat statis.
- Hanya anon key yang boleh ada di repositori. Jangan pernah mengunggah `service_role` key.

## Pembuat

- Nama: JOSEPH ARIEL PRASETYA
- NIM: 202557201050
- Mata kuliah: Sistem Informasi Geografis 
