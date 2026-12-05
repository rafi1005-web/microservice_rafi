#!/usr/bin/env bash
# Uji cepat gateway (Bab 3, Bab 5, dan Bab 9). Jalankan di Git Bash atau terminal Linux/macOS
# setelah gateway dan service berjalan. Perlu curl dan node.
#
# Skrip ini tidak menghapus data. Request DELETE hanya dikirim dengan token yang
# pasti ditolak gateway (token customer, token yang diubah, dan token secret lain).
#
# Contoh:  bash tes/uji-gateway.sh
#          BASE=http://localhost:8080 bash tes/uji-gateway.sh

BASE="${BASE:-http://localhost:8080}"
GATEWAY_DIR="$(cd "$(dirname "$0")/../gateway" && pwd)"
LULUS=0
GAGAL=0

status() { curl -s -o /dev/null -w '%{http_code}' "$@"; }

cek() { # cek "keterangan" kode_yang_diharapkan kode_yang_didapat
    if [ "$2" = "$3" ]; then
        echo "OK     $1 -> $3"
        LULUS=$((LULUS + 1))
    else
        echo "GAGAL  $1 -> dapat $3, seharusnya $2"
        GAGAL=$((GAGAL + 1))
    fi
}

ambil_token() { # ambil_token username
    curl -s -X POST "$BASE/auth/login" \
        -H "Content-Type: application/json" \
        -d "{\"username\": \"$1\", \"password\": \"rahasia123\"}" \
        | node -p "JSON.parse(require('fs').readFileSync(0)).data.token" 2>/dev/null
}

TOKEN="$(ambil_token budi)"
if [ -z "$TOKEN" ]; then
    echo "Login budi gagal. Pastikan gateway berjalan di $BASE dan batas login belum terlewati."
    exit 1
fi

# Token palsu 1: isi token diubah (role jadi admin), tanda tangan tetap yang lama (Bab 9, Percobaan 1).
FAKE="$(node -e "
const [h, p, s] = process.argv[1].split('.')
const payload = JSON.parse(Buffer.from(p, 'base64url'))
payload.role = 'admin'
console.log([h, Buffer.from(JSON.stringify(payload)).toString('base64url'), s].join('.'))
" "$TOKEN")"

# Token palsu 2: ditandatangani dengan secret lain (Bab 9, Percobaan 2). Perlu npm install di folder gateway.
OTHER="$(cd "$GATEWAY_DIR" && node -e "import('jsonwebtoken').then(({ default: jwt }) => console.log(jwt.sign({ role: 'admin' }, 'secret-lain-yang-cukup-panjang-123456', { subject: '3', issuer: 'toko-gateway', expiresIn: '5m' })))" 2>/dev/null)"

echo "== Login dan profil (Bab 3 dan 4) =="
cek "Login password salah"                 401 "$(status -X POST "$BASE/auth/login" -H 'Content-Type: application/json' -d '{"username": "budi", "password": "salah"}')"
cek "Login username tidak terdaftar"       401 "$(status -X POST "$BASE/auth/login" -H 'Content-Type: application/json' -d '{"username": "tidakada", "password": "salah"}')"
cek "Login tanpa body"                     400 "$(status -X POST "$BASE/auth/login" -H 'Content-Type: application/json' -d '{}')"
cek "GET /auth/me tanpa token"             401 "$(status "$BASE/auth/me")"
cek "GET /auth/me token asal-asalan"       401 "$(status "$BASE/auth/me" -H 'Authorization: Bearer sampah')"
cek "GET /auth/me token sah"               200 "$(status "$BASE/auth/me" -H "Authorization: Bearer $TOKEN")"

echo
echo "== Aturan akses (Bab 5) =="
cek "GET /carts/1 tanpa token"             401 "$(status "$BASE/carts/1")"
cek "GET /carts/2 oleh budi (milik siti)" 403 "$(status "$BASE/carts/2" -H "Authorization: Bearer $TOKEN")"
cek "POST /carts dengan user_id 2"         403 "$(status -X POST "$BASE/carts" -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{"user_id": 2, "product_id": 1, "quantity": 1}')"
cek "DELETE /products/1 oleh customer"     403 "$(status -X DELETE "$BASE/products/1" -H "Authorization: Bearer $TOKEN")"
cek "GET /admin (rute tidak dikenal)"      404 "$(status "$BASE/admin")"

echo
echo "== Percobaan membobol (Bab 9) =="
cek "Isi token diubah"                     401 "$(status -X DELETE "$BASE/products/1" -H "Authorization: Bearer $FAKE")"
if [ -n "$OTHER" ]; then
    cek "Token dari secret lain"           401 "$(status -X DELETE "$BASE/products/1" -H "Authorization: Bearer $OTHER")"
else
    echo "LEWAT  Token dari secret lain (jalankan npm install di folder gateway dulu)"
fi
cek "Header identitas palsu tanpa token"   401 "$(status "$BASE/carts/1" -H 'X-User-Id: 1' -H 'X-User-Role: admin')"
cek "Path diakali /carts/1/../2"           404 "$(status --path-as-is "$BASE/carts/1/../2" -H "Authorization: Bearer $TOKEN")"
cek "Rute publik dengan token rusak"       200 "$(status "$BASE/products" -H 'Authorization: Bearer sampah')"

echo
echo "Lulus: $LULUS, gagal: $GAGAL"
echo "Yang belum diuji skrip ini: token kedaluwarsa (JWT_EXPIRES_IN=8s) dan batas login (LOGIN_LIMIT=3), lihat Bab 4 Langkah 5 dan Bab 6 Langkah 3."
[ "$GAGAL" -eq 0 ]
