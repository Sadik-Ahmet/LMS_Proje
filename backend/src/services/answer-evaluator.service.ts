/**
 * Answer Evaluation Service
 * For automated grading of different question types
 */

interface EvaluationResult {
    isCorrect: boolean;
    score: number;
    maxScore: number;
    feedback?: string;
}

class AnswerEvaluatorService {
    /**
     * Evaluate ordering question
     * @param userOrder - Array of item IDs in user's order
     * @param correctOrder - Array of item IDs in correct order
     */
    evaluateOrdering(userOrder: string[], correctOrder: string[]): EvaluationResult {
        if (userOrder.length !== correctOrder.length) {
            return {
                isCorrect: false,
                score: 0,
                maxScore: 1,
                feedback: 'Incomplete answer',
            };
        }

        // Check if arrays match exactly
        const isCorrect = userOrder.every((id, index) => id === correctOrder[index]);

        // Partial credit based on how many items are in correct position
        const correctPositions = userOrder.filter((id, index) => id === correctOrder[index]).length;
        const score = correctPositions / correctOrder.length;

        return {
            isCorrect,
            score,
            maxScore: 1,
            feedback: isCorrect ? 'Correct order!' : `${correctPositions}/${correctOrder.length} items in correct position`,
        };
    }

    /**
     * Evaluate short answer with keyword matching
     * @param userAnswer - Student's answer
     * @param keywords - Array of {keyword, weight, caseSensitive}
     * @param minScore - Minimum score threshold (0-1)
     */
    evaluateShortAnswer(
        userAnswer: string,
        keywords: Array<{ keyword: string; weight: number; caseSensitive: boolean }>,
        minScore: number = 0.5
    ): EvaluationResult {
        const normalizedAnswer = userAnswer.trim();
        let totalWeight = 0;
        let matchedWeight = 0;

        for (const kw of keywords) {
            totalWeight += kw.weight;

            const keywordToMatch = kw.caseSensitive ? kw.keyword : kw.keyword.toLowerCase();
            const answerToCheck = kw.caseSensitive ? normalizedAnswer : normalizedAnswer.toLowerCase();

            if (answerToCheck.includes(keywordToMatch)) {
                matchedWeight += kw.weight;
            }
        }

        const score = totalWeight > 0 ? matchedWeight / totalWeight : 0;
        const isCorrect = score >= minScore;

        return {
            isCorrect,
            score,
            maxScore: 1,
            feedback: isCorrect ? 'Good answer!' : 'Missing some key points',
        };
    }

    /**
     * Evaluate calculation question
     * @param userAnswer - Student's numeric answer
     * @param correctAnswer - Correct numeric answer
     * @param tolerance - Acceptable error margin
     */
    evaluateCalculation(
        userAnswer: number,
        correctAnswer: number,
        tolerance: number = 0.01
    ): EvaluationResult {
        const difference = Math.abs(userAnswer - correctAnswer);
        const relativeError = Math.abs(difference / correctAnswer);

        const isCorrect = relativeError <= tolerance;

        return {
            isCorrect,
            score: isCorrect ? 1 : 0,
            maxScore: 1,
            feedback: isCorrect
                ? 'Correct!'
                : `Your answer: ${userAnswer}, Expected: ${correctAnswer} (±${tolerance})`,
        };
    }

    /**
     * Evaluate hotspot question (click on image)
     * @param clickX - User's click X coordinate
     * @param clickY - User's click Y coordinate
     * @param correctAreas - Array of correct areas {x, y, width, height} or {x, y, radius}
     * @param tolerancePixels - Additional tolerance in pixels
     */
    evaluateHotspot(
        clickX: number,
        clickY: number,
        correctAreas: Array<any>,
        tolerancePixels: number = 10
    ): EvaluationResult {
        for (const area of correctAreas) {
            if (area.radius !== undefined) {
                // Circular area
                const distance = Math.sqrt(
                    Math.pow(clickX - area.x, 2) + Math.pow(clickY - area.y, 2)
                );

                if (distance <= area.radius + tolerancePixels) {
                    return {
                        isCorrect: true,
                        score: 1,
                        maxScore: 1,
                        feedback: 'Correct location!',
                    };
                }
            } else {
                // Rectangular area
                const inX = clickX >= (area.x - tolerancePixels) &&
                    clickX <= (area.x + area.width + tolerancePixels);
                const inY = clickY >= (area.y - tolerancePixels) &&
                    clickY <= (area.y + area.height + tolerancePixels);

                if (inX && inY) {
                    return {
                        isCorrect: true,
                        score: 1,
                        maxScore: 1,
                        feedback: 'Correct location!',
                    };
                }
            }
        }

        return {
            isCorrect: false,
            score: 0,
            maxScore: 1,
            feedback: 'Incorrect location',
        };
    }

    /**
     * Evaluate code execution results
     * @param testResults - Array of {passed, actual, expected}
     */
    evaluateCodeExecution(
        testResults: Array<{ passed: boolean; weight?: number }>
    ): EvaluationResult {
        const totalWeight = testResults.reduce((sum, t) => sum + (t.weight || 1), 0);
        const passedWeight = testResults
            .filter(t => t.passed)
            .reduce((sum, t) => sum + (t.weight || 1), 0);

        const score = totalWeight > 0 ? passedWeight / totalWeight : 0;
        const isCorrect = score === 1;

        const passedCount = testResults.filter(t => t.passed).length;

        return {
            isCorrect,
            score,
            maxScore: 1,
            feedback: `Passed ${passedCount}/${testResults.length} test cases`,
        };
    }

    /**
     * Fuzzy string matching (Levenshtein distance)
     * @param str1 - First string
     * @param str2 - Second string
     */
    calculateSimilarity(str1: string, str2: string): number {
        const matrix: number[][] = [];

        for (let i = 0; i <= str2.length; i++) {
            matrix[i] = [i];
        }

        for (let j = 0; j <= str1.length; j++) {
            matrix[0][j] = j;
        }

        for (let i = 1; i <= str2.length; i++) {
            for (let j = 1; j <= str1.length; j++) {
                if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1, // substitution
                        matrix[i][j - 1] + 1,     // insertion
                        matrix[i - 1][j] + 1      // deletion
                    );
                }
            }
        }

        const maxLength = Math.max(str1.length, str2.length);
        const distance = matrix[str2.length][str1.length];

        return 1 - (distance / maxLength);
    }
}

export default new AnswerEvaluatorService();
