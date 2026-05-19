const nodemailer = require('nodemailer');

let transporter;

const getTransporter = () => {
  if (transporter) return transporter;
  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
  return transporter;
};

const isEmailConfigured = () => {
  const user = process.env.EMAIL_USER || '';
  const pass = process.env.EMAIL_PASS || '';
  return user && !user.includes('your_email') && pass && !pass.includes('your_app_password');
};

const sendEmail = async ({ to, subject, html, text }) => {
  if (!isEmailConfigured()) {
    console.log(`[Email skipped — not configured] To: ${to} | Subject: ${subject}`);
    return null;
  }
  const transport = getTransporter();
  const mailOptions = {
    from: `"SkillSwap 🔄" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
    text: text || html.replace(/<[^>]*>/g, ''),
  };
  const info = await transport.sendMail(mailOptions);
  return info;
};

const emailTemplates = {
  verifyEmail: (name, token) => ({
    subject: 'Verify your SkillSwap email',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f5f0e8;padding:40px;border-radius:16px">
        <h1 style="color:#1a2340;font-size:28px;margin-bottom:8px">Welcome to SkillSwap! 🎉</h1>
        <p style="color:#666;font-size:16px">Hi ${name}, please verify your email to start swapping skills.</p>
        <a href="${process.env.CLIENT_URL}/verify-email?token=${token}"
           style="display:inline-block;background:#e8472a;color:#fff;padding:14px 32px;border-radius:50px;text-decoration:none;font-weight:bold;font-size:16px;margin:24px 0">
          Verify Email
        </a>
        <p style="color:#999;font-size:13px">Link expires in 24 hours. If you did not sign up, ignore this email.</p>
      </div>
    `,
  }),

  resetPassword: (name, token) => ({
    subject: 'Reset your SkillSwap password',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f5f0e8;padding:40px;border-radius:16px">
        <h1 style="color:#1a2340;font-size:24px">Reset your password</h1>
        <p style="color:#666">Hi ${name}, click below to reset your password.</p>
        <a href="${process.env.CLIENT_URL}/reset-password?token=${token}"
           style="display:inline-block;background:#e8472a;color:#fff;padding:14px 32px;border-radius:50px;text-decoration:none;font-weight:bold;margin:24px 0">
          Reset Password
        </a>
        <p style="color:#999;font-size:13px">Link expires in 1 hour. If you did not request this, ignore this email.</p>
      </div>
    `,
  }),

  swapRequest: (recipientName, senderName, offeredSkill, requestedSkill) => ({
    subject: `New swap request from ${senderName}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f5f0e8;padding:40px;border-radius:16px">
        <h1 style="color:#1a2340;font-size:22px">You have a new swap request! 🔄</h1>
        <p style="color:#666">Hi ${recipientName}, <strong>${senderName}</strong> wants to swap skills with you.</p>
        <div style="background:#fff;border-radius:12px;padding:20px;margin:20px 0">
          <p style="margin:0;color:#e8472a;font-weight:bold">Offers: ${offeredSkill}</p>
          <p style="margin:8px 0 0;color:#1a2340;font-weight:bold">Wants: ${requestedSkill}</p>
        </div>
        <a href="${process.env.CLIENT_URL}/requests"
           style="display:inline-block;background:#e8472a;color:#fff;padding:14px 32px;border-radius:50px;text-decoration:none;font-weight:bold">
          View Request
        </a>
      </div>
    `,
  }),

  sessionReminder: (userName, skill, partnerName, scheduledAt) => ({
    subject: `Reminder: Your ${skill} session starts soon`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f5f0e8;padding:40px;border-radius:16px">
        <h1 style="color:#1a2340;font-size:22px">Session Reminder ⏰</h1>
        <p style="color:#666">Hi ${userName}, your <strong>${skill}</strong> session with <strong>${partnerName}</strong> starts at ${new Date(scheduledAt).toLocaleString()}.</p>
        <a href="${process.env.CLIENT_URL}/sessions"
           style="display:inline-block;background:#1a2340;color:#fff;padding:14px 32px;border-radius:50px;text-decoration:none;font-weight:bold">
          View Session
        </a>
      </div>
    `,
  }),
};

module.exports = { sendEmail, emailTemplates };
