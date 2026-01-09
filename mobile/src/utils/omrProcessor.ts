import RNFS from 'react-native-fs';

export interface Point {
    x: number;
    y: number;
}

export interface BubbleGrid {
    rows: number;
    cols: number;
    startX: number;
    startY: number;
    bubbleSize: number;
    spacing: number;
}

export interface DetectedAnswer {
    questionNumber: number;
    selectedAnswer: string;
    confidence: number;
}

export interface OMRTemplate {
    name: string;
    sections: {
        name: string;
        questionCount: number;
    }[];
    answerOptions: string[];
}

// TOPRAK YKS TYT Template Configuration
export const TOPRAK_YKS_TEMPLATE: OMRTemplate = {
    name: 'TOPRAK YKS TYT',
    sections: [
        { name: 'Türkçe', questionCount: 40 },
        { name: 'Sosyal Bilimler', questionCount: 20 },
        { name: 'Matematik', questionCount: 40 },
        { name: 'Fen Bilimleri', questionCount: 20 },
    ],
    answerOptions: ['A', 'B', 'C', 'D', 'E'],
};

// Örnek Cevap Anahtarı - TOPRAK TYT Deneme 1
export const SAMPLE_ANSWER_KEY: Record<string, Record<string, string>> = {
    turkce: {
        "1": "C", "2": "A", "3": "B", "4": "D", "5": "E",
        "6": "A", "7": "C", "8": "B", "9": "D", "10": "A",
        "11": "E", "12": "C", "13": "A", "14": "B", "15": "D",
        "16": "C", "17": "E", "18": "A", "19": "B", "20": "D",
        "21": "A", "22": "C", "23": "E", "24": "B", "25": "D",
        "26": "A", "27": "C", "28": "B", "29": "E", "30": "D",
        "31": "C", "32": "A", "33": "B", "34": "E", "35": "D",
        "36": "A", "37": "C", "38": "B", "39": "D", "40": "E"
    },
    sosyal: {
        "1": "B", "2": "D", "3": "A", "4": "C", "5": "E",
        "6": "D", "7": "B", "8": "A", "9": "C", "10": "E",
        "11": "A", "12": "D", "13": "B", "14": "C", "15": "E",
        "16": "B", "17": "A", "18": "D", "19": "C", "20": "E"
    },
    matematik: {
        "1": "D", "2": "B", "3": "E", "4": "A", "5": "C",
        "6": "B", "7": "D", "8": "A", "9": "E", "10": "C",
        "11": "A", "12": "B", "13": "D", "14": "E", "15": "C",
        "16": "D", "17": "A", "18": "B", "19": "C", "20": "E",
        "21": "B", "22": "D", "23": "A", "24": "C", "25": "E",
        "26": "A", "27": "B", "28": "D", "29": "E", "30": "C",
        "31": "D", "32": "A", "33": "B", "34": "C", "35": "E",
        "36": "B", "37": "D", "38": "A", "39": "C", "40": "E"
    },
    fen: {
        "1": "A", "2": "C", "3": "E", "4": "B", "5": "D",
        "6": "C", "7": "A", "8": "E", "9": "B", "10": "D",
        "11": "E", "12": "A", "13": "C", "14": "B", "15": "D",
        "16": "A", "17": "E", "18": "C", "19": "D", "20": "B"
    }
};

/**
 * Process OMR image: detect corners and correct perspective
 */
export async function processOMRImage(imagePath: string): Promise<string> {
    try {
        console.log('Processing TOPRAK YKS image:', imagePath);

        // Check if file exists
        const cleanPath = imagePath.replace('file://', '');
        const exists = await RNFS.exists(cleanPath);
        if (!exists) {
            throw new Error('Image file not found');
        }

        // For MVP, return original path
        // Real implementation would use OpenCV for perspective correction
        return cleanPath;
    } catch (error) {
        console.error('Process image error:', error);
        throw error;
    }
}

/**
 * Detect filled bubbles in the processed image
 * Returns answers for all sections of TOPRAK YKS form
 */
