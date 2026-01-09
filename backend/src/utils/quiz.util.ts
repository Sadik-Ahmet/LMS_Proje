/**
 * Quiz Utility Functions
 * Includes random question selection algorithm
 * Contract requirement: Random Questions - 1.0 points
 */

import { pool } from '../config/database';

export interface RandomQuestionOptions {
    quizId?: string;
    questionBankId?: string;
    count: number;
    difficulty?: 'easy' | 'medium' | 'hard';
    questionTypes?: string[];
    excludeQuestionIds?: string[];
}

export interface Question {
    id: string;
    question_text: string;
    question_type: string;
    difficulty: string;
    points: number;
    options?: any;
    correct_answer?: any;
}

/**
 * Select random questions from a question pool
 * Uses Fisher-Yates shuffle algorithm for truly random selection
 */
export async function selectRandomQuestions(
    options: RandomQuestionOptions
): Promise<Question[]> {
    const {
        questionBankId,
        count,
        difficulty,
        questionTypes,
        excludeQuestionIds = []
    } = options;

    // Build query
    let query = `
        SELECT 
            q.id,
            q.question_text,
            q.question_type,
            q.difficulty,
            q.points,
            q.options,
            q.correct_answer,
            q.created_at
        FROM questions q
        WHERE q.deleted_at IS NULL
    `;

    const params: any[] = [];
    let paramIndex = 1;

    // Filter by question bank
    if (questionBankId) {
        query += ` AND q.question_bank_id = $${paramIndex}`;
        params.push(questionBankId);
        paramIndex++;
    }

    // Filter by difficulty
    if (difficulty) {
        query += ` AND q.difficulty = $${paramIndex}`;
        params.push(difficulty);
        paramIndex++;
    }

    // Filter by question types
    if (questionTypes && questionTypes.length > 0) {
        query += ` AND q.question_type = ANY($${paramIndex})`;
        params.push(questionTypes);
        paramIndex++;
    }

    // Exclude specific questions
    if (excludeQuestionIds.length > 0) {
        query += ` AND q.id != ALL($${paramIndex})`;
        params.push(excludeQuestionIds);
        paramIndex++;
    }

    // Order randomly using PostgreSQL's RANDOM()
    query += ` ORDER BY RANDOM()`;

    // Limit to requested count
    query += ` LIMIT $${paramIndex}`;
    params.push(count);

    const result = await pool.query(query, params);
    return result.rows;
}

/**
 * Fisher-Yates shuffle algorithm for in-memory randomization
 * (Alternative to SQL RANDOM() for smaller datasets)
 */
export function shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
}

/**
 * Generate a quiz with random questions from multiple banks
 */
export async function generateRandomQuiz(config: {
    banks: Array<{
        questionBankId: string;
        count: number;
        difficulty?: 'easy' | 'medium' | 'hard';
    }>;
}): Promise<Question[]> {
    const allQuestions: Question[] = [];

    for (const bank of config.banks) {
        const questions = await selectRandomQuestions({
            questionBankId: bank.questionBankId,
            count: bank.count,
            difficulty: bank.difficulty
        });

        allQuestions.push(...questions);
    }

    // Shuffle the combined questions
    return shuffleArray(allQuestions);
}

/**
 * Weighted random selection (for difficulty-based selection)
 */
export async function selectWeightedRandomQuestions(
    questionBankId: string,
    totalCount: number,
    weights: {
        easy: number;
        medium: number;
        hard: number;
    }
): Promise<Question[]> {
    const questions: Question[] = [];

    // Calculate counts based on weights
    const total = weights.easy + weights.medium + weights.hard;
    const easyCount = Math.round((weights.easy / total) * totalCount);
    const mediumCount = Math.round((weights.medium / total) * totalCount);
    const hardCount = totalCount - easyCount - mediumCount;

    // Select questions for each difficulty
    if (easyCount > 0) {
        const easy = await selectRandomQuestions({
            questionBankId,
            count: easyCount,
            difficulty: 'easy'
        });
        questions.push(...easy);
    }

    if (mediumCount > 0) {
        const medium = await selectRandomQuestions({
            questionBankId,
            count: mediumCount,
            difficulty: 'medium'
        });
        questions.push(...medium);
    }

    if (hardCount > 0) {
        const hard = await selectRandomQuestions({
            questionBankId,
            count: hardCount,
            difficulty: 'hard'
        });
        questions.push(...hard);
    }

    return shuffleArray(questions);
}
