/**
 * Two triggers:
 * - action=annual_leave_reset: 31 Dec — carry over and reset balances for new year
 * - action=monthly_accrual: 1st of month — accrue monthly leave
 */
const db = require('../db/pool');

exports.handler = async (event) => {
  const action = event.action || 'monthly_accrual';
  console.log(`Leave balances automation: ${action}`);

  if (action === 'annual_leave_reset') {
    return annualReset();
  }
  return monthlyAccrual();
};

async function annualReset() {
  const currentYear = new Date().getFullYear();
  const nextYear = currentYear + 1;

  const { rows: employees } = await db.query(`SELECT id FROM employees WHERE status = 'active'`);
  const { rows: leaveTypes } = await db.query(`SELECT * FROM leave_types WHERE is_paid = TRUE`);

  let created = 0;

  for (const emp of employees) {
    for (const lt of leaveTypes) {
      // Get current year balance for carry-over
      const { rows: current } = await db.query(
        'SELECT balance FROM leave_balances WHERE employee_id = $1 AND leave_type_id = $2 AND year = $3',
        [emp.id, lt.id, currentYear]
      );

      const carryOver = current.length
        ? Math.min(parseFloat(current[0].balance), parseFloat(lt.carry_over_days))
        : 0;

      await db.query(`
        INSERT INTO leave_balances (employee_id, leave_type_id, year, opening_balance)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (employee_id, leave_type_id, year) DO NOTHING
      `, [emp.id, lt.id, nextYear, carryOver]);

      created++;
    }
  }

  console.log(`Annual reset: created ${created} leave balance records for ${nextYear}`);
  return { action: 'annual_reset', year: nextYear, records_created: created };
}

async function monthlyAccrual() {
  const now = new Date();
  const year = now.getFullYear();

  // Annual leave accrues at 1.75 days/month (21/12)
  const { rows } = await db.query(`
    UPDATE leave_balances lb
    SET accrued = accrued + (lt.days_per_year / 12), updated_at = NOW()
    FROM leave_types lt
    WHERE lb.leave_type_id = lt.id
      AND lb.year = $1
      AND lt.code = 'AL'
      AND EXISTS (
        SELECT 1 FROM employees e
        WHERE e.id = lb.employee_id AND e.status = 'active'
      )
    RETURNING lb.id
  `, [year]);

  console.log(`Monthly accrual: updated ${rows.length} annual leave balances`);
  return { action: 'monthly_accrual', records_updated: rows.length };
}
