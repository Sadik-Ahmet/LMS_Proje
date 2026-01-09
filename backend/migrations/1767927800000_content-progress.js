/**
 * Content Progress Migration
 * Tracks user progress through course content (videos, PDFs, quizzes)
 */

exports.up = async (pgm) => {
    // Create content_progress table
    pgm.createTable('content_progress', {
        id: {
            type: 'uuid',
            primaryKey: true,
            default: pgm.func('gen_random_uuid()'),
        },
        user_id: {
            type: 'uuid',
            notNull: true,
            references: 'users',
            onDelete: 'CASCADE',
        },
        course_id: {
            type: 'uuid',
            notNull: true,
            references: 'courses',
            onDelete: 'CASCADE',
        },
        module_id: {
            type: 'uuid',
            references: 'modules',
            onDelete: 'CASCADE',
        },
        content_type: {
            type: 'varchar(50)',
            notNull: true,
            comment: 'video, pdf, quiz, assignment, scorm',
        },
        content_id: {
            type: 'uuid',
            notNull: true,
        },
        progress_data: {
            type: 'jsonb',
            notNull: true,
            default: '{}',
            comment: 'Flexible storage for content-specific progress',
        },
        status: {
            type: 'varchar(50)',
            default: 'in_progress',
            comment: 'not_started, in_progress, completed',
        },
        completion_percentage: {
            type: 'decimal(5,2)',
            default: 0.00,
        },
        completed_at: {
            type: 'timestamp',
        },
        first_accessed_at: {
            type: 'timestamp',
            notNull: true,
            default: pgm.func('CURRENT_TIMESTAMP'),
        },
        last_accessed_at: {
            type: 'timestamp',
            notNull: true,
            default: pgm.func('CURRENT_TIMESTAMP'),
        },
        created_at: {
            type: 'timestamp',
            notNull: true,
            default: pgm.func('CURRENT_TIMESTAMP'),
        },
        updated_at: {
            type: 'timestamp',
            notNull: true,
            default: pgm.func('CURRENT_TIMESTAMP'),
        },
    });

    // Unique constraint
    pgm.addConstraint('content_progress', 'unique_user_content', {
        unique: ['user_id', 'content_type', 'content_id'],
    });

    // Indexes
    pgm.createIndex('content_progress', 'user_id');
    pgm.createIndex('content_progress', 'course_id');
    pgm.createIndex('content_progress', 'module_id');
    pgm.createIndex('content_progress', 'status');
    pgm.createIndex('content_progress', ['content_type', 'content_id']);

    // Auto-update timestamp and status trigger
    pgm.sql(`
    CREATE OR REPLACE FUNCTION update_content_progress_timestamp()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = CURRENT_TIMESTAMP;
      NEW.last_accessed_at = CURRENT_TIMESTAMP;
      
      -- Auto-complete when percentage >= 90
      IF NEW.completion_percentage >= 90 AND (OLD.status IS NULL OR OLD.status != 'completed') THEN
        NEW.status = 'completed';
        IF NEW.completed_at IS NULL THEN
          NEW.completed_at = CURRENT_TIMESTAMP;
        END IF;
      END IF;
      
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

    CREATE TRIGGER trigger_update_content_progress_timestamp
      BEFORE UPDATE ON content_progress
      FOR EACH ROW
      EXECUTE FUNCTION update_content_progress_timestamp();
  `);
};

exports.down = async (pgm) => {
    pgm.sql('DROP TRIGGER IF EXISTS trigger_update_content_progress_timestamp ON content_progress');
    pgm.sql('DROP FUNCTION IF EXISTS update_content_progress_timestamp');
    pgm.dropTable('content_progress', { ifExists: true, cascade: true });
};
