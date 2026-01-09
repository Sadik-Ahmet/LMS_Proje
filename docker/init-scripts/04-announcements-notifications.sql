-- Announcements and Notifications Schema

-- Announcements table (course or system-wide)
CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('course', 'system', 'urgent')),
  priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  
  -- Course-specific or system-wide
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  
  -- Author
  author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Publishing
  is_published BOOLEAN DEFAULT false,
  published_at TIMESTAMP,
  expires_at TIMESTAMP,
  
  -- Attachment
  attachment_url TEXT,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP
);

-- User notifications (personalized notifications)
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Notification content
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('info', 'success', 'warning', 'error', 'announcement', 'quiz', 'enrollment', 'system')),
  
  -- Link to related entity
  entity_type VARCHAR(50), -- 'course', 'quiz', 'announcement', etc.
  entity_id UUID,
  action_url TEXT,
  
  -- Status
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMP,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_announcements_course ON announcements(course_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_announcements_published ON announcements(is_published, published_at) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_announcements_type ON announcements(type);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON notifications(user_id, is_read) WHERE is_read = false;
CREATE INDEX IF NOT EXISTS idx_notifications_created ON notifications(created_at DESC);

-- Function to auto-create notifications when announcement is published
CREATE OR REPLACE FUNCTION create_notifications_for_announcement()
RETURNS TRIGGER AS $$
BEGIN
  -- If announcement is being published
  IF NEW.is_published = true AND (OLD.is_published IS NULL OR OLD.is_published = false) THEN
    -- For course announcements, notify enrolled students
    IF NEW.course_id IS NOT NULL THEN
      INSERT INTO notifications (user_id, title, message, type, entity_type, entity_id, action_url)
      SELECT 
        e.user_id,
        NEW.title,
        SUBSTRING(NEW.content, 1, 200),
        'announcement',
        'announcement',
        NEW.id,
        '/student/courses/' || NEW.course_id::text
      FROM enrollments e
      WHERE e.course_id = NEW.course_id 
        AND e.status = 'active';
    ELSE
      -- System-wide announcement, notify all active users
      INSERT INTO notifications (user_id, title, message, type, entity_type, entity_id)
      SELECT 
        u.id,
        NEW.title,
        SUBSTRING(NEW.content, 1, 200),
        'announcement',
        'announcement',
        NEW.id
      FROM users u
      WHERE u.is_active = true 
        AND u.deleted_at IS NULL;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for announcement notifications
CREATE TRIGGER announcement_notification_trigger
  AFTER INSERT OR UPDATE ON announcements
  FOR EACH ROW
  EXECUTE FUNCTION create_notifications_for_announcement();

-- Sample data
INSERT INTO announcements (title, content, type, priority, author_id, is_published, published_at)
VALUES 
  ('Welcome to LMS Platform', 'We are excited to have you on board! Explore courses and start learning.', 'system', 'high', 
   (SELECT id FROM users WHERE email = 'admin@lms.com' LIMIT 1), true, CURRENT_TIMESTAMP);

COMMENT ON TABLE announcements IS 'Course and system-wide announcements';
COMMENT ON TABLE notifications IS 'User-specific notifications';
