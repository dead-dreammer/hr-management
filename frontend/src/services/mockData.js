export const MOCK_DATA = {
  '/employees': {
    employees: [
      { id: 'e1', employee_number: 'EMP0001', first_name: 'Sipho', last_name: 'Dlamini', email: 'sipho@company.co.za', job_title: 'Software Engineer', department_name: 'Engineering', employment_type: 'permanent', status: 'active', start_date: '2022-03-01', gross_salary: 45000 },
      { id: 'e2', employee_number: 'EMP0002', first_name: 'Amahle', last_name: 'Nkosi', email: 'amahle@company.co.za', job_title: 'HR Coordinator', department_name: 'Human Resources', employment_type: 'permanent', status: 'active', start_date: '2021-07-15', gross_salary: 32000 },
      { id: 'e3', employee_number: 'EMP0003', first_name: 'Thabo', last_name: 'Mokoena', email: 'thabo@company.co.za', job_title: 'Financial Analyst', department_name: 'Finance', employment_type: 'permanent', status: 'active', start_date: '2020-01-10', gross_salary: 52000 },
      { id: 'e4', employee_number: 'EMP0004', first_name: 'Lerato', last_name: 'Sithole', email: 'lerato@company.co.za', job_title: 'Product Manager', department_name: 'Product', employment_type: 'permanent', status: 'active', start_date: '2023-05-01', gross_salary: 68000 },
      { id: 'e5', employee_number: 'EMP0005', first_name: 'Zanele', last_name: 'Khumalo', email: 'zanele@company.co.za', job_title: 'UX Designer', department_name: 'Engineering', employment_type: 'contract', status: 'active', start_date: '2023-09-01', gross_salary: 38000 },
    ],
    total: 5,
    page: 1,
    limit: 50,
  },

  '/employees/e1': {
    id: 'e1', employee_number: 'EMP0001', first_name: 'Sipho', last_name: 'Dlamini',
    email: 'sipho@company.co.za', phone: '071 234 5678', date_of_birth: '1992-06-14',
    id_number: '9206145678089', gender: 'male', race: 'african',
    job_title: 'Software Engineer', department_name: 'Engineering', employment_type: 'permanent',
    status: 'active', start_date: '2022-03-01', gross_salary: 45000,
    manager_name: 'Lerato Sithole', tax_number: '1234567890', uif_number: 'UIF001',
    bank_name: 'FNB', bank_account_number: '62012345678', bank_branch_code: '250655',
    address_line1: '12 Sandton Drive', city: 'Johannesburg', province: 'Gauteng', postal_code: '2196',
    emergency_contact_name: 'Nomsa Dlamini', emergency_contact_phone: '082 999 8877',
  },

  '/leave': [
    { id: 'l1', employee_name: 'Sipho Dlamini', leave_type_name: 'Annual Leave', code: 'AL', start_date: '2026-07-10', end_date: '2026-07-14', days_requested: 5, status: 'pending', created_at: '2026-06-20T10:00:00Z' },
    { id: 'l2', employee_name: 'Amahle Nkosi', leave_type_name: 'Sick Leave', code: 'SL', start_date: '2026-06-25', end_date: '2026-06-26', days_requested: 2, status: 'approved', created_at: '2026-06-24T08:00:00Z' },
    { id: 'l3', employee_name: 'Thabo Mokoena', leave_type_name: 'Annual Leave', code: 'AL', start_date: '2026-08-01', end_date: '2026-08-08', days_requested: 6, status: 'pending', created_at: '2026-06-27T14:00:00Z' },
  ],

  '/leave/balances': [
    { id: 'lb1', leave_type_name: 'Annual Leave', code: 'AL', balance: 16, taken: 5, is_paid: true },
    { id: 'lb2', leave_type_name: 'Sick Leave', code: 'SL', balance: 28, taken: 2, is_paid: true },
    { id: 'lb3', leave_type_name: 'Family Responsibility', code: 'FL', balance: 3, taken: 0, is_paid: true },
  ],

  '/leave/types': [
    { id: 'lt1', name: 'Annual Leave', code: 'AL', days_per_year: 21, is_paid: true },
    { id: 'lt2', name: 'Sick Leave', code: 'SL', days_per_year: 30, is_paid: true },
    { id: 'lt3', name: 'Family Responsibility', code: 'FL', days_per_year: 3, is_paid: true },
    { id: 'lt4', name: 'Maternity Leave', code: 'ML', days_per_year: 120, is_paid: false },
    { id: 'lt5', name: 'Unpaid Leave', code: 'UL', days_per_year: 0, is_paid: false },
  ],

  '/payroll': [
    { id: 'pr1', period_year: 2026, period_month: 6, status: 'completed', total_gross: 235000, total_net: 168420, total_paye: 42800, total_uif: 885, total_pension: 17625, processed_at: '2026-06-25T01:00:00Z' },
    { id: 'pr2', period_year: 2026, period_month: 5, status: 'completed', total_gross: 235000, total_net: 168420, total_paye: 42800, total_uif: 885, total_pension: 17625, processed_at: '2026-05-25T01:00:00Z' },
    { id: 'pr3', period_year: 2026, period_month: 4, status: 'completed', total_gross: 220000, total_net: 157800, total_paye: 39600, total_uif: 828, total_pension: 16500, processed_at: '2026-04-25T01:00:00Z' },
  ],

  '/payroll/payslips': [
    { id: 'ps1', period_year: 2026, period_month: 6, gross_salary: 45000, paye: 8100, uif_employee: 177.12, pension_employee: 3375, net_pay: 33347.88, ytd_gross: 270000 },
    { id: 'ps2', period_year: 2026, period_month: 5, gross_salary: 45000, paye: 8100, uif_employee: 177.12, pension_employee: 3375, net_pay: 33347.88, ytd_gross: 225000 },
  ],

  '/benefits': [
    { id: 'b1', plan_name: 'Discovery Health Classic', type: 'medical_aid', provider: 'Discovery', employee_contribution: 2800, employer_contribution: 0, enrollment_date: '2022-03-01', status: 'active', employee_name: 'Sipho Dlamini' },
    { id: 'b2', plan_name: 'Old Mutual Pension Fund', type: 'pension', provider: 'Old Mutual', employee_contribution: 3375, employer_contribution: 4500, enrollment_date: '2022-03-01', status: 'active', employee_name: 'Sipho Dlamini' },
  ],

  '/benefits/plans': [
    { id: 'bp1', name: 'Discovery Health Classic', type: 'medical_aid', provider: 'Discovery', is_active: true },
    { id: 'bp2', name: 'Discovery Health Essential', type: 'medical_aid', provider: 'Discovery', is_active: true },
    { id: 'bp3', name: 'Old Mutual Pension Fund', type: 'pension', provider: 'Old Mutual', is_active: true },
    { id: 'bp4', name: 'Sanlam Group Life Cover', type: 'life_insurance', provider: 'Sanlam', is_active: true },
  ],

  '/performance': [
    { id: 'rev1', employee_name: 'Sipho Dlamini', reviewer_name: 'Lerato Sithole', cycle_name: 'Q2 2026 Performance Review', due_date: '2026-07-15', overall_rating: 4.2, status: 'submitted', employee_id: 'e1' },
    { id: 'rev2', employee_name: 'Amahle Nkosi', reviewer_name: 'Lerato Sithole', cycle_name: 'Q2 2026 Performance Review', due_date: '2026-07-15', overall_rating: null, status: 'in_progress', employee_id: 'e2' },
  ],

  '/performance/cycles': [
    { id: 'rc1', name: 'Q2 2026 Performance Review', period_start: '2026-04-01', period_end: '2026-06-30', due_date: '2026-07-15', status: 'active' },
    { id: 'rc2', name: 'Q1 2026 Performance Review', period_start: '2026-01-01', period_end: '2026-03-31', due_date: '2026-04-15', status: 'closed' },
  ],

  '/compliance': [
    { id: 'cr1', type: 'ee_report', period: '2026-06', status: 'generated', generated_at: '2026-06-01T05:00:00Z' },
    { id: 'cr2', type: 'uif_declaration', period: '2026-06', status: 'generated', generated_at: '2026-06-01T05:01:00Z' },
    { id: 'cr3', type: 'popia_audit', period: '2026-06', status: 'generated', generated_at: '2026-06-01T05:02:00Z' },
    { id: 'cr4', type: 'ee_report', period: '2026-05', status: 'generated', generated_at: '2026-05-01T05:00:00Z' },
  ],

  '/onboarding': [
    { id: 'ot1', employee_name: 'Zanele Khumalo', task_name: 'Complete personal information', category: 'admin', status: 'completed', due_date: '2026-09-15', completed_at: '2026-09-03T10:00:00Z' },
    { id: 'ot2', employee_name: 'Zanele Khumalo', task_name: 'Upload ID copy', category: 'documents', status: 'completed', due_date: '2026-09-15', completed_at: '2026-09-04T09:00:00Z' },
    { id: 'ot3', employee_name: 'Zanele Khumalo', task_name: 'Upload signed employment contract', category: 'documents', status: 'pending', due_date: '2026-09-15' },
    { id: 'ot4', employee_name: 'Zanele Khumalo', task_name: 'Read and acknowledge company policies', category: 'compliance', status: 'pending', due_date: '2026-09-15' },
    { id: 'ot5', employee_name: 'Zanele Khumalo', task_name: 'Enroll in medical aid and pension', category: 'benefits', status: 'pending', due_date: '2026-09-15' },
    { id: 'ot6', employee_name: 'Zanele Khumalo', task_name: 'Complete tax declaration (IT3(a))', category: 'payroll', status: 'pending', due_date: '2026-09-15' },
    { id: 'ot7', employee_name: 'Zanele Khumalo', task_name: 'Meet with line manager', category: 'induction', status: 'pending', due_date: '2026-09-15' },
    { id: 'ot8', employee_name: 'Zanele Khumalo', task_name: 'Complete IT security training', category: 'training', status: 'pending', due_date: '2026-09-15' },
  ],

  '/documents': [
    { id: 'd1', name: 'Employment Contract', type: 'contract', employee_name: 'Sipho Dlamini', expiry_date: null, created_at: '2022-03-01T08:00:00Z', is_confidential: false },
    { id: 'd2', name: 'ID Copy', type: 'id_copy', employee_name: 'Sipho Dlamini', expiry_date: '2030-06-14', created_at: '2022-03-01T08:00:00Z', is_confidential: false },
    { id: 'd3', name: 'Drivers Licence', type: 'certificate', employee_name: 'Thabo Mokoena', expiry_date: '2026-07-20', created_at: '2023-01-10T08:00:00Z', is_confidential: false },
    { id: 'd4', name: 'POPI Consent Form', type: 'policy', employee_name: 'Amahle Nkosi', expiry_date: null, created_at: '2021-07-15T08:00:00Z', is_confidential: false },
  ],

  '/timetracking': [
    { id: 'te1', employee_name: 'Sipho Dlamini', date: new Date().toISOString(), clock_in: new Date(Date.now() - 6*3600000).toISOString(), clock_out: null, break_minutes: 0, hours_worked: null, status: 'pending', employee_id: 'mock-emp-001' },
    { id: 'te2', employee_name: 'Amahle Nkosi', date: new Date().toISOString(), clock_in: new Date(Date.now() - 7*3600000).toISOString(), clock_out: new Date(Date.now() - 1*3600000).toISOString(), break_minutes: 30, hours_worked: 5.5, status: 'approved' },
  ],

  '/announcements': [
    { id: 'an1', title: 'Public Holiday — 9 August', body: 'Please note that Monday 9 August is National Women\'s Day, a public holiday. Offices will be closed.', author_name: 'HR Manager', priority: 'high', created_at: '2026-06-27T08:00:00Z', audience: 'all' },
    { id: 'an2', title: 'June Payroll Processed', body: 'June 2026 payroll has been processed and payslips are available in the portal. Net pay will reflect in your account by end of day 25 June.', author_name: 'Payroll Admin', priority: 'normal', created_at: '2026-06-25T10:00:00Z', audience: 'all' },
    { id: 'an3', title: 'Q2 Performance Reviews Due 15 July', body: 'All Q2 performance reviews must be submitted by 15 July 2026. Employees: complete your self-assessment. Managers: review and submit ratings.', author_name: 'HR Manager', priority: 'normal', created_at: '2026-06-20T09:00:00Z', audience: 'all' },
  ],
};
