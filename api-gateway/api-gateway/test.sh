#!/usr/bin/env bash
# Pengujian dari Bab 3 (Langkah 5 dan 6), Bab 5 (Langkah 4), dan Bab 6 (Langkah 2).
# Jalankan setelah ketiga service dan gateway berjalan:  bash test.sh
GW=${1:-http://localhost:8080}

echo "== GET produk lewat gateway =="
curl -s "$GW/products/1"; echo
echo "== GET review produk =="
curl -s "$GW/reviews/product/1"; echo
echo "== GET keranjang =="
curl -s "$GW/carts/1"; echo

echo "== POST review =="
curl -s -X POST "$GW/reviews" \
  -H "Content-Type: application/json" \
  -d '{"product_id": 1, "user_id": 2, "rating": 5, "comment": "Mantap"}'; echo

echo "== Preflight CORS (OPTIONS) =="
curl -i -s -X OPTIONS "$GW/reviews" \
  -H "Origin: http://localhost:5173" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: content-type"; echo

echo "== Aggregation /catalog =="
curl -s "$GW/catalog"; echo
