-- SCORM Content Schema

-- SCORM packages
CREATE TABLE IF NOT EXISTS scorm_packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Course association
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  module_id UUID REFERENCES course_modules(id) ON DELETE SET NULL,
  
  -- Package details
  title VARCHAR(300) NOT NULL,
  description TEXT,
  version VARCHAR(20) DEFAULT '1.2', -- SCORM version (1.2, 2004)
  identifier VARCHAR(200) UNIQUE NOT NULL, -- SCORM manifest identifier
  
  -- Storage
  package_url TEXT NOT NULL, -- ZIP file location
  launch_url TEXT NOT NULL, -- Entry point (index.html)
  manifest_url TEXT, -- imsmanifest.xml location
  
  -- Metadata
  author VARCHAR(200),
  organization VARCHAR(200),
  duration_minutes INT,
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP
);

-- SCORM user tracking (cmi data)
CREATE TABLE IF NOT EXISTS scorm_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- References
  package_id UUID NOT NULL REFERENCES scorm_packages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- SCORM CMI data
  cmi_core_lesson_status VARCHAR(50) DEFAULT 'not attempted', -- incomplete, completed, passed, failed, browsed
  cmi_core_score_raw DECIMAL(5,2),
  cmi_core_score_min DECIMAL(5,2),
  cmi_core_score_max DECIMAL(5,2),
  cmi_core_score_scaled DECIMAL(5,4), -- For SCORM 2004
  
  -- Time tracking
  cmi_core_total_time VARCHAR(50), -- HH:MM:SS
  cmi_core_session_time VARCHAR(50), -- Current session time
  
  -- Location
  cmi_core_lesson_location VARCHAR(500), -- Bookmark
  cmi_suspend_data TEXT, -- Suspend data (can be large)
  
  -- Completion
  cmi_completion_status VARCHAR(50), -- SCORM 2004
  cmi_success_status VARCHAR(50), -- SCORM 2004
  
  -- Interactions (simplified - for detailed tracking would need separate table)
  interactions_count INT DEFAULT 0,
  
  -- Full CMI data (JSON storage for flexibility)
  cmi_data JSONB DEFAULT '{}',
  
  -- Attempt tracking
  attempt_number INT DEFAULT 1,
  first_access TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_access TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE(package_id, user_id, attempt_number)
);

-- SCORM interactions (optional - for detailed tracking)
CREATE TABLE IF NOT EXISTS scorm_interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tracking_id UUID NOT NULL REFERENCES scorm_tracking(id) ON DELETE CASCADE,
  
  interaction_id VARCHAR(200) NOT NULL,
  interaction_type VARCHAR(50), -- true-false, choice, fill-in, etc.
  
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Response
  learner_response TEXT,
  correct_response TEXT,
  result VARCHAR(50), -- correct, incorrect, neutral
  
  -- Weight and latency
  weighting DECIMAL(5,2),
  latency VARCHAR(50), -- Time spent
  
  description TEXT,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_scorm_packages_course ON scorm_packages(course_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_scorm_packages_module ON scorm_packages(module_id);
CREATE INDEX IF NOT EXISTS idx_scorm_tracking_package_user ON scorm_tracking(package_id, user_id);
CREATE INDEX IF NOT EXISTS idx_scorm_tracking_user ON scorm_tracking(user_id);
CREATE INDEX IF NOT EXISTS idx_scorm_interactions_tracking ON scorm_interactions(tracking_id);

-- Function to update module progress when SCORM completes
CREATE OR REPLACE FUNCTION update_module_progress_on_scorm_complete()
RETURNS TRIGGER AS $$
BEGIN
  -- If lesson status is completed or passed
  IF NEW.cmi_core_lesson_status IN ('completed', 'passed') THEN
    -- Update module progress
    IF EXISTS (SELECT 1 FROM scorm_packages WHERE id = NEW.package_id AND module_id IS NOT NULL) THEN
      UPDATE module_progress
      SET completed = true, completed_at = CURRENT_TIMESTAMP
      WHERE module_id = (SELECT module_id FROM scorm_packages WHERE id = NEW.package_id)
        AND user_id = NEW.user_id;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER scorm_completion_trigger
  AFTER UPDATE ON scorm_tracking
  FOR EACH ROW
  WHEN (OLD.cmi_core_lesson_status IS DISTINCT FROM NEW.cmi_core_lesson_status)
  EXECUTE FUNCTION update_module_progress_on_scorm_complete();

COMMENT ON TABLE scorm_packages IS 'SCORM content packages';
COMMENT ON TABLE scorm_tracking IS 'SCORM user progress and CMI data';
COMMENT ON TABLE scorm_interactions IS 'Detailed SCORM interaction tracking';
