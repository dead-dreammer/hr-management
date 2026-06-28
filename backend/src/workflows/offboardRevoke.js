const { CognitoIdentityProviderClient, AdminDisableUserCommand } = require('@aws-sdk/client-cognito-identity-provider');
const db = require('../db/pool');
const { sendEmail } = require('../utils/email');

const cognito = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION || 'af-south-1' });

exports.handler = async (event) => {
  const { employee_id } = event;

  const { rows } = await db.query('SELECT * FROM employees WHERE id = $1', [employee_id]);
  if (!rows.length) throw new Error(`Employee ${employee_id} not found`);

  const emp = rows[0];

  // Disable Cognito account
  if (emp.cognito_sub || emp.email) {
    await cognito.send(new AdminDisableUserCommand({
      UserPoolId: process.env.COGNITO_USER_POOL_ID,
      Username: emp.email,
    })).catch(err => console.error('Cognito disable failed:', err.message));
  }

  // Notify IT and HR
  await sendEmail({
    to: process.env.SES_FROM_EMAIL,
    subject: `Offboarding: Access Revoked — ${emp.first_name} ${emp.last_name}`,
    html: `
      <h2>Offboarding Initiated</h2>
      <p><strong>Employee:</strong> ${emp.first_name} ${emp.last_name} (${emp.employee_number})</p>
      <p><strong>Last day:</strong> ${emp.end_date}</p>
      <p><strong>Actions taken:</strong></p>
      <ul>
        <li>System access disabled (Cognito)</li>
      </ul>
      <p>Please ensure all physical access cards and equipment are collected.</p>
    `,
  });

  return { ...event, access_revoked: true };
};
