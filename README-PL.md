# Instrukcja uruchomienia (Cloudflare Pages + D1)

## 1) Repozytorium
Wrzuć cały ten folder do repozytorium GitHub (zachowaj strukturę katalogów, w tym `/functions`).

## 2) Cloudflare Pages
- Utwórz projekt Pages > *Connect to Git* > wskaż repozytorium.
- **Build command**: (pusta) — dla czystego HTML/CSS/JS.
- **Build output directory**: `/` (root).

## 3) Baza danych D1
- Cloudflare > D1 > *Create database* (np. `appointments-db`).
- W konsoli D1 uruchom `schema.sql`.
- W Pages > Settings > Functions > *D1 Database Bindings* dodaj binding:
  - **Variable name**: `DB`
  - **Database**: wybierz swoją bazę.

## 4) Użycie
- Formularz: `/umow.html` (POST do `/api/appointments`).
- Panel admina: `/admin/` (login/hasło: `123` / `123`).
- Listowanie: GET `/api/appointments` (wymaga Authorization `Basic MTIzOjEyMw==`).
- Usuwanie: DELETE `/api/appointments/:id` (wymaga autoryzacji).

## 5) Zmiana loginu/hasła
- Zmień stałą `BASIC_EXPECTED` w `/admin/index.html`.
- Zmień warunek weryfikacji w:
  - `/functions/api/appointments.js`
  - `/functions/api/appointments/[id].js`
`Basic MTIzOjEyMw==` to `btoa('123:123')`.

Powodzenia!
