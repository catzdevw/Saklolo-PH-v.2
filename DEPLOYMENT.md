# SakloloPH v2 — Deployment readiness

> Academic prototype only. This is **not an emergency dispatch service**. Use test records, not real emergency reports or sensitive personal data.

## Current state

- **Frontend:** React 19 / Vite / Bootstrap 5 deployed from `frontend/` to Vercel.
- **API:** Java 21 / Spring Boot 4.1.1 deployed from `backend/` to Railway using `backend/Dockerfile`.
- **Database:** Neon PostgreSQL, using the existing JPA models.
- **Release workflow:** branch -> CI -> pull request -> staging checks -> merge/deploy.

## 1. Provision Neon

Create a Neon database; copy the hostname, database, username, and password from its connection details. Require TLS. For Railway, set:

```env
DB_URL=jdbc:postgresql://YOUR_NEON_HOST:5432/neondb?sslmode=require
DB_USER=YOUR_NEON_USER
DB_PASSWORD=YOUR_NEON_PASSWORD
```

Do **not** commit actual values to GitHub. Neon connection strings are usually in `postgresql://` format; Spring JDBC must use `jdbc:postgresql://` as above.

## 2. Deploy Railway backend

Connect the GitHub repository to Railway. Set the service root directory to `backend` and use the included Dockerfile (path `Dockerfile` relative to this root). Enable a public HTTPS service domain and healthcheck path `/api/health`.

Required Railway variables:

```env
SPRING_PROFILES_ACTIVE=prod
JWT_SECRET=REPLACE_WITH_RANDOM_SECRET_AT_LEAST_32_UTF8_BYTES
CORS_ALLOWED_ORIGINS=https://YOUR-VERCEL-DOMAIN.vercel.app
DB_URL=jdbc:postgresql://YOUR_NEON_HOST:5432/neondb?sslmode=require
DB_USER=YOUR_NEON_USER
DB_PASSWORD=YOUR_NEON_PASSWORD
DEMO_ADMIN_EMAIL=admin@example.invalid
DEMO_ADMIN_PASSWORD=REPLACE_WITH_STRONG_UNIQUE_ADMIN_PASSWORD
```

`PORT` is supplied by Railway, and `server.port=${PORT:8080}` automatically reads it. Configure `JWT_SECRET` before starting `prod`: the application will fail fast without a stable secret. Use a cryptographically random, unique secret (32 bytes or longer). Use a 12+ character administrator password. Provisioning is conditional: an admin user is created only when that email does not already exist. **Changing `DEMO_ADMIN_PASSWORD` later does not reset existing accounts.**

Production profile disables sample shelter/inventory seeding and hides server error messages. This initial sprint still uses Hibernate `ddl-auto=update`; **do not use for lasting production records**. Adopt versioned Flyway migrations, backups, and strict privacy controls before hosting real users.

## 3. Deploy Vercel frontend

Connect the same repository to Vercel and set the Root Directory to `frontend`.

| Setting | Value |
| --- | --- |
| Framework preset | Vite |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment variable | `VITE_API_BASE_URL=https://YOUR-RAILWAY-SERVICE.up.railway.app` |

`VITE_API_BASE_URL` must contain only the Railway HTTPS **origin**, without a trailing `/api`. The frontend calls `<origin>/api/...`. Keep it empty for local Vite development (where Vite proxies `/api` to port 8080). Rebuild/redeploy Vercel after changing its environment variables.

Add the actual Vercel HTTPS origin to Railway `CORS_ALLOWED_ORIGINS`. Multiple exact origins can be comma-separated. Do not use `*`, especially with user authentication. Vercel preview URLs are additional origins and must be configured explicitly when testing previews.

The repository's `frontend/vercel.json` supplies basic response headers. No SPA fallback rewrite is needed because navigation uses React component state (not browser path routes). If you prefer a **same-origin Vercel rewrite** instead of direct calls, configure an external-origin `/api/:path*` rewrite with your **actual** Railway service domain after that domain exists, and leave `VITE_API_BASE_URL` empty. Do not deploy a placeholder URL.

## 4. Verification before merge or public demo

```bash
cd frontend
npm ci
npm run test:bootstrap
npm run build
```

```bash
cd backend
mvn -B -ntp verify
```

On hosted staging, verify login, two-resident ownership isolation, admin status changes, centers/inventory authorization, database persistence after restarts, CORS preflights, TLS, and non-disclosure of JWT secrets. A passing static build alone is not proof of security.

## 5. Outstanding safeguards

- Rate limiting / bot protection for public login and registration
- Flyway or Liquibase schema migrations (replace Hibernate `ddl-auto=update`)
- Backups, restore procedure, privacy/retention policies, and monitoring
- PostgreSQL integration tests and end-to-end browser smoke tests
- Dependency security scan and testing of Spring Boot 4.1.1 integration

Never present this academic prototype as a real emergency response service.
