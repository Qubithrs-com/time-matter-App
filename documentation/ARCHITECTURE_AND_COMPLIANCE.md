# Time Matter Digital Finance — Architecture, Compliance & Discovery Report

> **Status:** Sandbox / Architecture Baseline. Live KYC, credit bureau, lender submission, and production document vault storage MUST NOT be enabled until the legal classification and lender agreements in Section 2 are formally signed off.

---

## 1. Existing Website Audit (`timematterdigitalfinance.com`)

| Area | Existing State | Rebuild Action |
|---|---|---|
| Brand | Time Matter Digital Finance | Preserved brand identity with modern fintech typography & navy/emerald/amber system |
| Contact Email | `support@timematterdigitalfinance.com` | Preserved across header/footer/contact/grievance pages |
| Phone | `8898576593` | Preserved with click-to-call on mobile |
| Office Address | Office 212, Second Floor, E Wing, Kailash Industrial Complex, Parkside, Vikhroli West, Mumbai 400079, India | Preserved on Contact, About, and Footer |
| Loan Categories | Personal, Home, Car, Business, Mortgage/LAP (plus Corporate, Unsecured OD, Credit Cards, Insurance mentioned) | MVP builds full dedicated pages & forms for Personal, Business, Home, Mortgage/LAP, and Car Loan; broader products noted as future phases |
| Application Flow | Basic landing-page lead form (details, salary, loan type, amount) | Replaced with 11-step wizard, agent-assisted consent workflow, document vault gateway, status lifecycle, and 3 connected portals |
| Calculators | Not exposed as full interactive engines | Built reusable EMI calculator, amortization schedule & explainable FOIR eligibility engine |

---

## 2. Regulatory Classification & Compliance Matrix

**Critical Open Decision:** Time Matter's legal counsel and lender partners must confirm whether Time Matter operates as:
1. An RBI-regulated Bank/NBFC,
2. A **Lending Service Provider (LSP)** under regulated lenders, or
3. A **Direct Selling Agent (DSA)** / referral intermediary.

| Regulation | Requirement | Affected Feature | Implementation Strategy | Owner |
|---|---|---|---|---|
| RBI Digital Lending Directions, 2025 | Explicit purpose-based consent & audit trail | Assisted applications, KYC, bureau, lender sharing | `consent_records` table + OTP challenge before submission | Compliance + Backend |
| RBI Digital Lending Directions, 2025 | India data residency & LSP data minimization | Primary DB, backups, logs, document vault | AWS `ap-south-1` (Mumbai) target; lender-controlled document vault adapter | DevSecOps + Legal |
| RBI Digital Lending Directions, 2025 | Transparent multi-lender offer display (APR, penal charges, no biased ranking) | Customer Offers & Comparison | `lender_offers` stores APR, fees, penal charge disclosure explicitly | Product + Backend |
| RBI KYC Master Directions & CKYCR updates | CKYCR identifier as first reference point where applicable | KYC Verification module | Adapter interface (`CKYC_PROVIDER`) with sandbox simulation | Compliance + Integrations |
| UIDAI / Aadhaar Act | Voluntary, consent-based offline e-KYC or alternatives; no raw Aadhaar storage | Identity Verification | No raw Aadhaar DB columns; tokenized reference & masked identifier only | Legal + Backend |
| DPDP Act, 2023 & DPDP Rules, 2025 | Privacy notice, consent withdrawal, breach notification, phased readiness (Rules 3 & 5–16 effective 13 May 2027) | Privacy policy, Consent UI, Grievance portal | Purpose-linked consent records, withdrawal hooks, grievance ticket tracking | Compliance + Product |
| CERT-In / Cybersecurity | Audit logs, MFA, access controls, incident response | Auth, Admin Security, Audit | Immutable `audit_logs`, scrypt hashing, HMAC sessions, RBAC + ownership checks | Security + Engineering |

---

## 3. System Architecture Diagram

```mermaid
flowchart TD
  PUB["Public Website (Next.js Mobile-First)"] --> GW["WAF / Security Headers & API Layer"]
  CUS["Customer Portal (/portal)"] --> GW
  EMP["Employee CRM Portal (/employee)"] --> GW
  ADM["Admin Control Centre (/admin)"] --> GW

  GW --> AUTH["Authentication & RBAC / Ownership Guard"]
  AUTH --> API["Modular Backend API Routes (/api/*)"]
  API --> FIN["Financial Engine (EMI + FOIR Eligibility)"]
  API --> DB[("PostgreSQL (Production) / Atomic Sandbox Store")]
  API --> VAULT["Private Document Gateway (Signed Short-Lived Tokens)"]
  API --> ADAPT["Sandbox Adapters (PAN / CKYC / OTP / Lenders)"]
  API --> AUDIT[("Immutable Audit Logs & Status History")]
```

---

## 4. RBAC Permissions Matrix

| Permission | Customer | Loan Agent | Doc Reviewer | Loan / Branch Mgr | Auditor | Super Admin |
|---|---|---|---|---|---|---|
| View public website & calculators | Yes | Yes | Yes | Yes | Yes | Yes |
| Create self-service application | Yes | No | No | No | No | No |
| View own applications & docs | Yes | No | No | No | No | No |
| Register customer / assisted app (with consent) | No | Yes | No | Yes | No | Yes |
| View assigned applications only | No | Yes | Assigned | Team/Branch | Read-only | All |
| Access another agent's customer | **Denied** | **Denied (logged)** | **Denied** | Scope-based | Read-only | Yes |
| Review & approve/reject documents | No | No | Yes | Yes | No | Yes |
| Download authorized document (time-limited token) | Own only | Assigned | Assigned | Team/Branch | No | Yes |
| Update application status (validated transition) | Withdraw only | Yes | Review states | Yes | No | Yes |
| Manage employees, roles, products & lenders | No | No | No | No | No | Yes |
| View immutable audit logs | No | No | No | No | Yes | Yes |

