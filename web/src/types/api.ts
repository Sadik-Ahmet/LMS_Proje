// API Models (based on backend)

export interface User {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    role: string;
    role_display_name?: string;
    profile_image_url?: string;
    phone?: string;
    is_active: boolean;
    is_verified: boolean;
    created_at: string;
    last_login_at?: string;
}

export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
    expiresIn: string;
}

export interface AuthResponse {
    message: string;
    user: User;
    tokens: AuthTokens;
}

export interface Course {
    id: string;
    code: string;
    title: string;
    description?: string;
    instructor_id?: string;
    instructor_name?: string;
    language?: string;
    level?: string;
    duration_hours?: number;
    thumbnail_url?: string;
    cover_image_url?: string;
    start_date?: string;
    end_date?: string;
    enrollment_limit?: number;
    password_protected?: boolean;
    is_published: boolean;
    is_featured?: boolean;
    created_at: string;
    modules_count?: number;
    enrolled_students?: number;
}

export interface Pagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface UserListResponse {
    users: User[];
    pagination: Pagination;
}

export interface CourseListResponse {
    courses: Course[];
    pagination: Pagination;
}

export interface ApiError {
    error: string;
    message?: string;
    details?: string[];
}
