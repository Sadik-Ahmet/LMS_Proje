import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../services/api';

interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
}

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;

    // Role helpers
    isAdmin: () => boolean;
    isInstructor: () => boolean;
    canAccessOMR: () => boolean;

    login: (email: string, password: string) => Promise<void>;
    register: (data: RegisterData) => Promise<void>;
    logout: () => Promise<void>;
    loadUser: () => Promise<void>;
}

interface RegisterData {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    isAuthenticated: false,
    isLoading: true,

    // Role checks
    isAdmin: () => {
        const { user } = get();
        return user?.role === 'admin' || user?.role === 'super_admin';
    },

    isInstructor: () => {
        const { user } = get();
        return user?.role === 'instructor';
    },

    canAccessOMR: () => {
        const { user } = get();
        return ['admin', 'super_admin', 'instructor'].includes(user?.role || '');
    },

    login: async (email: string, password: string) => {
        try {
            const response = await apiClient.post<{ user: User; tokens: { accessToken: string; refreshToken: string } }>('/auth/login', {
                email,
                password,
            });

            const { user, tokens } = response;

            await AsyncStorage.multiSet([
                ['accessToken', tokens.accessToken],
                ['refreshToken', tokens.refreshToken],
                ['user', JSON.stringify(user)],
            ]);

            set({ user, isAuthenticated: true });
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    },

    register: async (data: RegisterData) => {
        try {
            const response = await apiClient.post<{ user: User; tokens: { accessToken: string; refreshToken: string } }>('/auth/register', data);

            const { user, tokens } = response;

            await AsyncStorage.multiSet([
                ['accessToken', tokens.accessToken],
                ['refreshToken', tokens.refreshToken],
                ['user', JSON.stringify(user)],
            ]);

            set({ user, isAuthenticated: true });
        } catch (error) {
            console.error('Register error:', error);
            throw error;
        }
    },

    logout: async () => {
        try {
            await apiClient.post('/auth/logout');
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'user']);
            set({ user: null, isAuthenticated: false });
        }
    },

    loadUser: async () => {
        try {
            const userJson = await AsyncStorage.getItem('user');
            const token = await AsyncStorage.getItem('accessToken');

            if (userJson && token) {
                const user = JSON.parse(userJson);
                set({ user, isAuthenticated: true, isLoading: false });
            } else {
                // No saved session - go to login
                set({ user: null, isAuthenticated: false, isLoading: false });
            }
        } catch (error) {
            console.error('Load user error:', error);
            set({ user: null, isAuthenticated: false, isLoading: false });
        }
    },
}));

