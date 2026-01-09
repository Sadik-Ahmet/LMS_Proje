-- Course Reviews and Ratings Schema

-- Course reviews
CREATE TABLE IF NOT EXISTS course_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- References
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Rating (1-5 stars)
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  
  -- Review content
  title VARCHAR(200),
  comment TEXT,
  
  -- Pros and cons
  pros TEXT,
  cons TEXT,
  
  -- Helpfulness
  helpful_count INT DEFAULT 0,
  
  -- Moderation
  is_approved BOOLEAN DEFAULT true,
  is_flagged BOOLEAN DEFAULT false,
  flagged_reason TEXT,
  
  -- Response (instructor/admin)
  response TEXT,
  responded_by UUID REFERENCES users(id),
  responded_at TIMESTAMP,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Unique constraint: one review per user per course
  UNIQUE(course_id, user_id)
);

-- Review helpfulness votes
CREATE TABLE IF NOT EXISTS review_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id UUID NOT NULL REFERENCES course_reviews(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  is_helpful BOOLEAN NOT NULL, -- true = helpful, false = not helpful
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE(review_id, user_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_course_reviews_course ON course_reviews(course_id) WHERE is_approved = true;
CREATE INDEX IF NOT EXISTS idx_course_reviews_user ON course_reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_course_reviews_rating ON course_reviews(rating DESC);
CREATE INDEX IF NOT EXISTS idx_review_votes_review ON review_votes(review_id);

-- Function to update review helpful count
CREATE OR REPLACE FUNCTION update_review_helpful_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE course_reviews
  SET helpful_count = (
    SELECT COUNT(*) FROM review_votes 
    WHERE review_id = COALESCE(NEW.review_id, OLD.review_id) 
      AND is_helpful = true
  )
  WHERE id = COALESCE(NEW.review_id, OLD.review_id);
  
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER after_review_vote_change
  AFTER INSERT OR UPDATE OR DELETE ON review_votes
  FOR EACH ROW
  EXECUTE FUNCTION update_review_helpful_count();

-- Function to update course average rating
CREATE OR REPLACE FUNCTION update_course_rating()
RETURNS TRIGGER AS $$
DECLARE
  v_course_id UUID;
  v_avg_rating DECIMAL(3,2);
  v_review_count INT;
BEGIN
  v_course_id := COALESCE(NEW.course_id, OLD.course_id);
  
  SELECT 
    AVG(rating)::DECIMAL(3,2),
    COUNT(*)
  INTO v_avg_rating, v_review_count
  FROM course_reviews
  WHERE course_id = v_course_id AND is_approved = true;
  
  -- Update course table (if you add rating columns)
  -- UPDATE courses SET average_rating = v_avg_rating, review_count = v_review_count WHERE id = v_course_id;
  
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER after_review_change
  AFTER INSERT OR UPDATE OR DELETE ON course_reviews
  FOR EACH ROW
  EXECUTE FUNCTION update_course_rating();

-- Add rating columns to courses table (optional enhancement)
ALTER TABLE courses ADD COLUMN IF NOT EXISTS average_rating DECIMAL(3,2) DEFAULT 0;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS review_count INT DEFAULT 0;

COMMENT ON TABLE course_reviews IS 'Course reviews and ratings by students';
COMMENT ON TABLE review_votes IS 'Helpful/not helpful votes for reviews';
