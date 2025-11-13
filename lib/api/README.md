# API Endpoints Reference

Base URL: `${NEXT_PUBLIC_API_BASE}` (default `http://localhost:3000`)

Semua endpoint GET di bawah bersifat publik (tanpa Authorization). Endpoint non-GET tertentu membutuhkan Authorization Bearer token.

## Auth
- POST /auth/register — body: { name, email, password, phone, role }
- POST /auth/login — body: { email, password } → { message, token, role, user }
- GET  /auth/me — Authorization: Bearer

## Kos (Publik GET)
- GET /kos — daftar semua kos
- GET /kos/filter?gender=ALL|MALE|FEMALE — filter kos berdasarkan gender
- GET /kos/:id — detail kos (dapat menyertakan images/facilities/reviews tergantung backend)

### Gambar Kos
- GET /kos-image/:kosId — daftar gambar untuk kos tertentu
- POST /kos-image/:kosId — upload gambar (form-data: image) — Authorization: Bearer

### Fasilitas Kos
- GET    /kos-facility/:kosId — daftar fasilitas untuk kos tertentu
- POST   /kos-facility — body: { kosId, facility } — Authorization: Bearer
- PUT    /kos-facility/:id — body: { facility } — Authorization: Bearer
- DELETE /kos-facility/:id — Authorization: Bearer

### CRUD Kos (Owner)
- POST   /kos — multipart/form-data (name, address, price_per_month, gender, images[]) — Authorization: Bearer
- PUT    /kos/:id — body: Partial<KosItem> — Authorization: Bearer
- DELETE /kos/:id — Authorization: Bearer

## Review
- GET  /review/kos/:kosId — daftar review untuk kos
- POST /review — body: { kosId, comment } — Authorization: Bearer
- PUT  /review/:id/reply — body: { reply } — Authorization: Bearer (owner)

## Booking
- POST   /booking — body: { kosId, start_date, end_date } — Authorization: Bearer
- GET    /booking/my — riwayat booking user — Authorization: Bearer
- GET    /booking/kos — daftar booking untuk owner — Authorization: Bearer
- PATCH  /booking/:id/status — body: { status } — Authorization: Bearer
- DELETE /booking/:id — Authorization: Bearer
- GET    /booking/history?date=YYYY-MM-DD — Authorization: Bearer
- GET    /booking/history?month=MM&year=YYYY — Authorization: Bearer

Catatan:
- Frontend menggunakan GET publik untuk menampilkan Home, Search, dan Detail Kos.
- Jika GET /kos tidak mengembalikan data, frontend mencoba fallback GET /kos/filter?gender=ALL.
- Nilai file gambar bisa berupa filename relatif; frontend akan mem-prefix dengan BASE URL dan encode URI agar tampil.