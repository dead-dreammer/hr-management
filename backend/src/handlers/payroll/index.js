const db = require('../../db/pool');
const { ok, error, notFound, serverError, parseBody, getUserFromEvent } = require('../../utils/response');

const PAYROLL_ROLES = ['admin', 'hr_manager', 'payroll_admin'];

// South African PAYE tax brackets 2024/25 (annual)
const TAX_BRACKETS = [
  { min: 0,       max: 237100,  rate: 0.18, base: 0 },
  { min: 237100,  max: 370500,  rate: 0.26, base: 42678 },
  { min: 370500,  max: 512800,  rate: 0.31, base: 77362 },
  { min: 512800,  max: 673000,  rate: 0.36, base: 121475 },
  { min: 673000,  max: 857900,  rate: 0.39, base: 179147 },
  { min: 857900,  max: 1817000, rate: 0.41, base: 251258 },
  { min: 1817000, max: Infinity, rate: 0.45, base: 644489 },
];

const PRIMARY_REBATE = 17235;
const UIF_RATE = 0.01;
const UIF_MAX_MONTHLY = 177.12;

function calculatePAYE(annualGross) {
  const bracket = TAX_BRACKETS.find(b => annualGross >= b.min && annualGross < b.max);
  if (!bracket) return 0;
  const tax = bracket.base + (annualGross - bracket.min) * bracket.rate;
  return Math.max(0, tax - PRIMARY_REBATE);
}

function calculatePayslip(employee) {
  const gross = parseFloat(employee.gross_salary);
  const annualGross = gross * 12;

  const annualPAYE = calculatePAYE(annualGross);
  const monthlyPAYE = Math.max(0, annualPAYE / 12);

  const monthlyUIF = Math.min(gross * UIF_RATE, UIF_MAX_MONTHLY);
  const pension = gross * 0.075;  // 7.5% employee contribution
  const medicalAid = 0;           // Plan-specific, loaded from benefits

  const netPay = gross - monthlyPAYE - monthlyUIF - pension - medicalAid;

  return {
    basic_salary: gross,
    gross_salary: gross,
    paye:               parseFloat(monthlyPAYE.toFixed(2)),
    uif_employee:       parseFloat(monthlyUIF.toFixed(2)),
    uif_employer:       parseFloat(monthlyUIF.toFixed(2)),
    pension_employee:   parseFloat(pension.toFixed(2)),
    pension_employer:   parseFloat((gross * 0.10).toFixed(2)),  // 10% employer
    medical_aid:        medicalAid,
    net_pay:            parseFloat(netPay.toFixed(2)),
    allowances:         [],
    other_deductions:   [],
  };
}

exports.handler = async (event) => {
  try {
    const user = getUserFromEvent(event);
    const method = event.httpMethod;
    const proxy = event.pathParameters?.proxy || '';
    const parts = proxy.split('/').filter(Boolean);
    const [id, action] = parts;

    if (method === 'GET' && !id) return listPayrollRuns(event, user);
    if (method === 'GET' && id && !action) return getPayrollRun(id, user);
    if (method === 'GET' && id === 'payslips') return getMyPayslips(event, user);
    if (method === 'POST' && !id) return triggerPayrollRun(parseBody(event), user);

    return error('Method not allowed', 405);
  } catch (err) {
    return serverError(err);
  }
};

async function listPayrollRuns(event, user) {
  if (!PAYROLL_ROLES.includes(user.role)) return error('Insufficient permissions', 403);

  const { rows } = await db.query(`
    SELECT * FROM payroll_runs ORDER BY period_year DESC, period_month DESC LIMIT 24
  `);
  return ok(rows);
}

async function getPayrollRun(id, user) {
  if (!PAYROLL_ROLES.includes(user.role)) return error('Insufficient permissions', 403);

  const { rows: runRows } = await db.query('SELECT * FROM payroll_runs WHERE id = $1', [id]);
  if (!runRows.length) return notFound('Payroll run');

  const { rows: payslips } = await db.query(`
    SELECT p.*, CONCAT(e.first_name, ' ', e.last_name) AS employee_name, e.employee_number
    FROM payslips p JOIN employees e ON p.employee_id = e.id
    WHERE p.payroll_run_id = $1 ORDER BY e.last_name
  `, [id]);

  return ok({ run: runRows[0], payslips });
}

async function getMyPayslips(event, user) {
  const { rows } = await db.query(`
    SELECT p.*, pr.period_year, pr.period_month
    FROM payslips p JOIN payroll_runs pr ON p.payroll_run_id = pr.id
    WHERE p.employee_id = $1 ORDER BY pr.period_year DESC, pr.period_month DESC
    LIMIT 24
  `, [user.employeeId]);
  return ok(rows);
}

async function triggerPayrollRun(body, user) {
  if (!PAYROLL_ROLES.includes(user.role)) return error('Insufficient permissions', 403);

  const now = new Date();
  const year = body.year || now.getFullYear();
  const month = body.month || now.getMonth() + 1;

  // Prevent duplicate runs
  const { rows: existing } = await db.query(
    'SELECT id FROM payroll_runs WHERE period_year = $1 AND period_month = $2',
    [year, month]
  );
  if (existing.length) return error(`Payroll for ${month}/${year} already exists`);

  const { rows: employees } = await db.query(
    `SELECT * FROM employees WHERE status = 'active' AND employment_type IN ('permanent', 'contract')`
  );

  const totals = { gross: 0, net: 0, paye: 0, uif: 0, pension: 0 };
  const payslipsData = employees.map(emp => {
    const calc = calculatePayslip(emp);
    totals.gross   += calc.gross_salary;
    totals.net     += calc.net_pay;
    totals.paye    += calc.paye;
    totals.uif     += calc.uif_employee;
    totals.pension += calc.pension_employee;
    return { employee_id: emp.id, ...calc };
  });

  const result = await db.transaction(async (client) => {
    const { rows: runRows } = await client.query(`
      INSERT INTO payroll_runs (period_year, period_month, status, total_gross, total_net, total_paye, total_uif, total_pension, processed_at)
      VALUES ($1, $2, 'completed', $3, $4, $5, $6, $7, NOW()) RETURNING *
    `, [year, month, totals.gross, totals.net, totals.paye, totals.uif, totals.pension]);

    const run = runRows[0];
    for (const ps of payslipsData) {
      // Calculate YTD
      const { rows: ytdRows } = await client.query(`
        SELECT COALESCE(SUM(gross_salary), 0) AS ytd_gross, COALESCE(SUM(paye), 0) AS ytd_paye
        FROM payslips p JOIN payroll_runs pr ON p.payroll_run_id = pr.id
        WHERE p.employee_id = $1 AND pr.period_year = $2
      `, [ps.employee_id, year]);

      await client.query(`
        INSERT INTO payslips (payroll_run_id, employee_id, gross_salary, basic_salary, paye, uif_employee, uif_employer,
          pension_employee, pension_employer, medical_aid, net_pay, allowances, other_deductions, ytd_gross, ytd_paye)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
      `, [
        run.id, ps.employee_id, ps.gross_salary, ps.basic_salary, ps.paye,
        ps.uif_employee, ps.uif_employer, ps.pension_employee, ps.pension_employer,
        ps.medical_aid, ps.net_pay,
        JSON.stringify(ps.allowances), JSON.stringify(ps.other_deductions),
        parseFloat(ytdRows[0].ytd_gross) + ps.gross_salary,
        parseFloat(ytdRows[0].ytd_paye) + ps.paye,
      ]);
    }

    return run;
  });

  return ok({ run: result, employee_count: employees.length, totals });
}
