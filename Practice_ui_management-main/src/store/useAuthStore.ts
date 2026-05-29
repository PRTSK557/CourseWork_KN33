import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { login as loginApi, register as registerApi } from '../api/authApi';
import { parseApiError } from '../utils/apiError';
import type { RegisterRequest } from '../types/auth';

interface AuthState {
    token: string | null;
    userId: string | null;
    userName: string | null;
    roles: string[];
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (payload: RegisterRequest) => Promise<void>;
    logout: () => void;
    hasRole: (role: string) => boolean;
    canAccessAnalytics: () => boolean;
    canManageInventory: () => boolean;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            token: null,
            userId: null,
            userName: null,
            roles: [],
            isLoading: false,

            login: async (email, password) => {
                set({ isLoading: true });
                try {
                    const response = await loginApi({ email, password });
                    set({
                        token: response.token,
                        userId: response.userId,
                        userName: response.userName,
                        roles: response.roles ?? [],
                        isLoading: false,
                    });
                } catch (error) {
                    set({ isLoading: false });
                    throw parseApiError(error);
                }
            },

            register: async (payload) => {
                set({ isLoading: true });
                try {
                    const response = await registerApi(payload);
                    set({
                        token: response.token,
                        userId: response.userId,
                        userName: response.userName,
                        roles: response.roles ?? [],
                        isLoading: false,
                    });
                } catch (error) {
                    set({ isLoading: false });
                    throw parseApiError(error);
                }
            },

            logout: () => {
                set({
                    token: null,
                    userId: null,
                    userName: null,
                    roles: [],
                });
            },

            hasRole: (role) => get().roles.some((r) => r.toLowerCase() === role.toLowerCase()),

            canAccessAnalytics: () =>
                get().hasRole('Admin') || get().hasRole('Manager'),

            canManageInventory: () =>
                get().hasRole('Admin') || get().hasRole('Manager'),
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({
                token: state.token,
                userId: state.userId,
                userName: state.userName,
                roles: state.roles,
            }),
        }
    )
);