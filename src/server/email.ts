import tls from 'tls';
import { maskEmail } from './security.ts';

export interface SmtpEmailParams {
  host?: string;
  port?: number;
  user: string;
  pass: string;
  from: string;
  to: string;
  subject: string;
  html: string;
  text: string;
}

export function sendSmtpEmail({
  host = 'smtp.gmail.com',
  port = 465,
  user,
  pass,
  from,
  to,
  subject,
  html,
  text,
}: SmtpEmailParams): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const cleanPass = pass.replace(/\s+/g, '');
      const cleanUser = user.trim();
      const socket = tls.connect(port, host, { rejectUnauthorized: true, servername: host }, () => {
        // Conexão TLS estabelecida com verificação rigorosa de certificado
      });

      let step = 0;
      const boundary = `----=_Part_${Date.now()}`;

      const mimeMessage = [
        `From: ${from}`,
        `To: ${to}`,
        `Subject: =?UTF-8?B?${Buffer.from(subject).toString('base64')}?=`,
        'MIME-Version: 1.0',
        `Content-Type: multipart/alternative; boundary="${boundary}"`,
        '',
        `--${boundary}`,
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: base64',
        '',
        Buffer.from(text).toString('base64'),
        '',
        `--${boundary}`,
        'Content-Type: text/html; charset=UTF-8',
        'Content-Transfer-Encoding: base64',
        '',
        Buffer.from(html).toString('base64'),
        '',
        `--${boundary}--`,
        '',
        '.',
      ].join('\r\n');

      socket.setEncoding('utf8');

      socket.on('data', (chunk) => {
        const data = chunk.toString();
        const code = parseInt(data.slice(0, 3), 10);

        if (step === 0 && code === 220) {
          step = 1;
          socket.write(`EHLO localhost\r\n`);
        } else if (step === 1 && code === 250) {
          step = 2;
          socket.write(`AUTH LOGIN\r\n`);
        } else if (step === 2 && code === 334) {
          step = 3;
          socket.write(`${Buffer.from(cleanUser).toString('base64')}\r\n`);
        } else if (step === 3 && code === 334) {
          step = 4;
          socket.write(`${Buffer.from(cleanPass).toString('base64')}\r\n`);
        } else if (step === 4 && code === 235) {
          step = 5;
          socket.write(`MAIL FROM:<${cleanUser}>\r\n`);
        } else if (step === 5 && code === 250) {
          step = 6;
          socket.write(`RCPT TO:<${to}>\r\n`);
        } else if (step === 6 && code === 250) {
          step = 7;
          socket.write(`DATA\r\n`);
        } else if (step === 7 && code === 354) {
          step = 8;
          socket.write(`${mimeMessage}\r\n`);
        } else if (step === 8 && code === 250) {
          step = 9;
          socket.write(`QUIT\r\n`);
          resolve(true);
        } else if (code >= 400) {
          console.error(`[SMTP ERROR] Resposta do servidor (${code}): ${data.trim()}`);
          socket.end();
          resolve(false);
        }
      });

      socket.on('error', (err) => {
        console.error('[SMTP ERROR] Falha no socket TLS:', err.message);
        resolve(false);
      });

      socket.setTimeout(12000, () => {
        console.warn('[SMTP TIMEOUT] Tempo limite de conexão com o servidor SMTP expirou.');
        socket.destroy();
        resolve(false);
      });
    } catch (e: any) {
      console.error('[SMTP ERROR] Exceção ao preparar envio:', e.message);
      resolve(false);
    }
  });
}

export interface ServiceRequestEmailDispatchInput {
  protocolTicket: string;
  nome?: string;
  emailClinica: string;
  emailSolicitante: string;
  assuntoClinica: string;
  corpoClinicaHtml: string;
  corpoClinicaTexto: string;
  assuntoConfirmacao: string;
  corpoConfirmacaoHtml: string;
  corpoConfirmacaoTexto: string;
}

