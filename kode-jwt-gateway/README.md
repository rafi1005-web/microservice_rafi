# Kode Modul: Autentikasi dan Otorisasi JWT di API Gateway

Kode lengkap dari panduan *Autentikasi dan Otorisasi di API Gateway* (Arif Nofriadi, Edisi November 2026), dari Bab 3 sampai Bab 8, ditambah skrip uji untuk Bab 9.

## Isi

```
gateway/                         Lampiran A (Bab 3 sampai 6, dan 8)
    package.json  .env.example  .gitignore  .dockerignore  Dockerfile
    users.js  auth.js  policy.js  index.js
ecommerce-ui/                    Bab 7 dan Lampiran B
    .env.example
    src/auth/        tokenStore.js  AuthContext.js  AuthProvider.jsx
    src/api/         http.js  authApi.js  productApi.js
    src/pages/       LoginPage.jsx  CartPage.jsx  ProductDetailPage.jsx
    src/components/  RequireAuth.jsx  Navbar.jsx  ReviewForm.jsx
    src/App.jsx
    src/index.css-tambahan.css   (ditempel ke akhir src/index.css)
docker/                          Bab 8
    docker-compose.gateway-block.yml  .env.example  .gitignore
tes/uji-gateway.sh               Uji otomatis Bab 3, 5, dan 9 (Git Bash)
```

## Cara memasang

### 1. Gateway (Bab 3 sampai 6)

1. Salin `auth.js`, `users.js`, `policy.js`, `index.js`, dan `Dockerfile` ke folder `gateway` kamu.
2. Kalau `index.js` kamu sudah punya endpoint `/catalog`, jangan timpa mentah-mentah. Tempel blok `/catalog` itu di tempat yang ditandai komentar di atas rute login. Endpoint itu harus berada di atas `app.use(authenticate)`, kalau tidak `authorize` menolaknya dengan 404 (default deny).
3. Di folder `gateway`, pasang paket dan skrip start. Kalau `package.json` kamu sudah ada, jangan ditimpa:
   ```
   npm install jsonwebtoken@9 bcryptjs express-rate-limit@8
   npm pkg set scripts.start="node --env-file=.env index.js"
   ```
4. Buat secret dan simpan di `.env` (folder `gateway`):
   ```
   node -p "require('crypto').randomBytes(32).toString('hex')"
   ```
   ```
   JWT_SECRET=hasil-perintah-tadi
   ```
5. Jalankan dengan `npm start`. Perlu Node.js 20.6 ke atas.

Akun contoh: `budi` (id 1), `siti` (id 2), `admin` (id 3). Password semuanya `rahasia123`. Kolom `id` di `users.js` harus sama dengan `user_id` di data keranjang dan review.

### 2. React (Bab 7)

1. Salin isi `ecommerce-ui/src` ke `src` di proyek `ecommerce-ui`, sesuai nama foldernya. `App.jsx`, `Navbar.jsx`, `http.js`, `productApi.js`, `CartPage.jsx`, `ProductDetailPage.jsx`, dan `ReviewForm.jsx` menggantikan versi lama.
2. Tempel isi `index.css-tambahan.css` ke akhir `src/index.css`.
3. Pastikan `.env` React menunjuk ke gateway (lihat `ecommerce-ui/.env.example`), lalu jalankan ulang `npm run dev`.

Berkas ini memakai bagian dari panduan sebelumnya yang tidak berubah: `api/aggregate`, `api/cartApi`, `api/reviewApi`, `hooks/useAsync`, `utils/format`, `components/AsyncView`, `components/StarRating`, dan `pages/ProductListPage`.

### 3. Docker Compose (Bab 8)

1. Buat `.env` di folder yang sama dengan `docker-compose.yml`, isi `JWT_SECRET=...` (lihat `docker/.env.example`).
2. Ganti blok `gateway` di `docker-compose.yml` dengan isi `docker/docker-compose.gateway-block.yml`.
3. Hapus bagian `ports` dari semua service dan database. Hanya gateway yang boleh punya `ports`.
4. Jalankan. Kalau di foldermu ada lebih dari satu berkas compose, sebut berkasnya:
   ```
   docker compose -f docker-compose.yml up --build
   ```

### 4. Uji

Dengan gateway dan service berjalan: `bash tes/uji-gateway.sh`. Skrip ini tidak menghapus data.

## Hal yang sengaja tidak ada di kode

- Kode `console.log` sementara di product-service (Bab 4, Langkah 4). Dipasang untuk percobaan lalu dihapus.
- Baris `JWT_EXPIRES_IN` dan `LOGIN_LIMIT` di `.env`. Hanya dipakai saat menguji token kedaluwarsa dan batas login, lalu dihapus.
- Pemeriksaan pemilik item atau pesanan di dalam service (Bab 5, bagian "Yang tidak bisa dijaga gateway"). Gateway tidak bisa memeriksanya, jadi harus ditulis di cart-service dan order-service. Polanya: baca header `X-User-Id` dan `X-User-Role`, lalu bandingkan dengan pemilik data.
- Percobaan 5 di Bab 9 (mengubah `jwt.verify` sementara). Itu perubahan sementara yang harus dikembalikan, jadi tidak dijadikan kode.

## Kalau login selalu gagal

Hash password di `users.js` disalin dari panduan. Kalau `rahasia123` tidak diterima, buat hash baru di folder `gateway` dan ganti `passwordHash`-nya:

```
node -e "import('bcryptjs').then(({ default: bcrypt }) => console.log(bcrypt.hashSync('rahasia123', 10)))"
```

Daftar masalah lain ada di Bab 10 panduan.
