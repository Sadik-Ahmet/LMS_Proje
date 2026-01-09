/**
 * OMR (Optical Mark Recognition) Tables Migration
 * Creates omr_templates and omr_scans tables for the optical scanner feature
 */

exports.up = async (pgm) => {
    // OMR Form Templates table
    pgm.createTable('omr_templates', {
        id: {
            type: 'uuid',
            primaryKey: true,
            default: pgm.func('gen_random_uuid()'),
        },
        name: {
            type: 'varchar(255)',
            notNull: true,
        },
        description: {
            type: 'text',
        },
        total_questions: {
            type: 'integer',
            notNull: true,
        },
        answers_per_question: {
            type: 'integer',
            notNull: true,
            default: 5, // A, B, C, D, E
        },
        template_config: {
            type: 'jsonb',
            notNull: true,
            comment: 'Layout configuration (bubble positions, grid size, etc.)',
        },
        created_by: {
            type: 'uuid',
            references: 'users',
            onDelete: 'SET NULL',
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

    // OMR Scan Results table
    pgm.createTable('omr_scans', {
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
        template_id: {
            type: 'uuid',
            references: 'omr_templates',
            onDelete: 'SET NULL',
        },
        quiz_id: {
            type: 'uuid',
            references: 'quizzes',
            onDelete: 'SET NULL',
        },
        // Image data
        original_image_url: {
            type: 'text',
            notNull: true,
        },
        processed_image_url: {
            type: 'text',
        },
        // Detection results
        detected_answers: {
            type: 'jsonb',
            notNull: true,
            default: '{}',
            comment: 'JSON object mapping question number to selected answer',
        },
        confidence_scores: {
            type: 'jsonb',
            default: '{}',
            comment: 'JSON object mapping question number to detection confidence (0-1)',
        },
        // Metadata
        scan_status: {
            type: 'varchar(50)',
            default: 'pending',
            comment: 'pending, validated, submitted, failed',
        },
        validation_overrides: {
            type: 'jsonb',
            default: '{}',
            comment: 'User manual corrections to auto-detected answers',
        },
        processing_time_ms: {
            type: 'integer',
        },
        error_message: {
            type: 'text',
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

    // Create indexes
    pgm.createIndex('omr_scans', 'user_id');
    pgm.createIndex('omr_scans', 'quiz_id');
    pgm.createIndex('omr_scans', 'scan_status');
    pgm.createIndex('omr_scans', ['created_at'], { method: 'btree', order: 'DESC' });
    pgm.createIndex('omr_templates', 'created_by');

    // Insert default template
    pgm.sql(`
    INSERT INTO omr_templates (name, description, total_questions, answers_per_question, template_config)
    VALUES (
      'Standard 20 Question Form',
      'Default OMR template with 20 questions and 5 answer choices (A-E)',
      20,
      5,
      '{"grid": {"rows": 20, "cols": 5, "startX": 100, "startY": 200, "bubbleSize": 40, "spacing": 20}, "labels": ["A", "B", "C", "D", "E"]}'::jsonb
    )
  `);
};

exports.down = async (pgm) => {
    pgm.dropTable('omr_scans', { ifExists: true, cascade: true });
    pgm.dropTable('omr_templates', { ifExists: true, cascade: true });
};
