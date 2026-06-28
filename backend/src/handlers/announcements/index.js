const db = require('../../db/pool');
const { ok, created, error, notFound, serverError, parseBody, getUserFromEvent } = require('../../utils/response');

exports.handler = async (event) => {
  try {
    const user = getUserFromEvent(event);
    const method = event.httpMethod;
    const proxy = event.pathParameters?.proxy || '';
    const parts = proxy.split('/').filter(Boolean);
    const id = parts[0];

    if (method === 'GET' && !id) return listAnnouncements(event, user);
    if (method === 'GET' && id) return getAnnouncement(id);
    if (method === 'POST' && !id) return createAnnouncement(parseBody(event), user);
    if (method === 'PUT' && id) return updateAnnouncement(id, parseBody(event), user);
    if (method === 'DELETE' && id) return deleteAnnouncement(id, user);

    return error('Method not allowed', 405);
  } catch (err) {
    return serverError(err);
  }
};

async function listAnnouncements(event, user) {
  const { rows } = await db.query(`
    SELECT a.*, CONCAT(e.first_name, ' ', e.last_name) AS author_name
    FROM announcements a
    LEFT JOIN employees e ON a.author_id = e.id
    WHERE (a.published_at IS NULL OR a.published_at <= NOW())
      AND (a.expires_at IS NULL OR a.expires_at > NOW())
    ORDER BY a.priority DESC, a.created_at DESC
    LIMIT 50
  `);
  return ok(rows);
}

async function getAnnouncement(id) {
  const { rows } = await db.query('SELECT * FROM announcements WHERE id = $1', [id]);
  if (!rows.length) return notFound('Announcement');
  return ok(rows[0]);
}

async function createAnnouncement(body, user) {
  if (!['admin', 'hr_manager'].includes(user.role)) return error('Insufficient permissions', 403);
  const { title, body: content, audience = 'all', priority = 'normal', published_at, expires_at } = body;
  if (!title || !content) return error('Required: title, body');

  const { rows } = await db.query(`
    INSERT INTO announcements (title, body, author_id, audience, priority, published_at, expires_at)
    VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *
  `, [title, content, user.employeeId, audience, priority, published_at || new Date(), expires_at]);

  return created(rows[0]);
}

async function updateAnnouncement(id, body, user) {
  if (!['admin', 'hr_manager'].includes(user.role)) return error('Insufficient permissions', 403);
  const { title, body: content, priority, expires_at } = body;

  const { rows } = await db.query(`
    UPDATE announcements SET
      title = COALESCE($2, title),
      body = COALESCE($3, body),
      priority = COALESCE($4, priority),
      expires_at = COALESCE($5, expires_at)
    WHERE id = $1 RETURNING *
  `, [id, title, content, priority, expires_at]);

  if (!rows.length) return notFound('Announcement');
  return ok(rows[0]);
}

async function deleteAnnouncement(id, user) {
  if (!['admin', 'hr_manager'].includes(user.role)) return error('Insufficient permissions', 403);
  const { rows } = await db.query('DELETE FROM announcements WHERE id = $1 RETURNING id', [id]);
  if (!rows.length) return notFound('Announcement');
  return ok({ message: 'Announcement deleted' });
}
