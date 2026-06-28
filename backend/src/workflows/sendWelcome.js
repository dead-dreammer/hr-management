const { sendEmail } = require('../utils/email');
const db = require('../db/pool');

exports.handler = async (event) => {
  const { employee_id } = event;

  const { rows } = await db.query(`
    SELECT e.*, d.name AS department_name
    FROM employees e LEFT JOIN departments d ON e.department_id = d.id
    WHERE e.id = $1
  `, [employee_id]);

  if (!rows.length) throw new Error(`Employee ${employee_id} not found`);
  const emp = rows[0];

  const { rows: tasks } = await db.query(
    'SELECT task_name FROM onboarding_tasks WHERE employee_id = $1 ORDER BY category',
    [employee_id]
  );

  await sendEmail({
    to: emp.email,
    subject: `Welcome to the team, ${emp.first_name}!`,
    html: `
      <h1>Welcome, ${emp.first_name}!</h1>
      <p>We're excited to have you join us as <strong>${emp.job_title}</strong> in the ${emp.department_name || 'team'}.</p>
      <h3>Your onboarding checklist:</h3>
      <ul>${tasks.map(t => `<li>${t.task_name}</li>`).join('')}</ul>
      <p>Log in to the HR portal to get started. Your login credentials have been sent separately.</p>
      <p><strong>Start date:</strong> ${emp.start_date}</p>
      <br><p>If you have any questions, please contact HR.</p>
    `,
  });

  await db.query(`
    INSERT INTO workflow_executions (employee_id, workflow_type, status, completed_at)
    VALUES ($1, 'onboarding', 'completed', NOW())
    ON CONFLICT DO NOTHING
  `, [employee_id]);

  return { ...event, welcome_email_sent: true };
};
