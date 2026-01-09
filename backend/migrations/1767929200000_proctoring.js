/**
 * Proctoring System Database Migration
 * Creates tables for proctoring sessions, recordings, and alerts
 */

exports.up = async function (knex) {
    // Proctoring sessions table
    await knex.schema.createTable('proctoring_sessions', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('quiz_id').references('id').inTable('quizzes').onDelete('CASCADE');
        table.uuid('user_id').references('id').inTable('users').onDelete('CASCADE');
        table.timestamp('started_at').defaultTo(knex.fn.now());
        table.timestamp('ended_at').nullable();
        table.boolean('identity_verified').defaultTo(false);
        table.text('identity_photo_url').nullable();
        table.integer('total_alerts').defaultTo(0);
        table.string('status', 50).defaultTo('active'); // active, completed, flagged, terminated
        table.jsonb('metadata').nullable(); // Additional session data
        table.timestamp('created_at').defaultTo(knex.fn.now());
        table.timestamp('updated_at').defaultTo(knex.fn.now());

        table.index(['quiz_id']);
        table.index(['user_id']);
        table.index(['status']);
    });

    // Proctoring recordings table
    await knex.schema.createTable('proctoring_recordings', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('session_id').references('id').inTable('proctoring_sessions').onDelete('CASCADE');
        table.string('recording_type', 20).notNullable(); // webcam, screen, snapshot
        table.text('file_url').notNullable();
        table.integer('duration_seconds').nullable();
        table.bigInteger('file_size_bytes').nullable();
        table.timestamp('uploaded_at').defaultTo(knex.fn.now());
        table.jsonb('metadata').nullable(); // Quality, resolution, etc.

        table.index(['session_id']);
        table.index(['recording_type']);
    });

    // Proctoring alerts table
    await knex.schema.createTable('proctoring_alerts', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('session_id').references('id').inTable('proctoring_sessions').onDelete('CASCADE');
        table.string('alert_type', 50).notNullable();
        // Alert types: multiple_faces, no_face, face_not_matching, tab_switch, app_switch, unauthorized_device
        table.string('severity', 20).defaultTo('medium'); // low, medium, high, critical
        table.timestamp('timestamp').defaultTo(knex.fn.now());
        table.text('snapshot_url').nullable();
        table.jsonb('details').nullable(); // Additional alert information
        table.boolean('reviewed').defaultTo(false);
        table.uuid('reviewed_by').nullable().references('id').inTable('users');
        table.timestamp('reviewed_at').nullable();
        table.text('review_notes').nullable();

        table.index(['session_id']);
        table.index(['alert_type']);
        table.index(['severity']);
        table.index(['reviewed']);
    });

    // Proctoring settings per quiz
    await knex.schema.createTable('proctoring_settings', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('quiz_id').unique().references('id').inTable('quizzes').onDelete('CASCADE');
        table.boolean('enabled').defaultTo(false);
        table.boolean('require_webcam').defaultTo(true);
        table.boolean('require_screen_recording').defaultTo(false);
        table.boolean('require_identity_verification').defaultTo(true);
        table.boolean('detect_multiple_faces').defaultTo(true);
        table.boolean('detect_no_face').defaultTo(true);
        table.boolean('detect_tab_switching').defaultTo(true);
        table.integer('snapshot_interval_seconds').defaultTo(30);
        table.jsonb('allowed_applications').nullable(); // List of allowed apps during exam
        table.timestamp('created_at').defaultTo(knex.fn.now());
        table.timestamp('updated_at').defaultTo(knex.fn.now());

        table.index(['quiz_id']);
    });
};

exports.down = async function (knex) {
    await knex.schema.dropTableIfExists('proctoring_settings');
    await knex.schema.dropTableIfExists('proctoring_alerts');
    await knex.schema.dropTableIfExists('proctoring_recordings');
    await knex.schema.dropTableIfExists('proctoring_sessions');
};
