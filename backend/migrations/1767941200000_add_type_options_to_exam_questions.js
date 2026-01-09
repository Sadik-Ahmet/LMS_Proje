exports.up = async function (knex) {
    const hasType = await knex.schema.hasColumn('exam_questions', 'question_type');
    if (!hasType) {
        await knex.schema.alterTable('exam_questions', (table) => {
            table.string('question_type', 50).defaultTo('multiple_choice');
            table.jsonb('options').nullable(); // Array of strings or objects
        });
    }
};

exports.down = async function (knex) {
    const hasType = await knex.schema.hasColumn('exam_questions', 'question_type');
    if (hasType) {
        await knex.schema.alterTable('exam_questions', (table) => {
            table.dropColumn('question_type');
            table.dropColumn('options');
        });
    }
};
