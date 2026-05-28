# Dev Connect — Deployment & Production Guide

This guide outlines the steps required to deploy the "Dev Connect" application to production.

---

## 1. Environment Variables Setup

### Backend (Railway/Render)
You must set the following environment variables on your backend hosting provider:

| Variable Name | Description | Example Value |
|---|---|---|
| `DB_URL` | MySQL database Connection URL | `jdbc:mysql://viaduct.proxy.rlwy.net:12345/railway` |
| `DB_USERNAME` | Database username | `root` |
| `DB_PASSWORD` | Database password | `your_db_password` |
| `JWT_SECRET` | Secure key for JWT tokens (Min 32 characters) | `a_very_long_secure_custom_key_minimum_32_characters` |
| `HIBERNATE_DDL_AUTO` | JPA schema handling (Use `validate` or `none` in prod) | `validate` |
| `CORS_ALLOWED_ORIGINS` | Allowed frontend domains (Comma-separated) | `https://devconnect-frontend.vercel.app` |

### Frontend (Vercel/Netlify)
You must configure the following build environment variables:

| Variable Name | Description | Example Value |
|---|---|---|
| `VITE_API_URL` | URL to your backend REST API | `https://devconnect-backend.up.railway.app/api` |
| `VITE_WS_URL` | URL to your backend WebSocket handler | `https://devconnect-backend.up.railway.app/ws/chat` |

---

## 2. Deployment Steps

### Step A: Database Migration & Schema Creation
Since `HIBERNATE_DDL_AUTO` is set to `validate` in production for safety:
1. Spin up a MySQL instance on Railway.
2. Connect to the database using a client (like DBeaver or MySQL CLI).
3. Run the schema creation script. (Alternatively, you can deploy once with `HIBERNATE_DDL_AUTO=update` to let Hibernate generate tables, then immediately switch it to `validate` or `none` for stability).

### Step B: Backend Deployment (Railway)
1. Link your GitHub repository to Railway.
2. Select the `devconnect-backend` subdirectory.
3. Railway will automatically detect the `Dockerfile` inside `devconnect-backend/` and trigger a multi-stage Docker build.
4. Input all the required **Backend Environment Variables**.
5. Expose port `8080` (Railway will automatically handle port forwarding).
6. Copy the generated Railway domain (e.g. `https://devconnect-backend.up.railway.app`).

### Step C: Frontend Deployment (Vercel)
1. Import your repository into Vercel.
2. Select the `devconnect-frontend` subdirectory.
3. Configure the build command: `npm run build` and output directory: `dist`.
4. Input your **Frontend Environment Variables**, pointing them to the Railway backend domain you copied in Step B.
5. Click **Deploy**. Vercel will build and output your production link.
6. Copy your frontend production link, go back to Railway, and add it to `CORS_ALLOWED_ORIGINS` to allow traffic.

---

## 3. Running Locally with Docker

You can run the backend in a container locally using the Dockerfile.

### Build the Image
```bash
cd devconnect-backend
docker build -t devconnect-backend .
```

### Run the Container
```bash
docker run -p 8080:8080 \
  -e DB_URL=jdbc:mysql://host.docker.internal:3306/devconnect \
  -e DB_USERNAME=root \
  -e DB_PASSWORD=abc123 \
  -e JWT_SECRET=devconnect_super_secret_key_for_jwt_token_generation_2024_secure_key_minimum_32_chars \
  -e HIBERNATE_DDL_AUTO=update \
  -e CORS_ALLOWED_ORIGINS=http://localhost:5173 \
  devconnect-backend
```
