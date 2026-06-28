-- HR Management System — Initial Schema
-- PostgreSQL 15+

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─────────────────────────────────────────
-- EMPLOYEES
-- ─────────────────────────────────────────
CREATE TABLE departments (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        VARCHAR(100) NOT NULL UNIQUE,
  code        VARCHAR(20)  NOT NULL UNIQUE,
  manager_id  UUID,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE employees (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_number   VARCHAR(20) NOT NULL UNIQUE,
  cognito_sub       VARCHAR(100) UNIQUE,
  first_name        VARCHAR(100) NOT NULL,
  last_name         VARCHAR(100) NOT NULL,
  email             VARCHAR(255) NOT NULL UNIQUE,
  phone             VARCHAR(20),
  id_number         VARCHAR(20) UNIQUE,
  date_of_birth     DATE,
  gender            VARCHAR(20),
  race              VARCHAR(50),  -- For EE reporting
  department_id     UUID REFERENCES departments(id),
  job_title         VARCHAR(150) NOT NULL,
  employment_type   VARCHAR(50) NOT NULL DEFAULT 'permanent',  -- permanent, contract, temp
  status            VARCHAR(20) NOT NULL DEFAULT 'active',     -- active, inactive, terminated
  start_date        DATE NOT NULL,
  end_date          DATE,
  manager_id        UUID REFERENCES employees(id),
  gross_salary      NUMERIC(12,2) NOT NULL DEFAULT 0,
  bank_account_number VARCHAR(30),
  bank_name         VARCHAR(100),
  bank_branch_code  VARCHAR(20),
  tax_number        VARCHAR(20),
  uif_number        VARCHAR(20),
  address_line1     VARCHAR(200),
  address_line2     VARCHAR(200),
  city              VARCHAR(100),
  province          VARCHAR(100),
  postal_code       VARCHAR(10),
  emergency_contact_name  VARCHAR(200),
  emergency_contact_phone VARCHAR(20),
  profile_photo_key VARCHAR(500),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE departments ADD CONSTRAINT fk_dept_manager
  FOREIGN KEY (manager_id) REFERENCES employees(id);

-- ─────────────────────────────────────────
-- LEAVE
-- ─────────────────────────────────────────
CREATE TABLE leave_types (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(100) NOT NULL UNIQUE,
  code          VARCHAR(20)  NOT NULL UNIQUE,
  days_per_year NUMERIC(5,2) NOT NULL,
  carry_over_days NUMERIC(5,2) NOT NULL DEFAULT 0,
  is_paid       BOOLEAN NOT NULL DEFAULT TRUE,
  requires_certificate BOOLEAN NOT NULL DEFAULT FALSE,
  certificate_after_days INT NOT NULL DEFAULT 2
);

INSERT INTO leave_types (name, code, days_per_year, carry_over_days, is_paid, requires_certificate, certificate_after_days) VALUES
  ('Annual Leave',       'AL',  21, 15, TRUE,  FALSE, 0),
  ('Sick Leave',         'SL',  30, 0,  TRUE,  TRUE,  2),
  ('Family Responsibility', 'FL', 3, 0, TRUE, FALSE, 0),
  ('Maternity Leave',    'ML',  120, 0, FALSE, FALSE, 0),
  ('Parental Leave',     'PL',  10,  0, TRUE,  FALSE, 0),
  ('Study Leave',        'STL', 5,   0, TRUE,  FALSE, 0),
  ('Unpaid Leave',       'UL',  0,   0, FALSE, FALSE, 0);

CREATE TABLE leave_balances (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  leave_type_id UUID NOT NULL REFERENCES leave_types(id),
  year        INT NOT NULL,
  opening_balance NUMERIC(6,2) NOT NULL DEFAULT 0,
  accrued     NUMERIC(6,2) NOT NULL DEFAULT 0,
  taken       NUMERIC(6,2) NOT NULL DEFAULT 0,
  adjusted    NUMERIC(6,2) NOT NULL DEFAULT 0,
  balance     NUMERIC(6,2) GENERATED ALWAYS AS (opening_balance + accrued - taken + adjusted) STORED,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(employee_id, leave_type_id, year)
);

CREATE TABLE leave_requests (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id     UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  leave_type_id   UUID NOT NULL REFERENCES leave_types(id),
  start_date      DATE NOT NULL,
  end_date        DATE NOT NULL,
  days_requested  NUMERIC(5,2) NOT NULL,
  reason          TEXT,
  status          VARCHAR(20) NOT NULL DEFAULT 'pending',  -- pending, approved, rejected, cancelled
  approved_by     UUID REFERENCES employees(id),
  approved_at     TIMESTAMPTZ,
  rejection_reason TEXT,
  certificate_key VARCHAR(500),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- PAYROLL
-- ─────────────────────────────────────────
CREATE TABLE payroll_runs (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  period_year   INT NOT NULL,
  period_month  INT NOT NULL,
  status        VARCHAR(20) NOT NULL DEFAULT 'processing',  -- processing, completed, failed
  total_gross   NUMERIC(14,2) NOT NULL DEFAULT 0,
  total_net     NUMERIC(14,2) NOT NULL DEFAULT 0,
  total_paye    NUMERIC(14,2) NOT NULL DEFAULT 0,
  total_uif     NUMERIC(14,2) NOT NULL DEFAULT 0,
  total_pension  NUMERIC(14,2) NOT NULL DEFAULT 0,
  processed_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(period_year, period_month)
);

CREATE TABLE payslips (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  payroll_run_id  UUID NOT NULL REFERENCES payroll_runs(id),
  employee_id     UUID NOT NULL REFERENCES employees(id),
  gross_salary    NUMERIC(12,2) NOT NULL,
  basic_salary    NUMERIC(12,2) NOT NULL,
  allowances      JSONB NOT NULL DEFAULT '[]',
  overtime_hours  NUMERIC(6,2) NOT NULL DEFAULT 0,
  overtime_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  paye            NUMERIC(10,2) NOT NULL DEFAULT 0,
  uif_employee    NUMERIC(10,2) NOT NULL DEFAULT 0,
  uif_employer    NUMERIC(10,2) NOT NULL DEFAULT 0,
  pension_employee NUMERIC(10,2) NOT NULL DEFAULT 0,
  pension_employer NUMERIC(10,2) NOT NULL DEFAULT 0,
  medical_aid     NUMERIC(10,2) NOT NULL DEFAULT 0,
  other_deductions JSONB NOT NULL DEFAULT '[]',
  net_pay         NUMERIC(12,2) NOT NULL,
  ytd_gross       NUMERIC(14,2) NOT NULL DEFAULT 0,
  ytd_paye        NUMERIC(14,2) NOT NULL DEFAULT 0,
  s3_key          VARCHAR(500),
  emailed_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(payroll_run_id, employee_id)
);

-- ─────────────────────────────────────────
-- BENEFITS
-- ─────────────────────────────────────────
CREATE TABLE benefit_plans (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        VARCHAR(100) NOT NULL,
  type        VARCHAR(50) NOT NULL,  -- medical_aid, pension, life_insurance
  provider    VARCHAR(100),
  description TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE employee_benefits (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id     UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  benefit_plan_id UUID NOT NULL REFERENCES benefit_plans(id),
  enrollment_date DATE NOT NULL,
  end_date        DATE,
  employee_contribution NUMERIC(10,2) NOT NULL DEFAULT 0,
  employer_contribution NUMERIC(10,2) NOT NULL DEFAULT 0,
  plan_details    JSONB NOT NULL DEFAULT '{}',
  status          VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- PERFORMANCE
-- ─────────────────────────────────────────
CREATE TABLE review_cycles (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        VARCHAR(100) NOT NULL,
  period_start DATE NOT NULL,
  period_end   DATE NOT NULL,
  due_date     DATE NOT NULL,
  status       VARCHAR(20) NOT NULL DEFAULT 'active',  -- active, closed
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE performance_reviews (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  review_cycle_id UUID NOT NULL REFERENCES review_cycles(id),
  employee_id     UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  reviewer_id     UUID NOT NULL REFERENCES employees(id),
  status          VARCHAR(20) NOT NULL DEFAULT 'pending',  -- pending, in_progress, submitted, acknowledged
  goals           JSONB NOT NULL DEFAULT '[]',
  ratings         JSONB NOT NULL DEFAULT '{}',
  overall_rating  NUMERIC(3,2),  -- 1.00 - 5.00
  strengths       TEXT,
  areas_to_improve TEXT,
  employee_comments TEXT,
  submitted_at    TIMESTAMPTZ,
  acknowledged_at TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(review_cycle_id, employee_id)
);

-- ─────────────────────────────────────────
-- COMPLIANCE (POPIA + EE + Skills Dev)
-- ─────────────────────────────────────────
CREATE TABLE compliance_reports (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type        VARCHAR(50) NOT NULL,  -- ee_report, skills_dev, popia_audit, uif_declaration
  period      VARCHAR(20) NOT NULL,
  status      VARCHAR(20) NOT NULL DEFAULT 'generated',
  s3_key      VARCHAR(500),
  data        JSONB NOT NULL DEFAULT '{}',
  generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- ONBOARDING / OFFBOARDING
-- ─────────────────────────────────────────
CREATE TABLE onboarding_tasks (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  task_name   VARCHAR(200) NOT NULL,
  category    VARCHAR(50) NOT NULL,
  status      VARCHAR(20) NOT NULL DEFAULT 'pending',
  due_date    DATE,
  completed_at TIMESTAMPTZ,
  assigned_to UUID REFERENCES employees(id),
  notes       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE workflow_executions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id     UUID NOT NULL REFERENCES employees(id),
  workflow_type   VARCHAR(50) NOT NULL,  -- onboarding, offboarding
  sfn_execution_arn VARCHAR(500),
  status          VARCHAR(20) NOT NULL DEFAULT 'running',
  started_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at    TIMESTAMPTZ,
  error_message   TEXT
);

-- ─────────────────────────────────────────
-- DOCUMENTS
-- ─────────────────────────────────────────
CREATE TABLE documents (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id     UUID REFERENCES employees(id) ON DELETE CASCADE,
  name            VARCHAR(255) NOT NULL,
  type            VARCHAR(50) NOT NULL,  -- id_copy, contract, certificate, policy
  s3_key          VARCHAR(500) NOT NULL,
  file_size       INT,
  mime_type       VARCHAR(100),
  expiry_date     DATE,
  reminder_sent_at TIMESTAMPTZ,
  uploaded_by     UUID REFERENCES employees(id),
  is_confidential BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- TIME TRACKING
-- ─────────────────────────────────────────
CREATE TABLE time_entries (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  date        DATE NOT NULL,
  clock_in    TIMESTAMPTZ,
  clock_out   TIMESTAMPTZ,
  break_minutes INT NOT NULL DEFAULT 0,
  hours_worked NUMERIC(5,2) GENERATED ALWAYS AS (
    CASE WHEN clock_out IS NOT NULL
    THEN GREATEST(0, EXTRACT(EPOCH FROM (clock_out - clock_in)) / 3600 - break_minutes::NUMERIC / 60)
    ELSE NULL END
  ) STORED,
  overtime_hours NUMERIC(5,2) NOT NULL DEFAULT 0,
  notes       TEXT,
  status      VARCHAR(20) NOT NULL DEFAULT 'pending',  -- pending, approved, rejected
  approved_by UUID REFERENCES employees(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(employee_id, date)
);

-- ─────────────────────────────────────────
-- ANNOUNCEMENTS
-- ─────────────────────────────────────────
CREATE TABLE announcements (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title         VARCHAR(255) NOT NULL,
  body          TEXT NOT NULL,
  author_id     UUID REFERENCES employees(id),
  audience      VARCHAR(50) NOT NULL DEFAULT 'all',  -- all, department, role
  audience_ids  UUID[],
  priority      VARCHAR(20) NOT NULL DEFAULT 'normal',  -- low, normal, high, urgent
  published_at  TIMESTAMPTZ,
  expires_at    TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- INDEXES
-- ─────────────────────────────────────────
CREATE INDEX idx_employees_department   ON employees(department_id);
CREATE INDEX idx_employees_status       ON employees(status);
CREATE INDEX idx_employees_manager      ON employees(manager_id);
CREATE INDEX idx_leave_requests_employee ON leave_requests(employee_id);
CREATE INDEX idx_leave_requests_status  ON leave_requests(status);
CREATE INDEX idx_leave_balances_employee ON leave_balances(employee_id, year);
CREATE INDEX idx_payslips_employee      ON payslips(employee_id);
CREATE INDEX idx_payslips_run           ON payslips(payroll_run_id);
CREATE INDEX idx_performance_employee   ON performance_reviews(employee_id);
CREATE INDEX idx_documents_employee     ON documents(employee_id);
CREATE INDEX idx_documents_expiry       ON documents(expiry_date) WHERE expiry_date IS NOT NULL;
CREATE INDEX idx_time_entries_employee  ON time_entries(employee_id, date);
CREATE INDEX idx_announcements_published ON announcements(published_at);

-- ─────────────────────────────────────────
-- UPDATED_AT TRIGGER
-- ─────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_employees_updated_at   BEFORE UPDATE ON employees   FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_leave_requests_updated BEFORE UPDATE ON leave_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_leave_balances_updated BEFORE UPDATE ON leave_balances FOR EACH ROW EXECUTE FUNCTION update_updated_at();
