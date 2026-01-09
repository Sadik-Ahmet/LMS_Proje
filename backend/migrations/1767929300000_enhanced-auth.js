/**
 * Enhanced Authentication Migration
 * Adds OAuth, 2FA, and other auth method support
 */

exports.up = async function (knex) {
    // Add OAuth and 2FA columns to users table
    await knex.schema.alterTable('users', (table) => {
        // OAuth fields
        table.string('oauth_provider', 50).nullable(); // google, microsoft, github, etc.
        table.string('oauth_id', 255).nullable(); // Provider's user ID
        table.jsonb('oauth_data').nullable(); // Additional OAuth profile data

        // 2FA fields
        table.string('totp_secret', 255).nullable(); // Base32 encoded secret for TOTP
        table.boolean('totp_enabled').defaultTo(false);
        table.text('backup_codes').nullable(); // JSON array of backup codes
        table.boolean('sms_2fa_enabled').defaultTo(false);
        table.string('phone_number', 20).nullable();
        table.string('phone_country_code', 5).nullable();

        // LDAP/AD fields
        table.boolean('ldap_user').defaultTo(false);
        table.string('ldap_dn', 500).nullable(); // Distinguished Name

        // SAML fields
        table.boolean('saml_user').defaultTo(false);
        table.string('saml_id', 255).nullable(); // SAML NameID
        table.string('saml_issuer', 500).nullable();

        // Add indexes for performance
        table.index(['oauth_provider', 'oauth_id']);
        table.index(['ldap_user']);
        table.index(['saml_user']);
    });

    // Create OAuth state tracking table (for security)
    await knex.schema.createTable('oauth_states', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.string('state', 255).unique().notNullable();
        table.string('provider', 50).notNullable();
        table.string('redirect_uri', 500).nullable();
        table.timestamp('created_at').defaultTo(knex.fn.now());
        table.timestamp('expires_at').notNullable();

        table.index(['state']);
        table.index(['expires_at']); // For cleanup
    });

    // Create 2FA attempts tracking (for rate limiting)
    await knex.schema.createTable('twofa_attempts', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('user_id').references('id').inTable('users').onDelete('CASCADE');
        table.string('attempt_type', 20).notNullable(); // totp, sms
        table.boolean('success').defaultTo(false);
        table.string('ip_address', 45).nullable();
        table.timestamp('attempted_at').defaultTo(knex.fn.now());

        table.index(['user_id', 'attempted_at']);
        table.index(['ip_address', 'attempted_at']);
    });

    // Create SAML sessions table
    await knex.schema.createTable('saml_sessions', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('user_id').references('id').inTable('users').onDelete('CASCADE');
        table.string('session_index', 255).notNullable();
        table.string('issuer', 500).notNullable();
        table.timestamp('created_at').defaultTo(knex.fn.now());
        table.timestamp('expires_at').notNullable();

        table.index(['session_index']);
        table.index(['user_id']);
    });
};

exports.down = async function (knex) {
    await knex.schema.dropTableIfExists('saml_sessions');
    await knex.schema.dropTableIfExists('twofa_attempts');
    await knex.schema.dropTableIfExists('oauth_states');

    await knex.schema.alterTable('users', (table) => {
        table.dropColumn('oauth_provider');
        table.dropColumn('oauth_id');
        table.dropColumn('oauth_data');
        table.dropColumn('totp_secret');
        table.dropColumn('totp_enabled');
        table.dropColumn('backup_codes');
        table.dropColumn('sms_2fa_enabled');
        table.dropColumn('phone_number');
        table.dropColumn('phone_country_code');
        table.dropColumn('ldap_user');
        table.dropColumn('ldap_dn');
        table.dropColumn('saml_user');
        table.dropColumn('saml_id');
        table.dropColumn('saml_issuer');
    });
};
