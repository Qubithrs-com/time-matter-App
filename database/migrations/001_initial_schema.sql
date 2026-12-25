-- =============================================================================
-- Time Matter Digital Finance — Production PostgreSQL Schema (Migration 001)
-- Covers: Identity/RBAC, Customers, 7 Loan Products, Consents, Applications,
--         KYC, Private Vault Metadata, Financial Engine, Lenders, CRM,
--         Immutable Audit Logs, AND Separate HR & Recruitment System.
-- Data Residency: India Region (AWS ap-south-1 Mumbai)
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Organization, Identity & RBAC
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    regulatory_role VARCHAR(40) NOT NULL DEFAULT 'PENDING_LEGAL_CONFIRMATION',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE branches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id),
    code VARCHAR(32) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    address TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    mobile_number VARCHAR(20) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    user_type VARCHAR(20) NOT NULL CHECK (user_type IN ('CUSTOMER', 'EMPLOYEE', 'HR', 'ADMIN')),
    mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    failed_login_count INT NOT NULL DEFAULT 0,
    locked_until TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) NOT NULL UNIQUE, -- CUSTOMER, LOAN_AGENT, DOCUMENT_REVIEWER, LOAN_MANAGER, BRANCH_MANAGER, COMPLIANCE_OFFICER, AUDITOR, HR_ADMIN, SUPER_ADMIN
    name VARCHAR(100) NOT NULL
);

CREATE TABLE permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(100) NOT NULL UNIQUE,
    description TEXT NOT NULL
);

CREATE TABLE role_permissions (
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE user_roles (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, role_id)
);

-- 2. Customers & Employees
CREATE TABLE employee_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id),
    employee_code VARCHAR(32) NOT NULL UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    department VARCHAR(100) NOT NULL,
    branch_id UUID REFERENCES branches(id),
    manager_id UUID REFERENCES employee_profiles(id),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE customer_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE REFERENCES users(id),
    customer_code VARCHAR(32) NOT NULL UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    date_of_birth DATE,
    age INT,
    gender VARCHAR(20),
    employment_type VARCHAR(40),
    employer_or_business VARCHAR(200),
    net_monthly_income_inr NUMERIC(14,2),
    existing_emi_inr NUMERIC(14,2) DEFAULT 0,
    registered_by_agent_id UUID REFERENCES employee_profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Loan Products, Lenders & Consents
CREATE TABLE lenders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(40) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    entity_type VARCHAR(40) NOT NULL CHECK (entity_type IN ('BANK', 'NBFC', 'HFC')),
    vault_mode VARCHAR(40) NOT NULL DEFAULT 'LENDER_CONTROLLED_VAULT',
    integration_mode VARCHAR(30) NOT NULL DEFAULT 'SANDBOX_ADAPTER',
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE loan_products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(40) NOT NULL UNIQUE,
    category VARCHAR(40) NOT NULL CHECK (category IN (
        'PERSONAL', 'BUSINESS', 'HOME', 'MORTGAGE_LAP', 'CAR', 'CORPORATE', 'UNSECURED_OD'
    )),
    name VARCHAR(150) NOT NULL,
    min_amount_inr NUMERIC(14,2) NOT NULL,
    max_amount_inr NUMERIC(14,2) NOT NULL,
    min_tenure_months INT NOT NULL,
    max_tenure_months INT NOT NULL,
    default_foir_pct NUMERIC(5,2) NOT NULL DEFAULT 50.00,
    required_documents JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE consent_purposes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(60) NOT NULL UNIQUE,
    title VARCHAR(200) NOT NULL,
    purpose_text TEXT NOT NULL,
    version VARCHAR(20) NOT NULL
);

CREATE TABLE customer_consents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES customer_profiles(id),
    purpose_id UUID NOT NULL REFERENCES consent_purposes(id),
    granted BOOLEAN NOT NULL,
    verification_method VARCHAR(40) NOT NULL,
    granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    withdrawn_at TIMESTAMPTZ
);

-- 4. Loan Applications & Workflow
CREATE TABLE loan_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_number VARCHAR(40) NOT NULL UNIQUE,
    customer_id UUID NOT NULL REFERENCES customer_profiles(id),
    loan_product_id UUID NOT NULL REFERENCES loan_products(id),
    loan_category VARCHAR(40) NOT NULL,
    requested_amount_inr NUMERIC(14,2) NOT NULL CHECK (requested_amount_inr > 0),
    requested_tenure_months INT NOT NULL CHECK (requested_tenure_months > 0),
    status VARCHAR(40) NOT NULL DEFAULT 'DRAFT',
    submission_channel VARCHAR(30) NOT NULL CHECK (submission_channel IN ('CUSTOMER_SELF', 'AGENT_ASSISTED')),
    created_by_user_id UUID NOT NULL REFERENCES users(id),
    assigned_employee_id UUID REFERENCES employee_profiles(id),
    branch_id UUID REFERENCES branches(id),
    category_details JSONB NOT NULL DEFAULT '{}'::jsonb,
    customer_confirmed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE application_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL REFERENCES loan_applications(id),
    from_status VARCHAR(40),
    to_status VARCHAR(40) NOT NULL,
    changed_by_user_id UUID NOT NULL REFERENCES users(id),
    note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. KYC & Private Document Vault Metadata (NO RAW AADHAAR)
