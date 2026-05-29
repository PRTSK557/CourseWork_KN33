export interface AuthResponse {
    token: string;
    userId: string;
    userName: string;
    roles: string[];
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    email: string;
    password: string;
    userName?: string;
}

export interface AssignUserRoleRequest {
    role: string;
}

export interface UserDto {
    id: string;
    email: string;
    userName: string | null;
    roles: string[];
}