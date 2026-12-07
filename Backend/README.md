# Backend

The REST API for Arlette Studio Multi. For the overview and quickstart, see the [root README](../README.md).

## Stack

Express 5 (ES modules), better-sqlite3 (WAL mode, foreign keys on), bcrypt, multer (image uploads), cors, dotenv. Tests use the built-in `node:test` runner with supertest.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Starts the server with `node --watch` (restarts on file changes) |
| `pnpm seed` | Runs migrations and fills the DB with demo data: admin `Gwen`, 3 volunteers, 10 buggies, features, settings. Needs `ADMIN_PASSWORD`. |
| `pnpm test` | Runs `test/*.test.js` |

## Environment variables

Copy `.env.example` to `.env`. If a required variable is missing, the server stops at startup (`src/utils/env.js`).

| Variable | Required | Default | Notes |
|---|---|---|---|
| `PORT` | yes | | `3000` locally |
| `NODE_ENV` | yes | | `development` / `production` |
| `BASE_URL` | yes | | Public URL of this backend |
| `FRONTEND_URL` | yes | | Allowed CORS origin(s). Comma-separated for more than one. |
| `DB_PATH` | no | `data/data.db` | SQLite file. Its folder is created if missing. |
| `UPLOAD_DIR` | no | `data/uploads` | Where uploaded images are stored |
| `ADMIN_PASSWORD` | seed only | | Password for the seeded admin `Gwen` |
| `SESSION_SECRET` | no | | Not used by the code at the moment. Sessions are stored in the database. |

## Structure

```
src/
  server.js          starts the HTTP server
  app.js             runs migrations, sets up CORS and JSON, mounts /api
  routes/            URL → controller (index.js mounts everything)
  controllers/       request handling and validation
  models/            SQL queries (brands, buggies, features, sessions, settings, types)
  middleware/        auth (loadUser / role guards), errorHandler, rateLimit (login: 10 tries per 15 min per IP), upload
  migrations/        numbered schema migrations
  utils/             ApiError, validate, serialize, codes (buggy codes), env
  views/passport.js  printable HTML "buggy paspoort"
  constants/buggy.js statuses, colours, seat types, default brands and types
  scripts/seed.js    demo data
test/                one file per area, plus setup.js
```

## Database and migrations

- SQLite file at `DB_PATH`. The `data/` folder is gitignored.
- `src/config/db.js` runs every `src/migrations/NN-name.js` that hasn't run yet, in order, each in its own transaction. This happens whenever the app starts. Applied migrations are recorded in the `migrations` table.
- **Adding a migration:** create the next number, e.g. `11-something.js`, exporting `export function up(db) { db.exec(...) }`. Never edit a migration that has already run. Add a new one instead.
- **Reset local data:** stop the server, delete `data/data.db*`, then run `pnpm seed`.

## Uploads

Images are saved in `UPLOAD_DIR` and served at `/api/uploads/<file>`. The API returns them as absolute-path URLs such as `/api/uploads/abc.jpg`.

## API

- Everything lives under `/api`. `GET /api/health` returns `{ "status": "ok" }`.
- Requests and responses are JSON with camelCase fields. Image uploads use `multipart/form-data`.
- Auth uses an httpOnly session cookie `sid`. Clients must send `credentials: "include"`.
- Success responses return the resource or array directly, with no wrapper.
- Errors always look like this:
  ```json
  { "error": { "code": "VALIDATION_ERROR", "message": "…", "fields": { "email": "Ongeldig e-mailadres" } } }
  ```
  The codes are `VALIDATION_ERROR` 400, `UNAUTHENTICATED` 401, `FORBIDDEN` 403, `NOT_FOUND` 404, `CONFLICT` 409 and `INTERNAL` 500.
- The full contract (types and every endpoint) is in [TASKS.md](TASKS.md#api-contract-shared--keep-in-sync-with-frontendtasksmd). Keep it in sync with `../Frontend/TASKS.md`.
- [requests.http](requests.http) has ready-to-run example requests.

## Domain notes

- **Buggy statuses:** `beschikbaar`, `uitgeleend`, `te_herstellen`, `in_reparatie`. Volunteers never see the last two (`HIDDEN_FOR_VOLUNTEER`).
- **Buggy code** (e.g. `PLBUG001`) = type prefix (first 2 letters) + brand short code + a counter per brand. It is set once when the buggy is created and printed on the passport.
- **Brands and types** are admin-managed. Renaming one updates every buggy that uses it. You can't delete one while a buggy still uses it (409).
- **"Past met"** (`compatibleWith`) works both ways: saving buggy A also updates buggy B.
- **Rentals** check that the start date is at least `bufferDays` from today. Creating a rental does not yet set the buggy to `uitgeleend` (TODO in `controllers/rentals.js`).

## Tests

Run `pnpm test`. `test/setup.js` creates a fresh temporary database and upload folder for each run and adds an admin and a volunteer, so tests never touch `data/`.
