const { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { v4: uuidv4 } = require('uuid');
const db = require('../../db/pool');
const { ok, created, error, notFound, serverError, parseBody, getUserFromEvent } = require('../../utils/response');

const s3 = new S3Client({ region: process.env.AWS_REGION || 'af-south-1' });
const BUCKET = process.env.DOCUMENT_BUCKET;

exports.handler = async (event) => {
  try {
    const user = getUserFromEvent(event);
    const method = event.httpMethod;
    const proxy = event.pathParameters?.proxy || '';
    const parts = proxy.split('/').filter(Boolean);
    const [id, action] = parts;

    if (method === 'GET' && !id) return listDocuments(event, user);
    if (method === 'GET' && id === 'upload-url') return getUploadUrl(event, user);
    if (method === 'GET' && id && action === 'download') return getDownloadUrl(id, user);
    if (method === 'POST' && !id) return createDocument(parseBody(event), user);
    if (method === 'DELETE' && id) return deleteDocument(id, user);

    return error('Method not allowed', 405);
  } catch (err) {
    return serverError(err);
  }
};

async function listDocuments(event, user) {
  const qs = event.queryStringParameters || {};
  const isManager = ['admin', 'hr_manager'].includes(user.role);
  const employeeId = isManager ? qs.employee_id : user.employeeId;

  const params = employeeId ? [employeeId] : [];
  const where = employeeId ? 'WHERE d.employee_id = $1' : '';

  const { rows } = await db.query(`
    SELECT d.*, CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
           CONCAT(u.first_name, ' ', u.last_name) AS uploaded_by_name
    FROM documents d
    LEFT JOIN employees e ON d.employee_id = e.id
    LEFT JOIN employees u ON d.uploaded_by = u.id
    ${where}
    ORDER BY d.created_at DESC
  `, params);

  // Filter confidential docs for non-managers
  const filtered = isManager ? rows : rows.filter(d => !d.is_confidential);
  return ok(filtered);
}

async function getUploadUrl(event, user) {
  const qs = event.queryStringParameters || {};
  const { filename, content_type = 'application/octet-stream', employee_id } = qs;
  if (!filename) return error('filename is required');

  const key = `documents/${employee_id || user.employeeId}/${uuidv4()}-${filename}`;
  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ContentType: content_type,
    ServerSideEncryption: 'AES256',
  });

  const url = await getSignedUrl(s3, command, { expiresIn: 300 });
  return ok({ upload_url: url, key });
}

async function getDownloadUrl(id, user) {
  const { rows } = await db.query('SELECT * FROM documents WHERE id = $1', [id]);
  if (!rows.length) return notFound('Document');

  const doc = rows[0];
  if (doc.is_confidential && !['admin', 'hr_manager'].includes(user.role)) {
    return error('Access denied to confidential document', 403);
  }

  const command = new GetObjectCommand({ Bucket: BUCKET, Key: doc.s3_key });
  const url = await getSignedUrl(s3, command, { expiresIn: 900 });
  return ok({ download_url: url, expires_in: 900 });
}

async function createDocument(body, user) {
  const { employee_id, name, type, s3_key, file_size, mime_type, expiry_date, is_confidential } = body;
  if (!name || !s3_key || !type) return error('Required: name, type, s3_key');

  const { rows } = await db.query(`
    INSERT INTO documents (employee_id, name, type, s3_key, file_size, mime_type, expiry_date, is_confidential, uploaded_by)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
  `, [employee_id || user.employeeId, name, type, s3_key, file_size, mime_type, expiry_date || null, is_confidential || false, user.employeeId]);

  return created(rows[0]);
}

async function deleteDocument(id, user) {
  if (!['admin', 'hr_manager'].includes(user.role)) return error('Insufficient permissions', 403);

  const { rows } = await db.query('DELETE FROM documents WHERE id = $1 RETURNING *', [id]);
  if (!rows.length) return notFound('Document');

  await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: rows[0].s3_key })).catch(console.error);
  return ok({ message: 'Document deleted' });
}
