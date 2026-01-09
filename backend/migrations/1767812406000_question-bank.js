/* eslint-disable camelcase */

exports.shorthands = undefined;

exports.up = pgm => {
    // 1. Question Banks
    pgm.createTable('question_banks', {
        id: 'id',
        title: { type: 'varchar(255)', notNull: true },
        description: { type: 'text' },
        instructor_id: { type: 'integer', references: 'users(id)', onDelete: 'CASCADE' },
        created_at: { type: 'timestamp', default: pgm.func('current_timestamp') },
    });

    // 2. Question Categories
    pgm.createTable('question_categories', {
        id: 'id',
        bank_id: { type: 'integer', references: 'question_banks(id)', onDelete: 'CASCADE' },
        name: { type: 'varchar(100)', notNull: true },
        parent_id: { type: 'integer', references: 'question_categories(id)', onDelete: 'SET NULL' },
    });

    // 3. Questions
    pgm.createTable('questions', {
        id: 'id',
        bank_id: { type: 'integer', references: 'question_banks(id)', onDelete: 'CASCADE' },
        category_id: { type: 'integer', references: 'question_categories(id)', onDelete: 'SET NULL' },
        type: { type: 'varchar(50)', notNull: true }, // multiple_choice, essay, matching, etc.
        difficulty_level: { type: 'varchar(20)', default: 'medium' }, // easy, medium, hard
        text: { type: 'text', notNull: true },
        media_url: { type: 'varchar(255)' },
        points_default: { type: 'integer', default: 1 },
        created_at: { type: 'timestamp', default: pgm.func('current_timestamp') },
    });

    // 4. Question Options / Metadata
    pgm.createTable('question_options', {
        id: 'id',
        question_id: { type: 'integer', references: 'questions(id)', onDelete: 'CASCADE' },
        content: { type: 'text' }, // The option text or left-side match
        match_content: { type: 'text' }, // For matching questions (right-side)
        is_correct: { type: 'boolean', default: false },
        order_index: { type: 'integer', default: 0 },
    });

    // 5. Exam - Question Link (Many-to-Many)
    pgm.createTable('exam_questions_link', {
        exam_id: { type: 'integer', references: 'exams(id)', onDelete: 'CASCADE' },
        question_id: { type: 'integer', references: 'questions(id)', onDelete: 'CASCADE' },
        question_number: { type: 'integer' },
        points: { type: 'integer' }, // Override default points
    });

    // Composite Primary Key for link table
    pgm.addConstraint('exam_questions_link', 'exam_questions_link_pk', {
        primaryKey: ['exam_id', 'question_id']
    });
};

exports.down = pgm => {
    pgm.dropTable('exam_questions_link');
    pgm.dropTable('question_options');
    pgm.dropTable('questions');
    pgm.dropTable('question_categories');
    pgm.dropTable('question_banks');
};
