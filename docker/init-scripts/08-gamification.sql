-- Gamification Schema (Badges, Achievements, Points)

-- Badge definitions
CREATE TABLE IF NOT EXISTS badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Badge details
  name VARCHAR(200) NOT NULL,
  description TEXT,
  icon_url TEXT,
  color VARCHAR(50) DEFAULT 'blue', -- blue, gold, silver, bronze, green, purple
  
  -- Requirements
  requirement_type VARCHAR(50) NOT NULL, -- course_complete, quiz_score, streak, activity, custom
  requirement_value JSONB DEFAULT '{}', -- Flexible requirement data
  
  -- Points awarded
  points INT DEFAULT 0,
  
  -- Rarity
  rarity VARCHAR(20) DEFAULT 'common', -- common, uncommon, rare, epic, legendary
  
  -- Availability
  is_active BOOLEAN DEFAULT true,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User badges (awarded badges)
CREATE TABLE IF NOT EXISTS user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge_id UUID NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
  
  -- Award details
  awarded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  progress INT DEFAULT 0, -- For progressive badges
  
  -- Evidence (optional)
  evidence_type VARCHAR(50), -- course, quiz, activity
  evidence_id UUID,
  
  UNIQUE(user_id, badge_id)
);

-- User points/experience
CREATE TABLE IF NOT EXISTS user_points (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Points
  total_points INT DEFAULT 0,
  level INT DEFAULT 1,
  
  -- Streak
  current_streak INT DEFAULT 0,
  longest_streak INT DEFAULT 0,
  last_activity_date DATE,
  
  -- Stats
  courses_completed INT DEFAULT 0,
  quizzes_passed INT DEFAULT 0,
  forum_posts INT DEFAULT 0,
  
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Point transactions (history)
CREATE TABLE IF NOT EXISTS point_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  points INT NOT NULL,
  reason VARCHAR(200) NOT NULL,
  
  -- Reference
  entity_type VARCHAR(50), -- course, quiz, forum, badge, etc.
  entity_id UUID,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Achievements (milestones)
CREATE TABLE IF NOT EXISTS achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  name VARCHAR(200) NOT NULL,
  description TEXT,
  icon_url TEXT,
  
  -- Requirements
  requirement_type VARCHAR(50) NOT NULL,
  target_value INT NOT NULL,
  
  -- Reward
  badge_id UUID REFERENCES badges(id),
  points INT DEFAULT 0,
  
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User achievement progress
CREATE TABLE IF NOT EXISTS user_achievement_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  achievement_id UUID NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  
  current_value INT DEFAULT 0,
  is_completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMP,
  
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, achievement_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_user_badges_user ON user_badges(user_id);
CREATE INDEX IF NOT EXISTS idx_user_badges_badge ON user_badges(badge_id);
CREATE INDEX IF NOT EXISTS idx_user_points_user ON user_points(user_id);
CREATE INDEX IF NOT EXISTS idx_user_points_total ON user_points(total_points DESC);
CREATE INDEX IF NOT EXISTS idx_point_transactions_user ON point_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_achievement_progress_user ON user_achievement_progress(user_id);

-- Function to award points
CREATE OR REPLACE FUNCTION award_points(p_user_id UUID, p_points INT, p_reason TEXT, p_entity_type TEXT DEFAULT NULL, p_entity_id UUID DEFAULT NULL)
RETURNS void AS $$
BEGIN
  -- Insert or update user_points
  INSERT INTO user_points (user_id, total_points)
  VALUES (p_user_id, p_points)
  ON CONFLICT (user_id) 
  DO UPDATE SET 
    total_points = user_points.total_points + p_points,
    level = FLOOR((user_points.total_points + p_points) / 100.0) + 1,
    updated_at = CURRENT_TIMESTAMP;
  
  -- Record transaction
  INSERT INTO point_transactions (user_id, points, reason, entity_type, entity_id)
  VALUES (p_user_id, p_points, p_reason, p_entity_type, p_entity_id);
END;
$$ LANGUAGE plpgsql;

-- Function to check and award badges
CREATE OR REPLACE FUNCTION check_and_award_badge(p_user_id UUID, p_badge_id UUID, p_evidence_type TEXT DEFAULT NULL, p_evidence_id UUID DEFAULT NULL)
RETURNS boolean AS $$
DECLARE
  already_awarded BOOLEAN;
BEGIN
  -- Check if already awarded
  SELECT EXISTS(SELECT 1 FROM user_badges WHERE user_id = p_user_id AND badge_id = p_badge_id) INTO already_awarded;
  
  IF NOT already_awarded THEN
    INSERT INTO user_badges (user_id, badge_id, evidence_type, evidence_id)
    VALUES (p_user_id, p_badge_id, p_evidence_type, p_evidence_id);
    RETURN true;
  END IF;
  
  RETURN false;
END;
$$ LANGUAGE plpgsql;

-- Insert default badges
INSERT INTO badges (name, description, requirement_type, rarity, points, color) VALUES
('First Steps', 'Complete your first course', 'course_complete', 'common', 10, 'blue'),
('Perfect Score', 'Get 100% on a quiz', 'quiz_score', 'rare', 50, 'gold'),
('Week Warrior', '7-day login streak', 'streak', 'uncommon', 25, 'green'),
('Knowledge Seeker', 'Complete 5 courses', 'course_complete', 'rare', 100, 'purple'),
('Quiz Master', 'Pass 10 quizzes', 'quiz_score', 'epic', 150, 'gold'),
('Community Helper', 'Post 10 helpful forum replies', 'forum_activity', 'uncommon', 30, 'blue');

-- Insert default achievements
INSERT INTO achievements (name, description, requirement_type, target_value, points) VALUES
('Beginner', 'Complete 1 course', 'courses_completed', 1, 10),
('Intermediate', 'Complete 5 courses', 'courses_completed', 5, 50),
('Advanced', 'Complete 10 courses', 'courses_completed', 10, 100),
('Expert', 'Complete 20 courses', 'courses_completed', 20, 200),
('Master', 'Complete 50 courses', 'courses_completed', 50, 500);

COMMENT ON TABLE badges IS 'Badge definitions';
COMMENT ON TABLE user_badges IS 'Badges awarded to users';
COMMENT ON TABLE user_points IS 'User points and level tracking';
COMMENT ON TABLE achievements IS 'Achievement milestones';
