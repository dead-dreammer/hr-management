const db = require('../../db/pool');
const { ok, error, serverError, getUserFromEvent } = require('../../utils/response');
const { S3Client, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const s3 = new S3Client({ region: process.env.AWS_REGION || 'af-south-1' });

exports.handler = async (event) => {
  try {
    const user = getUserFromEvent(event);
    if (!['admin', 'hr_manager', 'compliance_officer'].includes(user.role)) {
      return error('Insufficient permissions', 403);
    }

    const method = event.httpMethod;
    const proxy = event.pathParameters?.proxy || '';
    const parts = proxy.split('/').filter(Boolean);
    const [id, action] = parts;

    if (method === 'GET' && !id) return listReports(event);
    if (method === 'GET' && id && action === 'download') return downloadReport(id);

    return error('Method not allowed', 405);
  } catch (err) {
    return serverError(err);
  }
};

async function listReports(event) {
  const qs = event.queryStringParameters || {};
  const params = [];
  const conditions = [];

  if (qs.type) { params.push(qs.type); conditions.push(`type = $${params.length}`); }
  if (qs.period) { params.push(qs.period); conditions.push(`period = $${params.length}`); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const { rows } = await db.query(
    `SELECT id, type, period, status, generated_at FROM compliance_reports ${where} ORDER BY generated_at DESC LIMIT 50`,
    params
  );
  return ok(rows);
}

async function downloadReport(id) {
  const { rows } = await db.query('SELECT * FROM compliance_reports WHERE id = $1', [id]);
  if (!rows.length) return error('Report not found', 404);

  const command = new GetObjectCommand({ Bucket: process.env.DOCUMENT_BUCKET, Key: rows[0].s3_key });
  const url = await getSignedUrl(s3, command, { expiresIn: 900 });
  return ok({ download_url: url });
}
