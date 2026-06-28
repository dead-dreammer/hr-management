const { CognitoIdentityProviderClient, AdminCreateUserCommand, AdminAddUserToGroupCommand } = require('@aws-sdk/client-cognito-identity-provider');
const db = require('../db/pool');

const cognito = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION || 'af-south-1' });
const USER_POOL_ID = process.env.COGNITO_USER_POOL_ID;

exports.handler = async (event) => {
  const { employee_id } = event;
  if (!employee_id) throw new Error('employee_id is required');

  const { rows } = await db.query('SELECT * FROM employees WHERE id = $1', [employee_id]);
  if (!rows.length) throw new Error(`Employee ${employee_id} not found`);

  const emp = rows[0];

  // Create Cognito user
  const createCmd = new AdminCreateUserCommand({
    UserPoolId: USER_POOL_ID,
    Username: emp.email,
    TemporaryPassword: generateTempPassword(),
    UserAttributes: [
      { Name: 'email', Value: emp.email },
      { Name: 'email_verified', Value: 'true' },
      { Name: 'custom:role', Value: 'employee' },
      { Name: 'custom:employee_id', Value: emp.id },
      { Name: 'custom:department', Value: emp.department_id || '' },
    ],
    DesiredDeliveryMediums: ['EMAIL'],
    ForceAliasCreation: false,
  });

  const response = await cognito.send(createCmd);
  const sub = response.User.Attributes.find(a => a.Name === 'sub')?.Value;

  // Add to employee group
  await cognito.send(new AdminAddUserToGroupCommand({
    UserPoolId: USER_POOL_ID,
    Username: emp.email,
    GroupName: 'employee',
  }));

  // Save Cognito sub
  await db.query(
    'UPDATE employees SET cognito_sub = $1 WHERE id = $2',
    [sub, emp.id]
  );

  // Create onboarding tasks
  const tasks = [
    { task_name: 'Complete personal information', category: 'admin' },
    { task_name: 'Upload ID copy', category: 'documents' },
    { task_name: 'Upload signed employment contract', category: 'documents' },
    { task_name: 'Read and acknowledge company policies', category: 'compliance' },
    { task_name: 'Enroll in medical aid and pension', category: 'benefits' },
    { task_name: 'Complete tax declaration (IT3(a))', category: 'payroll' },
    { task_name: 'Complete POPIA consent form', category: 'compliance' },
    { task_name: 'Meet with line manager', category: 'induction' },
    { task_name: 'Complete IT security training', category: 'training' },
  ];

  const dueDate = new Date(emp.start_date);
  dueDate.setDate(dueDate.getDate() + 14);

  for (const task of tasks) {
    await db.query(`
      INSERT INTO onboarding_tasks (employee_id, task_name, category, due_date)
      VALUES ($1, $2, $3, $4)
    `, [emp.id, task.task_name, task.category, dueDate.toISOString().split('T')[0]]);
  }

  return { ...event, cognito_sub: sub, accounts_created: true };
};

function generateTempPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$';
  return Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}
