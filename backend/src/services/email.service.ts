import sgMail from '@sendgrid/mail';

// Initialize SendGrid
if (process.env.SENDGRID_API_KEY) {
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

interface EmailOptions {
    to: string;
    subject: string;
    text?: string;
    html?: string;
    templateId?: string;
    dynamicTemplateData?: any;
}

/**
 * Send email using SendGrid
 */
export async function sendEmail(options: EmailOptions): Promise<boolean> {
    try {
        if (!process.env.SENDGRID_API_KEY) {
            console.error('SendGrid API key not configured');
            return false;
        }

        const msg = {
            to: options.to,
            from: process.env.EMAIL_FROM || 'noreply@lms.com',
            subject: options.subject,
            text: options.text,
            html: options.html,
            templateId: options.templateId,
            dynamicTemplateData: options.dynamicTemplateData,
        };

        await sgMail.send(msg);
        console.log(`Email sent to ${options.to}`);
        return true;
    } catch (error: any) {
        console.error('Email send error:', error.response?.body || error);
        return false;
    }
}

/**
 * Send welcome email to new user
 */
export async function sendWelcomeEmail(
    email: string,
    firstName: string,
    lastName: string
): Promise<boolean> {
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
        .button { display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to LMS Platform!</h1>
        </div>
        <div class="content">
          <p>Hi ${firstName} ${lastName},</p>
          <p>Welcome to our Learning Management System! We're excited to have you on board.</p>
          <p>Your account has been successfully created. You can now:</p>
          <ul>
            <li>Browse and enroll in courses</li>
            <li>Take quizzes and exams</li>
            <li>Track your learning progress</li>
            <li>Access course materials anytime</li>
          </ul>
          <p style="text-align: center;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/login" class="button">
              Get Started
            </a>
          </p>
          <p>If you have any questions, feel free to contact our support team.</p>
          <p>Best regards,<br>LMS Team</p>
        </div>
        <div class="footer">
          <p>© 2026 LMS Platform. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

    return sendEmail({
        to: email,
        subject: 'Welcome to LMS Platform!',
        html,
    });
}

/**
 * Send course enrollment confirmation
 */
export async function sendEnrollmentEmail(
    email: string,
    userName: string,
    courseTitle: string,
    courseCode: string
): Promise<boolean> {
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
        .course-info { background: white; padding: 20px; border-left: 4px solid #10b981; margin: 20px 0; }
        .button { display: inline-block; background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Enrollment Confirmed!</h1>
        </div>
        <div class="content">
          <p>Hi ${userName},</p>
          <p>You have successfully enrolled in the following course:</p>
          <div class="course-info">
            <h3>${courseTitle}</h3>
            <p><strong>Course Code:</strong> ${courseCode}</p>
          </div>
          <p>You can now access the course materials and start learning.</p>
          <p style="text-align: center;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/student/courses" class="button">
              View My Courses
            </a>
          </p>
          <p>Happy learning!</p>
          <p>Best regards,<br>LMS Team</p>
        </div>
      </div>
    </body>
    </html>
  `;

    return sendEmail({
        to: email,
        subject: `Enrolled: ${courseTitle}`,
        html,
    });
}

/**
 * Send quiz completion notification
 */
export async function sendQuizCompletionEmail(
    email: string,
    userName: string,
    quizTitle: string,
    score: number,
    isPassed: boolean
): Promise<boolean> {
    const statusColor = isPassed ? '#10b981' : '#ef4444';
    const statusText = isPassed ? 'Passed ✅' : 'Not Passed ❌';

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
        .score-card { background: white; padding: 30px; text-align: center; margin: 20px 0; border-radius: 8px; }
        .score { font-size: 48px; font-weight: bold; color: ${statusColor}; }
        .status { color: ${statusColor}; font-size: 24px; font-weight: bold; margin-top: 10px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📝 Quiz Completed!</h1>
        </div>
        <div class="content">
          <p>Hi ${userName},</p>
          <p>You have completed the quiz: <strong>${quizTitle}</strong></p>
          <div class="score-card">
            <div class="score">${score}%</div>
            <div class="status">${statusText}</div>
          </div>
          ${isPassed
            ? '<p>🎉 Congratulations! You have passed the quiz.</p>'
            : '<p>Keep practicing! You can retake the quiz to improve your score.</p>'}
          <p>Best regards,<br>LMS Team</p>
        </div>
      </div>
    </body>
    </html>
  `;

    return sendEmail({
        to: email,
        subject: `Quiz Result: ${quizTitle}`,
        html,
    });
}

/**
 * Send password reset email
 */
export async function sendPasswordResetEmail(
    email: string,
    resetToken: string
): Promise<boolean> {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
        .button { display: inline-block; background: #f59e0b; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .warning { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔐 Password Reset Request</h1>
        </div>
        <div class="content">
          <p>Hi,</p>
          <p>We received a request to reset your password. Click the button below to reset it:</p>
          <p style="text-align: center;">
            <a href="${resetUrl}" class="button">
              Reset Password
            </a>
          </p>
          <p>This link will expire in 1 hour.</p>
          <div class="warning">
            <strong>⚠️ Security Notice:</strong><br>
            If you didn't request this, please ignore this email and your password will remain unchanged.
          </div>
          <p>Best regards,<br>LMS Team</p>
        </div>
      </div>
    </body>
    </html>
  `;

    return sendEmail({
        to: email,
        subject: 'Password Reset Request',
        html,
    });
}

/**
 * Send instructor notification for new enrollment
 */
export async function sendInstructorEnrollmentNotification(
    instructorEmail: string,
    studentName: string,
    courseTitle: string
): Promise<boolean> {
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>👤 New Student Enrolled</h1>
        </div>
        <div class="content">
          <p>Hi,</p>
          <p>A new student has enrolled in your course:</p>
          <p><strong>Student:</strong> ${studentName}<br>
          <strong>Course:</strong> ${courseTitle}</p>
          <p>Best regards,<br>LMS Team</p>
        </div>
      </div>
    </body>
    </html>
  `;

    return sendEmail({
        to: instructorEmail,
        subject: `New Enrollment: ${courseTitle}`,
        html,
    });
}
