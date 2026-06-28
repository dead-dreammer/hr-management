const db = require('../../db/pool');
const { ok, created, error, notFound, serverError, parseBody, getUserFromEvent } = require('../../utils/response');

exports.handler = async (event) => {
  try {
    const user = getUserFromEvent(event);
    const method = event.httpMethod;
    const proxy = event.pathParameters?.proxy || '';
    const parts = proxy.split('/').filter(Boolean);
    const [id, action] = parts;

    if (method === 'GET' && !id) return listEntries(event, user);
    if (method === 'POST' && proxy === 'clock-in') return clockIn(user);
    if (method === 'POST' && proxy === 'clock-out') return clockOut(parseBody(event), user);
    if (method === 'PUT' && id && action === 'approve') return approveEntry(id, user);
    if (method === 'PUT' && id) return updateEntry(id, parseBody(event), user);

    return error('Method not allowed', 405);
  } catch (err) {
    return serverError(err);
  }
};

async function listEntries(event, user) {
  const qs = event.queryStringParameters || {};
  const isManager = ['admin', 'hr_manager'].includes(user.role);
  const employeeId = isManager ? qs.employee_id : user.employeeId;

  const params = [];
  const conditions = [];

  if (employeeId) {
    params.push(employeeId);
    conditions.push(`te.employee_id = $${params.length}`);
  }
  if (qs.start_date) {
    params.push(qs.start_date);
    conditions.push(`te.date >= $${params.length}`);
  }
  if (qs.end_date) {
    params.push(qs.end_date);
    conditions.push(`te.date <= $${params.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const { rows } = await db.query(`
    SELECT te.*, CONCAT(e.first_name, ' ', e.last_name) AS employee_name
    FROM time_entries te JOIN employees e ON te.employee_id = e.id
    ${where}
    ORDER BY te.date DESC
    LIMIT 200
  `, params);

  return ok(rows);
}

async function clockIn(user) {
  const today = new Date().toISOString().split('T')[0];

  const { rows: existing } = await db.query(
    'SELECT id, clock_in, clock_out FROM time_entries WHERE employee_id = $1 AND date = $2',
    [user.employeeId, today]
  );

  if (existing.length && existing[0].clock_in) {
    return error('Already clocked in today');
  }

  const { rows } = await db.query(`
    INSERT INTO time_entries (employee_id, date, clock_in)
    VALUES ($1, $2, NOW())
    ON CONFLICT (employee_id, date) DO UPDATE SET clock_in = NOW()
    RETURNING *
  `, [user.employeeId, today]);

  return created(rows[0]);
}

async function clockOut(body, user) {
  const today = new Date().toISOString().split('T')[0];
  const breakMinutes = body.break_minutes || 0;

  const { rows } = await db.query(`
    UPDATE time_entries SET clock_out = NOW(), break_minutes = $1
    WHERE employee_id = $2 AND date = $3 AND clock_in IS NOT NULL AND clock_out IS NULL
    RETURNING *
  `, [breakMinutes, user.employeeId, today]);

  if (!rows.length) return error('No active clock-in found for today');
  return ok(rows[0]);
}

async function approveEntry(id, user) {
  if (!['admin', 'hr_manager'].includes(user.role)) return error('Insufficient permissions', 403);

  const { rows } = await db.query(`
    UPDATE time_entries SET status = 'approved', approved_by = $2
    WHERE id = $1 RETURNING *
  `, [id, user.employeeId]);

  if (!rows.length) return notFound('Time entry');
  return ok(rows[0]);
}

async function updateEntry(id, body, user) {
  if (!['admin', 'hr_manager'].includes(user.role)) return error('Insufficient permissions', 403);

  const { clock_in, clock_out, break_minutes, overtime_hours, notes } = body;
  const { rows } = await db.query(`
    UPDATE time_entries
    SET clock_in = COALESCE($2, clock_in),
        clock_out = COALESCE($3, clock_out),
        break_minutes = COALESCE($4, break_minutes),
        overtime_hours = COALESCE($5, overtime_hours),
        notes = COALESCE($6, notes)
    WHERE id = $1 RETURNING *
  `, [id, clock_in, clock_out, break_minutes, overtime_hours, notes]);

  if (!rows.length) return notFound('Time entry');
  return ok(rows[0]);
}
