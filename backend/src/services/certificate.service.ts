import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';

interface CertificateData {
    certificateNumber: string;
    studentName: string;
    courseTitle: string;
    completionDate: string;
    score?: number;
    grade?: string;
    verificationCode: string;
    template?: {
        title?: string;
        bodyTemplate?: string;
        includeQRCode?: boolean;
        colorScheme?: string;
    };
}

/**
 * Generate certificate PDF
 */
export async function generateCertificatePDF(data: CertificateData): Promise<Buffer> {
    return new Promise(async (resolve, reject) => {
        try {
            const doc = new PDFDocument({
                size: 'A4',
                layout: 'landscape',
                margins: { top: 50, bottom: 50, left: 50, right: 50 },
            });

            const buffers: Buffer[] = [];
            doc.on('data', buffers.push.bind(buffers));
            doc.on('end', () => resolve(Buffer.concat(buffers)));

            const colorScheme = data.template?.colorScheme || 'blue';
            const primaryColor = colorScheme === 'blue' ? '#2563eb' : '#059669';

            // Border
            doc
                .rect(30, 30, doc.page.width - 60, doc.page.height - 60)
                .lineWidth(3)
                .stroke(primaryColor);

            doc
                .rect(40, 40, doc.page.width - 80, doc.page.height - 80)
                .lineWidth(1)
                .stroke(primaryColor);

            // Title
            doc
                .fontSize(48)
                .font('Helvetica-Bold')
                .fillColor(primaryColor)
                .text(data.template?.title || 'Certificate of Completion', {
                    align: 'center',
                    y: 100,
                });

            // Decorative line
            doc
                .moveTo(200, 170)
                .lineTo(doc.page.width - 200, 170)
                .lineWidth(2)
                .stroke(primaryColor);

            // Body text
            doc
                .fontSize(16)
                .font('Helvetica')
                .fillColor('#4b5563')
                .text('This is to certify that', {
                    align: 'center',
                    y: 200,
                });

            // Student name
            doc
                .fontSize(36)
                .font('Helvetica-Bold')
                .fillColor('#1f2937')
                .text(data.studentName, {
                    align: 'center',
                    y: 240,
                });

            // Course details
            const bodyText = data.template?.bodyTemplate
                ?.replace('{{studentName}}', data.studentName)
                ?.replace('{{courseTitle}}', data.courseTitle)
                ?.replace('{{completionDate}}', data.completionDate)
                ?.replace('{{score}}', data.score?.toString() || 'N/A') ||
                `has successfully completed the course\n"${data.courseTitle}"\non ${data.completionDate}`;

            doc
                .fontSize(18)
                .font('Helvetica')
                .fillColor('#4b5563')
                .text(bodyText, {
                    align: 'center',
                    y: 310,
                    width: doc.page.width - 200,
                });

            // Score and Grade
            if (data.score) {
                doc
                    .fontSize(16)
                    .font('Helvetica-Bold')
                    .fillColor(primaryColor)
                    .text(`Final Score: ${data.score}%${data.grade ? ` | Grade: ${data.grade}` : ''}`, {
                        align: 'center',
                        y: 400,
                    });
            }

            // Certificate Number
            doc
                .fontSize(12)
                .font('Helvetica')
                .fillColor('#6b7280')
                .text(`Certificate No: ${data.certificateNumber}`, {
                    align: 'left',
                    y: doc.page.height - 100,
                });

            // Date
            doc.text(`Issued: ${new Date().toLocaleDateString()}`, {
                align: 'right',
                y: doc.page.height - 100,
            });

            // QR Code for verification
            if (data.template?.includeQRCode !== false) {
                const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-certificate/${data.verificationCode}`;
                const qrCodeDataUrl = await QRCode.toDataURL(verificationUrl, {
                    width: 100,
                    margin: 1,
                });

                doc.image(qrCodeDataUrl, doc.page.width - 150, doc.page.height - 140, {
                    width: 80,
                    height: 80,
                });

                doc
                    .fontSize(8)
                    .fillColor('#9ca3af')
                    .text('Scan to verify', doc.page.width - 150, doc.page.height - 50, {
                        width: 80,
                        align: 'center',
                    });
            }

            // Signature line
            doc
                .moveTo(100, doc.page.height - 100)
                .lineTo(300, doc.page.height - 100)
                .stroke('#d1d5db');

            doc
                .fontSize(10)
                .fillColor('#6b7280')
                .text('Authorized Signature', 100, doc.page.height - 85, {
                    width: 200,
                    align: 'center',
                });

            // Footer
            doc
                .fontSize(10)
                .fillColor('#9ca3af')
                .text('LMS Platform - Learning Management System', {
                    align: 'center',
                    y: doc.page.height - 40,
                });

            doc.end();
        } catch (error) {
            reject(error);
        }
    });
}

/**
 * Generate certificate for course completion
 */
export async function createCertificateForCompletion(
    userId: string,
    courseId: string,
    score?: number
): Promise<string> {
    // This would be called from the controller
    // Returns certificate ID
    return 'certificate-id';
}
