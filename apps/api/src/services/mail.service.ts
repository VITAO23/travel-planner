import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
export const mailService = {
  async reset(email: string, token: string) {
    const transport = nodemailer.createTransport({
      host: env.SMTP_HOST || 'localhost',
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE === 'true',
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
      connectionTimeout: 5000,
      requireTLS: env.NODE_ENV === 'production' && env.SMTP_SECURE !== 'true',
      disableFileAccess: true,
      disableUrlAccess: true,
    });
    const url = `${env.APP_URL}/redefinir-senha?token=${token}`;
    await transport.sendMail({
      from: env.MAIL_FROM,
      to: email,
      subject: 'Redefina sua senha — Travel Planner',
      text: `Recebemos uma solicitação para redefinir sua senha. Acesse ${url}\nEste link expira em 30 minutos e pode ser usado uma única vez. Se não foi você, ignore esta mensagem.`,
    });
  },
};
