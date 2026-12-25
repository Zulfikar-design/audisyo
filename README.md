# Audisyo — prototipe

Website statis (HTML, CSS, JavaScript) dari desain Google Stitch. Tanpa backend; data dummy disimpan di localStorage browser.

## Deploy ke GitHub Pages
1. Buat repository baru di GitHub.
2. Unggah **isi** folder ini ke root repository (`index.html` harus berada di paling atas).
3. Buka Settings > Pages, pilih Source: "Deploy from a branch", Branch: `main`, folder `/ (root)`, lalu Save.
4. Tunggu beberapa menit; alamatnya `https://<username>.github.io/<nama-repo>/`.

## Halaman dan alur
| File | Halaman | Menuju |
|---|---|---|
| index.html | Beranda | detail, kategori, masuk, tutorial, profil |
| kategori.html | Galeri poster kategori & arsip (`#arsip-berlalu`) | detail |
| detail.html#slug | Detail 14 program | kategori, beranda |
| masuk.html (`#daftar`) | Masuk / Daftar | profil, penyelenggara, admin |
| profil.html | Profil peserta, bookmark, minat, notifikasi | detail |
| penyelenggara.html | Ajukan program | admin |
| admin.html | Setujui / tolak pengajuan | kategori (program yang disetujui tampil) |
| tutorial.html | Panduan | kategori, daftar |

## Akun demo
Tombol "Masuk cepat" ada di halaman Masuk. Login manual menerima email/nomor HP dan kata sandi apa pun;
email berawalan `admin@` atau `penyelenggara@` masuk ke panel terkait.
Tombol "Reset data demo" ada di footer.

Ini prototipe: login tidak diamankan dan panel dapat dibuka langsung lewat URL.

## Mengubah tampilan
`assets/css/style.css` adalah hasil kompilasi Tailwind, hanya berisi class yang sudah dipakai.
Menambahkan class Tailwind baru di HTML perlu kompilasi ulang.
Data program ada di `assets/js/data.js` (kartu di index.html dan kategori.html ditulis langsung di HTML).
