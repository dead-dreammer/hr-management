const { SESClient, SendEmailCommand } = require('@aws-sdk/client-ses');

const ses = new SESClient({ region: process.env.AWS_REGION || 'af-south-1' });
const FROM = process.env.SES_FROM_EMAIL;

async function sendEmail({ to, subject, html, text }) {
  const command = new SendEmailCommand({
    Source: FROM,
    Destination: { ToAddresses: Array.isArray(to) ? to : [to] },
    Message: {
      Subject: { Data: subject, Charset: 'UTF-8' },
      Body: {
        Html: { Data: html, Charset: 'UTF-8' },
        Text: { Data: text || html.replace(/<[^>]+>/g, ''), Charset: 'UTF-8' },
      },
    },
  });
  return ses.send(command);
}

function payslipEmail(employee, month, year, downloadUrl) {
  return sendEmail({
    to: employee.email,
    subject: `Your Payslip for ${month} ${year}`,
    html: `
      <h2>Payslip Available</h2>
      <p>Dear ${employee.first_name},</p>
      <p>Your payslip for <strong>${month} ${year}</strong> is ready.</p>
      <p><a href="${downloadUrl}">Download Payslip</a></p>
      <p>This is an automated message from the HR system.</p>
    `,
  });
}

function leaveApprovalEmail(employee, leave, status, reason) {
  return sendEmail({
    to: employee.email,
    subject: `Leave Request ${status === 'approved' ? 'Approved' : 'Rejected'}`,
    html: `
      <h2>Leave Request Update</h2>
      <p>Dear ${employee.first_name},</p>
      <p>Your leave request from <strong>${leave.start_date}</strong> to <strong>${leave.end_date}</strong> has been <strong>${status}</strong>.</p>
      ${reason ? `<p>Reason: ${reason}</p>` : ''}
      <p>This is an automated message from the HR system.</p>
    `,
  });
}

function documentExpiryEmail(employee, document, daysUntilExpiry) {
  return sendEmail({
    to: employee.email,
    subject: `Document Expiry Alert: ${document.name}`,
    html: `
      <h2>Document Expiry Reminder</h2>
      <p>Dear ${employee.first_name},</p>
      <p>Your document <strong>${document.name}</strong> expires in <strong>${daysUntilExpiry} days</strong> on ${document.expiry_date}.</p>
      <p>Please upload a renewed version in the HR portal.</p>
    `,
  });
}

function performanceReviewReminderEmail(employee, reviewCycle) {
  return sendEmail({
    to: employee.email,
    subject: `Performance Review Due: ${reviewCycle.name}`,
    html: `
      <h2>Performance Review Reminder</h2>
      <p>Dear ${employee.first_name},</p>
      <p>Your performance review for <strong>${reviewCycle.name}</strong> is due by <strong>${reviewCycle.due_date}</strong>.</p>
      <p>Please log in to the HR portal to complete your self-assessment.</p>
    `,
  });
}

module.exports = { sendEmail, payslipEmail, leaveApprovalEmail, documentExpiryEmail, performanceReviewReminderEmail };
