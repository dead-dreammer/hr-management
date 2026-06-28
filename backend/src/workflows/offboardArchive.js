const { S3Client, CopyObjectCommand, ListObjectsV2Command } = require('@aws-sdk/client-s3');
const db = require('../db/pool');

const s3 = new S3Client({ region: process.env.AWS_REGION || 'af-south-1' });
const BUCKET = process.env.DOCUMENT_BUCKET;

exports.handler = async (event) => {
  const { employee_id } = event;

  const { rows } = await db.query('SELECT employee_number FROM employees WHERE id = $1', [employee_id]);
  if (!rows.length) throw new Error(`Employee ${employee_id} not found`);

  const empNumber = rows[0].employee_number;

  // Copy all employee documents to the archive prefix
  // POPIA requires 7-year retention
  const listCmd = new ListObjectsV2Command({
    Bucket: BUCKET,
    Prefix: `documents/${employee_id}/`,
  });

  const listed = await s3.send(listCmd);
  let archived = 0;

  if (listed.Contents) {
    for (const obj of listed.Contents) {
      const archiveKey = obj.Key.replace(`documents/${employee_id}/`, `archive/${empNumber}/`);
      await s3.send(new CopyObjectCommand({
        Bucket: BUCKET,
        CopySource: `${BUCKET}/${obj.Key}`,
        Key: archiveKey,
        ServerSideEncryption: 'AES256',
        StorageClass: 'GLACIER',
      }));
      archived++;
    }
  }

  await db.query(`
    UPDATE workflow_executions SET status = 'completed', completed_at = NOW()
    WHERE employee_id = $1 AND workflow_type = 'offboarding_payroll'
  `, [employee_id]);

  return {
    ...event,
    records_archived: archived,
    archive_location: `archive/${empNumber}/`,
    retention_until: new Date(Date.now() + 7 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  };
};
