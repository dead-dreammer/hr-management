const db = require('../../db/pool');
const { ok, created, error, notFound, serverError, parseBody, getUserFromEvent } = require('../../utils/response');

const ALLOWED_ROLES = ['admin', 'hr_manager'];

function canManage(user) {
  return ALLOWED_ROLES.includes(user.role);
}

async function listEmployees(event) {
  const user = getUserFromEvent(event);
  const qs = event.queryStringParameters || {};
  const { department_id, status = 'active', search, page = 1, limit = 50 } = qs;

  const offset = (parseInt(page) - 1) * parseInt(limit);
  const params = [];
  const conditions = ['e.status != $1'];
  params.push('terminated');

  if (status && status !== 'all') {
    params.push(status);
    conditions.push(`e.status = $${params.length}`);
  }
  if (department_id) {
    params.push(department_id);
    conditions.push(`e.department_id = $${params.length}`);
  }
  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(e.first_name ILIKE $${params.length} OR e.last_name ILIKE $${params.length} OR e.email ILIKE $${params.length} OR e.employee_number ILIKE $${params.length})`);
  }

  // Non-managers can only see their own department
  if (!canManage(user) && user.department) {
    params.push(user.department);
    conditions.push(`d.code = $${params.length}`);
  }

  const where = conditions.join(' AND ');
  params.push(parseInt(limit), offset);

  const { rows } = await db.query(`
    SELECT e.id, e.employee_number, e.first_name, e.last_name, e.email, e.phone,
           e.job_title, e.employment_type, e.status, e.start_date, e.gross_salary,
           e.profile_photo_key,
           d.name AS department_name, d.id AS department_id,
           CONCAT(m.first_name, ' ', m.last_name) AS manager_name
    FROM employees e
    LEFT JOIN departments d ON e.department_id = d.id
    LEFT JOIN employees m ON e.manager_id = m.id
    WHERE ${where}
    ORDER BY e.last_name, e.first_name
    LIMIT $${params.length - 1} OFFSET $${params.length}
  `, params);

  const countParams = params.slice(0, -2);
  const { rows: countRows } = await db.query(
    `SELECT COUNT(*) FROM employees e LEFT JOIN departments d ON e.department_id = d.id WHERE ${where}`,
    countParams
  );

  return ok({ employees: rows, total: parseInt(countRows[0].count), page: parseInt(page), limit: parseInt(limit) });
}

async function getEmployee(id, user) {
  const { rows } = await db.query(`
    SELECT e.*, d.name AS department_name,
           CONCAT(m.first_name, ' ', m.last_name) AS manager_name
    FROM employees e
    LEFT JOIN departments d ON e.department_id = d.id
    LEFT JOIN employees m ON e.manager_id = m.id
    WHERE e.id = $1
  `, [id]);

  if (!rows.length) return notFound('Employee');

  const emp = rows[0];
  // Employees can only see their own full record; managers see all
  if (!canManage(user) && emp.cognito_sub !== user.sub) {
    // Strip sensitive fields
    delete emp.bank_account_number;
    delete emp.bank_name;
    delete emp.bank_branch_code;
    delete emp.tax_number;
    delete emp.gross_salary;
    delete emp.id_number;
  }

  return ok(emp);
}

async function createEmployee(body, user) {
  if (!canManage(user)) return error('Insufficient permissions', 403);

  const {
    first_name, last_name, email, phone, date_of_birth, gender, race,
    department_id, job_title, employment_type, start_date, gross_salary,
    manager_id, id_number, tax_number, uif_number,
    bank_account_number, bank_name, bank_branch_code,
    address_line1, address_line2, city, province, postal_code,
    emergency_contact_name, emergency_contact_phone,
  } = body;

  if (!first_name || !last_name || !email || !job_title || !start_date) {
    return error('Required fields: first_name, last_name, email, job_title, start_date');
  }

  // Generate employee number
  const { rows: numRows } = await db.query('SELECT COUNT(*) FROM employees');
  const empNumber = `EMP${String(parseInt(numRows[0].count) + 1).padStart(4, '0')}`;

  const { rows } = await db.query(`
    INSERT INTO employees (
      employee_number, first_name, last_name, email, phone, date_of_birth, gender, race,
      department_id, job_title, employment_type, start_date, gross_salary,
      manager_id, id_number, tax_number, uif_number,
      bank_account_number, bank_name, bank_branch_code,
      address_line1, address_line2, city, province, postal_code,
      emergency_contact_name, emergency_contact_phone
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27)
    RETURNING *
  `, [
    empNumber, first_name, last_name, email, phone, date_of_birth, gender, race,
    department_id, job_title, employment_type || 'permanent', start_date, gross_salary || 0,
    manager_id, id_number, tax_number, uif_number,
    bank_account_number, bank_name, bank_branch_code,
    address_line1, address_line2, city, province, postal_code,
    emergency_contact_name, emergency_contact_phone,
  ]);

  // Seed initial leave balances for the current year
  const year = new Date().getFullYear();
  await db.query(`
    INSERT INTO leave_balances (employee_id, leave_type_id, year, opening_balance)
    SELECT $1, id, $2, days_per_year FROM leave_types WHERE is_paid = TRUE
    ON CONFLICT DO NOTHING
  `, [rows[0].id, year]);

  return created(rows[0]);
}

async function updateEmployee(id, body, user) {
  if (!canManage(user) && body.gross_salary) return error('Cannot self-update salary', 403);

  const allowed = [
    'first_name', 'last_name', 'phone', 'date_of_birth', 'gender', 'race',
    'department_id', 'job_title', 'employment_type', 'status', 'gross_salary',
    'manager_id', 'id_number', 'tax_number', 'uif_number',
    'bank_account_number', 'bank_name', 'bank_branch_code',
    'address_line1', 'address_line2', 'city', 'province', 'postal_code',
    'emergency_contact_name', 'emergency_contact_phone', 'end_date',
  ];

  const updates = Object.entries(body)
    .filter(([k]) => allowed.includes(k))
    .map(([k, _], i) => `${k} = $${i + 2}`);

  if (!updates.length) return error('No valid fields to update');

  const values = Object.entries(body)
    .filter(([k]) => allowed.includes(k))
    .map(([, v]) => v);

  const { rows } = await db.query(
    `UPDATE employees SET ${updates.join(', ')}, updated_at = NOW() WHERE id = $1 RETURNING *`,
    [id, ...values]
  );

  if (!rows.length) return notFound('Employee');
  return ok(rows[0]);
}

async function terminateEmployee(id, body, user) {
  if (!canManage(user)) return error('Insufficient permissions', 403);

  const { end_date, reason } = body;
  if (!end_date) return error('end_date is required');

  const { rows } = await db.query(`
    UPDATE employees SET status = 'terminated', end_date = $2, updated_at = NOW()
    WHERE id = $1 RETURNING *
  `, [id, end_date]);

  if (!rows.length) return notFound('Employee');
  return ok({ employee: rows[0], message: 'Employee terminated. Offboarding workflow will start automatically.' });
}

exports.handler = async (event) => {
  try {
    const user = getUserFromEvent(event);
    const method = event.httpMethod;
    const proxy = event.pathParameters?.proxy || '';
    const parts = proxy.split('/').filter(Boolean);
    const id = parts[0];

    if (method === 'GET' && !id) return listEmployees(event);
    if (method === 'GET' && id) return getEmployee(id, user);
    if (method === 'POST' && !id) return createEmployee(parseBody(event), user);
    if (method === 'PUT' && id) return updateEmployee(id, parseBody(event), user);
    if (method === 'DELETE' && id) return terminateEmployee(id, parseBody(event), user);

    return error('Method not allowed', 405);
  } catch (err) {
    return serverError(err);
  }
};
