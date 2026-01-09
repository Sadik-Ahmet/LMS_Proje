/**
 * Password Validation Utility
 * Enforces password complexity policies
 * Contract requirement: Şifre Politikası - 0.7 points
 */

export interface PasswordPolicy {
    minLength: number;
    requireUppercase: boolean;
    requireLowercase: boolean;
    requireNumbers: boolean;
    requireSpecialChars: boolean;
    specialChars: string;
}

export interface PasswordValidationResult {
    isValid: boolean;
    errors: string[];
    strength: 'weak' | 'medium' | 'strong' | 'very-strong';
}

// Default password policy
const DEFAULT_POLICY: PasswordPolicy = {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    specialChars: '!@#$%^&*()_+-=[]{}|;:,.<>?'
};

/**
 * Validates password against policy
 */
export function validatePassword(
    password: string,
    policy: PasswordPolicy = DEFAULT_POLICY
): PasswordValidationResult {
    const errors: string[] = [];
    let strengthScore = 0;

    // Check minimum length
    if (password.length < policy.minLength) {
        errors.push(`Şifre en az ${policy.minLength} karakter olmalıdır`);
    } else {
        strengthScore += 1;
        if (password.length >= 12) strengthScore += 1;
        if (password.length >= 16) strengthScore += 1;
    }

    // Check uppercase letters
    if (policy.requireUppercase && !/[A-Z]/.test(password)) {
        errors.push('Şifre en az bir büyük harf içermelidir');
    } else if (/[A-Z]/.test(password)) {
        strengthScore += 1;
    }

    // Check lowercase letters
    if (policy.requireLowercase && !/[a-z]/.test(password)) {
        errors.push('Şifre en az bir küçük harf içermelidir');
    } else if (/[a-z]/.test(password)) {
        strengthScore += 1;
    }

    // Check numbers
    if (policy.requireNumbers && !/[0-9]/.test(password)) {
        errors.push('Şifre en az bir rakam içermelidir');
    } else if (/[0-9]/.test(password)) {
        strengthScore += 1;
    }

    // Check special characters
    if (policy.requireSpecialChars) {
        const specialCharRegex = new RegExp(`[${policy.specialChars.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')}]`);
        if (!specialCharRegex.test(password)) {
            errors.push(`Şifre en az bir özel karakter içermelidir (${policy.specialChars})`);
        } else {
            strengthScore += 1;
        }
    }

    // Check for common patterns
    if (isCommonPassword(password)) {
        errors.push('Bu şifre çok yaygın kullanılmaktadır, lütfen daha güçlü bir şifre seçin');
        strengthScore = Math.max(0, strengthScore - 2);
    }

    // Check for sequential characters
    if (hasSequentialChars(password)) {
        errors.push('Şifre ardışık karakterler içermemelidir (örn: 123, abc)');
        strengthScore = Math.max(0, strengthScore - 1);
    }

    // Determine strength
    let strength: PasswordValidationResult['strength'];
    if (strengthScore >= 7) strength = 'very-strong';
    else if (strengthScore >= 5) strength = 'strong';
    else if (strengthScore >= 3) strength = 'medium';
    else strength = 'weak';

    return {
        isValid: errors.length === 0,
        errors,
        strength
    };
}

/**
 * Check if password is in common passwords list
 */
function isCommonPassword(password: string): boolean {
    const commonPasswords = [
        'password', '12345678', 'qwerty123', 'abc12345', '123456789',
        'password123', 'admin123', 'welcome123', 'letmein', 'monkey',
        '1234567890', 'password1', 'qwertyuiop', 'iloveyou', '123123'
    ];

    return commonPasswords.some(common =>
        password.toLowerCase().includes(common)
    );
}

/**
 * Check for sequential characters
 */
function hasSequentialChars(password: string): boolean {
    const sequences = [
        'abcdefghijklmnopqrstuvwxyz',
        '0123456789',
        'qwertyuiop',
        'asdfghjkl',
        'zxcvbnm'
    ];

    const lower = password.toLowerCase();

    for (const seq of sequences) {
        for (let i = 0; i <= seq.length - 3; i++) {
            const substring = seq.substring(i, i + 3);
            if (lower.includes(substring)) return true;

            // Check reverse
            const reversed = substring.split('').reverse().join('');
            if (lower.includes(reversed)) return true;
        }
    }

    return false;
}

/**
 * Generate password strength message for UI
 */
export function getPasswordStrengthMessage(result: PasswordValidationResult): string {
    const messages = {
        'weak': '❌ Zayıf - Şifrenizi güçlendirin',
        'medium': '⚠️ Orta - Daha güçlü olabilir',
        'strong': '✅ Güçlü',
        'very-strong': '🔒 Çok Güçlü'
    };

    return messages[result.strength];
}
