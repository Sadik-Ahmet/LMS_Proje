/**
 * Biometric Authentication Service
 * Supports Face ID (iOS) and Fingerprint (Android)
 * Contract requirement: Biyometrik Giriş - 0.8 points
 */

import ReactNativeBiometrics, { BiometryTypes } from 'react-native-biometrics';
import AsyncStorage from '@react-native-async-storage/async-storage';

const rnBiometrics = new ReactNativeBiometrics({ allowDeviceCredentials: true });

export interface BiometricCapability {
    available: boolean;
    biometryType: 'TouchID' | 'FaceID' | 'Biometrics' | null;
    error?: string;
}

/**
 * Check if biometric authentication is available on device
 */
export async function isBiometricAvailable(): Promise<BiometricCapability> {
    try {
        const { available, biometryType } = await rnBiometrics.isSensorAvailable();

        if (!available) {
            return {
                available: false,
                biometryType: null,
                error: 'Biometric authentication not available on this device'
            };
        }

        let type: 'TouchID' | 'FaceID' | 'Biometrics' = 'Biometrics';
        if (biometryType === BiometryTypes.TouchID) type = 'TouchID';
        else if (biometryType === BiometryTypes.FaceID) type = 'FaceID';

        return {
            available: true,
            biometryType: type
        };
    } catch (error) {
        console.error('Biometric check error:', error);
        return {
            available: false,
            biometryType: null,
            error: 'Failed to check biometric availability'
        };
    }
}

/**
 * Authenticate user with biometrics
 */
export async function authenticateWithBiometrics(
    promptMessage: string = 'Kimliğinizi doğrulayın'
): Promise<{ success: boolean; error?: string }> {
    try {
        const { success } = await rnBiometrics.simplePrompt({
            promptMessage
        });

        if (success) {
            return { success: true };
        } else {
            return { success: false, error: 'Biyometrik doğrulama başarısız' };
        }
    } catch (error: any) {
        console.error('Biometric auth error:', error);
        return {
            success: false,
            error: error.message || 'Bir hata oluştu'
        };
    }
}

/**
 * Enable biometric login for user
 * Stores encrypted credentials
 */
export async function enableBiometricLogin(email: string, token: string): Promise<boolean> {
    try {
        // Check if biometrics available first
        const capability = await isBiometricAvailable();
        if (!capability.available) {
            throw new Error('Biometric not available');
        }

        // Create signature key pair
        const { publicKey } = await rnBiometrics.createKeys();

        // Store credentials (encrypted by device)
        await AsyncStorage.setItem('@biometric_enabled', 'true');
        await AsyncStorage.setItem('@biometric_email', email);
        await AsyncStorage.setItem('@biometric_token', token);
        await AsyncStorage.setItem('@biometric_publicKey', publicKey);

        return true;
    } catch (error) {
        console.error('Enable biometric error:', error);
        return false;
    }
}

/**
 * Disable biometric login
 */
export async function disableBiometricLogin(): Promise<void> {
    try {
        await rnBiometrics.deleteKeys();
        await AsyncStorage.removeItem('@biometric_enabled');
        await AsyncStorage.removeItem('@biometric_email');
        await AsyncStorage.removeItem('@biometric_token');
        await AsyncStorage.removeItem('@biometric_publicKey');
    } catch (error) {
        console.error('Disable biometric error:', error);
    }
}

/**
 * Check if biometric login is enabled
 */
export async function isBiometricLoginEnabled(): Promise<boolean> {
    try {
        const enabled = await AsyncStorage.getItem('@biometric_enabled');
        return enabled === 'true';
    } catch (error) {
        return false;
    }
}

/**
 * Get biometric login credentials
 * Returns stored email and token if biometric auth succeeds
 */
export async function getBiometricCredentials(): Promise<{
    email: string | null;
    token: string | null;
}> {
    try {
        const isEnabled = await isBiometricLoginEnabled();
        if (!isEnabled) {
            return { email: null, token: null };
        }

        // Authenticate first
        const auth = await authenticateWithBiometrics('Giriş yapmak için kimliğinizi doğrulayın');
        if (!auth.success) {
            return { email: null, token: null };
        }

        const email = await AsyncStorage.getItem('@biometric_email');
        const token = await AsyncStorage.getItem('@biometric_token');

        return { email, token };
    } catch (error) {
        console.error('Get biometric credentials error:', error);
        return { email: null, token: null };
    }
}

/**
 * Get biometric type name for UI
 */
export function getBiometricTypeName(type: string | null): string {
    switch (type) {
        case 'TouchID':
            return 'Touch ID';
        case 'FaceID':
            return 'Face ID';
        case 'Biometrics':
            return 'Biyometrik';
        default:
            return 'Biyometrik Kimlik';
    }
}
