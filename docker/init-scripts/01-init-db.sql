-- LMS Platform Database Schema
-- PostgreSQL 16.x
-- Created: 2026-01-04

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- ROLES TABLE (Sözleşme Madde 8.1)
-- ============================================================
CREATE TABLE IF NOT EXISTS roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    permissions JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert predefined roles from contract
INSERT INTO roles (name, display_name, description) VALUES
    ('super_admin', 'Süper Admin', 'Tüm sistem yönetimi'),
    ('admin', 'Yönetici', 'Ders yönetimi, raporlar'),
    ('instructor', 'Eğitmen', 'İçerik, not verme'),
    ('assistant', 'Asistan', 'Sınırlı düzenleme'),
    ('student', 'Öğrenci', 'Ders erişimi, sınav'),
    ('guest', 'Misafir', 'Sınırlı görüntüleme')
ON CONFLICT (name) DO NOTHING;

-- ============================================================
-- USERS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role_id INTEGER NOT NULL REFERENCES roles(id),
    profile_image_url TEXT,
    phone VARCHAR(20),
    language VARCHAR(10) DEFAULT 'tr',
    theme VARCHAR(20) DEFAULT 'light',
    
    -- Biyometrik ayarlar (Sözleşme 4.1)
    biometric_enabled BOOLEAN DEFAULT FALSE,
    biometric_type VARCHAR(20), -- 'face_id', 'fingerprint'
    
    -- 2FA (Sözleşme 8.2)
    two_factor_enabled BOOLEAN DEFAULT FALSE,
    two_factor_secret VARCHAR(255),
    
    -- Account status
    is_active BOOLEAN DEFAULT TRUE,
    is_verified BOOLEAN DEFAULT FALSE,
    email_verified_at TIMESTAMP,
    last_login_at TIMESTAMP,
    
    -- Soft delete
    deleted_at TIMESTAMP,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role_id ON users(role_id);
CREATE INDEX idx_users_is_active ON users(is_active);

-- ============================================================
-- USER SESSIONS (JWT Token Management)
-- ============================================================
CREATE TABLE IF NOT EXISTS user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    refresh_token VARCHAR(500) NOT NULL,
    device_info JSONB, -- browser, OS, IP
    expires_at TIMESTAMP NOT NULL,
    revoked BOOLEAN DEFAULT FALSE,
    revoked_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_sessions_refresh_token ON user_sessions(refresh_token);
CREATE INDEX idx_sessions_expires_at ON user_sessions(expires_at);

-- ============================================================
-- COURSES TABLE (Sözleşme Madde 9)
-- ============================================================
CREATE TABLE IF NOT EXISTS courses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    instructor_id UUID REFERENCES users(id),
    
    -- Metadata
    language VARCHAR(10) DEFAULT 'tr',
    level VARCHAR(20), -- 'beginner', 'intermediate', 'advanced'
    duration_hours INTEGER,
    
    -- Cover image
    thumbnail_url TEXT,
    cover_image_url TEXT,
    
    -- Access control (Sözleşme 5.2)
    start_date TIMESTAMP,
    end_date TIMESTAMP,
    enrollment_limit INTEGER,
    password_protected BOOLEAN DEFAULT FALSE,
    enrollment_password VARCHAR(255),
    
    -- Visibility
    is_published BOOLEAN DEFAULT FALSE,
    is_featured BOOLEAN DEFAULT FALSE,
    
    -- Soft delete
    deleted_at TIMESTAMP,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_courses_code ON courses(code);
CREATE INDEX idx_courses_instructor_id ON courses(instructor_id);
CREATE INDEX idx_courses_is_published ON courses(is_published);

