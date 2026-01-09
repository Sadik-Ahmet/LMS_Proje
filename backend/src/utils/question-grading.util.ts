import { Pool } from 'pg';

/**
 * Question Type Grading System
 * Supports 15+ question types with automatic and manual grading
 */

export interface Answer {
    questionId: string;
    questionType: string;
    selectedOptionId?: string;
    selectedOptionIds?: string[]; // For multiple selection
    answerText?: string;
    fileUrl?: string;
    codeSubmission?: string;
    answerMetadata?: any; // For complex types (drag-drop positions, etc.)
}

export interface GradingResult {
    isCorrect: boolean;
    pointsEarned: number;
    feedback?: string;
    requiresManualGrading: boolean;
}

/**
 * Grade a single answer based on question type
 */
export async function gradeAnswer(
    answer: Answer,
    questionData: any,
    pool: Pool
): Promise<GradingResult> {

    switch (answer.questionType) {
        case 'multiple_choice':
        case 'true_false':
            return gradeMultipleChoice(answer, questionData);

        case 'multiple_selection':
            return gradeMultipleSelection(answer, questionData);

        case 'short_answer':
            return gradeShortAnswer(answer, questionData);

        case 'matching':
            return gradeMatching(answer, questionData);

        case 'ordering':
            return gradeOrdering(answer, questionData);

        case 'fill_in_blank':
            return gradeFillInBlank(answer, questionData);

        case 'calculated':
            return gradeCalculated(answer, questionData);

        case 'hotspot':
            return gradeHotspot(answer, questionData);

        case 'drag_drop':
            return gradeDragDrop(answer, questionData);

        case 'code_execution':
            return await gradeCodeExecution(answer, questionData, pool);

        case 'essay':
        case 'file_upload':
            return requireManualGrading(questionData);

        case 'rating_scale':
        case 'matrix':
            return gradeRatingOrMatrix(answer, questionData);

        default:
            return {
                isCorrect: false,
                pointsEarned: 0,
                requiresManualGrading: true,
                feedback: 'Unknown question type',
            };
    }
}

/**
 * Grade multiple choice / true-false
 */
function gradeMultipleChoice(answer: Answer, questionData: any): GradingResult {
    const correctOption = questionData.options.find((opt: any) => opt.is_correct);
    const isCorrect = answer.selectedOptionId === correctOption?.id;

    return {
        isCorrect,
        pointsEarned: isCorrect ? questionData.points : 0,
        requiresManualGrading: false,
    };
}

/**
 * Grade multiple selection (all correct answers must be selected)
 */
function gradeMultipleSelection(answer: Answer, questionData: any): GradingResult {
    const correctOptionIds = questionData.options
        .filter((opt: any) => opt.is_correct)
        .map((opt: any) => opt.id)
        .sort();

    const selectedIds = (answer.selectedOptionIds || []).sort();

    const isCorrect = JSON.stringify(correctOptionIds) === JSON.stringify(selectedIds);

    return {
        isCorrect,
        pointsEarned: isCorrect ? questionData.points : 0,
        requiresManualGrading: false,
    };
}

/**
 * Grade short answer (exact match or keyword matching)
 */
function gradeShortAnswer(answer: Answer, questionData: any): GradingResult {
    const correctAnswers = questionData.metadata?.acceptedAnswers || [];
    const studentAnswer = (answer.answerText || '').trim().toLowerCase();

    // Check exact match or keyword presence
    const isCorrect = correctAnswers.some((correct: string) =>
        studentAnswer === correct.toLowerCase()
    );

    return {
        isCorrect,
        pointsEarned: isCorrect ? questionData.points : 0,
        requiresManualGrading: !isCorrect, // Manual review if not exact match
        feedback: isCorrect ? 'Correct!' : 'Review needed',
    };
}

/**
 * Grade matching pairs
 */
function gradeMatching(answer: Answer, questionData: any): GradingResult {
    const correctPairs = questionData.metadata?.pairs || [];
    const studentPairs = answer.answerMetadata?.pairs || [];

    let correctCount = 0;

    for (const correctPair of correctPairs) {
        const studentPair = studentPairs.find(
            (sp: any) => sp.left === correctPair.left
        );
        if (studentPair && studentPair.right === correctPair.right) {
            correctCount++;
        }
    }

    const percentage = correctPairs.length > 0 ? correctCount / correctPairs.length : 0;
    const isCorrect = percentage === 1;

    return {
        isCorrect,
        pointsEarned: questionData.points * percentage,
        requiresManualGrading: false,
        feedback: `${correctCount}/${correctPairs.length} correct pairs`,
    };
}

