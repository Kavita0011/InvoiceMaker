# Deployment Guide

## How the three services connect

```
Browser (Vercel)
    │  VITE_API_URL → https://receiptai-api.onrender.com
    ▼
API Server (Render)
    │  DATABASE_URL → auto-linked by render.yaml
    ▼
PostgreSQL (Render)
```

- All core features (receipt generation, parsing, dashboard) run **client-side** using LocalStorage — they work even without the backend.
- The backend is required for real **Stripe / Razorpay checkout**, server-side auth sessions, and DB-backed data persistence.

---

## Step 1 — Deploy the backend + database on Render

1. Push this repo to GitHub.
2. Go to [render.com](https://render.com) → **New → Blueprint Instance** → connect your repo.
   Render auto-reads `render.yaml` and creates **both** the Postgres database and the API web service.
3. The only env var to customise is `ALLOWED_ORIGINS` — set it to your Vercel URL once you know it (see Step 2). You can update it after the fact.
4. After deploy succeeds, note your API URL — it will look like `https://receiptai-api.onrender.com`.
5. Open the Render **Shell** tab and run the DB migration once:
   ```bash
   pnpm --filter @workspace/db run push
   ```
6. Verify the health check:
   ```
   GET https://receiptai-api.onrender.com/api/healthz
   ```
   You should see `{"status":"ok","db":"ok",...}`. If `db` is `"error"` the migration hasn't run yet.

---

## Step 2 — Deploy the frontend on Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your repo.
2. In **Configure Project**:
   | Field | Value |
   |---|---|
   | **Root Directory** | `artifacts/receipt-app` |
   | **Framework Preset** | Other |
   | **Output Directory** | `dist` |
3. Add this **Environment Variable** before deploying:
   | Name | Value |
   |---|---|
   | `VITE_API_URL` | `https://receiptai-api.onrender.com` ← your Render URL |
4. Click **Deploy**.

> **Why `VITE_API_URL` matters:** Without it, `fetch("/api/...")` calls from the browser hit the Vercel CDN (404). With it set, `App.tsx` calls `setBaseUrl()` at startup and every API call goes to Render instead.

---

## Step 3 — Connect Render CORS back to Vercel

In your Render dashboard, update the `ALLOWED_ORIGINS` env var to your live Vercel URL:

```
https://your-project.vercel.app
```

---

## Verifying all three are connected

| Check | How |
|---|---|
| Frontend loads | Visit your `.vercel.app` URL |
| API is reachable | `GET <render-url>/api/healthz` → `{"status":"ok"}` |
| DB is connected | Same response includes `"db":"ok"` |
| Frontend → API | Open DevTools Network tab; any `/api` call should go to the Render domain, not Vercel |

---

## Render free-tier note

The free tier on Render spins down after 15 minutes of inactivity. The first request after sleep takes ~30 seconds. Upgrade to a paid plan for always-on behaviour.
