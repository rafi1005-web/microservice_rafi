// Bab 6, Langkah 3: perubahan untuk src/api/aggregate.js di ecommerce-ui.
// File aggregate.js asli tidak ada di panduan, jadi ini hanya bagian yang berubah.
// Fungsi lain di file itu (misalnya yang memakai getCart dan getProduct) dibiarkan.

// 1) Ganti tiga baris import di bagian atas menjadi:
import { request } from './http'
import { getCart } from './cartApi'
import { getProduct } from './productApi' // getProducts tidak dipakai lagi
import { getProductReviews } from './reviewApi'

// 2) Ganti seluruh fungsi getProductsWithRating dengan:

// Daftar produk beserta ringkasan rating.
// Penggabungan sekarang dilakukan gateway: browser cukup memanggil /catalog satu kali.
export async function getProductsWithRating() {
  const response = await request(import.meta.env.VITE_PRODUCT_URL, '/catalog')
  return response.data
}
