# Skin Type Compass

Buat aplikasi web dengan judul Aplikasi Konsultasi dan Pencatatan Jenis Kulit dengan ketentuan harus ada users admin/client. Min 3 halaman, punya data mockupBuat sebuah aplikasi web responsif bernama **BeautyShelf**, yaitu platform informasi konsultasi dan pencatatan jenis kulit (Skin Type Consultation & Tracking).

### 1. Konsep Aplikasi
BeautyShelf merupakan aplikasi yang membantu pengguna mengenali jenis kulit melalui kuesioner sederhana. Setelah mengisi kuesioner, pengguna akan memperoleh hasil identifikasi jenis kulit serta informasi perawatan kulit secara umum berdasarkan hasil tersebut.

Aplikasi memiliki dua jenis pengguna:
- **Client (User):** Pengguna yang dapat mengisi kuesioner, melihat hasil identifikasi jenis kulit, membaca informasi perawatan, dan melihat riwayat konsultasi.
- **Admin:** Pengelola aplikasi yang dapat mengelola data pengguna, informasi jenis kulit, rekomendasi perawatan umum, dan melihat hasil konsultasi pengguna.

### 2. Desain dan Tampilan
Gunakan desain modern, minimalis, feminin, dan elegan dengan tema beauty and skincare.

Ketentuan desain:
- Warna utama: Soft pink, cream, beige, dan putih.
- Gunakan font modern yang mudah dibaca.
- Layout bersih dan tidak terlalu ramai.
- Gunakan card untuk menampilkan informasi.
- Tambahkan ikon yang relevan dengan skincare.
- Gunakan sidebar navigation untuk dashboard.
- Pastikan responsif untuk desktop dan mobile.
- Gunakan bahasa Indonesia untuk seluruh konten aplikasi.

### 3. Halaman Client (Pengguna)

**A. Dashboard Client**
- Menampilkan sapaan kepada pengguna.
- Menampilkan ringkasan jenis kulit terakhir yang teridentifikasi.
- Menampilkan rekomendasi perawatan kulit secara umum.
- Menampilkan tombol "Mulai Konsultasi".
- Menampilkan riwayat konsultasi terakhir.

**B. Skin Consultation (Kuesioner Jenis Kulit)**
Buat formulir kuesioner interaktif untuk membantu pengguna mengenali jenis kulit.

Pertanyaan meliputi:
1. Bagaimana kondisi kulit wajah setelah mencuci muka?
2. Bagaimana kondisi kulit setelah beberapa jam tanpa menggunakan skincare?
3. Apakah wajah sering terlihat berminyak?
4. Apakah kulit sering terasa kering atau tertarik?
5. Apakah pori-pori wajah terlihat besar?
6. Apakah kulit mudah mengalami kemerahan atau iritasi?
7. Bagaimana kondisi kulit di area T-zone (dahi, hidung, dan dagu)?

Gunakan pilihan jawaban berbentuk radio button atau pilihan card.

Setelah semua pertanyaan dijawab, tampilkan hasil identifikasi berdasarkan pola jawaban:
- Normal Skin
- Oily Skin
- Dry Skin
- Combination Skin
- Sensitive Skin

Tampilkan hasil berupa nama jenis kulit, deskripsi karakteristik, dan informasi perawatan umum yang sesuai.

**C. Skin Profile**
- Menampilkan jenis kulit pengguna.
- Menampilkan karakteristik kulit.
- Menampilkan hasil konsultasi terakhir.
- Menampilkan riwayat perubahan hasil konsultasi.
- Menyediakan tombol untuk melakukan konsultasi ulang.

**D. Skincare Information**
Buat halaman berisi informasi perawatan kulit berdasarkan jenis kulit, seperti:
- Basic skincare routine.
- Tips menjaga kesehatan kulit.
- Informasi kandungan skincare secara umum.
- Bahan yang umum digunakan untuk setiap jenis kulit.
- Rekomendasi urutan penggunaan skincare.

