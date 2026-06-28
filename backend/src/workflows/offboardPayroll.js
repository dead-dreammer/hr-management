const db = require('../db/pool');

exports.handler = async (event) => {
  const { employee_id } = event;

  const { rows } = await db.query('SELECT * FROM employees WHERE id = $1', [employee_id]);
  if (!rows.length) throw new Error(`Employee ${employee_id} not found`);

  const emp = rows[0];
  const endDate = new Date(emp.end_date);
  const now = new Date();

  // Calculate pro-rata for partial month
  const daysInMonth = new Date(endDate.getFullYear(), endDate.getMonth() + 1, 0).getDate();
  const daysWorked = endDate.getDate();
  const proRataFactor = daysWorked / daysInMonth;
  const finalGross = parseFloat(emp.gross_salary) * proRataFactor;

  // Calculate outstanding leave payout (annual leave only)
  const year = now.getFullYear();
  const { rows: leaveBalance } = await db.query(`
    SELECT lb.balance FROM leave_balances lb
    JOIN leave_types lt ON lb.leave_type_id = lt.id
    WHERE lb.employee_id = $1 AND lb.year = $2 AND lt.code = 'AL'
  `, [employee_id, year]);

  const dailyRate = parseFloat(emp.gross_salary) / 21.67;
  const leavePayout = leaveBalance.length ? parseFloat(leaveBalance[0].balance) * dailyRate : 0;

  // Record as a payroll note (actual payslip generated in main payroll run)
  await db.query(`
    INSERT INTO workflow_executions (employee_id, workflow_type, status, completed_at)
    VALUES ($1, 'offboarding_payroll', 'completed', NOW())
    ON CONFLICT DO NOTHING
  `, [employee_id]);

  return {
    ...event,
    final_payroll: {
      pro_rata_gross: parseFloat(finalGross.toFixed(2)),
      days_worked: daysWorked,
      days_in_month: daysInMonth,
      leave_days_remaining: leaveBalance.length ? parseFloat(leaveBalance[0].balance) : 0,
      leave_payout: parseFloat(leavePayout.toFixed(2)),
      total_final_payment: parseFloat((finalGross + leavePayout).toFixed(2)),
    },
  };
};
