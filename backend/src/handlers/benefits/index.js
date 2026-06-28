const db = require('../../db/pool');
const { ok, created, error, notFound, serverError, parseBody, getUserFromEvent } = require('../../utils/response');

exports.handler = async (event) => {
  try {
    const user = getUserFromEvent(event);
    const method = event.httpMethod;
    const proxy = event.pathParameters?.proxy || '';
    const parts = proxy.split('/').filter(Boolean);
    const [id] = parts;

    if (method === 'GET' && proxy === 'plans') return listPlans();
    if (method === 'GET' && !id) return listEnrollments(event, user);
    if (method === 'POST' && proxy === 'plans') return createPlan(parseBody(event), user);
    if (method === 'POST' && !id) return enroll(parseBody(event), user);
    if (method === 'PUT' && id) return updateEnrollment(id, parseBody(event), user);

    return error('Method not allowed', 405);
  } catch (err) {
    return serverError(err);
  }
};

async function listPlans() {
  const { rows } = await db.query('SELECT * FROM benefit_plans WHERE is_active = TRUE ORDER BY type, name');
  return ok(rows);
}

async function listEnrollments(event, user) {
  const qs = event.queryStringParameters || {};
  const isManager = ['admin', 'hr_manager'].includes(user.role);
  const employeeId = isManager ? qs.employee_id : user.employeeId;

  const { rows } = await db.query(`
    SELECT eb.*, bp.name AS plan_name, bp.type, bp.provider,
           CONCAT(e.first_name, ' ', e.last_name) AS employee_name
    FROM employee_benefits eb
    JOIN benefit_plans bp ON eb.benefit_plan_id = bp.id
    JOIN employees e ON eb.employee_id = e.id
    ${employeeId ? 'WHERE eb.employee_id = $1' : ''}
    ORDER BY bp.type, bp.name
  `, employeeId ? [employeeId] : []);
  return ok(rows);
}

async function createPlan(body, user) {
  if (!['admin', 'hr_manager'].includes(user.role)) return error('Insufficient permissions', 403);
  const { name, type, provider, description } = body;
  if (!name || !type) return error('Required: name, type');

  const { rows } = await db.query(
    'INSERT INTO benefit_plans (name, type, provider, description) VALUES ($1,$2,$3,$4) RETURNING *',
    [name, type, provider, description]
  );
  return created(rows[0]);
}

async function enroll(body, user) {
  const { benefit_plan_id, employee_id, enrollment_date, employee_contribution, employer_contribution } = body;
  if (!benefit_plan_id) return error('Required: benefit_plan_id');

  const empId = ['admin', 'hr_manager'].includes(user.role) ? employee_id || user.employeeId : user.employeeId;

  const { rows } = await db.query(`
    INSERT INTO employee_benefits (employee_id, benefit_plan_id, enrollment_date, employee_contribution, employer_contribution)
    VALUES ($1,$2,$3,$4,$5) RETURNING *
  `, [empId, benefit_plan_id, enrollment_date || new Date(), employee_contribution || 0, employer_contribution || 0]);
  return created(rows[0]);
}

async function updateEnrollment(id, body, user) {
  if (!['admin', 'hr_manager'].includes(user.role)) return error('Insufficient permissions', 403);
  const { status, employee_contribution, employer_contribution, end_date } = body;

  const { rows } = await db.query(`
    UPDATE employee_benefits SET
      status = COALESCE($2, status),
      employee_contribution = COALESCE($3, employee_contribution),
      employer_contribution = COALESCE($4, employer_contribution),
      end_date = COALESCE($5, end_date)
    WHERE id = $1 RETURNING *
  `, [id, status, employee_contribution, employer_contribution, end_date]);

  if (!rows.length) return notFound('Enrollment');
  return ok(rows[0]);
}
