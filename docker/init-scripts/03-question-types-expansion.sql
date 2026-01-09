-- Add new question types to quizzes schema
-- Expanding from 3 types (multiple_choice, true_false, short_answer) to 15+ types

-- Update question_type enum
ALTER TABLE questions 
DROP CONSTRAINT IF EXISTS questions_question_type_check;

ALTER TABLE questions
ADD CONSTRAINT questions_question_type_check 
CHECK (question_type IN (
  'multiple_choice',      -- Single selection
  'multiple_selection',   -- Multiple selections
  'true_false',          -- Boolean
  'short_answer',        -- Text input
  'essay',               -- Long text
  'matching',            -- Match pairs
  'ordering',            -- Sequence items
  'fill_in_blank',       -- Complete sentence
  'file_upload',         -- Upload document
  'calculated',          -- Math formula
  'hotspot',             -- Click on image
  'code_execution',      -- Programming
  'drag_drop',           -- Drag and drop
  'rating_scale',        -- Likert scale
  'matrix'               -- Grid question
));

-- Add metadata column for complex question types
ALTER TABLE questions
ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}';

-- Example metadata structures for different types:
-- matching: { "pairs": [{"left": "A", "right": "1"}, ...] }
-- ordering: { "items": ["First", "Second", ...], "correct_order": [0,1,2] }
-- fill_in_blank: { "template": "The ___ is blue", "blanks": ["sky"] }
-- calculated: { "formula": "x + y", "variables": {"x": [1,5], "y": [2,8]} }
-- hotspot: { "image_url": "...", "hotspots": [{"x": 100, "y": 200, "radius": 20}] }
-- code_execution: { "language": "python", "test_cases": [...] }
-- drag_drop: { "draggables": [...], "dropzones": [...] }

-- Update answer_options to support complex types
ALTER TABLE answer_options
ADD COLUMN IF NOT EXISTS option_metadata JSONB DEFAULT '{}';

-- Add file_url for file upload questions
ALTER TABLE quiz_answers
ADD COLUMN IF NOT EXISTS file_url TEXT,
ADD COLUMN IF NOT EXISTS code_submission TEXT,
ADD COLUMN IF NOT EXISTS answer_metadata JSONB DEFAULT '{}';

-- Create index for faster metadata queries
CREATE INDEX IF NOT EXISTS idx_questions_metadata ON questions USING GIN (metadata);
CREATE INDEX IF NOT EXISTS idx_questions_type ON questions(question_type);

COMMENT ON COLUMN questions.metadata IS 'Stores type-specific configuration (pairs, formulas, images, etc.)';
COMMENT ON COLUMN quiz_answers.answer_metadata IS 'Stores complex answer data (drag positions, code output, etc.)';
