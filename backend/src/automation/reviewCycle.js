/**
 * Triggered quarterly by EventBridge Scheduler.
 * Creates a new review cycle and assigns reviewers to all active employees.
 */
const db = require('../db/pool');
const { performanceReviewReminderEmail } = require('../utils/email');

exports.handler = async (event) => {
  const now = new Date();
  const quarter = Math.floor(now.getMonth() / 3) + 1;
  const year = now.getFullYear();
  const cycleName = `Q${quarter} ${year} Performance Review`;

  const periodStart = new Date(year, (quarter - 1) * 3, 1).toISOString().split('T')[0];
  const periodEnd   = new Date(year, quarter * 3, 0).toISOString().split('T')[0];
  const dueDate     = new Date(year, quarter * 3, 15).toISOString().split('T')[0];

  console.log(`Starting review cycle: ${cycleName}`);

  // Idempotency check
  const { rows: existing } = await db.query(
    'SELECT id FROM review_cycles WHERE name = $1', [cycleName]
  );
  if (existing.length) {
    console.log('Review cycle already exists. Skipping.');
    return { skipped: true, cycle: cycleName };
  }

  const { rows: cycleRows } = await db.query(`
    INSERT INTO review_cycles (name, period_start, period_end, due_date)
    VALUES ($1, $2, $3, $4) RETURNING *
  `, [cycleName, periodStart, periodEnd, dueDate]);

  const cycle = cycleRows[0];

  // Assign reviews: employee reviewed by their manager
  const { rows: employees } = await db.query(`
    SELECT e.id, e.manager_id, e.first_name, e.last_name, e.email
    FROM employees e
    WHERE e.status = 'active' AND e.manager_id IS NOT NULL
  `);

  let assigned = 0;
  for (const emp of employees) {
    try {
      await db.query(`
        INSERT INTO performance_reviews (review_cycle_id, employee_id, reviewer_id, goals, status)
        VALUES ($1, $2, $3, '[]', 'pending')
        ON CONFLICT (review_cycle_id, employee_id) DO NOTHING
      `, [cycle.id, emp.id, emp.manager_id]);

      await performanceReviewReminderEmail(emp, cycle).catch(console.error);
      assigned++;
    } catch (err) {
      console.error(`Failed to assign review for ${emp.id}:`, err.message);
    }
  }

  console.log(`Review cycle created. Employees assigned: ${assigned}`);
  return { cycle: cycleName, employees_assigned: assigned, due_date: dueDate };
};
