import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
}

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;

    isAdmin: () => boolean;
    isInstructor: () => boolean;
    canAccessOMR: () => boolean;

    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    loadUser: () => Promise<void>;
}

const API_URL = 'http://192.168.1.107:3001/api/v1'; // Local network IP

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,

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
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Giriş başarısız');
            }

            const { user, tokens } = data;

            await AsyncStorage.setItem('token', tokens.accessToken);
            await AsyncStorage.setItem('user', JSON.stringify(user));

            set({ user, token: tokens.accessToken, isAuthenticated: true });
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    },

    logout: async () => {
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('user');
        set({ user: null, token: null, isAuthenticated: false });
    },

    loadUser: async () => {
        try {
            const token = await AsyncStorage.getItem('token');
            const userJson = await AsyncStorage.getItem('user');

            if (token && userJson) {
                const user = JSON.parse(userJson);
                set({ user, token, isAuthenticated: true, isLoading: false });
            } else {
                set({ isLoading: false });
            }
        } catch (error) {
            console.error('Load user error:', error);
            set({ isLoading: false });
        }
    },
}));