---

## 5. Production Deployment, Backup & First Admin Setup

- **Region:** India (`ap-south-1` Mumbai).
- **Database:** Managed PostgreSQL 16 in private subnet with SSL, encryption at rest via KMS, Multi-AZ, and Point-in-Time Recovery (RPO ≤ 15 min, RTO ≤ 2 hrs target).
- **Schema Migration:** Apply `database/migrations/001_initial_schema.sql`.
- **Backups:** Automated encrypted daily snapshots + WAL archiving kept strictly in India region with separate backup IAM credentials and quarterly restore drills.
- **First Administrator Bootstrap:** Set `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` exclusively during initial deployment, verify MFA enrollment, then remove the bootstrap variables immediately.
# Time Matter Digital Finance — Architecture, Compliance & Security Specification

## 1. Reference Website Audit (`timematterdigitalfinance.com`)

| Surface | Observed Reference | Greenfield Rebuild |
|---|---|---|
| Core Loans | Personal, Home, Car, Business, Mortgage/LAP, Corporate, Unsecured OD | All 7 implemented as dedicated dynamic pages (`/loans/[slug]`) & structured application forms |
| Financial Services | Insurance, Credit Cards | Dedicated separate referral/enquiry flows (`/services/insurance`, `/services/credit-cards`) — not forced into loan workflows |
| Quick Lead Enquiry | Name, age, gender, email, mobile, salary, loan type, approx amount | Preserved as a dedicated Quick Enquiry form clearly distinct from the full application wizard |
| Employee Recruitment | Join Us page & joining form | Built as a separate `/join-us` public careers page + isolated `/hr` dashboard (`HR_ADMIN` only) with restricted resume vault & no default Aadhaar collection |
| Portals | Basic admin login link only | 4 connected, role-separated portals: `/portal`, `/employee`, `/admin`, `/hr` |
| Contact Details | `support@timematterdigitalfinance.com`, `+91 88985 76593`, Office 212, E Wing, Kailash Industrial Complex, Vikhroli West, Mumbai 400079 | Preserved across header, footer, contact, and about pages (verify before live launch) |

## 2. System Architecture

```mermaid
flowchart TD
  PUB["Public Website & Quick Enquiry"] --> API["Versioned API Layer (/api/v1/*)"]
  CUS["Customer Portal (/portal)"] --> API
  EMP["Employee CRM (/employee)"] --> API
  ADM["Admin Centre (/admin)"] --> API
  HR["HR Recruitment Portal (/hr)"] --> API

  API --> AUTH["RBAC & IDOR Ownership Guard"]
  AUTH --> FIN["Shared Financial Engine (EMI + FOIR)"]
  AUTH --> DB[("PostgreSQL 16 (Prod) / Atomic Store (Sandbox)")]
  AUTH --> VAULT["Private Customer Document Vault (60s Signed Tokens)"]
  AUTH --> HRVAULT["Isolated HR Resume Vault (HR_ADMIN only)"]
  AUTH --> AUDIT[("Immutable Audit Logs & Status History")]
```

## 3. Compliance Matrix (India)

| Framework | Key Obligation | Platform Design |
|---|---|---|
| RBI Digital Lending Directions, 2025 | Explicit purpose-based consent, India data residency, LSP data minimization, transparent APR/penal charge display | `customer_consents` table, AWS `ap-south-1` target, lender-controlled vault adapter, explicit disclaimers on all calculators |
| RBI KYC Master Directions & CKYCR | CKYCR identifier priority where applicable | `CKYC_PROVIDER` adapter boundary with sandbox placeholder |
| UIDAI / Aadhaar Act | Consent-based offline verification or alternatives; no unrestricted Aadhaar storage | Zero raw Aadhaar DB columns; HR form explicitly omits default Aadhaar collection |
| DPDP Act, 2023 & Rules, 2025 | Notice, consent withdrawal, grievance redressal, breach readiness | Versioned consents, `/privacy`, `/grievance` ticketing, audit logging |
| CERT-In / Cybersecurity | Access controls, logging, MFA readiness, incident response | Immutable triggers on `audit_logs`, `scrypt` hashing, timing-safe HMAC tokens |

## 4. Threat Model & Key Controls

- **Broken Access Control / IDOR:** Every backend endpoint checks RBAC + application ownership; Agent A attempting to read Agent B's customer receives `403` and triggers an immutable `DENIED` audit entry.
- **Unrestricted Document Exposure:** Zero public file URLs; uploads validated for MIME/size, SHA-256 checksummed, stored outside `public/`, accessed only via 60s signed tokens.
- **HR / Customer Data Mixing:** Separate tables (`recruitment_applications`, `candidate_documents`), separate vault directory (`.uploads/hr/`), and separate `HR_ADMIN` permission guard.
- **Credential Exposure:** Passwords hashed with `scrypt` + per-user random salt; OTPs hashed with SHA-256 and never stored in plaintext.

## 5. Backup, Recovery & First Admin Bootstrap

- Target RPO ≤ 15 minutes, RTO ≤ 2 hours on Managed PostgreSQL 16 (Multi-AZ, `ap-south-1`) with encrypted PITR backups stored exclusively in India.
- First admin bootstrap uses `BOOTSTRAP_ADMIN_EMAIL` / `BOOTSTRAP_ADMIN_PASSWORD` during initial setup only, then removes them after MFA enrollment.