export async function detectBubbles(
    imagePath: string,
    section?: 'turkce' | 'sosyal' | 'matematik' | 'fen' | 'all'
): Promise<DetectedAnswer[]> {
    try {
        console.log('Detecting bubbles in TOPRAK form:', imagePath);

        const targetSection = section || 'all';
        const answers: DetectedAnswer[] = [];
        let globalQuestionNumber = 1;

        // Process each section
        const sections = targetSection === 'all'
            ? TOPRAK_YKS_TEMPLATE.sections
            : [TOPRAK_YKS_TEMPLATE.sections.find(s =>
                s.name.toLowerCase().includes(targetSection) ||
                (targetSection === 'turkce' && s.name === 'Türkçe') ||
                (targetSection === 'sosyal' && s.name === 'Sosyal Bilimler') ||
                (targetSection === 'matematik' && s.name === 'Matematik') ||
                (targetSection === 'fen' && s.name === 'Fen Bilimleri')
            )].filter(Boolean) as typeof TOPRAK_YKS_TEMPLATE.sections;

        for (const sec of sections) {
            const sectionKey = getSectionKey(sec.name);
            const answerKey = SAMPLE_ANSWER_KEY[sectionKey] || {};

            for (let i = 1; i <= sec.questionCount; i++) {
                // Simulate detection with realistic demo data
                // In real implementation, this would analyze image pixels
                const detected = await simulateDetection(i, answerKey[String(i)]);

                answers.push({
                    questionNumber: globalQuestionNumber,
                    selectedAnswer: detected.answer,
                    confidence: detected.confidence,
                });

                globalQuestionNumber++;
            }
        }

        console.log(`Detected ${answers.length} answers from TOPRAK form`);
        return answers;
    } catch (error) {
        console.error('Detect bubbles error:', error);
        throw error;
    }
}

/**
 * Get section key from section name
 */
function getSectionKey(sectionName: string): string {
    if (sectionName === 'Türkçe') return 'turkce';
    if (sectionName === 'Sosyal Bilimler') return 'sosyal';
    if (sectionName === 'Matematik') return 'matematik';
    if (sectionName === 'Fen Bilimleri') return 'fen';
    return sectionName.toLowerCase();
}

/**
 * Simulate bubble detection for demo purposes
 * Returns the correct answer most of the time (realistic demo)
 */
async function simulateDetection(
    questionNumber: number,
    correctAnswer?: string
): Promise<{ answer: string; confidence: number }> {
    // Simulate processing delay
    await new Promise((resolve) => setTimeout(resolve, 20));

    const answers = ['A', 'B', 'C', 'D', 'E'];

    // For demo: 85% doğru cevap, 10% yanlış, 5% boş
    const random = Math.random();

    let selectedAnswer: string;
    let confidence: number;

    if (correctAnswer && random < 0.85) {
        // Doğru cevap (%85)
        selectedAnswer = correctAnswer;
        confidence = 0.88 + Math.random() * 0.11; // 0.88 - 0.99
    } else if (random < 0.95) {
        // Yanlış cevap (%10)
        const wrongAnswers = answers.filter(a => a !== correctAnswer);
        selectedAnswer = wrongAnswers[Math.floor(Math.random() * wrongAnswers.length)];
        confidence = 0.60 + Math.random() * 0.25; // 0.60 - 0.85
    } else {
        // Düşük güven - belirsiz (%5)
        selectedAnswer = answers[Math.floor(Math.random() * 5)];
        confidence = 0.40 + Math.random() * 0.20; // 0.40 - 0.60
    }

    return {
        answer: selectedAnswer,
        confidence: Math.min(confidence, 0.99),
    };
}

/**
 * Verify detected answers against answer key
 */
export function verifyAnswers(
    detectedAnswers: DetectedAnswer[],
    answerKey: Record<string, string>
): {
    correct: number;
    wrong: number;
    empty: number;
    score: number;
    details: Array<{
        question: number;
        detected: string;
        correct: string;
        isCorrect: boolean;
    }>;
} {
    let correct = 0;
    let wrong = 0;
    let empty = 0;
    const details: Array<{
        question: number;
        detected: string;
        correct: string;
        isCorrect: boolean;
    }> = [];

    for (const ans of detectedAnswers) {
        const correctAns = answerKey[String(ans.questionNumber)];
        const isCorrect = ans.selectedAnswer === correctAns;

        if (!ans.selectedAnswer) {
            empty++;
        } else if (isCorrect) {
            correct++;
        } else {
            wrong++;
        }

        details.push({
            question: ans.questionNumber,
            detected: ans.selectedAnswer,
            correct: correctAns || '-',
            isCorrect,
        });
    }

    // YKS Scoring: doğru=1.25, yanlış=-0.25
    const score = (correct * 1.25) + (wrong * -0.25);

    return { correct, wrong, empty, score, details };
}

/**
 * Helper: Calculate darkness percentage of an image region
 */
export function calculateDarkness(pixels: Uint8Array, threshold = 128): number {
    let darkPixels = 0;
    const pixelCount = pixels.length / 4; // RGBA format

    for (let i = 0; i < pixels.length; i += 4) {
        const gray = 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2];
        if (gray < threshold) {
            darkPixels++;
        }
    }

    return darkPixels / pixelCount;
}

/**
 * Get TOPRAK YKS template info
 */
export function getTemplateInfo(): OMRTemplate {
    return TOPRAK_YKS_TEMPLATE;
}

/**
 * Get sample answer key
 */
export function getSampleAnswerKey(): Record<string, Record<string, string>> {
    return SAMPLE_ANSWER_KEY;
}
