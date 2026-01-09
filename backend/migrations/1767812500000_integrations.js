/* eslint-disable camelcase */

exports.shorthands = undefined;

exports.up = pgm => {
    // 1. Integration Settings (API Keys, etc.)
    pgm.createTable('integration_settings', {
        id: 'id',
        provider: { type: 'varchar(50)', notNull: true, unique: true }, // 'zoom', 'bbb', 'scorm'
        settings: { type: 'jsonb', notNull: true }, // { apiKey, apiSecret, meetingUrl, etc. }
        is_active: { type: 'boolean', default: false },
        updated_at: { type: 'timestamp', default: pgm.func('current_timestamp') },
    });

    // 2. Virtual Classrooms (Meetings)
    pgm.createTable('virtual_classrooms', {
        id: 'id',
        course_id: { type: 'integer', references: 'courses(id)', onDelete: 'CASCADE' },
        provider: { type: 'varchar(50)', notNull: true }, // zoom, bbb
        meeting_id: { type: 'varchar(255)', notNull: true },
        title: { type: 'varchar(255)', notNull: true },
        start_time: { type: 'timestamp' },
        duration_minutes: { type: 'integer' },
        join_url: { type: 'text' },
        moderator_url: { type: 'text' }, // For instructor
        recordings_url: { type: 'text' },
        created_at: { type: 'timestamp', default: pgm.func('current_timestamp') },
    });
};

exports.down = pgm => {
    pgm.dropTable('virtual_classrooms');
    pgm.dropTable('integration_settings');
};
