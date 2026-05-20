---
name: testing-joyedu
description: Test the JoyEdu education platform end-to-end. Use when verifying frontend UI, backend APIs, or full-stack integration changes.
---

# Testing JoyEdu

## Prerequisites

- Docker (for PostgreSQL and Redis)
- Node.js 22+
- Backend dependencies installed (`cd backend && npm install`)
- Frontend dependencies installed (`cd frontend && npm install`)

## Local Dev Setup

### 1. Start Infrastructure

```bash
cd /home/ubuntu/joyedu
docker compose up -d postgres redis
```

Wait for both containers to be healthy:
```bash
docker ps --format "table {{.Names}}\t{{.Status}}"
```

### 2. Configure Backend

```bash
cd backend
cp .env.example .env
# Default .env works for local dev (postgres://postgres:postgres@localhost:5432/joyedu)
npx prisma migrate dev --name init
npm run start:dev
```

Backend runs on `http://localhost:4000`. Verify with:
```bash
curl http://localhost:4000/api/health
```

### 3. Start Frontend

```bash
cd frontend
cp .env.example .env
npm run dev
```

Frontend runs on `http://localhost:3000`.

## Key Pages to Test

| Page | URL | What to check |
|------|-----|---------------|
| Landing | `/` | Hero heading, navbar (JoyEdu, Courses, Playground, Sign In, Get Started), stats section, 6 feature cards, CTA, footer |
| Register | `/register` | "Create your account" heading, 5 fields (First Name, Last Name, Username, Email, Password), Create Account button |
| Login | `/login` | "Welcome back" heading, Email/Password fields, Sign In button, Forgot password link |
| Courses | `/courses` | "Browse Courses" heading, search input, difficulty filter badges (All, BEGINNER, INTERMEDIATE, ADVANCED, EXPERT), empty state message |
| Playground | `/playground` | 4 language tabs (HTML/CSS/JS, JavaScript, TypeScript, CSS), code editor, Run/Reset buttons, Console Output |
| Student Dashboard | `/student` | Requires auth — shows enrolled courses, progress |
| Teacher Dashboard | `/teacher` | Requires auth — shows created courses, revenue |
| Admin Dashboard | `/admin` | Requires auth + ADMIN role |

## Key API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/health` | GET | Health check |
| `/api/auth/register` | POST | Register user (body: email, username, password, firstName, lastName) |
| `/api/auth/login` | POST | Login (body: email, password) — returns accessToken + refreshToken |
| `/api/auth/refresh` | POST | Refresh token |
| `/api/courses` | GET | List courses (supports ?search, ?difficulty filters) |
| `/api/categories` | GET | List categories |

## Testing the Playground

1. Navigate to `/playground`
2. HTML/CSS/JS mode is selected by default with sample code
3. Click "Run" — should show rendered HTML in Preview pane and "HTML rendered in preview pane." in Console Output
4. JavaScript/TypeScript modes call the backend `/api/coding/run` endpoint

## Dark Mode

Click the sun/moon icon in the navbar to toggle dark mode. All pages support it.

## Common Issues

- **Backend won't start**: Check that PostgreSQL and Redis Docker containers are healthy. Verify DATABASE_URL in `.env`.
- **Prisma errors**: Run `npx prisma generate` before `npx prisma migrate dev`.
- **Frontend API calls fail**: The frontend proxies `/api` to `http://localhost:4000` via Next.js rewrites in `next.config.js`. Make sure backend is running on port 4000.
- **Stripe endpoints fail**: Require real/test Stripe API keys in `.env`. Non-payment features work without them.
- **Email verification**: Requires SMTP configuration. Registration works without it but `isEmailVerified` stays false.

## Devin Secrets Needed

No secrets required for basic local testing. For full feature testing:
- `STRIPE_SECRET_KEY` — Stripe test key for payment flow testing
- `STRIPE_WEBHOOK_SECRET` — For webhook testing
- SMTP credentials for email verification testing
