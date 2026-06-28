const db = require('../db/pool');

exports.handler = async (event) => {
  const { employee_id } = event;

  const { rows: plans } = await db.query(
    `SELECT * FROM benefit_plans WHERE is_active = TRUE AND type IN ('medical_aid', 'pension')`
  );

  const { rows: emp } = await db.query('SELECT * FROM employees WHERE id = $1', [employee_id]);
  if (!emp.length) throw new Error(`Employee ${employee_id} not found`);

  const enrollments = [];
  for (const plan of plans) {
    const empContrib = plan.type === 'pension' ? emp[0].gross_salary * 0.075 : 0;
    const emplrContrib = plan.type === 'pension' ? emp[0].gross_salary * 0.10 : 0;

    await db.query(`
      INSERT INTO employee_benefits (employee_id, benefit_plan_id, enrollment_date, employee_contribution, employer_contribution)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT DO NOTHING
    `, [employee_id, plan.id, emp[0].start_date, empContrib, emplrContrib]);

    enrollments.push(plan.name);
  }

  return { ...event, benefits_enrolled: enrollments };
};
