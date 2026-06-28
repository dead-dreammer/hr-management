/**
 * Triggered daily by EventBridge Scheduler.
 * Alerts employees and HR about documents expiring in 30, 14, or 7 days.
 */
const db = require('../db/pool');
const { documentExpiryEmail, sendEmail } = require('../utils/email');

const REMINDER_DAYS = [30, 14, 7];

exports.handler = async (event) => {
  console.log('Running document expiry check...');

  const alerts = [];

  for (const days of REMINDER_DAYS) {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + days);
    const dateStr = targetDate.toISOString().split('T')[0];

    const { rows: expiring } = await db.query(`
      SELECT d.*, e.first_name, e.last_name, e.email, e.employee_number
      FROM documents d
      JOIN employees e ON d.employee_id = e.id
      WHERE d.expiry_date = $1
        AND e.status = 'active'
        AND (d.reminder_sent_at IS NULL OR d.reminder_sent_at < NOW() - INTERVAL '6 days')
    `, [dateStr]);

    for (const doc of expiring) {
      try {
        await documentExpiryEmail(
          { first_name: doc.first_name, email: doc.email },
          doc,
          days
        );

        await db.query(
          'UPDATE documents SET reminder_sent_at = NOW() WHERE id = $1',
          [doc.id]
        );

        alerts.push({ document: doc.name, employee: doc.employee_number, days_until_expiry: days });
      } catch (err) {
        console.error(`Failed to send expiry alert for doc ${doc.id}:`, err.message);
      }
    }
  }

  // Also alert HR about anything expiring within 7 days (summary email)
  const { rows: critical } = await db.query(`
    SELECT d.name, d.expiry_date, d.type,
           e.first_name, e.last_name, e.employee_number, e.department_id
    FROM documents d
    JOIN employees e ON d.employee_id = e.id
    WHERE d.expiry_date BETWEEN NOW() AND NOW() + INTERVAL '7 days'
      AND e.status = 'active'
    ORDER BY d.expiry_date
  `);

  if (critical.length > 0) {
    const rows = critical.map(d =>
      `<tr><td>${d.employee_number}</td><td>${d.first_name} ${d.last_name}</td><td>${d.name}</td><td>${d.type}</td><td>${d.expiry_date}</td></tr>`
    ).join('');

    await sendEmail({
      to: process.env.SES_FROM_EMAIL,
      subject: `HR Alert: ${critical.length} Document(s) Expiring Within 7 Days`,
      html: `
        <h2>Documents Expiring Within 7 Days</h2>
        <table border="1" cellpadding="8" style="border-collapse:collapse">
          <thead><tr><th>Emp#</th><th>Name</th><th>Document</th><th>Type</th><th>Expiry</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      `,
    }).catch(console.error);
  }

  console.log(`Document expiry check complete. Alerts sent: ${alerts.length}, Critical: ${critical.length}`);
  return { alerts_sent: alerts.length, critical_count: critical.length, alerts };
};
