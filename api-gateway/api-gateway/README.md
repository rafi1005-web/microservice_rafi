# API Gateway untuk Microservices

Struktur:

```
api-gateway/
├── gateway/
│   ├── index.js          # Lampiran A (routing + CORS + /catalog)
│   ├── package.json      # type: module (Bab 3, Langkah 1)
│   ├── Dockerfile        # Bab 5, Langkah 2
│   └── .dockerignore
├── docker-compose.gateway.yml    # Bab 5, Langkah 3 (blok gateway)
├── ecommerce-ui/
│   ├── .env                      # Bab 4, Langkah 1
│   └── src/api/aggregate.patch.js  # Bab 6, Langkah 3
└── test.sh                       # uji dengan curl
```

## Menjalankan lokal
```
cd gateway
npm install        # membuat node_modules dan package-lock.json
node index.js      # Gateway di http://localhost:8080
```
Pastikan product-service (3000), cart-service (3001), review-service (3002) sudah berjalan.

## Docker Compose
Jalankan `npm install` sekali dulu di folder gateway supaya `package-lock.json`
ada (dipakai `npm ci` di Dockerfile). Lalu salin blok `gateway` ke
docker-compose.yml kamu dan jalankan `docker compose up --build`.
