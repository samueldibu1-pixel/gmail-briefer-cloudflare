/**
 * Email sending service using SMTP
 * Sends emails via configured SMTP server
 */

import nodemailer from 'nodemailer';

let transporter: ReturnType<typeof nodemailer.createTransport> | null = null;

/**
 * Initialize the SMTP transporter
 * Uses environment variables for SMTP configuration
 */
function getTransporter(config?: { host: string; port: number; user: string; password: string }) {
  if (config) {
    // Create a new transporter with provided config
    return nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.port === 465,
      auth: {
        user: config.user,
        pass: config.password,
      },
    });
  }

  if (transporter) return transporter;

  const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
  const smtpPort = parseInt(process.env.SMTP_PORT || '587');
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASSWORD;

  if (!smtpUser || !smtpPass) {
    console.warn('[EmailSender] SMTP credentials not configured. Email sending will be disabled.');
    return null;
  }

  transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  return transporter;
}

/**
 * Send an email
 */
export async function sendEmail(options: {
  to: string;
  subject: string;
  body: string;
  from?: string;
  smtpConfig?: {
    host: string;
    port: number;
    user: string;
    password: string;
  };
}): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const transporter = getTransporter(options.smtpConfig);
    if (!transporter) {
      return {
        success: false,
        error: 'SMTP not configured. Please set SMTP_HOST, SMTP_USER, and SMTP_PASSWORD environment variables.',
      };
    }

    const fromEmail = options.from || options.smtpConfig?.user || process.env.SMTP_USER || 'noreply@example.com';
    const info = await transporter.sendMail({
      from: fromEmail,
      to: options.to,
      subject: options.subject,
      html: options.body,
    });

    return {
      success: true,
      messageId: info.messageId,
    };
  } catch (error) {
    console.error('[EmailSender] Failed to send email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
