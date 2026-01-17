import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  async sendEmail(to: string, subject: string, body: string): Promise<void> {
    try {
      // Simuler l'envoi d'un email (en production, utiliser Nodemailer ou un service comme SendGrid)
      this.logger.log(
        `Simulating email to ${to} - Subject: ${subject} - Body: ${body}`,
      );
      // Exemple avec Nodemailer (commenté) :
      /*
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to,
        subject,
        text: body,
      });
      */
    } catch (error) {
      this.logger.error(
        `Failed to send email to ${to}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }
}