CREATE TABLE kyc_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES customer_profiles(id),
    application_id UUID REFERENCES loan_applications(id),
    verification_type VARCHAR(40) NOT NULL CHECK (verification_type IN ('PAN', 'CKYC', 'AADHAAR_OFFLINE_EKYC', 'ADDRESS_ALT')),
    reference_token VARCHAR(128),
    masked_identifier VARCHAR(40),
    status VARCHAR(30) NOT NULL,
    consent_id UUID NOT NULL REFERENCES customer_consents(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE document_metadata (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL REFERENCES loan_applications(id),
    customer_id UUID NOT NULL REFERENCES customer_profiles(id),
    document_type VARCHAR(60) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    sha256_checksum CHAR(64) NOT NULL,
    vault_provider VARCHAR(60) NOT NULL,
    vault_object_key TEXT NOT NULL,
    malware_scan_status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    verification_status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    ocr_extracted_data JSONB,
    uploaded_by_user_id UUID NOT NULL REFERENCES users(id),
    reviewed_by_user_id UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE document_access_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL REFERENCES document_metadata(id),
    user_id UUID NOT NULL REFERENCES users(id),
    action VARCHAR(30) NOT NULL CHECK (action IN ('PREVIEW', 'DOWNLOAD', 'TOKEN_ISSUED', 'DENIED')),
    access_reason TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Leads (Quick Enquiry, Insurance & Credit Card Referrals)
CREATE TABLE leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_type VARCHAR(30) NOT NULL CHECK (service_type IN ('LOAN_QUICK_LEAD', 'INSURANCE', 'CREDIT_CARD', 'GENERAL')),
    full_name VARCHAR(150) NOT NULL,
    age INT,
    gender VARCHAR(20),
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    monthly_salary_inr NUMERIC(14,2),
    loan_category VARCHAR(40),
    approximate_loan_amount_inr NUMERIC(14,2),
    message TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'NEW',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Separate HR & Recruitment System (Isolated from Customer Loan Records)
CREATE TABLE job_positions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(40) NOT NULL UNIQUE,
    title VARCHAR(150) NOT NULL,
    department VARCHAR(100) NOT NULL,
    location VARCHAR(120) NOT NULL,
    employment_type VARCHAR(40) NOT NULL,
    summary TEXT NOT NULL,
    requirements JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE recruitment_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_code VARCHAR(40) NOT NULL UNIQUE,
    position_id UUID NOT NULL REFERENCES job_positions(id),
    full_name VARCHAR(150) NOT NULL,
    mobile_number VARCHAR(20) NOT NULL,
    alternate_mobile VARCHAR(20),
    personal_email VARCHAR(255) NOT NULL,
    residential_address TEXT NOT NULL,
    highest_qualification VARCHAR(150) NOT NULL,
    work_experience_years VARCHAR(60) NOT NULL,
    last_organization VARCHAR(150),
    previous_end_date DATE,
    proposed_joining_date DATE,
    references_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    status VARCHAR(30) NOT NULL DEFAULT 'NEW' CHECK (status IN (
        'NEW', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'SELECTED', 'REJECTED', 'ONBOARDING_PENDING'
    )),
    interview_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE candidate_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recruitment_application_id UUID NOT NULL REFERENCES recruitment_applications(id),
    document_type VARCHAR(40) NOT NULL, -- RESUME, QUALIFICATION_PROOF, EXPERIENCE_LETTER (No Aadhaar by default)
    original_filename VARCHAR(255) NOT NULL,
    vault_object_key TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Grievances & Immutable Audit Logs
CREATE TABLE grievance_cases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_number VARCHAR(40) NOT NULL UNIQUE,
    contact_name VARCHAR(150) NOT NULL,
    contact_email VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(20) NOT NULL,
    subject VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_user_id UUID REFERENCES users(id),
    actor_role VARCHAR(50),
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(60) NOT NULL,
    resource_id VARCHAR(100),
    outcome VARCHAR(20) NOT NULL CHECK (outcome IN ('SUCCESS', 'DENIED', 'FAILURE')),
    summary TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION prevent_immutable_mutation()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Records in % are immutable', TG_TABLE_NAME;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_audit_logs_immutable
BEFORE UPDATE OR DELETE ON audit_logs
FOR EACH ROW EXECUTE FUNCTION prevent_immutable_mutation();

CREATE TRIGGER trg_status_history_immutable
BEFORE UPDATE OR DELETE ON application_status_history
FOR EACH ROW EXECUTE FUNCTION prevent_immutable_mutation();

CREATE TRIGGER trg_document_access_immutable
BEFORE UPDATE OR DELETE ON document_access_logs
FOR EACH ROW EXECUTE FUNCTION prevent_immutable_mutation();