-- ============================================================
-- COURSE MODULES (Hiyerarşik Yapı - Sözleşme 5.2)
-- ============================================================
CREATE TABLE IF NOT EXISTS course_modules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    parent_module_id UUID REFERENCES course_modules(id) ON DELETE CASCADE,
    
    title VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Content type (Sözleşme 5.2: Video, PDF, SCORM, H5P)
    content_type VARCHAR(50) NOT NULL, -- 'video', 'pdf', 'scorm', 'h5p', 'quiz', 'assignment'
    content_url TEXT,
    content_metadata JSONB, -- duration, size, etc.
    
    -- Ordering
    order_index INTEGER DEFAULT 0,
    
    -- Prerequisites (Sözleşme 5.2)
    prerequisite_modules UUID[],
    
    -- Completion tracking
    completion_criteria JSONB, -- {'type': 'time', 'value': 300} or {'type': 'score', 'value': 70}
    
    is_published BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_modules_course_id ON course_modules(course_id);
CREATE INDEX idx_modules_parent_id ON course_modules(parent_module_id);
CREATE INDEX idx_modules_order ON course_modules(course_id, order_index);

-- ============================================================
-- ENROLLMENTS (Kullanıcı-Ders İlişkisi)
-- ============================================================
CREATE TABLE IF NOT EXISTS enrollments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    
    role VARCHAR(50) DEFAULT 'student', -- 'student', 'instructor', 'assistant'
    
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'completed', 'dropped', 'suspended'
    progress DECIMAL(5,2) DEFAULT 0.00, -- 0-100%
    
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(user_id, course_id)
);

CREATE INDEX idx_enrollments_user_id ON enrollments(user_id);
CREATE INDEX idx_enrollments_course_id ON enrollments(course_id);
CREATE INDEX idx_enrollments_status ON enrollments(status);

-- ============================================================
-- MODULE PROGRESS (İçerik İlerleme Takibi - Sözleşme 4.3)
-- ============================================================
CREATE TABLE IF NOT EXISTS module_progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    module_id UUID NOT NULL REFERENCES course_modules(id) ON DELETE CASCADE,
    
    status VARCHAR(50) DEFAULT 'not_started', -- 'not_started', 'in_progress', 'completed'
    progress DECIMAL(5,2) DEFAULT 0.00,
    
    -- Video/content position tracking (Sözleşme 4.3)
    last_position INTEGER DEFAULT 0, -- seconds for video, page for PDF
    
    completed_at TIMESTAMP,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(user_id, module_id)
);

CREATE INDEX idx_module_progress_user_id ON module_progress(user_id);
CREATE INDEX idx_module_progress_module_id ON module_progress(module_id);

-- ============================================================
-- AUDIT LOG (Sözleşme 14: Kritik işlem kaydı)
-- ============================================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id UUID,
    changes JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);

-- ============================================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_courses_updated_at BEFORE UPDATE ON courses FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_course_modules_updated_at BEFORE UPDATE ON course_modules FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_enrollments_updated_at BEFORE UPDATE ON enrollments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- SAMPLE DATA (Development Only)
-- ============================================================
-- Admin user (password: Admin123!@#)
INSERT INTO users (email, password_hash, first_name, last_name, role_id, is_verified)
VALUES (
    'admin@lms.local',
    '$2a$10$XQZqJ5Z5Z5Z5Z5Z5Z5Z5ZuN.placeholder.hash.will.be.replaced',
    'Admin',
    'User',
    (SELECT id FROM roles WHERE name = 'super_admin'),
    TRUE
) ON CONFLICT (email) DO NOTHING;

-- Test student (password: Student123!@#)
INSERT INTO users (email, password_hash, first_name, last_name, role_id, is_verified)
VALUES (
    'student@lms.local',
    '$2a$10$XQZqJ5Z5Z5Z5Z5Z5Z5Z5ZuN.placeholder.hash.will.be.replaced',
    'Test',
    'Student',
    (SELECT id FROM roles WHERE name = 'student'),
    TRUE
) ON CONFLICT (email) DO NOTHING;

COMMENT ON TABLE users IS 'Kullanıcı bilgileri - Sözleşme Madde 8';
COMMENT ON TABLE roles IS 'Kullanıcı rolleri - Sözleşme Madde 8.1';
COMMENT ON TABLE courses IS 'Ders bilgileri - Sözleşme Madde 9';
COMMENT ON TABLE course_modules IS 'Ders modülleri (hiyerarşik) - Sözleşme Madde 5.2';
