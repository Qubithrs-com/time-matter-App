# Time Matter Digital Finance (v2.0 Greenfield Platform)

Complete greenfield digital lending, CRM, administrator, and HR recruitment platform built from scratch for **Time Matter Digital Finance**.

## Modules Included

- **Public Website:** `/` (Home), `/services`, `/loans/personal`, `/loans/business`, `/loans/home`, `/loans/mortgage`, `/loans/car`, `/loans/corporate`, `/loans/overdraft`, `/services/insurance`, `/services/credit-cards`, `/emi-calculator`, `/eligibility-calculator`, `/how-it-works`, `/faqs`, `/about`, `/contact`, `/join-us`, `/grievance`, `/privacy`, `/terms`, `/login`, `/register`, `/apply`.
- **4 Connected Portals:** `/portal` (Customer), `/employee` (Agent CRM + assisted OTP consent), `/admin` (Organization control & audit logs), `/hr` (Separate HR recruitment & restricted resume vault).
- **Versioned API:** `/api/v1/*` documented in `documentation/api/openapi.yaml`.
- **Database Schema:** `database/migrations/001_initial_schema.sql` (PostgreSQL 16 with immutable audit triggers).
- **Compliance & Architecture Docs:** `documentation/ARCHITECTURE_AND_COMPLIANCE.md`.
- **SEO:** `src/app/sitemap.ts` & `src/app/robots.ts`.

## Commands

```bash
npm install
npm test
npm run dev
```

Default sandbox password for seeded accounts: `TimeMatter@2026` (`customer@timematter.local`, `agent.a@timematter.local`, `agent.b@timematter.local`, `reviewer@timematter.local`, `hr@timematter.local`, `auditor@timematter.local`, `admin@timematter.local`).
