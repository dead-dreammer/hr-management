const { SFNClient, StartExecutionCommand } = require('@aws-sdk/client-sfn');
const db = require('../../db/pool');
const { ok, created, error, notFound, serverError, parseBody, getUserFromEvent } = require('../../utils/response');

const sfn = new SFNClient({ region: process.env.AWS_REGION || 'af-south-1' });

exports.handler = async (event) => {
  try {
    const user = getUserFromEvent(event);
    const method = event.httpMethod;
    const proxy = event.pathParameters?.proxy || '';
    const parts = proxy.split('/').filter(Boolean);
    const [id, action] = parts;

    if (method === 'GET' && !id) return listTasks(event, user);
    if (method === 'POST' && proxy === 'start') return startOnboarding(parseBody(event), user);
    if (method === 'POST' && proxy === 'offboard') return startOffboarding(parseBody(event), user);
    if (method === 'PUT' && id && action === 'complete') return completeTask(id, user);

    return error('Method not allowed', 405);
  } catch (err) {
    return serverError(err);
  }
};

async function listTasks(event, user) {
  const qs = event.queryStringParameters || {};
  const isManager = ['admin', 'hr_manager'].includes(user.role);
  const employeeId = isManager ? qs.employee_id : user.employeeId;

  const { rows } = await db.query(`
    SELECT ot.*, CONCAT(e.first_name, ' ', e.last_name) AS employee_name
    FROM onboarding_tasks ot
    JOIN employees e ON ot.employee_id = e.id
    ${employeeId ? 'WHERE ot.employee_id = $1' : ''}
    ORDER BY ot.due_date, ot.category
  `, employeeId ? [employeeId] : []);
  return ok(rows);
}

async function startOnboarding(body, user) {
  if (!['admin', 'hr_manager'].includes(user.role)) return error('Insufficient permissions', 403);
  const { employee_id } = body;
  if (!employee_id) return error('employee_id required');

  const { rows: emp } = await db.query('SELECT id, first_name, last_name FROM employees WHERE id = $1', [employee_id]);
  if (!emp.length) return notFound('Employee');

  const execution = await sfn.send(new StartExecutionCommand({
    stateMachineArn: process.env.ONBOARDING_SFN_ARN,
    name: `onboarding-${employee_id}-${Date.now()}`,
    input: JSON.stringify({ employee_id }),
  }));

  await db.query(`
    INSERT INTO workflow_executions (employee_id, workflow_type, sfn_execution_arn, status)
    VALUES ($1, 'onboarding', $2, 'running')
  `, [employee_id, execution.executionArn]);

  return created({ execution_arn: execution.executionArn, message: 'Onboarding workflow started' });
}

async function startOffboarding(body, user) {
  if (!['admin', 'hr_manager'].includes(user.role)) return error('Insufficient permissions', 403);
  const { employee_id, end_date, reason } = body;
  if (!employee_id || !end_date) return error('employee_id and end_date required');

  await db.query(
    `UPDATE employees SET status = 'terminated', end_date = $2 WHERE id = $1`,
    [employee_id, end_date]
  );

  const execution = await sfn.send(new StartExecutionCommand({
    stateMachineArn: process.env.OFFBOARDING_SFN_ARN,
    name: `offboarding-${employee_id}-${Date.now()}`,
    input: JSON.stringify({ employee_id, end_date, reason }),
  }));

  await db.query(`
    INSERT INTO workflow_executions (employee_id, workflow_type, sfn_execution_arn, status)
    VALUES ($1, 'offboarding', $2, 'running')
  `, [employee_id, execution.executionArn]);

  return created({ execution_arn: execution.executionArn, message: 'Offboarding workflow started' });
}

async function completeTask(id, user) {
  const { rows } = await db.query(`
    UPDATE onboarding_tasks SET status = 'completed', completed_at = NOW()
    WHERE id = $1 RETURNING *
  `, [id]);
  if (!rows.length) return notFound('Task');
  return ok(rows[0]);
}
