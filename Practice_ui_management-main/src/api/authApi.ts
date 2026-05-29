import apiClient from './apiClient';
import type { AuthResponse, LoginRequest, RegisterRequest, UserDto } from '../types/auth';

export async function login(payload: LoginRequest): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', payload);
    return data;
}

export async function register(payload: RegisterRequest): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/register', payload);
    return data;
}

export async function assignUserRole(userId: string, role: string): Promise<void> {
    await apiClient.post(`/auth/users/${userId}/role`, { role });
}

export async function fetchUsers(): Promise<UserDto[]> {
    const { data } = await apiClient.get<UserDto[]>('/auth/users');
    return data;
}