Informasi harus bersifat edukatif dan tidak mengklaim sebagai diagnosis medis.

### 4. Halaman Admin

**A. Admin Dashboard**
Tampilkan ringkasan data aplikasi berupa:
- Total pengguna terdaftar.
- Total konsultasi.
- Jumlah pengguna berdasarkan jenis kulit.
- Konsultasi terbaru.
- Grafik distribusi jenis kulit pengguna.

**B. User Management**
Admin dapat:
- Melihat daftar pengguna.
- Melihat nama, email, dan tanggal registrasi.
- Melihat jenis kulit masing-masing pengguna.
- Melakukan pencarian dan filter pengguna.

**C. Skin Type Management**
Admin dapat mengelola informasi jenis kulit:
- Normal Skin.
- Oily Skin.
- Dry Skin.
- Combination Skin.
- Sensitive Skin.

Setiap jenis kulit memiliki deskripsi, karakteristik, dan informasi perawatan umum.

Admin dapat menambah, mengedit, dan menghapus informasi jenis kulit.

**D. Consultation Records**
Admin dapat:
- Melihat seluruh hasil konsultasi pengguna.
- Melihat nama pengguna dan tanggal konsultasi.
- Melihat hasil identifikasi jenis kulit.
- Melihat riwayat konsultasi.

### 5. Mockup Data
Jangan membuat aplikasi dengan halaman kosong. Isi aplikasi menggunakan data dummy yang realistis.

Buat minimal:
- 8 data pengguna.
- 10 data konsultasi.
- 5 kategori jenis kulit.
- Minimal 3 informasi perawatan untuk setiap jenis kulit.

Contoh data pengguna:
- Alya Putri | alya@gmail.com | Oily Skin
- Nadia Safitri | nadia@gmail.com | Dry Skin
- Citra Maharani | citra@gmail.com | Combination Skin
- Dinda Aulia | dinda@gmail.com | Normal Skin
- Sarah Amelia | sarah@gmail.com | Sensitive Skin

Gunakan data tersebut untuk mengisi tabel, dashboard, grafik, dan riwayat konsultasi.

### 6. Fitur dan Fungsionalitas
Pastikan seluruh tombol dan navigasi berfungsi.

Implementasikan:
- Login dan registrasi.
- Role-based access untuk Admin dan Client.
- Dashboard berbeda berdasarkan role.
- Form kuesioner yang dapat diisi.
- Sistem penghitungan hasil identifikasi berdasarkan jawaban kuesioner.
- Penyimpanan hasil konsultasi.
- Riwayat konsultasi.
- CRUD data jenis kulit oleh Admin.
- CRUD informasi perawatan oleh Admin.
- Pencarian dan filter data pengguna.

Gunakan localStorage atau mock data sebagai penyimpanan sementara jika backend belum tersedia. Pastikan data hasil konsultasi tetap tersimpan ketika halaman di-refresh.

### 7. Akun Demo
Sediakan akun demo untuk pengujian:

Admin:
Email: admin@beautyshelf.com
Password: admin123

Client:
Email: user@beautyshelf.com
Password: user123

Pastikan masing-masing akun diarahkan ke dashboard sesuai role.

### 8. Ketentuan Akhir
- Aplikasi minimal memiliki 3 halaman utama atau lebih.
- Memiliki dua role pengguna, Admin dan Client.
- Memiliki mockup data yang sudah terisi.
- Seluruh halaman saling terhubung melalui navigasi.
- Tampilan harus konsisten dan profesional.
- Jangan hanya membuat desain statis. Buat interaksi yang benar-benar dapat dicoba.
- Prioritaskan implementasi fitur utama agar aplikasi dapat didemonstrasikan dengan baik.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://skin-type-compass.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/e58a539a-e9d1-413b-90db-6a7cde6c7ad4).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
