/* eslint-disable camelcase */

exports.shorthands = undefined;

exports.up = pgm => {
    // 1. Rubrics
    pgm.createTable('rubrics', {
        id: 'id',
        title: { type: 'varchar(255)', notNull: true },
        description: { type: 'text' },
        instructor_id: { type: 'integer', references: 'users(id)', onDelete: 'CASCADE' },
        created_at: { type: 'timestamp', default: pgm.func('current_timestamp') },
    });

    // 2. Rubric Criteria
    pgm.createTable('rubric_criteria', {
        id: 'id',
        rubric_id: { type: 'integer', references: 'rubrics(id)', onDelete: 'CASCADE' },
        title: { type: 'varchar(255)', notNull: true },
        description: { type: 'text' },
        weight: { type: 'double precision', default: 1.0 },
        order_index: { type: 'integer', default: 0 },
    });

    // 3. Rubric Levels
    pgm.createTable('rubric_levels', {
        id: 'id',
        criterion_id: { type: 'integer', references: 'rubric_criteria(id)', onDelete: 'CASCADE' },
        title: { type: 'varchar(100)' },
        description: { type: 'text' },
        points: { type: 'double precision', notNull: true },
        order_index: { type: 'integer', default: 0 },
    });

    // 4. Rubric Grading (Student Scores)
    pgm.createTable('rubric_grades', {
        id: 'id',
        rubric_id: { type: 'integer', references: 'rubrics(id)', onDelete: 'SET NULL' },
        student_id: { type: 'integer', references: 'users(id)', onDelete: 'CASCADE' },
        entity_type: { type: 'varchar(50)', notNull: true }, // 'assignment', 'exam_essay'
        entity_id: { type: 'integer', notNull: true },
        total_score: { type: 'double precision' },
        feedback: { type: 'text' },
        graded_by: { type: 'integer', references: 'users(id)' },
        created_at: { type: 'timestamp', default: pgm.func('current_timestamp') },
    });

    pgm.createTable('rubric_grade_details', {
        grade_id: { type: 'integer', references: 'rubric_grades(id)', onDelete: 'CASCADE' },
        criterion_id: { type: 'integer', references: 'rubric_criteria(id)', onDelete: 'SET NULL' },
        level_id: { type: 'integer', references: 'rubric_levels(id)', onDelete: 'SET NULL' },
        points_awarded: { type: 'double precision' },
    });
};

exports.down = pgm => {
    pgm.dropTable('rubric_grade_details');
    pgm.dropTable('rubric_grades');
    pgm.dropTable('rubric_levels');
    pgm.dropTable('rubric_criteria');
    pgm.dropTable('rubrics');
};
