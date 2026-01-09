/**
 * Extended Question Types Migration
 * Adds support for advanced question types
 */

exports.up = async function (knex) {
    // Add question type column if it doesn't exist
    const hasQuestionType = await knex.schema.hasColumn('exam_questions', 'question_type');

    if (!hasQuestionType) {
        await knex.schema.alterTable('exam_questions', (table) => {
            table.string('question_type', 50).defaultTo('multiple_choice');
            table.jsonb('type_config').nullable(); // Type-specific configuration
            table.jsonb('correct_answer_data').nullable(); // Complex answer data
        });
    }

    // Question types supported:
    // - multiple_choice (existing)
    // - ordering: Drag items into correct sequence
    // - short_answer: Text input with keyword matching
    // - long_answer: Essay with manual grading
    // - file_upload: Submit files
    // - calculation: Math formula evaluation
    // - hotspot: Click coordinates on image
    // - code_execution: Run code with test cases

    // Ordering question answers table
    await knex.schema.createTable('ordering_question_items', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.integer('question_id').references('id').inTable('exam_questions').onDelete('CASCADE'); // Fixed: Integer FK
        table.text('item_text').notNullable();
        table.integer('correct_order').notNullable(); // 1, 2, 3, etc.
        table.timestamp('created_at').defaultTo(knex.fn.now());

        table.index(['question_id']);
    });

    // Short answer keywords table
    await knex.schema.createTable('short_answer_keywords', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.integer('question_id').references('id').inTable('exam_questions').onDelete('CASCADE'); // Fixed: Integer FK
        table.string('keyword', 255).notNullable();
        table.decimal('weight', 5, 2).defaultTo(1.0); // Importance of this keyword
        table.boolean('case_sensitive').defaultTo(false);

        table.index(['question_id']);
    });

    // File upload submissions table
    await knex.schema.createTable('file_upload_submissions', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.integer('attempt_id').references('id').inTable('exam_attempts').onDelete('CASCADE');
        table.integer('question_id').references('id').inTable('exam_questions').onDelete('CASCADE'); // Fixed: Integer FK
        table.text('file_url').notNullable();
        table.string('file_name', 255).notNullable();
        table.string('file_type', 100).notNullable();
        table.bigInteger('file_size_bytes').nullable();
        table.timestamp('uploaded_at').defaultTo(knex.fn.now());

        table.index(['attempt_id']);
        table.index(['question_id']);
    });

    // Code execution test cases
    await knex.schema.createTable('code_question_test_cases', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.integer('question_id').references('id').inTable('exam_questions').onDelete('CASCADE'); // Fixed: Integer FK
        table.text('input').notNullable();
        table.text('expected_output').notNullable();
        table.boolean('is_hidden').defaultTo(false); // Hidden test cases for validation
        table.decimal('weight', 5, 2).defaultTo(1.0);
        table.integer('time_limit_ms').defaultTo(5000);
        table.integer('memory_limit_mb').defaultTo(128);

        table.index(['question_id']);
    });

    // Hotspot coordinates
    await knex.schema.createTable('hotspot_question_areas', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.integer('question_id').references('id').inTable('exam_questions').onDelete('CASCADE'); // Fixed: Integer FK
        table.text('image_url').notNullable();
        table.jsonb('correct_areas').notNullable(); // Array of {x, y, width, height} or {x, y, radius}
        table.integer('tolerance_pixels').defaultTo(10);

        table.index(['question_id']);
    });

    // Calculation question formulas
    await knex.schema.createTable('calculation_question_formulas', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.integer('question_id').references('id').inTable('exam_questions').onDelete('CASCADE'); // Fixed: Integer FK
        table.text('formula').notNullable(); // e.g., "x^2 + 2*y - z"
        table.jsonb('variables').notNullable(); // {x: {min: 1, max: 10}, y: ...}
        table.decimal('tolerance', 10, 4).defaultTo(0.01); // Acceptable error margin
        table.integer('decimal_places').defaultTo(2);

        table.index(['question_id']);
    });
};

exports.down = async function (knex) {
    await knex.schema.dropTableIfExists('calculation_question_formulas');
    await knex.schema.dropTableIfExists('hotspot_question_areas');
    await knex.schema.dropTableIfExists('code_question_test_cases');
    await knex.schema.dropTableIfExists('file_upload_submissions');
    await knex.schema.dropTableIfExists('short_answer_keywords');
    await knex.schema.dropTableIfExists('ordering_question_items');

    const hasQuestionType = await knex.schema.hasColumn('quiz_questions', 'question_type');
    if (hasQuestionType) {
        await knex.schema.alterTable('quiz_questions', (table) => {
            table.dropColumn('question_type');
            table.dropColumn('type_config');
            table.dropColumn('correct_answer_data');
        });
    }
};
