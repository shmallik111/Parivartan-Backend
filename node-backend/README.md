# fellowship_app Node.js Backend (Express + PostgreSQL)

This folder contains the **Node.js/Express** backend for the `fellowship_app` mobile app.

## Tech
- Express.js
- PostgreSQL
- Sequelize ORM
- JWT auth
- bcrypt password hashing
- multer file uploads (resume)

---

## 1) Database setup

Create database + tables:

- Run `schema.sql` in PostgreSQL.

Example using `psql`:

```bash
psql -U postgres -f schema.sql
```

Then connect to the DB and ensure tables exist.

---

## 2) Configure environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Set at least:
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- `JWT_SECRET` (**>= 32 chars**)
- `UPLOAD_DIR`

---

## 3) Install dependencies

From this folder:

```bash
npm install
```

---

## 4) Run the server

### Development (auto-reload)
```bash
npm run dev
```

### Production
```bash
npm start
```

Server starts on: `http://localhost:${PORT}` (default `8080`)

Health check:

```bash
curl http://localhost:8080/health
```

---

## 5) API usage (curl examples)

### Signup
```bash
curl -X POST http://localhost:8080/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name":"Alice",
    "email":"alice@example.com",
    "password":"Password123!",
    "role":"applicant"
  }'
```

### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"alice@example.com",
    "password":"Password123!"
  }'
```

Copy the returned `token` into `TOKEN`.

```bash
TOKEN="<PASTE_TOKEN_HERE>"
```

### Get my application (auto-creates draft)
```bash
curl http://localhost:8080/api/applications/me \
  -H "Authorization: Bearer $TOKEN"
```

### Save application step draft
`stepName` is a string like `personal_info`, `education`, `essay_1`, etc.

```bash
curl -X PUT http://localhost:8080/api/applications/me/steps/personal_info \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "data": {
      "phone": "9800000000",
      "address": "Kathmandu",
      "education": {"level":"Bachelors","major":"CS"}
    }
  }'
```

### Upload resume
```bash
curl -X POST http://localhost:8080/api/applications/me/files/resume \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@/path/to/resume.pdf"
```

### Submit application
```bash
curl -X POST http://localhost:8080/api/applications/me/submit \
  -H "Authorization: Bearer $TOKEN"
```

After submission, further draft edits/uploads return `409`.

---

## 6) Admin endpoints

Create an admin user (signup with `role=admin`), login to get `ADMIN_TOKEN`.

List applications by status:

```bash
curl "http://localhost:8080/api/admin/applications?status=submitted" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

Allowed `status`:
- `draft`
- `submitted`

---

## Notes

- By default, this app does **not** run Sequelize migrations.
- You should manage the schema using `schema.sql`.
- If you want Sequelize to auto-create tables (not recommended for production), set `DB_SYNC=true` in `.env`.