export async function dispatchServiceRequestEmails(input: ServiceRequestEmailDispatchInput) {
  let emailClinicaDisparado = false;
  let emailConfirmacaoDisparado = false;
  let canalDisparo = 'pendente_configuracao_smtp';

  const gmailPass = (process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS || '').trim();
  const gmailUser = (process.env.GMAIL_USER || process.env.SMTP_USER || '').trim();
  const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
  const smtpPort = Number(process.env.SMTP_PORT) || 465;

  if (gmailPass && gmailUser) {
    console.log(`[SMTP] Iniciando disparo via ${smtpHost}:${smtpPort} com conta ${maskEmail(gmailUser)}...`);
    try {
      if (input.emailClinica) {
        const enviouClinica = await sendSmtpEmail({
          host: smtpHost,
          port: smtpPort,
          user: gmailUser,
          pass: gmailPass,
          from: `Resonare Clinical Music Care <${gmailUser}>`,
          to: input.emailClinica,
          subject: input.assuntoClinica,
          html: input.corpoClinicaHtml,
          text: input.corpoClinicaTexto,
        });

        if (enviouClinica) {
          emailClinicaDisparado = true;
          canalDisparo = 'Gmail SMTP';
          console.log(
            `[EMAIL] Pedido ${input.protocolTicket} entregue para a clínica (${maskEmail(input.emailClinica)}) via Gmail SMTP.`
          );
        }
      }

      if (input.emailSolicitante && input.emailSolicitante.includes('@')) {
        const enviouConfirmacao = await sendSmtpEmail({
          host: smtpHost,
          port: smtpPort,
          user: gmailUser,
          pass: gmailPass,
          from: `Resonare Clinical Music Care <${gmailUser}>`,
          to: input.emailSolicitante,
          subject: input.assuntoConfirmacao,
          html: input.corpoConfirmacaoHtml,
          text: input.corpoConfirmacaoTexto,
        });

        if (enviouConfirmacao) {
          emailConfirmacaoDisparado = true;
          console.log(
            `[EMAIL] Confirmação ${input.protocolTicket} entregue para o solicitante (${maskEmail(input.emailSolicitante)}) via Gmail SMTP.`
          );
        }
      }
    } catch (errSmtp) {
      console.warn('[EMAIL] Falha ao enviar via Gmail SMTP:', errSmtp);
    }
  }

  if ((!emailClinicaDisparado || !emailConfirmacaoDisparado) && process.env.RESEND_API_KEY) {
    try {
      if (!emailClinicaDisparado && input.emailClinica) {
        const resClinica = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: process.env.EMAIL_FROM || 'Resonare <onboarding@resend.dev>',
            to: [input.emailClinica],
            reply_to: input.emailSolicitante,
            subject: input.assuntoClinica,
            html: input.corpoClinicaHtml,
            text: input.corpoClinicaTexto,
          }),
        });
        if (resClinica.ok) {
          emailClinicaDisparado = true;
          canalDisparo = 'Resend API';
          console.log(`[EMAIL] Pedido ${input.protocolTicket} enviado para a clínica (${maskEmail(input.emailClinica)}).`);
        }
      }

      if (!emailConfirmacaoDisparado && input.emailSolicitante && input.emailSolicitante.includes('@')) {
        const resendPayload: Record<string, unknown> = {
          from: process.env.EMAIL_FROM || 'Resonare <onboarding@resend.dev>',
          to: [input.emailSolicitante],
          subject: input.assuntoConfirmacao,
          html: input.corpoConfirmacaoHtml,
          text: input.corpoConfirmacaoTexto,
        };
        if (input.emailClinica) {
          resendPayload.reply_to = input.emailClinica;
        }
        const resConfirmacao = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(resendPayload),
        });
        if (resConfirmacao.ok) {
          emailConfirmacaoDisparado = true;
          console.log(`[EMAIL] Confirmação ${input.protocolTicket} enviada para o solicitante (${maskEmail(input.emailSolicitante)}).`);
        }
      }
    } catch (errResend) {
      console.warn('[EMAIL] Falha ao enviar via Resend:', errResend);
    }
  }

  const brevoSenderEmail = (process.env.EMAIL_FROM || process.env.VALIDACAO_EMAIL || '').trim();
  if ((!emailClinicaDisparado || !emailConfirmacaoDisparado) && process.env.BREVO_API_KEY && brevoSenderEmail) {
    try {
      if (!emailClinicaDisparado && input.emailClinica) {
        const brevoRes1 = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'api-key': process.env.BREVO_API_KEY,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            sender: { name: 'Resonare', email: brevoSenderEmail },
            to: [{ email: input.emailClinica, name: 'Clínica Resonare' }],
            replyTo: { email: input.emailSolicitante, name: input.nome || 'Solicitante' },
            subject: input.assuntoClinica,
            htmlContent: input.corpoClinicaHtml,
            textContent: input.corpoClinicaTexto,
          }),
        });
        if (brevoRes1.ok) {
          emailClinicaDisparado = true;
          canalDisparo = 'Brevo API';
          console.log(`[EMAIL] Pedido ${input.protocolTicket} enviado para a clínica (${maskEmail(input.emailClinica)}) via Brevo.`);
        }
      }

      if (!emailConfirmacaoDisparado && input.emailSolicitante && input.emailSolicitante.includes('@')) {
        const brevoPayload: Record<string, unknown> = {
          sender: { name: 'Resonare Clínica', email: brevoSenderEmail },
          to: [{ email: input.emailSolicitante, name: input.nome || 'Solicitante' }],
          subject: input.assuntoConfirmacao,
          htmlContent: input.corpoConfirmacaoHtml,
          textContent: input.corpoConfirmacaoTexto,
        };
        if (input.emailClinica) {
          brevoPayload.replyTo = { email: input.emailClinica, name: 'Clínica Resonare' };
        }
        const brevoRes2 = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'api-key': process.env.BREVO_API_KEY,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(brevoPayload),
        });
        if (brevoRes2.ok) {
          emailConfirmacaoDisparado = true;
          console.log(`[EMAIL] Confirmação ${input.protocolTicket} enviada para o solicitante (${maskEmail(input.emailSolicitante)}) via Brevo.`);
        }
      }
    } catch (errBrevo) {
      console.warn('[EMAIL] Falha ao enviar via Brevo:', errBrevo);
    }
  }

  return { emailClinicaDisparado, emailConfirmacaoDisparado, canalDisparo };
}
