-- Certificates schema

CREATE TABLE IF NOT EXISTS certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- User and Course
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  
  -- Certificate Details
  certificate_number VARCHAR(50) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  
  -- Completion Info
  completion_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  score DECIMAL(5,2), -- Final score if applicable
  grade VARCHAR(10), -- A, B, C, etc.
  
  -- Certificate Metadata
  issued_by UUID REFERENCES users(id), -- Admin/Instructor who issued
  template_id VARCHAR(50) DEFAULT 'default',
  
  -- PDF
  pdf_url TEXT,
  pdf_generated_at TIMESTAMP,
  
  -- Verification
  verification_code VARCHAR(100) UNIQUE NOT NULL,
  is_revoked BOOLEAN DEFAULT false,
  revoked_at TIMESTAMP,
  revoked_reason TEXT,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Certificate Templates (customizable)
CREATE TABLE IF NOT EXISTS certificate_templates (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  
  -- Template customization
  background_image_url TEXT,
  logo_url TEXT,
  border_style VARCHAR(50) DEFAULT 'classic',
  color_scheme VARCHAR(50) DEFAULT 'blue',
  
  -- Text customization
  title_text TEXT DEFAULT 'Certificate of Completion',
  body_template TEXT, -- Template with placeholders
  footer_text TEXT,
  
  -- Settings
  include_qr_code BOOLEAN DEFAULT true,
  include_signature BOOLEAN DEFAULT true,
  signature_image_url TEXT,
  
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_certificates_user ON certificates(user_id);
CREATE INDEX IF NOT EXISTS idx_certificates_course ON certificates(course_id);
CREATE INDEX IF NOT EXISTS idx_certificates_verification ON certificates(verification_code);
CREATE INDEX IF NOT EXISTS idx_certificates_number ON certificates(certificate_number);

-- Function to generate certificate number
CREATE OR REPLACE FUNCTION generate_certificate_number()
RETURNS TEXT AS $$
DECLARE
  year TEXT;
  seq INT;
BEGIN
  year := TO_CHAR(CURRENT_DATE, 'YYYY');
  SELECT COUNT(*) + 1 INTO seq FROM certificates WHERE EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM CURRENT_DATE);
  RETURN 'CERT-' || year || '-' || LPAD(seq::TEXT, 5, '0');
END;
$$ LANGUAGE plpgsql;

-- Function to generate verification code
CREATE OR REPLACE FUNCTION generate_verification_code()
RETURNS TEXT AS $$
BEGIN
  RETURN UPPER(MD5(RANDOM()::TEXT || CLOCK_TIMESTAMP()::TEXT));
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate certificate number and verification code
CREATE OR REPLACE FUNCTION set_certificate_codes()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.certificate_number IS NULL THEN
    NEW.certificate_number := generate_certificate_number();
  END IF;
  
  IF NEW.verification_code IS NULL THEN
    NEW.verification_code := generate_verification_code();
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER before_certificate_insert
  BEFORE INSERT ON certificates
  FOR EACH ROW
  EXECUTE FUNCTION set_certificate_codes();

-- Insert default template
INSERT INTO certificate_templates (id, name, description, body_template) VALUES
('default', 'Default Certificate', 'Standard certificate template', 
 'This is to certify that {{studentName}} has successfully completed the course {{courseTitle}} on {{completionDate}} with a score of {{score}}%.');

COMMENT ON TABLE certificates IS 'Course completion certificates';
COMMENT ON TABLE certificate_templates IS 'Customizable certificate templates';
