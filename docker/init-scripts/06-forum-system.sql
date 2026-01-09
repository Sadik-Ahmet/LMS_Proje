-- Forums and Discussions Schema

-- Forum categories (per course)
CREATE TABLE IF NOT EXISTS forum_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  order_index INT DEFAULT 0,
  is_locked BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Forum topics
CREATE TABLE IF NOT EXISTS forum_topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES forum_categories(id) ON DELETE CASCADE,
  
  -- Author
  author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Topic details
  title VARCHAR(300) NOT NULL,
  content TEXT NOT NULL,
  
  -- Status
  is_pinned BOOLEAN DEFAULT false,
  is_locked BOOLEAN DEFAULT false,
  is_solved BOOLEAN DEFAULT false,
  
  -- Stats
  view_count INT DEFAULT 0,
  reply_count INT DEFAULT 0,
  
  -- Last activity
  last_reply_id UUID,
  last_reply_at TIMESTAMP,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP
);

-- Forum replies
CREATE TABLE IF NOT EXISTS forum_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id UUID NOT NULL REFERENCES forum_topics(id) ON DELETE CASCADE,
  
  -- Author
  author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Reply details
  content TEXT NOT NULL,
  
  -- Nested replies (optional)
  parent_reply_id UUID REFERENCES forum_replies(id) ON DELETE CASCADE,
  
  -- Moderation
  is_solution BOOLEAN DEFAULT false, -- Marked as solution by author/instructor
  is_deleted BOOLEAN DEFAULT false,
  
  -- Reactions (like count)
  like_count INT DEFAULT 0,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP
);

-- Reply likes/reactions
CREATE TABLE IF NOT EXISTS forum_reply_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reply_id UUID NOT NULL REFERENCES forum_replies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(reply_id, user_id)
);

-- Topic subscriptions (for notifications)
CREATE TABLE IF NOT EXISTS forum_topic_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id UUID NOT NULL REFERENCES forum_topics(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(topic_id, user_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_forum_categories_course ON forum_categories(course_id);
CREATE INDEX IF NOT EXISTS idx_forum_topics_category ON forum_topics(category_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_forum_topics_author ON forum_topics(author_id);
CREATE INDEX IF NOT EXISTS idx_forum_topics_pinned ON forum_topics(is_pinned, created_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_forum_replies_topic ON forum_replies(topic_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_forum_replies_author ON forum_replies(author_id);

-- Function to update topic stats on new reply
CREATE OR REPLACE FUNCTION update_topic_stats()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE forum_topics
  SET reply_count = (SELECT COUNT(*) FROM forum_replies WHERE topic_id = NEW.topic_id AND deleted_at IS NULL),
      last_reply_id = NEW.id,
      last_reply_at = NEW.created_at
  WHERE id = NEW.topic_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER after_reply_insert
  AFTER INSERT ON forum_replies
  FOR EACH ROW
  EXECUTE FUNCTION update_topic_stats();

-- Function to update reply like count
CREATE OR REPLACE FUNCTION update_reply_like_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE forum_replies SET like_count = like_count + 1 WHERE id = NEW.reply_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE forum_replies SET like_count = like_count - 1 WHERE id = OLD.reply_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER after_like_change
  AFTER INSERT OR DELETE ON forum_reply_likes
  FOR EACH ROW
  EXECUTE FUNCTION update_reply_like_count();

COMMENT ON TABLE forum_categories IS 'Forum categories per course';
COMMENT ON TABLE forum_topics IS 'Discussion topics';
COMMENT ON TABLE forum_replies IS 'Topic replies with nesting support';
