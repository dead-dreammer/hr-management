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

  '/recruitment/jobs': [
    { id: 'j1', title: 'Senior Software Engineer', department: 'Engineering', location: 'Johannesburg', type: 'permanent', status: 'open', applications: 12, salary_min: 60000, salary_max: 85000, posted_at: '2026-06-01T08:00:00Z', description: 'Looking for a senior engineer to join our growing team.' },
    { id: 'j2', title: 'HR Business Partner', department: 'Human Resources', location: 'Cape Town', type: 'permanent', status: 'open', applications: 8, salary_min: 40000, salary_max: 55000, posted_at: '2026-06-10T08:00:00Z', description: 'Strategic HR partner for our business units.' },
    { id: 'j3', title: 'Data Analyst', department: 'Finance', location: 'Johannesburg', type: 'contract', status: 'draft', applications: 0, salary_min: 35000, salary_max: 45000, posted_at: null, description: 'Analyse financial data and produce insights.' },
  ],

  '/recruitment/candidates': [
    { id: 'c1', first_name: 'Bongani', last_name: 'Zulu', email: 'bongani@email.com', phone: '082 111 2222', job_title: 'Senior Software Engineer', job_id: 'j1', stage: 'Interview', source: 'LinkedIn', applied_at: '2026-06-05T09:00:00Z', notes: 'Strong technical background, good culture fit.' },
    { id: 'c2', first_name: 'Nomvula', last_name: 'Dube', email: 'nomvula@email.com', phone: '071 333 4444', job_title: 'Senior Software Engineer', job_id: 'j1', stage: 'Screening', source: 'Referral', applied_at: '2026-06-08T10:00:00Z', notes: 'Referred by Sipho Dlamini.' },
    { id: 'c3', first_name: 'Kagiso', last_name: 'Molefe', email: 'kagiso@email.com', phone: '083 555 6666', job_title: 'HR Business Partner', job_id: 'j2', stage: 'Offer', source: 'Website', applied_at: '2026-06-12T11:00:00Z', notes: 'Excellent candidate, ready to make offer.' },
    { id: 'c4', first_name: 'Ayanda', last_name: 'Shabalala', email: 'ayanda@email.com', phone: '076 777 8888', job_title: 'HR Business Partner', job_id: 'j2', stage: 'Applied', source: 'LinkedIn', applied_at: '2026-06-15T08:30:00Z', notes: '' },
  ],

  '/recruitment/offers': [
    { id: 'of1', candidate_name: 'Kagiso Molefe', role: 'HR Business Partner', salary: 48000, start_date: '2026-08-01', status: 'pending', sent_at: '2026-06-20T10:00:00Z' },
  ],

  '/skills': [
    { id: 'sk1', name: 'JavaScript', category: 'Technical', employees_count: 3, avg_proficiency: 3.2 },
    { id: 'sk2', name: 'Python', category: 'Technical', employees_count: 2, avg_proficiency: 2.5 },
    { id: 'sk3', name: 'SQL', category: 'Technical', employees_count: 4, avg_proficiency: 2.8 },
    { id: 'sk4', name: 'Leadership', category: 'Leadership', employees_count: 2, avg_proficiency: 3.0 },
    { id: 'sk5', name: 'Strategic Thinking', category: 'Leadership', employees_count: 1, avg_proficiency: 4.0 },
    { id: 'sk6', name: 'Communication', category: 'Soft Skills', employees_count: 5, avg_proficiency: 3.5 },
    { id: 'sk7', name: 'Project Management', category: 'Technical', employees_count: 2, avg_proficiency: 3.0 },
  ],

  '/skills/matrix': [
    { employee_id: 'e1', employee_name: 'Sipho Dlamini', skills: { 'sk1': 4, 'sk3': 3, 'sk6': 3, 'sk7': 2 } },
    { employee_id: 'e2', employee_name: 'Amahle Nkosi', skills: { 'sk4': 3, 'sk6': 4, 'sk3': 2 } },
    { employee_id: 'e3', employee_name: 'Thabo Mokoena', skills: { 'sk2': 3, 'sk3': 4, 'sk6': 3, 'sk5': 4 } },
    { employee_id: 'e4', employee_name: 'Lerato Sithole', skills: { 'sk4': 4, 'sk5': 4, 'sk6': 4, 'sk7': 3 } },
    { employee_id: 'e5', employee_name: 'Zanele Khumalo', skills: { 'sk1': 2, 'sk6': 3, 'sk7': 1 } },
  ],

  '/succession': [
    { id: 'sp1', position: 'Head of Engineering', current_employee: 'Lerato Sithole', current_tenure: '3 years', successor: 'Sipho Dlamini', readiness: 'Ready Now', development_actions: 'Executive leadership training' },
    { id: 'sp2', position: 'CFO', current_employee: 'Thabo Mokoena', current_tenure: '6 years', successor: 'Amahle Nkosi', readiness: '1-2 Years', development_actions: 'Finance certification, cross-functional exposure' },
    { id: 'sp3', position: 'HR Director', current_employee: 'Amahle Nkosi', current_tenure: '5 years', successor: 'Zanele Khumalo', readiness: '3+ Years', development_actions: 'MBA programme, mentoring, international exposure' },
  ],

  '/succession/key-positions': [
    { id: 'kp1', title: 'Head of Engineering', department: 'Engineering', criticality: 'Critical', current_holder: 'Lerato Sithole', successors_count: 1 },
    { id: 'kp2', title: 'CFO', department: 'Finance', criticality: 'Critical', current_holder: 'Thabo Mokoena', successors_count: 1 },
    { id: 'kp3', title: 'HR Director', department: 'Human Resources', criticality: 'High', current_holder: 'Amahle Nkosi', successors_count: 1 },
  ],

  '/timetracking': [
    { id: 'te1', employee_name: 'Sipho Dlamini', date: new Date().toISOString(), clock_in: new Date(Date.now() - 6*3600000).toISOString(), clock_out: null, break_minutes: 0, hours_worked: null, status: 'pending', employee_id: 'mock-emp-001' },
    { id: 'te2', employee_name: 'Amahle Nkosi', date: new Date().toISOString(), clock_in: new Date(Date.now() - 7*3600000).toISOString(), clock_out: new Date(Date.now() - 1*3600000).toISOString(), break_minutes: 30, hours_worked: 5.5, status: 'approved' },
  ],

  '/learning/courses': [
    { id: 'lc1', title: 'POPIA Compliance Essentials', category: 'Compliance', duration_hours: 2, is_mandatory: true, enrolled_count: 5, completion_rate: 80, created_by: 'HR Manager' },
    { id: 'lc2', title: 'Workplace Health & Safety', category: 'Compliance', duration_hours: 3, is_mandatory: true, enrolled_count: 5, completion_rate: 60, created_by: 'HR Manager' },
    { id: 'lc3', title: 'Leadership Fundamentals', category: 'Leadership', duration_hours: 8, is_mandatory: false, enrolled_count: 2, completion_rate: 50, created_by: 'HR Manager' },
    { id: 'lc4', title: 'Advanced Excel for Finance', category: 'Technical', duration_hours: 5, is_mandatory: false, enrolled_count: 1, completion_rate: 100, created_by: 'HR Manager' },
    { id: 'lc5', title: 'Effective Communication', category: 'Soft Skills', duration_hours: 4, is_mandatory: false, enrolled_count: 3, completion_rate: 33, created_by: 'HR Manager' },
  ],
  '/learning/enrollments': [
    { id: 'le1', course_title: 'POPIA Compliance Essentials', category: 'Compliance', progress: 100, status: 'Completed', due_date: '2026-06-30', enrolled_at: '2026-05-01T08:00:00Z' },
    { id: 'le2', course_title: 'Workplace Health & Safety', category: 'Compliance', progress: 40, status: 'In Progress', due_date: '2026-07-31', enrolled_at: '2026-06-01T08:00:00Z' },
    { id: 'le3', course_title: 'Effective Communication', category: 'Soft Skills', progress: 0, status: 'Not Started', due_date: null, enrolled_at: '2026-06-15T08:00:00Z' },
  ],
  '/compliance/training-assignments': [
    { id: 'ct1', training_name: 'POPIA Compliance Essentials', assigned_to: 'All Employees', due_date: '2026-06-30', completed: 4, total: 5, status: 'On Track' },
    { id: 'ct2', training_name: 'Workplace Health & Safety', assigned_to: 'All Employees', due_date: '2026-07-31', completed: 3, total: 5, status: 'On Track' },
    { id: 'ct3', training_name: 'Financial Controls Training', assigned_to: 'Finance', due_date: '2026-06-15', completed: 0, total: 1, status: 'Overdue' },
  ],
  '/workforce/plans': [
    { id: 'wp1', department: 'Engineering', current_headcount: 2, q3_plan: 3, q4_plan: 4, annual_budget: 1500000, budget_used: 900000 },
    { id: 'wp2', department: 'Human Resources', current_headcount: 1, q3_plan: 1, q4_plan: 2, annual_budget: 500000, budget_used: 384000 },
    { id: 'wp3', department: 'Finance', current_headcount: 1, q3_plan: 1, q4_plan: 1, annual_budget: 700000, budget_used: 624000 },
    { id: 'wp4', department: 'Product', current_headcount: 1, q3_plan: 2, q4_plan: 2, annual_budget: 900000, budget_used: 816000 },
  ],
  '/workforce/forecast': [
    { quarter: 'Q1 2026', planned_hires: 1, actual_hires: 1 },
    { quarter: 'Q2 2026', planned_hires: 2, actual_hires: 1 },
    { quarter: 'Q3 2026', planned_hires: 2, actual_hires: 0 },
    { quarter: 'Q4 2026', planned_hires: 3, actual_hires: 0 },
  ],
  '/benchmarking': [
    { id: 'bm1', job_title: 'Software Engineer', industry: 'Technology', region: 'Gauteng', p25: 35000, p50: 45000, p75: 58000, p90: 72000, our_avg: 45000, source: 'PayScale SA 2026', year: 2026 },
    { id: 'bm2', job_title: 'HR Coordinator', industry: 'General', region: 'Gauteng', p25: 22000, p50: 28000, p75: 35000, p90: 42000, our_avg: 32000, source: 'PayScale SA 2026', year: 2026 },
    { id: 'bm3', job_title: 'Financial Analyst', industry: 'Finance', region: 'Gauteng', p25: 38000, p50: 50000, p75: 65000, p90: 80000, our_avg: 52000, source: 'PayScale SA 2026', year: 2026 },
    { id: 'bm4', job_title: 'Product Manager', industry: 'Technology', region: 'Gauteng', p25: 55000, p50: 68000, p75: 85000, p90: 105000, our_avg: 68000, source: 'PayScale SA 2026', year: 2026 },
    { id: 'bm5', job_title: 'UX Designer', industry: 'Technology', region: 'Gauteng', p25: 28000, p50: 36000, p75: 45000, p90: 58000, our_avg: 38000, source: 'PayScale SA 2026', year: 2026 },
  ],
  '/reports/saved': [
    { id: 'rp1', name: 'Monthly Headcount Report', module: 'Employees', last_run: '2026-06-01T06:00:00Z', schedule: 'Monthly' },
    { id: 'rp2', name: 'Q2 Leave Usage', module: 'Leave', last_run: '2026-06-28T08:00:00Z', schedule: null },
    { id: 'rp3', name: 'Payroll Cost by Department', module: 'Payroll', last_run: '2026-06-25T07:00:00Z', schedule: 'Monthly' },
  ],

  '/announcements': [
    { id: 'an1', title: 'Public Holiday — 9 August', body: 'Please note that Monday 9 August is National Women\'s Day, a public holiday. Offices will be closed.', author_name: 'HR Manager', priority: 'high', created_at: '2026-06-27T08:00:00Z', audience: 'all' },
    { id: 'an2', title: 'June Payroll Processed', body: 'June 2026 payroll has been processed and payslips are available in the portal. Net pay will reflect in your account by end of day 25 June.', author_name: 'Payroll Admin', priority: 'normal', created_at: '2026-06-25T10:00:00Z', audience: 'all' },
    { id: 'an3', title: 'Q2 Performance Reviews Due 15 July', body: 'All Q2 performance reviews must be submitted by 15 July 2026. Employees: complete your self-assessment. Managers: review and submit ratings.', author_name: 'HR Manager', priority: 'normal', created_at: '2026-06-20T09:00:00Z', audience: 'all' },
  ],

  '/community/posts': [
    { id: 'cp1', author_name: 'Lerato Sithole', author_initials: 'LS', category: 'Recognition', title: 'Shoutout to the Engineering Team!', body: 'Huge congratulations to Sipho and Zanele for shipping the new customer portal ahead of schedule. This is what great teamwork looks like!', likes_count: 8, created_at: '2026-06-26T09:00:00Z', comments: [
      { id: 'cc1', author_name: 'Amahle Nkosi', author_initials: 'AN', body: 'Well deserved! 🎉', created_at: '2026-06-26T10:00:00Z' },
      { id: 'cc2', author_name: 'Thabo Mokoena', author_initials: 'TM', body: 'Amazing work team!', created_at: '2026-06-26T11:00:00Z' },
    ]},
    { id: 'cp2', author_name: 'Amahle Nkosi', author_initials: 'AN', category: 'General', title: 'Office Kitchen Clean-Up Reminder', body: 'Hi everyone, please remember to clean up after yourself in the kitchen. Label your food in the fridge and wash your dishes. Thanks for keeping our space tidy!', likes_count: 3, created_at: '2026-06-24T08:30:00Z', comments: [] },
    { id: 'cp3', author_name: 'Sipho Dlamini', author_initials: 'SD', category: 'Questions', title: 'Anyone done the AWS Solutions Architect cert?', body: 'Thinking of doing the AWS Solutions Architect Associate exam. Has anyone here done it? Any tips on study resources?', likes_count: 2, created_at: '2026-06-20T14:00:00Z', comments: [
      { id: 'cc3', author_name: 'Zanele Khumalo', author_initials: 'ZK', body: 'I used A Cloud Guru — highly recommend it!', created_at: '2026-06-20T15:00:00Z' },
    ]},
  ],

  '/leave/calendar': [
    { id: 'lc1', employee_name: 'Sipho Dlamini', leave_type: 'Annual Leave', code: 'AL', start_date: '2026-07-10', end_date: '2026-07-14', status: 'pending' },
    { id: 'lc2', employee_name: 'Amahle Nkosi', leave_type: 'Sick Leave', code: 'SL', start_date: '2026-06-25', end_date: '2026-06-26', status: 'approved' },
    { id: 'lc3', employee_name: 'Thabo Mokoena', leave_type: 'Annual Leave', code: 'AL', start_date: '2026-08-01', end_date: '2026-08-08', status: 'pending' },
    { id: 'lc4', employee_name: 'Lerato Sithole', leave_type: 'Family Responsibility', code: 'FL', start_date: '2026-07-03', end_date: '2026-07-03', status: 'approved' },
    { id: 'lc5', employee_name: 'Zanele Khumalo', leave_type: 'Annual Leave', code: 'AL', start_date: '2026-07-21', end_date: '2026-07-25', status: 'approved' },
  ],

  '/leave/policies': [
    { id: 'lp1', name: 'Standard Annual Leave', leave_type: 'Annual Leave', applies_to: 'All Employees', days_per_year: 21, carry_over: true, max_carry_over: 10, accrual: 'Monthly', effective_date: '2024-01-01' },
    { id: 'lp2', name: 'Standard Sick Leave', leave_type: 'Sick Leave', applies_to: 'All Employees', days_per_year: 30, carry_over: false, max_carry_over: 0, accrual: 'Annual', effective_date: '2024-01-01' },
    { id: 'lp3', name: 'Family Responsibility Leave', leave_type: 'Family Responsibility', applies_to: 'All Employees', days_per_year: 3, carry_over: false, max_carry_over: 0, accrual: 'Annual', effective_date: '2024-01-01' },
    { id: 'lp4', name: 'Contract Staff Annual Leave', leave_type: 'Annual Leave', applies_to: 'Contract', days_per_year: 15, carry_over: false, max_carry_over: 0, accrual: 'Monthly', effective_date: '2024-01-01' },
  ],

  '/performance/calibration': {
    sessions: [
      { id: 'cs1', cycle: 'Q2 2026 Performance Review', department: 'Engineering', status: 'Scheduled', date_held: '2026-07-20', attendees: 3 },
      { id: 'cs2', cycle: 'Q1 2026 Performance Review', department: 'All', status: 'Completed', date_held: '2026-04-18', attendees: 5 },
    ],
    boxes: {
      'high_exceeds':    ['Lerato Sithole'],
      'high_meets':      ['Sipho Dlamini'],
      'high_below':      [],
      'medium_exceeds':  ['Thabo Mokoena'],
      'medium_meets':    ['Amahle Nkosi'],
      'medium_below':    [],
      'low_exceeds':     [],
      'low_meets':       ['Zanele Khumalo'],
      'low_below':       [],
    },
  },
};
