import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '@/lib/api';
import { User, AuthResponse } from '@/types/api';

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, firstName: string, lastName: string) => Promise<void>;
    logout: () => Promise<void>;
    fetchCurrentUser: () => Promise<void>;
    updateProfile: (data: Partial<User>) => Promise<void>;
    checkAuth: () => void;
}

interface RegisterData {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: string;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            isAuthenticated: false,
            isLoading: false,

            login: async (email: string, password: string) => {
                try {
                    set({ isLoading: true });
                    const response = await api.post<AuthResponse>('/auth/login', {
                        email,
                        password,
                    });

                    const { user, tokens } = response.data;

                    // Store tokens
                    localStorage.setItem('access_token', tokens.accessToken);
                    localStorage.setItem('refresh_token', tokens.refreshToken);

                    set({
                        user,
                        isAuthenticated: true,
                        isLoading: false,
                    });
                } catch (error) {
                    set({ isLoading: false });
                    throw error;
                }
            },

            register: async (email: string, password: string, firstName: string, lastName: string) => {
                try {
                    set({ isLoading: true });
                    const response = await api.post<AuthResponse>('/auth/register', {
                        email,
                        password,
                        firstName,
                        lastName,
                        role: 'student',
                    });

                    const { user, tokens } = response.data;

                    // Store tokens
                    localStorage.setItem('access_token', tokens.accessToken);
                    localStorage.setItem('refresh_token', tokens.refreshToken);

                    set({
                        user,
                        isAuthenticated: true,
                        isLoading: false,
                    });
                } catch (error) {
                    set({ isLoading: false });
                    throw error;
                }
            },

            logout: async () => {
                try {
                    await api.post('/auth/logout');
                } catch (error) {
                    console.error('Logout error:', error);
                } finally {
                    // Clear tokens and state
                    localStorage.removeItem('access_token');
                    localStorage.removeItem('refresh_token');
                    set({
                        user: null,
                        isAuthenticated: false,
                    });
                }
            },

            fetchCurrentUser: async () => {
                try {
                    const response = await api.get<{ user: User }>('/auth/me');
                    set({
                        user: response.data.user,
                        isAuthenticated: true,
                    });
                } catch (error) {
                    // Token invalid, clear state
                    set({
                        user: null,
                        isAuthenticated: false,
                    });
                    localStorage.removeItem('access_token');
                    localStorage.removeItem('refresh_token');
                }
            },

            checkAuth: () => {
                const token = localStorage.getItem('access_token');
                if (token && !get().user) {
                    get().fetchCurrentUser();
                }
            },

            updateProfile: async (data: Partial<User>) => {
                try {
                    set({ isLoading: true });
                    const userId = (get() as AuthState).user?.id;
                    if (!userId) throw new Error('Not authenticated');

                    const response = await api.put<{ user: User }>(`/users/${userId}`, {
                        firstName: data.first_name,
                        lastName: data.last_name,
                        phone: data.phone,
                        // Map from UI naming convention to backend naming convention if needed
                    });

                    set({
                        user: response.data.user,
                        isLoading: false,
                    });
                } catch (error) {
                    set({ isLoading: false });
                    throw error;
                }
            },
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({
                user: state.user,
                isAuthenticated: state.isAuthenticated,
            }),
        }
    )
);
