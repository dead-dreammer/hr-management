const db = require('../../db/pool');
const { ok, created, error, notFound, serverError, parseBody, getUserFromEvent } = require('../../utils/response');

exports.handler = async (event) => {
  try {
    const user = getUserFromEvent(event);
    const method = event.httpMethod;
    const proxy = event.pathParameters?.proxy || '';
    const parts = proxy.split('/').filter(Boolean);
    const [id, action] = parts;

    if (method === 'GET' && proxy === 'cycles') return listCycles();
    if (method === 'GET' && !id) return listReviews(event, user);
    if (method === 'GET' && id) return getReview(id, user);
    if (method === 'POST' && proxy === 'cycles') return createCycle(parseBody(event), user);
    if (method === 'POST' && !id) return createReview(parseBody(event), user);
    if (method === 'PUT' && id && action === 'submit') return submitReview(id, parseBody(event), user);
    if (method === 'PUT' && id && action === 'acknowledge') return acknowledgeReview(id, user);
    if (method === 'PUT' && id) return updateReview(id, parseBody(event), user);

    return error('Method not allowed', 405);
  } catch (err) {
    return serverError(err);
  }
};

async function listCycles() {
  const { rows } = await db.query('SELECT * FROM review_cycles ORDER BY period_start DESC');
  return ok(rows);
}

async function listReviews(event, user) {
  const qs = event.queryStringParameters || {};
  const isManager = ['admin', 'hr_manager'].includes(user.role);

  const conditions = [];
  const params = [];

  if (!isManager) {
    params.push(user.employeeId);
    conditions.push(`(pr.employee_id = $${params.length} OR pr.reviewer_id = $${params.length})`);
  }
  if (qs.cycle_id) {
    params.push(qs.cycle_id);
    conditions.push(`pr.review_cycle_id = $${params.length}`);
  }
  if (qs.status) {
    params.push(qs.status);
    conditions.push(`pr.status = $${params.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const { rows } = await db.query(`
    SELECT pr.*, rc.name AS cycle_name, rc.due_date,
           CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
           CONCAT(r.first_name, ' ', r.last_name) AS reviewer_name
    FROM performance_reviews pr
    JOIN review_cycles rc ON pr.review_cycle_id = rc.id
    JOIN employees e ON pr.employee_id = e.id
    JOIN employees r ON pr.reviewer_id = r.id
    ${where}
    ORDER BY rc.period_start DESC
  `, params);

  return ok(rows);
}

async function getReview(id, user) {
  const { rows } = await db.query(`
    SELECT pr.*, rc.name AS cycle_name,
           CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
           CONCAT(r.first_name, ' ', r.last_name) AS reviewer_name
    FROM performance_reviews pr
    JOIN review_cycles rc ON pr.review_cycle_id = rc.id
    JOIN employees e ON pr.employee_id = e.id
    JOIN employees r ON pr.reviewer_id = r.id
    WHERE pr.id = $1
  `, [id]);

  if (!rows.length) return notFound('Review');
  return ok(rows[0]);
}

async function createCycle(body, user) {
  if (!['admin', 'hr_manager'].includes(user.role)) return error('Insufficient permissions', 403);
  const { name, period_start, period_end, due_date } = body;
  if (!name || !period_start || !period_end || !due_date) {
    return error('Required: name, period_start, period_end, due_date');
  }

  const { rows } = await db.query(`
    INSERT INTO review_cycles (name, period_start, period_end, due_date)
    VALUES ($1,$2,$3,$4) RETURNING *
  `, [name, period_start, period_end, due_date]);

  return created(rows[0]);
}

async function createReview(body, user) {
  if (!['admin', 'hr_manager'].includes(user.role)) return error('Insufficient permissions', 403);
  const { review_cycle_id, employee_id, reviewer_id, goals } = body;
  if (!review_cycle_id || !employee_id || !reviewer_id) {
    return error('Required: review_cycle_id, employee_id, reviewer_id');
  }

  const { rows } = await db.query(`
    INSERT INTO performance_reviews (review_cycle_id, employee_id, reviewer_id, goals)
    VALUES ($1,$2,$3,$4) RETURNING *
  `, [review_cycle_id, employee_id, reviewer_id, JSON.stringify(goals || [])]);

  return created(rows[0]);
}

async function updateReview(id, body, user) {
  const { goals, ratings, strengths, areas_to_improve, employee_comments, overall_rating } = body;
  const { rows } = await db.query(`
    UPDATE performance_reviews
    SET goals = COALESCE($2, goals),
        ratings = COALESCE($3, ratings),
        strengths = COALESCE($4, strengths),
        areas_to_improve = COALESCE($5, areas_to_improve),
        employee_comments = COALESCE($6, employee_comments),
        overall_rating = COALESCE($7, overall_rating)
    WHERE id = $1 AND status IN ('pending','in_progress')
    RETURNING *
  `, [id, goals ? JSON.stringify(goals) : null, ratings ? JSON.stringify(ratings) : null,
      strengths, areas_to_improve, employee_comments, overall_rating]);

  if (!rows.length) return notFound('Review or already submitted');
  return ok(rows[0]);
}

async function submitReview(id, body, user) {
  const { rows } = await db.query(`
    UPDATE performance_reviews SET status = 'submitted', submitted_at = NOW()
    WHERE id = $1 AND (employee_id = $2 OR reviewer_id = $2)
    RETURNING *
  `, [id, user.employeeId]);

  if (!rows.length) return notFound('Review');
  return ok(rows[0]);
}

async function acknowledgeReview(id, user) {
  const { rows } = await db.query(`
    UPDATE performance_reviews SET status = 'acknowledged', acknowledged_at = NOW()
    WHERE id = $1 AND employee_id = $2 AND status = 'submitted'
    RETURNING *
  `, [id, user.employeeId]);

  if (!rows.length) return error('Cannot acknowledge this review');
  return ok(rows[0]);
}
