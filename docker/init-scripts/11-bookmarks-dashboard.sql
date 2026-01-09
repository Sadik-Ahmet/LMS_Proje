-- Bookmarks and Personal Learning Schema

-- Course bookmarks/favorites
CREATE TABLE IF NOT EXISTS course_bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  
  -- Optional notes
  notes TEXT,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE(user_id, course_id)
);

-- Learning goals
CREATE TABLE IF NOT EXISTS learning_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Goal details
  title VARCHAR(300) NOT NULL,
  description TEXT,
  
  -- Target
  target_type VARCHAR(50) NOT NULL, -- 'complete_course', 'earn_certificate', 'learn_skill', 'custom'
  target_value TEXT, -- Course ID, skill name, etc.
  target_date DATE,
  
  -- Progress
  is_completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMP,
  
  -- Priority
  priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  
  -- Metadata
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Study sessions (time tracking)
CREATE TABLE IF NOT EXISTS study_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id UUID REFERENCES courses(id) ON DELETE SET NULL,
  
  -- Session details
  started_at TIMESTAMP NOT NULL,
  ended_at TIMESTAMP,
  duration_minutes INT, -- Calculated
  
  -- Activity type
  activity_type VARCHAR(50), -- 'video', 'quiz', 'reading', 'practice'
  
  -- Notes
  notes TEXT,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Content bookmarks (save specific content for later)
CREATE TABLE IF NOT EXISTS content_bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Content reference
  content_type VARCHAR(50) NOT NULL, -- 'module', 'quiz', 'forum_topic', 'message'
  content_id UUID NOT NULL,
  
  -- Notes
  title VARCHAR(300),
  notes TEXT,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE(user_id, content_type, content_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_course_bookmarks_user ON course_bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_course_bookmarks_course ON course_bookmarks(course_id);
CREATE INDEX IF NOT EXISTS idx_learning_goals_user ON learning_goals(user_id);
CREATE INDEX IF NOT EXISTS idx_learning_goals_completed ON learning_goals(is_completed, target_date);
CREATE INDEX IF NOT EXISTS idx_study_sessions_user ON study_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_study_sessions_date ON study_sessions(started_at DESC);
CREATE INDEX IF NOT EXISTS idx_content_bookmarks_user ON content_bookmarks(user_id);

-- View: User learning dashboard summary
CREATE OR REPLACE VIEW user_dashboard_summary AS
SELECT 
  u.id as user_id,
  
  -- Enrollment stats
  (SELECT COUNT(*) FROM enrollments WHERE user_id = u.id AND status = 'active') as active_courses,
  (SELECT COUNT(*) FROM enrollments WHERE user_id = u.id AND progress_percentage >= 100) as completed_courses,
  
  -- Quiz stats
  (SELECT COUNT(*) FROM quiz_attempts qa JOIN quizzes q ON qa.quiz_id = q.id WHERE qa.user_id = u.id AND qa.submitted_at IS NOT NULL) as quizzes_taken,
  (SELECT COUNT(*) FROM quiz_attempts qa WHERE qa.user_id = u.id AND qa.score >= qa.passing_score) as quizzes_passed,
  
  -- Certificates
  (SELECT COUNT(*) FROM certificates WHERE user_id = u.id AND is_revoked = false) as certificates_earned,
  
  -- Bookmarks
  (SELECT COUNT(*) FROM course_bookmarks WHERE user_id = u.id) as bookmarked_courses,
  
  -- Goals
  (SELECT COUNT(*) FROM learning_goals WHERE user_id = u.id AND is_completed = false) as active_goals,
  (SELECT COUNT(*) FROM learning_goals WHERE user_id = u.id AND is_completed = true) as completed_goals,
  
  -- Study time (last 30 days)
  (SELECT COALESCE(SUM(duration_minutes), 0) FROM study_sessions WHERE user_id = u.id AND started_at >= CURRENT_DATE - INTERVAL '30 days') as study_minutes_30d,
  
  -- Gamification
  (SELECT total_points FROM user_points WHERE user_id = u.id) as total_points,
  (SELECT level FROM user_points WHERE user_id = u.id) as user_level,
  (SELECT COUNT(*) FROM user_badges WHERE user_id = u.id) as badges_earned
  
FROM users u;

COMMENT ON TABLE course_bookmarks IS 'User course bookmarks/favorites';
COMMENT ON TABLE learning_goals IS 'User learning goals and targets';
COMMENT ON TABLE study_sessions IS 'User study time tracking';
COMMENT ON TABLE content_bookmarks IS 'Saved content items';
COMMENT ON VIEW user_dashboard_summary IS 'Aggregated user learning statistics';
