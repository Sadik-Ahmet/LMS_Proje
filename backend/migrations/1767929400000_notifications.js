/**
 * Push Notifications Database Migration
 * Device tokens and notification history
 */

exports.up = async function (knex) {
    // Device tokens table
    await knex.schema.createTable('device_tokens', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('user_id').references('id').inTable('users').onDelete('CASCADE');
        table.text('token').notNullable();
        table.string('platform', 10).notNullable(); // ios, android
        table.string('device_name', 255).nullable();
        table.string('app_version', 50).nullable();
        table.timestamp('created_at').defaultTo(knex.fn.now());
        table.timestamp('last_used_at').defaultTo(knex.fn.now());
        table.boolean('active').defaultTo(true);

        table.unique(['user_id', 'token']);
        table.index(['user_id']);
        table.index(['platform']);
    });

    // Notifications table
    await knex.schema.createTable('notifications', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('user_id').references('id').inTable('users').onDelete('CASCADE');
        table.string('title', 255).notNullable();
        table.text('body').notNullable();
        table.string('type', 50).nullable(); // course_update, exam_reminder, grade_posted, etc.
        table.jsonb('data').nullable(); // Additional payload
        table.timestamp('sent_at').defaultTo(knex.fn.now());
        table.timestamp('read_at').nullable();
        table.boolean('delivered').defaultTo(false);
        table.jsonb('delivery_info').nullable(); // FCM/APNS response

        table.index(['user_id', 'sent_at']);
        table.index(['type']);
        table.index(['read_at']);
    });

    // Notification preferences
    await knex.schema.createTable('notification_preferences', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('user_id').unique().references('id').inTable('users').onDelete('CASCADE');
        table.boolean('course_updates').defaultTo(true);
        table.boolean('exam_reminders').defaultTo(true);
        table.boolean('grade_notifications').defaultTo(true);
        table.boolean('discussion_replies').defaultTo(true);
        table.boolean('announcements').defaultTo(true);
        table.boolean('email_notifications').defaultTo(true);
        table.timestamp('created_at').defaultTo(knex.fn.now());
        table.timestamp('updated_at').defaultTo(knex.fn.now());
    });
};

exports.down = async function (knex) {
    await knex.schema.dropTableIfExists('notification_preferences');
    await knex.schema.dropTableIfExists('notifications');
    await knex.schema.dropTableIfExists('device_tokens');
};
