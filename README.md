# Nyama Ku Kwani

Online ordering for the restaurant: **Next.js** storefront + admin console (this folder) and a **FastAPI / SQLite** API (`backend/`).

## How an eat-in order works

1. Customer picks **Eat in** at checkout and pays online (PayFast; a simulator is used in development).
2. The payment webhook marks the order **paid**; the customer sees their **order number** (e.g. `NKK-7H3K9QWA`), also on *My orders* and in their email.
3. At the restaurant they show the number. Staff open **Admin → Counter**, type it in and press *Accept & start preparing*. A number can be accepted **once only**.
4. The order moves **Preparing → Ready → Served**, tracked live on the Counter screen and the customer's order page.

Collection works the same way (online, or cash on collection — staff tick "cash received" when redeeming). Delivery goes Confirmed → Preparing → Ready → Out for delivery → Delivered. Unpaid online orders expire automatically (default 45 min). Cancelling a paid order shows up under **Refunds due** on the dashboard.

## Run it locally

```bash
# 1. API  (http://localhost:8000)
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.development.example .env.development      # then set ADMIN_EMAIL / ADMIN_PASSWORD
python run.py

# 2. Storefront  (http://localhost:3000)
npm install
npm run dev
```

Development uses **mock payments**: after checkout you land on a simulated payment page with *Pay* / *Fail* buttons, so the whole eat-in flow can be tried without PayFast. Admin console: `/admin/login`.

## Switching between dev and prod

| | Development | Production |
|---|---|---|
| Backend selector | `APP_ENV=development` (default) | `APP_ENV=production` |
| Backend file | `backend/.env.development` | `backend/.env.production` or real env vars |
| Frontend file | `.env.development` (`npm run dev`) | `.env.production` (`npm run build`) |
| Payments | `mock` | `payfast` |
| Database | auto-created | migrated with Alembic |

Backend precedence: `backend/.env` → `.env.<APP_ENV>` → real environment variables (highest). In production the API **refuses to start** with an unsafe config (weak secret, wildcard CORS, debug on, mock payments…). Check any time with `python manage.py check-config`.

Frontend variables are `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SITE_URL`; a production build fails if the API URL is missing. Copy `.env.example` as a starting point. Never use `.env.local` to point dev at production.

## Going live checklist

- [ ] Backend: copy `backend/.env.production.example` → `.env.production`, fill every value (see `backend/README.md`).
- [ ] PayFast merchant ID / key / passphrase; the ITN URL `https://<api>/api/v1/payments/payfast/itn` must be publicly reachable.
- [ ] Google OAuth redirect URI: `https://<api>/api/v1/google/callback`.
- [ ] HTTPS reverse proxy in front of the API; frontend deployed (e.g. Vercel) with the two `NEXT_PUBLIC_*` variables.
- [ ] Put frontend and API on the **same site** (`www.example.co.za` + `api.example.co.za`) and use `COOKIE_SAMESITE=lax` + `COOKIE_DOMAIN=.example.co.za`. Different sites (e.g. `*.vercel.app` + your domain) work in most browsers but Safari may block the login cookie.
- [ ] Schedule `python manage.py backup-db`.

## Useful commands

```bash
npm run typecheck && npm run lint && npm run build     # frontend checks
cd backend && pytest                                   # API tests
```
