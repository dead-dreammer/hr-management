const db = require('../../db/pool');
const { ok, created, error, notFound, serverError, parseBody, getUserFromEvent } = require('../../utils/response');
const { leaveApprovalEmail } = require('../../utils/email');

exports.handler = async (event) => {
  try {
    const user = getUserFromEvent(event);
    const method = event.httpMethod;
    const proxy = event.pathParameters?.proxy || '';
    const parts = proxy.split('/').filter(Boolean);
    const [id, action] = parts;

    if (method === 'GET' && proxy === 'types') return getLeaveTypes();
    if (method === 'GET' && proxy.startsWith('balances')) return getBalances(event, user);
    if (method === 'GET' && !id) return listRequests(event, user);
    if (method === 'GET' && id) return getRequest(id, user);
    if (method === 'POST' && !id) return submitRequest(parseBody(event), user);
    if (method === 'PUT' && id && action === 'approve') return approveRequest(id, parseBody(event), user);
    if (method === 'PUT' && id && action === 'reject') return rejectRequest(id, parseBody(event), user);
    if (method === 'PUT' && id && action === 'cancel') return cancelRequest(id, user);

    return error('Method not allowed', 405);
  } catch (err) {
    return serverError(err);
  }
};

async function getLeaveTypes() {
  const { rows } = await db.query('SELECT * FROM leave_types ORDER BY name');
  return ok(rows);
}

async function getBalances(event, user) {
  const qs = event.queryStringParameters || {};
  const employeeId = qs.employee_id || user.employeeId;
  const year = qs.year || new Date().getFullYear();

  const { rows } = await db.query(`
    SELECT lb.*, lt.name AS leave_type_name, lt.code, lt.is_paid
    FROM leave_balances lb
    JOIN leave_types lt ON lb.leave_type_id = lt.id
    WHERE lb.employee_id = $1 AND lb.year = $2
    ORDER BY lt.name
  `, [employeeId, year]);

  return ok(rows);
}

async function listRequests(event, user) {
  const qs = event.queryStringParameters || {};
  const isManager = ['admin', 'hr_manager'].includes(user.role);
  const employeeId = isManager ? qs.employee_id : user.employeeId;

  const params = [];
  const conditions = [];

  if (employeeId) {
    params.push(employeeId);
    conditions.push(`lr.employee_id = $${params.length}`);
  }
  if (qs.status) {
    params.push(qs.status);
    conditions.push(`lr.status = $${params.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const { rows } = await db.query(`
    SELECT lr.*, lt.name AS leave_type_name, lt.code,
           CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
           CONCAT(m.first_name, ' ', m.last_name) AS approver_name
    FROM leave_requests lr
    JOIN leave_types lt ON lr.leave_type_id = lt.id
    JOIN employees e ON lr.employee_id = e.id
    LEFT JOIN employees m ON lr.approved_by = m.id
    ${where}
    ORDER BY lr.created_at DESC
    LIMIT 100
  `, params);

  return ok(rows);
}

async function getRequest(id, user) {
  const { rows } = await db.query(`
    SELECT lr.*, lt.name AS leave_type_name,
           CONCAT(e.first_name, ' ', e.last_name) AS employee_name, e.email
    FROM leave_requests lr
    JOIN leave_types lt ON lr.leave_type_id = lt.id
    JOIN employees e ON lr.employee_id = e.id
    WHERE lr.id = $1
  `, [id]);

  if (!rows.length) return notFound('Leave request');
  return ok(rows[0]);
}

async function submitRequest(body, user) {
  const { leave_type_id, start_date, end_date, reason } = body;
  if (!leave_type_id || !start_date || !end_date) {
    return error('Required: leave_type_id, start_date, end_date');
  }

  // Calculate business days
  const days = await calculateBusinessDays(start_date, end_date);

  // Check balance
  const year = new Date(start_date).getFullYear();
  const { rows: balRows } = await db.query(
    'SELECT balance FROM leave_balances WHERE employee_id = $1 AND leave_type_id = $2 AND year = $3',
    [user.employeeId, leave_type_id, year]
  );

  const { rows: ltRows } = await db.query('SELECT * FROM leave_types WHERE id = $1', [leave_type_id]);
  if (!ltRows.length) return notFound('Leave type');

  if (ltRows[0].is_paid && balRows.length && parseFloat(balRows[0].balance) < days) {
    return error(`Insufficient leave balance. Available: ${balRows[0].balance} days, Requested: ${days} days`);
  }

  const { rows } = await db.query(`
    INSERT INTO leave_requests (employee_id, leave_type_id, start_date, end_date, days_requested, reason)
    VALUES ($1, $2, $3, $4, $5, $6) RETURNING *
  `, [user.employeeId, leave_type_id, start_date, end_date, days, reason]);

  return created(rows[0]);
}

async function approveRequest(id, body, user) {
  if (!['admin', 'hr_manager'].includes(user.role)) return error('Insufficient permissions', 403);

  const { rows: reqRows } = await db.query('SELECT * FROM leave_requests WHERE id = $1', [id]);
  if (!reqRows.length) return notFound('Leave request');

  const req = reqRows[0];
  if (req.status !== 'pending') return error('Only pending requests can be approved');

  await db.transaction(async (client) => {
    await client.query(
      `UPDATE leave_requests SET status = 'approved', approved_by = $2, approved_at = NOW(), updated_at = NOW() WHERE id = $1`,
      [id, user.employeeId]
    );
    // Deduct from balance
    const year = new Date(req.start_date).getFullYear();
    await client.query(`
      UPDATE leave_balances SET taken = taken + $1, updated_at = NOW()
      WHERE employee_id = $2 AND leave_type_id = $3 AND year = $4
    `, [req.days_requested, req.employee_id, req.leave_type_id, year]);
  });

  // Email notification
  const { rows: empRows } = await db.query('SELECT * FROM employees WHERE id = $1', [req.employee_id]);
  if (empRows.length) {
    await leaveApprovalEmail(empRows[0], req, 'approved', null).catch(console.error);
  }

  return ok({ message: 'Leave request approved' });
}

async function rejectRequest(id, body, user) {
  if (!['admin', 'hr_manager'].includes(user.role)) return error('Insufficient permissions', 403);

  const { reason } = body;
  const { rows } = await db.query(`
    UPDATE leave_requests SET status = 'rejected', approved_by = $2, approved_at = NOW(),
    rejection_reason = $3, updated_at = NOW()
    WHERE id = $1 AND status = 'pending' RETURNING *
  `, [id, user.employeeId, reason]);

  if (!rows.length) return notFound('Leave request or already processed');

  const { rows: empRows } = await db.query('SELECT * FROM employees WHERE id = $1', [rows[0].employee_id]);
  if (empRows.length) {
    await leaveApprovalEmail(empRows[0], rows[0], 'rejected', reason).catch(console.error);
  }

  return ok({ message: 'Leave request rejected' });
}

async function cancelRequest(id, user) {
  const { rows } = await db.query(`
    UPDATE leave_requests SET status = 'cancelled', updated_at = NOW()
    WHERE id = $1 AND employee_id = $2 AND status = 'pending' RETURNING *
  `, [id, user.employeeId]);

  if (!rows.length) return error('Cannot cancel this request');
  return ok({ message: 'Leave request cancelled' });
}

async function calculateBusinessDays(start, end) {
  let count = 0;
  const current = new Date(start);
  const endDate = new Date(end);
  while (current <= endDate) {
    const day = current.getDay();
    if (day !== 0 && day !== 6) count++;
    current.setDate(current.getDate() + 1);
  }
  return count;
}
