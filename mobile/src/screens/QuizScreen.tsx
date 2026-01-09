import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert,
    ActivityIndicator,
    BackHandler,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { apiClient } from '../services/api';

interface Question {
    id: string;
    questionText: string;
    type: 'single' | 'multiple' | 'truefalse';
    options: Array<{ id: string; text: string }>;
    correctAnswer?: string | string[];
}

interface Answer {
    questionId: string;
    selectedOptions: string[];
    markedForReview: boolean;
}

interface RouteParams {
    quizId: string;
    quizTitle: string;
    duration: number; // seconds
    totalQuestions: number;
}

export default function QuizScreen() {
    const route = useRoute();
    const navigation = useNavigation();
    const { quizId, quizTitle, duration, totalQuestions } = route.params as RouteParams;

    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState<Map<string, Answer>>(new Map());
    const [timeRemaining, setTimeRemaining] = useState(duration);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPalette, setShowPalette] = useState(false);

    // Load questions on mount
    useEffect(() => {
        loadQuiz();
    }, []);

    // Timer countdown
    useEffect(() => {
        if (isLoading || isSubmitting) return;

        const interval = setInterval(() => {
            setTimeRemaining((prev) => {
                if (prev <= 1) {
                    handleAutoSubmit();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [isLoading, isSubmitting]);

    // Warning at 5 minutes
    useEffect(() => {
        if (timeRemaining === 300) {
            Alert.alert('Time Warning', '5 minutes remaining!');
        } else if (timeRemaining === 60) {
            Alert.alert('Final Warning', 'Only 1 minute left!');
        }
    }, [timeRemaining]);

    // Prevent back button
    useEffect(() => {
        const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
            Alert.alert(
                'Exit Quiz?',
                'Your progress will be lost. Are you sure?',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Exit', style: 'destructive', onPress: () => navigation.goBack() },
                ]
            );
            return true;
        });

        return () => backHandler.remove();
    }, []);

    const loadQuiz = async () => {
        try {
            setIsLoading(true);

            // TODO: Replace with actual API call
            // const response = await apiClient.get(`/quizzes/${quizId}/questions`);
            // setQuestions(response.data.questions);

            // Mock data for now
            const mockQuestions: Question[] = Array.from({ length: totalQuestions }, (_, i) => ({
                id: `q${i + 1}`,
                questionText: `Question ${i + 1}: What is the correct answer for this sample question?`,
                type: i % 3 === 0 ? 'multiple' : i % 2 === 0 ? 'truefalse' : 'single',
                options: i % 2 === 0
                    ? [
                        { id: 'true', text: 'True' },
                        { id: 'false', text: 'False' },
                    ]
                    : [
                        { id: 'a', text: 'Option A' },
                        { id: 'b', text: 'Option B' },
                        { id: 'c', text: 'Option C' },
                        { id: 'd', text: 'Option D' },
                    ],
            }));

            setQuestions(mockQuestions);
        } catch (error) {
            console.error('Load quiz error:', error);
            Alert.alert('Error', 'Failed to load quiz questions');
            navigation.goBack();
        } finally {
            setIsLoading(false);
        }
    };

    const handleAnswerSelect = (questionId: string, optionId: string, isMultiple: boolean) => {
        setAnswers((prev) => {
            const newAnswers = new Map(prev);
            const current = newAnswers.get(questionId);

            if (isMultiple) {
                // Multiple choice: toggle selection
                const selected = current?.selectedOptions || [];
                const newSelected = selected.includes(optionId)
                    ? selected.filter((id) => id !== optionId)
                    : [...selected, optionId];

                newAnswers.set(questionId, {
                    questionId,
                    selectedOptions: newSelected,
                    markedForReview: current?.markedForReview || false,
                });
            } else {
                // Single choice: replace selection
                newAnswers.set(questionId, {
                    questionId,
                    selectedOptions: [optionId],
                    markedForReview: current?.markedForReview || false,
                });
            }

            return newAnswers;
        });
    };

    const toggleMarkForReview = () => {
        const questionId = questions[currentQuestionIndex].id;
        setAnswers((prev) => {
            const newAnswers = new Map(prev);
            const current = newAnswers.get(questionId);

            newAnswers.set(questionId, {
                questionId,
                selectedOptions: current?.selectedOptions || [],
                markedForReview: !(current?.markedForReview || false),
            });

            return newAnswers;
        });
    };

    const goToQuestion = (index: number) => {
        setCurrentQuestionIndex(index);
        setShowPalette(false);
    };

    const handleNext = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        }
    };

    const handlePrevious = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(currentQuestionIndex - 1);
        }
    };

    const handleSubmit = () => {
        const answeredCount = answers.size;
        const unansweredCount = questions.length - answeredCount;

        if (unansweredCount > 0) {
            Alert.alert(
                'Submit Quiz?',
                `You have ${unansweredCount} unanswered question(s). Submit anyway?`,
                [
                    { text: 'Review', style: 'cancel' },
                    { text: 'Submit', onPress: submitQuiz },
                ]
            );
        } else {
            Alert.alert('Submit Quiz?', 'Are you sure you want to submit?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Submit', onPress: submitQuiz },
            ]);
        }
    };

    const handleAutoSubmit = () => {
        Alert.alert('Time Up!', 'Quiz will be auto-submitted.', [
            { text: 'OK', onPress: submitQuiz },
        ]);
    };

    const submitQuiz = async () => {
        try {
            setIsSubmitting(true);

            // Prepare answers for submission
            const submissionData = Array.from(answers.values()).map((answer) => ({
                questionId: answer.questionId,
                selectedAnswers: answer.selectedOptions,
            }));

            // TODO: Replace with actual API call
            // const response = await apiClient.post(`/quizzes/${quizId}/submit`, {
            //   answers: submissionData,
            // });

            // Mock submission
            console.log('Submitting:', submissionData);

            // Navigate to results (placeholder)
            Alert.alert('Success', 'Quiz submitted successfully!', [
                { text: 'OK', onPress: () => navigation.goBack() },
            ]);
        } catch (error) {
            console.error('Submit quiz error:', error);
            Alert.alert('Error', 'Failed to submit quiz. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const getTimerColor = () => {
        const percentRemaining = (timeRemaining / duration) * 100;
        if (percentRemaining > 25) return '#10B981'; // Green
        if (percentRemaining > 10) return '#F59E0B'; // Yellow
        return '#EF4444'; // Red
    };

    const getQuestionStatus = (index: number) => {
        const question = questions[index];
        const answer = answers.get(question.id);

        if (answer?.markedForReview) return 'review';
        if (answer?.selectedOptions.length > 0) return 'answered';
        return 'unanswered';
    };

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#4F46E5" />
                <Text style={styles.loadingText}>Loading quiz...</Text>
            </View>
        );
    }

    const currentQuestion = questions[currentQuestionIndex];
    const currentAnswer = answers.get(currentQuestion.id);
    const answeredCount = answers.size;
    const isMultiple = currentQuestion.type === 'multiple';

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Text style={styles.quizTitle} numberOfLines={1}>
                        {quizTitle}
                    </Text>
                    <Text style={styles.progress}>
                        Question {currentQuestionIndex + 1} of {questions.length}
                    </Text>
                </View>

                <View style={styles.timerContainer}>
                    <Icon name="clock-outline" size={20} color={getTimerColor()} />
                    <Text style={[styles.timerText, { color: getTimerColor() }]}>
                        {formatTime(timeRemaining)}
                    </Text>
                </View>
            </View>

            {/* Question Palette Modal */}
            {showPalette && (
                <View style={styles.paletteOverlay}>
                    <View style={styles.paletteModal}>
                        <View style={styles.paletteHeader}>
                            <Text style={styles.paletteTitle}>All Questions</Text>
                            <TouchableOpacity onPress={() => setShowPalette(false)}>
                                <Icon name="close" size={24} color="#111827" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.paletteLegend}>
                            <View style={styles.legendItem}>
                                <View style={[styles.legendBox, styles.answeredBox]} />
                                <Text style={styles.legendText}>Answered</Text>
                            </View>
                            <View style={styles.legendItem}>
                                <View style={[styles.legendBox, styles.reviewBox]} />
                                <Text style={styles.legendText}>Review</Text>
                            </View>
                            <View style={styles.legendItem}>
                                <View style={[styles.legendBox, styles.unansweredBox]} />
                                <Text style={styles.legendText}>Unanswered</Text>
                            </View>
                        </View>

                        <ScrollView style={styles.paletteGrid}>
                            <View style={styles.paletteGridInner}>
                                {questions.map((_, index) => {
                                    const status = getQuestionStatus(index);
                                    return (
                                        <TouchableOpacity
                                            key={index}
                                            style={[
                                                styles.paletteItem,
                                                status === 'answered' && styles.paletteItemAnswered,
                                                status === 'review' && styles.paletteItemReview,
                                                index === currentQuestionIndex && styles.paletteItemCurrent,
                                            ]}
                                            onPress={() => goToQuestion(index)}
                                        >
                                            <Text
                                                style={[
                                                    styles.paletteItemText,
                                                    index === currentQuestionIndex && styles.paletteItemTextCurrent,
                                                ]}
                                            >
                                                {index + 1}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </ScrollView>
                    </View>
                </View>
            )}

            {/* Question Area */}
            <ScrollView style={styles.content}>
                <View style={styles.questionCard}>
                    <View style={styles.questionHeader}>
                        <Text style={styles.questionNumber}>Question {currentQuestionIndex + 1}</Text>
                        {isMultiple && <Text style={styles.multipleHint}>(Select all that apply)</Text>}
                    </View>

                    <Text style={styles.questionText}>{currentQuestion.questionText}</Text>

                    {/* Answer Options */}
                    <View style={styles.optionsContainer}>
                        {currentQuestion.options.map((option) => {
                            const isSelected = currentAnswer?.selectedOptions.includes(option.id);

                            return (
                                <TouchableOpacity
                                    key={option.id}
                                    style={[styles.optionButton, isSelected && styles.optionButtonSelected]}
                                    onPress={() => handleAnswerSelect(currentQuestion.id, option.id, isMultiple)}
                                >
                                    <View style={styles.optionIndicator}>
                                        {isMultiple ? (
                                            <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                                                {isSelected && <Icon name="check" size={16} color="#FFF" />}
                                            </View>
                                        ) : (
                                            <View style={[styles.radio, isSelected && styles.radioSelected]}>
                                                {isSelected && <View style={styles.radioDot} />}
                                            </View>
                                        )}
                                    </View>
                                    <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                                        {option.text}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>
            </ScrollView>

            {/* Bottom Navigation */}
            <View style={styles.bottomBar}>
                <View style={styles.navButtons}>
                    <TouchableOpacity
                        style={[styles.navButton, currentQuestionIndex === 0 && styles.navButtonDisabled]}
                        onPress={handlePrevious}
                        disabled={currentQuestionIndex === 0}
                    >
                        <Icon name="chevron-left" size={24} color={currentQuestionIndex === 0 ? '#9CA3AF' : '#4F46E5'} />
                        <Text style={[styles.navButtonText, currentQuestionIndex === 0 && styles.navButtonTextDisabled]}>
                            Previous
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.paletteButton} onPress={() => setShowPalette(true)}>
                        <Icon name="grid" size={20} color="#4F46E5" />
                        <Text style={styles.paletteButtonText}>
                            {answeredCount}/{questions.length}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.reviewToggle} onPress={toggleMarkForReview}>
                        <Icon
                            name={currentAnswer?.markedForReview ? 'flag' : 'flag-outline'}
                            size={20}
                            color={currentAnswer?.markedForReview ? '#F59E0B' : '#6B7280'}
                        />
                    </TouchableOpacity>

                    {currentQuestionIndex < questions.length - 1 ? (
                        <TouchableOpacity style={styles.navButton} onPress={handleNext}>
                            <Text style={styles.navButtonText}>Next</Text>
                            <Icon name="chevron-right" size={24} color="#4F46E5" />
                        </TouchableOpacity>
                    ) : (
                        <TouchableOpacity
                            style={styles.submitButton}
                            onPress={handleSubmit}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <ActivityIndicator color="#FFF" size="small" />
                            ) : (
                                <Text style={styles.submitButtonText}>Submit</Text>
                            )}
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 14,
        color: '#6B7280',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#FFF',
        paddingHorizontal: 16,
        paddingTop: 50,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 3,
    },
    headerLeft: {
        flex: 1,
    },
    quizTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 4,
    },
    progress: {
        fontSize: 12,
        color: '#6B7280',
    },
    timerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        backgroundColor: '#F3F4F6',
    },
    timerText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    content: {
        flex: 1,
    },
    questionCard: {
        margin: 16,
        padding: 20,
        backgroundColor: '#FFF',
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 2,
    },
    questionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    questionNumber: {
        fontSize: 14,
        fontWeight: '600',
        color: '#4F46E5',
    },
    multipleHint: {
        fontSize: 12,
        color: '#6B7280',
        marginLeft: 8,
        fontStyle: 'italic',
    },
    questionText: {
        fontSize: 16,
        lineHeight: 24,
        color: '#111827',
        marginBottom: 24,
    },
    optionsContainer: {
        gap: 12,
    },
    optionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: '#E5E7EB',
        backgroundColor: '#FFF',
    },
    optionButtonSelected: {
        borderColor: '#4F46E5',
        backgroundColor: '#EEF2FF',
    },
    optionIndicator: {
        marginRight: 12,
    },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: '#D1D5DB',
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkboxSelected: {
        backgroundColor: '#4F46E5',
        borderColor: '#4F46E5',
    },
    radio: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#D1D5DB',
        justifyContent: 'center',
        alignItems: 'center',
    },
    radioSelected: {
        borderColor: '#4F46E5',
    },
    radioDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#4F46E5',
    },
    optionText: {
        flex: 1,
        fontSize: 15,
        color: '#374151',
    },
    optionTextSelected: {
        color: '#4F46E5',
        fontWeight: '500',
    },
    bottomBar: {
        backgroundColor: '#FFF',
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 3,
    },
    navButtons: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    navButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 8,
        backgroundColor: '#EEF2FF',
    },
    navButtonDisabled: {
        opacity: 0.4,
    },
    navButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#4F46E5',
    },
    navButtonTextDisabled: {
        color: '#9CA3AF',
    },
    paletteButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 8,
        backgroundColor: '#F3F4F6',
    },
    paletteButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#4F46E5',
    },
    reviewToggle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
    },
    submitButton: {
        paddingHorizontal: 24,
        paddingVertical: 10,
        borderRadius: 8,
        backgroundColor: '#4F46E5',
        minWidth: 100,
        justifyContent: 'center',
        alignItems: 'center',
    },
    submitButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#FFF',
    },
    paletteOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
        zIndex: 1000,
    },
    paletteModal: {
        backgroundColor: '#FFF',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: '80%',
        paddingBottom: 32,
    },
    paletteHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    paletteTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#111827',
    },
    paletteLegend: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    legendBox: {
        width: 16,
        height: 16,
        borderRadius: 4,
    },
    answeredBox: {
        backgroundColor: '#10B981',
    },
    reviewBox: {
        backgroundColor: '#F59E0B',
    },
    unansweredBox: {
        backgroundColor: '#E5E7EB',
    },
    legendText: {
        fontSize: 12,
        color: '#6B7280',
    },
    paletteGrid: {
        padding: 20,
    },
    paletteGridInner: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    paletteItem: {
        width: 50,
        height: 50,
        borderRadius: 8,
        backgroundColor: '#E5E7EB',
        justifyContent: 'center',
        alignItems: 'center',
    },
    paletteItemAnswered: {
        backgroundColor: '#10B981',
    },
    paletteItemReview: {
        backgroundColor: '#F59E0B',
    },
    paletteItemCurrent: {
        borderWidth: 3,
        borderColor: '#4F46E5',
    },
    paletteItemText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#6B7280',
    },
    paletteItemTextCurrent: {
        color: '#4F46E5',
    },
});
