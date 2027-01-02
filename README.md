# Time Matter Digital Finance (v3.0.0)

Digital lending, CRM, administrator, and HR recruitment platform built with React 19, Vite 6, Tailwind CSS 4, Express 5, and Capacitor Android.

## Modules Included

- **Public Website:** `/` (Home), `/services`, `/loans/personal`, `/loans/business`, `/loans/home`, `/loans/mortgage`, `/loans/car`, `/loans/corporate`, `/loans/overdraft`, `/services/insurance`, `/services/credit-cards`, `/emi-calculator`, `/eligibility-calculator`, `/how-it-works`, `/faqs`, `/about`, `/contact`, `/join-us`, `/grievance`, `/privacy`, `/terms`, `/login`, `/register`, `/apply`.
- **4 Role-Separated Portals:** `/portal` (Customer), `/employee` (Agent CRM + OTP-verified assisted consent), `/admin` (Organization control & audit logs), `/hr` (Isolated HR recruitment & restricted resume vault).
- **Versioned API:** `/api/v1/*` (health check at `/api/v1/health`) documented in `documentation/api/openapi.yaml`.
- **Database Schema:** `database/migrations/001_initial_schema.sql` (PostgreSQL 16 schema with immutable audit triggers). Note: the local dev server currently uses an embedded JSON store (`data/timematter.db.json`); replace with PostgreSQL before multi-instance production deployment.
- **Compliance & Architecture Docs:** `documentation/ARCHITECTURE_AND_COMPLIANCE.md`.

## Commands

```bash
npm install
npm test
npm run dev
npm run build
```

## Production Deployment Notes

- The frontend deploys as a static SPA (Vercel / GitHub Pages / Capacitor Android). Set `VITE_API_BASE_URL` to your deployed Express API origin so `/api/v1/*` calls and signed document downloads resolve correctly.
- Set strong random values (32+ chars) for `SESSION_SECRET` and `DOCUMENT_TOKEN_SECRET` when `NODE_ENV=production` — the server fails fast if they are missing.
- Sandbox demo credentials on `/login` and OTP previews in `/api/v1/auth/otp` are disabled in production unless explicitly enabled for testing (`VITE_ENABLE_SANDBOX_LOGIN=true` in non-prod builds).
- Default local sandbox password for seeded accounts: `TimeMatter@2026` (`customer@timematter.local`, `agent.a@timematter.local`, `agent.b@timematter.local`, `reviewer@timematter.local`, `hr@timematter.local`, `auditor@timematter.local`, `admin@timematter.local`).
