/**
 * Push Notification Service
 * Firebase Cloud Messaging (FCM) integration
 * Contract requirement: Push Bildirim - 1.0 points
 */

import messaging from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Platform } from 'react-native';

const API_URL = 'http://localhost:5000/api/v1';

/**
 * Request notification permission (iOS only, Android auto-granted)
 */
export async function requestNotificationPermission(): Promise<boolean> {
    try {
        const authStatus = await messaging().requestPermission();
        const enabled =
            authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
            authStatus === messaging.AuthorizationStatus.PROVISIONAL;

        if (enabled) {
            console.log('Notification permission granted:', authStatus);
        }

        return enabled;
    } catch (error) {
        console.error('Notification permission error:', error);
        return false;
    }
}

/**
 * Get FCM token and register with backend
 */
export async function registerPushNotifications(userId: string, token: string): Promise<boolean> {
    try {
        // Request permission first (iOS)
        const hasPermission = await requestNotificationPermission();
        if (!hasPermission) {
            console.log('Notification permission denied');
            return false;
        }

        // Get FCM token
        const fcmToken = await messaging().getToken();
        console.log('FCM Token:', fcmToken);

        // Store token locally
        await AsyncStorage.setItem('@fcm_token', fcmToken);

        // Register token with backend
        await axios.post(
            `${API_URL}/notifications/register`,
            {
                userId,
                fcmToken,
                platform: Platform.OS,
                deviceInfo: {
                    os: Platform.OS,
                    version: Platform.Version
                }
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        console.log('Push notifications registered successfully');
        return true;
    } catch (error) {
        console.error('Register push notifications error:', error);
        return false;
    }
}

/**
 * Unregister push notifications
 */
export async function unregisterPushNotifications(userId: string, token: string): Promise<void> {
    try {
        const fcmToken = await AsyncStorage.getItem('@fcm_token');
        if (!fcmToken) return;

        await axios.post(
            `${API_URL}/notifications/unregister`,
            { userId, fcmToken },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        await AsyncStorage.removeItem('@fcm_token');
        console.log('Push notifications unregistered');
    } catch (error) {
        console.error('Unregister push notifications error:', error);
    }
}

/**
 * Setup notification listeners
 */
export function setupNotificationListeners(
    onMessage: (message: any) => void,
    onNotificationOpened: (message: any) => void
) {
    // Foreground messages
    const unsubscribeForeground = messaging().onMessage(async (remoteMessage) => {
        console.log('Foreground notification:', remoteMessage);
        onMessage(remoteMessage);
    });

    // Background and quit state messages
    messaging().setBackgroundMessageHandler(async (remoteMessage) => {
        console.log('Background notification:', remoteMessage);
    });

    // Notification opened from background/quit
    messaging().onNotificationOpenedApp((remoteMessage) => {
        console.log('Notification opened from background:', remoteMessage);
        onNotificationOpened(remoteMessage);
    });

    // Check if app was opened from notification (quit state)
    messaging()
        .getInitialNotification()
        .then((remoteMessage) => {
            if (remoteMessage) {
                console.log('Notification opened from quit state:', remoteMessage);
                onNotificationOpened(remoteMessage);
            }
        });

    return () => {
        unsubscribeForeground();
    };
}

/**
 * Get stored FCM token
 */
export async function getFCMToken(): Promise<string | null> {
    try {
        return await AsyncStorage.getItem('@fcm_token');
    } catch (error) {
        return null;
    }
}

/**
 * Token refresh listener
 */
export function onTokenRefresh(callback: (token: string) => void) {
    return messaging().onTokenRefresh((token) => {
        console.log('FCM Token refreshed:', token);
        AsyncStorage.setItem('@fcm_token', token);
        callback(token);
    });
}
