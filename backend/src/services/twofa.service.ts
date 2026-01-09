import speakeasy from 'speakeasy';
import QRCode from 'qrcode';

interface TOTPSetupResult {
    secret: string;
    qrCode: string;
    backupCodes: string[];
}

interface TOTPVerificationResult {
    valid: boolean;
    remainingAttempts?: number;
}

class TwoFactorService {
    /**
     * Generate TOTP secret and QR code for user setup
     * @param userEmail - User's email for QR code label
     * @returns Secret, QR code, and backup codes
     */
    async generateTOTPSecret(userEmail: string): Promise<TOTPSetupResult> {
        // Generate secret
        const secret = speakeasy.generateSecret({
            name: `LMS Platform (${userEmail})`,
            issuer: 'LMS Platform',
            length: 32,
        });

        // Generate QR code
        const qrCode = await QRCode.toDataURL(secret.otpauth_url!);

        // Generate backup codes
        const backupCodes = this.generateBackupCodes(10);

        return {
            secret: secret.base32,
            qrCode,
            backupCodes,
        };
    }

    /**
     * Verify TOTP code
     * @param secret - User's TOTP secret
     * @param token - 6-digit code from authenticator app
     * @returns Verification result
     */
    verifyTOTP(secret: string, token: string): boolean {
        return speakeasy.totp.verify({
            secret,
            encoding: 'base32',
            token,
            window: 2, // Allow 2 time steps before/after for clock drift
        });
    }

    /**
     * Generate backup codes
     * @param count - Number of codes to generate
     * @returns Array of backup codes
     */
    generateBackupCodes(count: number = 10): string[] {
        const codes: string[] = [];

        for (let i = 0; i < count; i++) {
            // Generate 8-character alphanumeric code
            const code = this.generateRandomCode(8);
            codes.push(code);
        }

        return codes;
    }

    /**
     * Verify backup code
     * @param backupCodes - Array of remaining backup codes
     * @param code - Code provided by user
     * @returns Object with validity and updated backup codes
     */
    verifyBackupCode(backupCodes: string[], code: string): {
        valid: boolean;
        remainingCodes: string[];
    } {
        const normalizedCode = code.toUpperCase().replace(/\s/g, '');
        const index = backupCodes.findIndex(c => c === normalizedCode);

        if (index === -1) {
            return { valid: false, remainingCodes: backupCodes };
        }

        // Remove used code
        const remainingCodes = backupCodes.filter((_, i) => i !== index);
        return { valid: true, remainingCodes };
    }

    /**
     * Send SMS OTP (integrate with Twilio, Vonage, etc.)
     * @param phoneNumber - User's phone number
     * @param code - OTP code to send
     */
    async sendSMSOTP(phoneNumber: string, code: string): Promise<boolean> {
        try {
            // TODO: Integrate with SMS provider (Twilio, Vonage, AWS SNS, etc.)

            // Example with Twilio:
            /*
            const twilio = require('twilio');
            const client = twilio(
                process.env.TWILIO_ACCOUNT_SID,
                process.env.TWILIO_AUTH_TOKEN
            );
            
            await client.messages.create({
                body: `Your LMS verification code is: ${code}. Valid for 5 minutes.`,
                from: process.env.TWILIO_PHONE_NUMBER,
                to: phoneNumber
            });
            */

            // Mock implementation for now
            console.log(`[SMS] Would send OTP ${code} to ${phoneNumber}`);

            return true;
        } catch (error) {
            console.error('SMS OTP send error:', error);
            return false;
        }
    }

    /**
     * Generate random numeric OTP for SMS
     * @param length - Length of OTP (default 6)
     */
    generateSMSOTP(length: number = 6): string {
        let otp = '';
        for (let i = 0; i < length; i++) {
            otp += Math.floor(Math.random() * 10);
        }
        return otp;
    }

    /**
     * Generate random alphanumeric code
     * @param length - Length of code
     */
    private generateRandomCode(length: number): string {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Exclude similar chars
        let code = '';

        for (let i = 0; i < length; i++) {
            code += chars.charAt(Math.floor(Math.random() * chars.length));

            // Add dash every 4 characters for readability
            if ((i + 1) % 4 === 0 && i + 1 < length) {
                code += '-';
            }
        }

        return code;
    }

    /**
     * Hash backup codes before storing (for security)
     * @param codes - Array of backup codes
     */
    hashBackupCodes(codes: string[]): string[] {
        const crypto = require('crypto');
        return codes.map(code =>
            crypto.createHash('sha256').update(code).digest('hex')
        );
    }

    /**
     * Verify hashed backup code
     * @param hashedCodes - Array of hashed codes
     * @param code - Code provided by user
     */
    verifyHashedBackupCode(hashedCodes: string[], code: string): {
        valid: boolean;
        remainingCodes: string[];
    } {
        const crypto = require('crypto');
        const normalizedCode = code.toUpperCase().replace(/\s/g, '');
        const hash = crypto.createHash('sha256').update(normalizedCode).digest('hex');

        const index = hashedCodes.findIndex(h => h === hash);

        if (index === -1) {
            return { valid: false, remainingCodes: hashedCodes };
        }

        const remainingCodes = hashedCodes.filter((_, i) => i !== index);
        return { valid: true, remainingCodes };
    }
}

export default new TwoFactorService();