/**
 * Grade ordering/sequencing
 */
function gradeOrdering(answer: Answer, questionData: any): GradingResult {
    const correctOrder = questionData.metadata?.correctOrder || [];
    const studentOrder = answer.answerMetadata?.order || [];

    const isCorrect = JSON.stringify(correctOrder) === JSON.stringify(studentOrder);

    return {
        isCorrect,
        pointsEarned: isCorrect ? questionData.points : 0,
        requiresManualGrading: false,
    };
}

/**
 * Grade fill in the blank
 */
function gradeFillInBlank(answer: Answer, questionData: any): GradingResult {
    const correctBlanks = questionData.metadata?.blanks || [];
    const studentBlanks = answer.answerMetadata?.blanks || [];

    let correctCount = 0;

    for (let i = 0; i < correctBlanks.length; i++) {
        if (studentBlanks[i]?.toLowerCase().trim() === correctBlanks[i].toLowerCase().trim()) {
            correctCount++;
        }
    }

    const percentage = correctBlanks.length > 0 ? correctCount / correctBlanks.length : 0;

    return {
        isCorrect: percentage === 1,
        pointsEarned: questionData.points * percentage,
        requiresManualGrading: false,
    };
}

/**
 * Grade calculated question (math formula)
 */
function gradeCalculated(answer: Answer, questionData: any): GradingResult {
    const correctAnswer = questionData.metadata?.correctAnswer;
    const studentAnswer = parseFloat(answer.answerText || '0');
    const tolerance = questionData.metadata?.tolerance || 0.01;

    const isCorrect = Math.abs(studentAnswer - correctAnswer) <= tolerance;

    return {
        isCorrect,
        pointsEarned: isCorrect ? questionData.points : 0,
        requiresManualGrading: false,
    };
}

/**
 * Grade hotspot (click on image)
 */
function gradeHotspot(answer: Answer, questionData: any): GradingResult {
    const hotspots = questionData.metadata?.hotspots || [];
    const clickPosition = answer.answerMetadata?.clickPosition || { x: 0, y: 0 };

    // Check if click is within any hotspot radius
    const isCorrect = hotspots.some((hotspot: any) => {
        const distance = Math.sqrt(
            Math.pow(clickPosition.x - hotspot.x, 2) +
            Math.pow(clickPosition.y - hotspot.y, 2)
        );
        return distance <= hotspot.radius;
    });

    return {
        isCorrect,
        pointsEarned: isCorrect ? questionData.points : 0,
        requiresManualGrading: false,
    };
}

/**
 * Grade drag and drop
 */
function gradeDragDrop(answer: Answer, questionData: any): GradingResult {
    const correctPlacements = questionData.metadata?.correctPlacements || {};
    const studentPlacements = answer.answerMetadata?.placements || {};

    let correctCount = 0;
    const totalItems = Object.keys(correctPlacements).length;

    for (const [itemId, correctZone] of Object.entries(correctPlacements)) {
        if (studentPlacements[itemId] === correctZone) {
            correctCount++;
        }
    }

    const percentage = totalItems > 0 ? correctCount / totalItems : 0;

    return {
        isCorrect: percentage === 1,
        pointsEarned: questionData.points * percentage,
        requiresManualGrading: false,
    };
}

/**
 * Grade code execution (requires code runner)
 */
async function gradeCodeExecution(
    answer: Answer,
    questionData: any,
    pool: Pool
): Promise<GradingResult> {
    // This would require a sandboxed code execution environment
    // For now, mark for manual grading

    const testCases = questionData.metadata?.testCases || [];

    // TODO: Implement actual code execution with Docker/sandbox
    // For each test case:
    // 1. Run student code with input
    // 2. Compare output with expected
    // 3. Check time/memory limits

    return {
        isCorrect: false,
        pointsEarned: 0,
        requiresManualGrading: true,
        feedback: 'Code submitted for review',
    };
}

/**
 * Require manual grading for essay/file upload
 */
function requireManualGrading(questionData: any): GradingResult {
    return {
        isCorrect: false,
        pointsEarned: 0,
        requiresManualGrading: true,
        feedback: 'Awaiting instructor review',
    };
}

/**
 * Grade rating scale or matrix question
 */
function gradeRatingOrMatrix(answer: Answer, questionData: any): GradingResult {
    // Rating scales typically don't have "correct" answers
    // Just record the response
    return {
        isCorrect: true,
        pointsEarned: questionData.points, // Full points for completing
        requiresManualGrading: false,
        feedback: 'Response recorded',
    };
}
