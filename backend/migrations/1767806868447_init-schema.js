/* eslint-disable camelcase */

exports.shorthands = undefined;

exports.up = pgm => {
  // Clean start - Drop existing tables
  pgm.sql(`
        DROP TABLE IF EXISTS student_answers CASCADE;
        DROP TABLE IF EXISTS exam_attempts CASCADE;
        DROP TABLE IF EXISTS exam_questions CASCADE;
        DROP TABLE IF EXISTS exams CASCADE;
        DROP TABLE IF EXISTS enrollments CASCADE; -- Added enrollments
        DROP TABLE IF EXISTS lessons CASCADE;
        DROP TABLE IF EXISTS modules CASCADE;
        DROP TABLE IF EXISTS courses CASCADE;
        DROP TABLE IF EXISTS users CASCADE;
        DROP TABLE IF EXISTS roles CASCADE;
        DROP TABLE IF EXISTS user_sessions CASCADE;
        DROP TABLE IF EXISTS module_progress CASCADE;
        DROP TABLE IF EXISTS audit_logs CASCADE;
    `);

  // Users Table
  pgm.sql(`
    CREATE TABLE users (
      id SERIAL PRIMARY KEY,
      first_name VARCHAR(50) NOT NULL,
      last_name VARCHAR(50) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(20) DEFAULT 'student' CHECK (role IN ('student', 'instructor', 'admin')),
      is_active BOOLEAN DEFAULT TRUE,
      is_verified BOOLEAN DEFAULT FALSE,
      last_login_at TIMESTAMP WITH TIME ZONE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP WITH TIME ZONE
    );
  `);

  // User Sessions Table
  pgm.sql(`
    CREATE TABLE user_sessions (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      refresh_token TEXT NOT NULL,
      expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      revoked BOOLEAN DEFAULT FALSE,
      revoked_at TIMESTAMP WITH TIME ZONE,
      device_info JSONB
    );
  `);

  // Courses Table
  pgm.sql(`
    CREATE TABLE courses (
      id SERIAL PRIMARY KEY,
      code VARCHAR(50) UNIQUE NOT NULL,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      instructor_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      language VARCHAR(10) DEFAULT 'tr',
      level VARCHAR(20) DEFAULT 'beginner',
      duration_hours NUMERIC(5,2),
      thumbnail_url VARCHAR(500),
      cover_image_url VARCHAR(500),
      is_published BOOLEAN DEFAULT FALSE,
      is_featured BOOLEAN DEFAULT FALSE,
      start_date TIMESTAMP WITH TIME ZONE,
      end_date TIMESTAMP WITH TIME ZONE,
      enrollment_limit INTEGER,
      password_protected BOOLEAN DEFAULT FALSE,
      enrollment_password VARCHAR(100),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      deleted_at TIMESTAMP WITH TIME ZONE
    );
  `);

  // Modules Table
  pgm.sql(`
    CREATE TABLE modules (
      id SERIAL PRIMARY KEY,
      course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      order_index INTEGER DEFAULT 0,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Lessons Table
  pgm.sql(`
    CREATE TABLE lessons (
      id SERIAL PRIMARY KEY,
      module_id INTEGER REFERENCES modules(id) ON DELETE CASCADE,
      title VARCHAR(255) NOT NULL,
      content TEXT,
      video_url VARCHAR(500),
      order_index INTEGER DEFAULT 0,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Exams Table (Linked to Course)
  pgm.sql(`
    CREATE TABLE exams (
      id SERIAL PRIMARY KEY,
      course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
      title VARCHAR(255) NOT NULL,
      exam_code VARCHAR(50) UNIQUE NOT NULL, -- Critical for OCR to identify the exam
      description TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Exam Questions Table
  pgm.sql(`
    CREATE TABLE exam_questions (
      id SERIAL PRIMARY KEY,
      exam_id INTEGER REFERENCES exams(id) ON DELETE CASCADE,
      question_number INTEGER NOT NULL,
      question_text TEXT,
      correct_option CHAR(1) CHECK (correct_option IN ('A', 'B', 'C', 'D', 'E')),
      points INTEGER DEFAULT 1,
      UNIQUE(exam_id, question_number)
    );
  `);

  // Exam Attempts (Student Results)
  pgm.sql(`
    CREATE TABLE exam_attempts (
      id SERIAL PRIMARY KEY,
      exam_id INTEGER REFERENCES exams(id) ON DELETE CASCADE,
      student_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      score INTEGER,
      ocr_confidence INTEGER, -- 0-100
      ocr_image_url VARCHAR(500),
      status VARCHAR(20) DEFAULT 'completed',
      submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Student Answers (Detail)
  pgm.sql(`
    CREATE TABLE student_answers (
      id SERIAL PRIMARY KEY,
      attempt_id INTEGER REFERENCES exam_attempts(id) ON DELETE CASCADE,
      question_number INTEGER,
      selected_option CHAR(1),
      is_correct BOOLEAN DEFAULT FALSE
    );
  `);

  // Enrollments Table
  pgm.sql(`
    CREATE TABLE enrollments (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
      role VARCHAR(20) DEFAULT 'student',
      status VARCHAR(20) DEFAULT 'active',
      progress NUMERIC(5,2) DEFAULT 0,
      enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      completed_at TIMESTAMP WITH TIME ZONE,
      UNIQUE(user_id, course_id)
    );
  `);

  // Audit Logs Table
  pgm.sql(`
    CREATE TABLE audit_logs (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      action VARCHAR(50) NOT NULL,
      entity_type VARCHAR(50),
      entity_id INTEGER,
      changes JSONB,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `);
};

exports.down = pgm => {
  pgm.sql('DROP TABLE IF EXISTS student_answers CASCADE;');
  pgm.sql('DROP TABLE IF EXISTS exam_attempts CASCADE;');
  pgm.sql('DROP TABLE IF EXISTS exam_questions CASCADE;');
  pgm.sql('DROP TABLE IF EXISTS exams CASCADE;');
  pgm.sql('DROP TABLE IF EXISTS lessons CASCADE;');
  pgm.sql('DROP TABLE IF EXISTS modules CASCADE;'); // Added modules
  pgm.sql('DROP TABLE IF EXISTS courses CASCADE;');
  pgm.sql('DROP TABLE IF EXISTS users CASCADE;');
  pgm.sql('DROP TABLE IF EXISTS roles CASCADE;');
  pgm.sql('DROP TABLE IF EXISTS user_sessions CASCADE;');
  pgm.sql('DROP TABLE IF EXISTS module_progress CASCADE;');
  pgm.sql('DROP TABLE IF EXISTS audit_logs CASCADE;');
};
