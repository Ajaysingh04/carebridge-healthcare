import nodemailer from 'nodemailer';

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) return null;

  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT) || 465;

  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  });
  return transporter;
}

export async function sendOtpEmail({ to, otp }) {
  return sendMail({
    to,
    subject: `${otp} is your HealCare Login OTP`,
    text: `Your HealCare login OTP is ${otp}. It is valid for 5 minutes. Do not share this code with anyone.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #e2e8f0;border-radius:14px;background:#ffffff;">
        <h2 style="color:#0D9488;margin:0 0 8px;">HealCare Login OTP</h2>
        <p style="color:#475569;font-size:14px;margin:0 0 18px;">Use the verification code below to sign in to your HealCare account:</p>
        <div style="background:#E6F7F5;color:#0F766E;font-size:32px;font-weight:800;letter-spacing:8px;text-align:center;padding:16px;border-radius:12px;">
          ${otp}
        </div>
        <p style="color:#64748B;font-size:12px;margin:18px 0 0;">This code expires in <b>5 minutes</b>. Never share your OTP with anyone.</p>
      </div>
    `,
  });
}

export async function sendMail({ to, subject, text, html }) {
  if (!to) return { sent: false, reason: 'NO_RECIPIENT' };
  const client = getTransporter();
  if (!client) {
    console.log(`[DEV EMAIL] To: ${to} | Subject: ${subject}`);
    return { sent: false, reason: 'SMTP_NOT_CONFIGURED' };
  }
  const from = process.env.MAIL_FROM || `HealCare <${process.env.SMTP_USER}>`;
  const info = await client.sendMail({ from, to, subject, text, html });
  return { sent: true, messageId: info.messageId };
}

export async function sendAppointmentEmail({ to, patientName, doctorName, startsAt, fee }) {
  const when = new Date(startsAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  return sendMail({
    to,
    subject: `HealCare: Appointment Confirmed with ${doctorName}`,
    text: `Hi ${patientName}, your appointment with ${doctorName} is scheduled for ${when}. Fee: ₹${fee}.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:20px;border:1px solid #e2e8f0;border-radius:12px;">
        <h2 style="color:#0D9488;margin-top:0;">HealCare — Appointment Confirmed</h2>
        <p>Hi <b>${patientName}</b>,</p>
        <p>Your appointment with <b>${doctorName}</b> has been requested/confirmed.</p>
        <p><b>Date & Time:</b> ${when}<br/><b>Consultation Fee:</b> ₹${fee}</p>
        <p style="color:#64748B;font-size:12px;">Your Health, Our Priority — HealCare</p>
      </div>
    `,
  });
}

export async function sendSupportTicketEmail({ to, ticketId, category, message }) {
  return sendMail({
    to,
    subject: `HealCare Support Ticket ${ticketId}`,
    text: `We received your ${category} support request (${ticketId}): ${message}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:20px;border:1px solid #e2e8f0;border-radius:12px;">
        <h2 style="color:#155EEF;margin-top:0;">Support Ticket ${ticketId}</h2>
        <p>We have received your <b>${category}</b> request:</p>
        <blockquote style="background:#F5F8FC;padding:12px;border-radius:8px;color:#172B4D;">${message}</blockquote>
        <p style="color:#64748B;font-size:12px;">Our HealCare team will respond shortly.</p>
      </div>
    `,
  });
}

