import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    ScrollView,
    Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { detectBubbles, processOMRImage, verifyAnswers, SAMPLE_ANSWER_KEY } from '../utils/omrProcessor';
import { apiClient } from '../services/api';

interface DetectedAnswer {
    questionNumber: number;
    selectedAnswer: string;
    confidence: number;
}

export default function OMRProcessScreen() {
    const route = useRoute();
    const navigation = useNavigation();
    const { photoPath } = route.params as { photoPath: string };

    const [isProcessing, setIsProcessing] = useState(true);
    const [processedImagePath, setProcessedImagePath] = useState<string>('');
    const [detectedAnswers, setDetectedAnswers] = useState<DetectedAnswer[]>([]);
    const [errors, setErrors] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [verificationResults, setVerificationResults] = useState<{
        correct: number;
        wrong: number;
        empty: number;
        score: number;
    } | null>(null);

    useEffect(() => {
        processImage();
    }, []);

    const processImage = async () => {
        try {
            setIsProcessing(true);

            // Step 1: Process image (perspective correction)
            const correctedImage = await processOMRImage(photoPath);
            setProcessedImagePath(correctedImage);

            // Step 2: Detect bubbles (TOPRAK YKS format)
            const answers = await detectBubbles(correctedImage);
            setDetectedAnswers(answers);

            // Step 3: Verify against answer key
            // Combine all sections' answer keys
            const allAnswers: Record<string, string> = {};
            let questionOffset = 0;
            const sections = ['turkce', 'sosyal', 'matematik', 'fen'];
            const questionCounts = [40, 20, 40, 20];

            sections.forEach((section, idx) => {
                const sectionAnswers = SAMPLE_ANSWER_KEY[section];
                Object.entries(sectionAnswers).forEach(([q, a]) => {
                    allAnswers[String(questionOffset + parseInt(q))] = a;
                });
                questionOffset += questionCounts[idx];
            });

            const results = verifyAnswers(answers, allAnswers);
            setVerificationResults({
                correct: results.correct,
                wrong: results.wrong,
                empty: results.empty,
                score: results.score,
            });

            // Check for low confidence answers
            const lowConfidence = answers.filter((a) => a.confidence < 0.7);
            if (lowConfidence.length > 0) {
                setErrors([
                    `${lowConfidence.length} soruda düşük güven tespit edildi`,
                    'Göndermeden önce kontrol edin',
                ]);
            }
        } catch (error) {
            console.error('Processing error:', error);
            Alert.alert(
                'İşlem Başarısız',
                'Görüntü işlenemedi. Daha iyi aydınlatma ile tekrar deneyin.',
                [{ text: 'Tamam', onPress: () => navigation.goBack() }]
            );
        } finally {
            setIsProcessing(false);
        }
    };

    const handleSubmit = async () => {
        try {
            setIsSubmitting(true);

            // Step 1: Upload image to backend
            const formData = new FormData();
            formData.append('image', {
                uri: `file://${photoPath}`,
                type: 'image/jpeg',
                name: 'omr-scan.jpg',
            } as any);

            const uploadResponse = await apiClient.post('/omr/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            const { scan } = uploadResponse.data;
            const scanId = scan.id;

            // Step 2: Submit detected answers
            const answersObj = detectedAnswers.reduce((acc, ans) => {
                acc[ans.questionNumber] = ans.selectedAnswer;
                return acc;
            }, {} as Record<number, string>);

            const confidenceObj = detectedAnswers.reduce((acc, ans) => {
                acc[ans.questionNumber] = ans.confidence;
                return acc;
            }, {} as Record<number, number>);

            await apiClient.post('/omr/process', {
                scanId,
                detectedAnswers: answersObj,
                confidenceScores: confidenceObj,
                processingTime: 0,
            });

            Alert.alert(
                'Success!',
                'Your answer sheet has been scanned and saved successfully.',
                [
                    {
                        text: 'OK',
                        onPress: () => navigation.navigate('Home' as never),
                    },
                ]
            );
        } catch (error: any) {
            console.error('Submit error:', error);
            Alert.alert(
                'Submission Failed',
                error.response?.data?.error || 'Failed to submit scan. Please try again.'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isProcessing) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#4F46E5" />
                <Text style={styles.loadingText}>Processing image...</Text>
                <Text style={styles.loadingSubtext}>
                    Detecting corners and reading bubbles
                </Text>
                <View style={styles.progressSteps}>
                    <View style={styles.stepActive}>
                        <Icon name="check" size={16} color="#FFF" />
                    </View>
                    <View style={styles.stepLine} />
                    <View style={styles.stepActive}>
                        <Icon name="dots-horizontal" size={16} color="#FFF" />
                    </View>
                    <View style={styles.stepLine} />
                    <View style={styles.stepInactive} />
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Icon name="arrow-left" size={24} color="#111827" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Scan Results</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView style={styles.scrollView}>
                <View style={styles.content}>
                    {/* Processed image preview */}
                    {processedImagePath && (
                        <View style={styles.imageSection}>
                            <Image
                                source={{ uri: `file://${processedImagePath}` }}
                                style={styles.imagePreview}
                                resizeMode="contain"
                            />
                        </View>
                    )}

                    {/* Warnings */}
                    {errors.length > 0 && (
                        <View style={styles.errorBox}>
                            <Icon name="alert-circle" size={20} color="#DC2626" />
                            <View style={{ flex: 1, marginLeft: 12 }}>
                                {errors.map((err, idx) => (
                                    <Text key={idx} style={styles.errorText}>
                                        {err}
                                    </Text>
                                ))}
                            </View>
                        </View>
                    )}

                    {/* Detected answers */}
                    <View style={styles.answersContainer}>
                        <View style={styles.answersHeader}>
                            <Text style={styles.sectionTitle}>
                                Detected Answers ({detectedAnswers.length})
                            </Text>
                            <Icon name="checkbox-marked-circle" size={20} color="#10B981" />
                        </View>

                        <View style={styles.answersGrid}>
                            {detectedAnswers.map((ans) => (
                                <View
                                    key={ans.questionNumber}
                                    style={[
                                        styles.answerCard,
                                        ans.confidence < 0.7 && styles.answerCardLowConfidence,
                                    ]}
                                >
                                    <Text style={styles.answerNumber}>{ans.questionNumber}</Text>
                                    <Text style={styles.answerValue}>{ans.selectedAnswer}</Text>
                                    <View style={styles.confidenceBar}>
                                        <View
                                            style={[
                                                styles.confidenceFill,
                                                {
                                                    width: `${ans.confidence * 100}%`,
                                                    backgroundColor:
                                                        ans.confidence >= 0.7 ? '#10B981' : '#F59E0B',
                                                },
                                            ]}
                                        />
                                    </View>
                                </View>
                            ))}
                        </View>
                    </View>

                    {/* Statistics - Doğrulama Sonuçları */}
                    {verificationResults && (
                        <View style={styles.verificationContainer}>
                            <Text style={styles.sectionTitle}>📊 Sonuç Özeti</Text>
                            <View style={styles.scoreBox}>
                                <Text style={styles.scoreLabel}>Net Puan</Text>
                                <Text style={styles.scoreValue}>{verificationResults.score.toFixed(2)}</Text>
                            </View>
                        </View>
                    )}

                    <View style={styles.statsContainer}>
                        <View style={[styles.statCard, { backgroundColor: '#ECFDF5' }]}>
                            <Icon name="check-circle" size={28} color="#10B981" />
                            <Text style={styles.statValue}>
                                {verificationResults?.correct || 0}
                            </Text>
                            <Text style={styles.statLabel}>Doğru</Text>
                        </View>
                        <View style={[styles.statCard, { backgroundColor: '#FEF2F2' }]}>
                            <Icon name="close-circle" size={28} color="#EF4444" />
                            <Text style={styles.statValue}>
                                {verificationResults?.wrong || 0}
                            </Text>
                            <Text style={styles.statLabel}>Yanlış</Text>
                        </View>
                        <View style={[styles.statCard, { backgroundColor: '#FEF3C7' }]}>
                            <Icon name="minus-circle" size={28} color="#F59E0B" />
                            <Text style={styles.statValue}>
                                {verificationResults?.empty || 0}
                            </Text>
                            <Text style={styles.statLabel}>Boş</Text>
                        </View>
                        <View style={styles.statCard}>
                            <Icon name="file-document" size={28} color="#4F46E5" />
                            <Text style={styles.statValue}>{detectedAnswers.length}</Text>
                            <Text style={styles.statLabel}>Toplam</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>

            {/* Action buttons */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.buttonSecondary}
                    onPress={() => navigation.goBack()}
                    disabled={isSubmitting}
                >
                    <Icon name="camera" size={20} color="#374151" />
                    <Text style={styles.buttonSecondaryText}>Retake</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.buttonPrimary}
                    onPress={handleSubmit}
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <ActivityIndicator color="#FFF" size="small" />
                    ) : (
                        <>
                            <Icon name="check" size={20} color="#FFF" />
                            <Text style={styles.buttonPrimaryText}>Submit</Text>
                        </>
                    )}
                </TouchableOpacity>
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
        backgroundColor: '#F9FAFB',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
    },
    loadingText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#111827',
        marginTop: 24,
    },
    loadingSubtext: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 8,
        textAlign: 'center',
    },
    progressSteps: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 32,
    },
    stepActive: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#4F46E5',
        justifyContent: 'center',
        alignItems: 'center',
    },
    stepInactive: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#E5E7EB',
    },
    stepLine: {
        width: 40,
        height: 2,
        backgroundColor: '#4F46E5',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 50,
        paddingBottom: 16,
        backgroundColor: '#FFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#111827',
    },
    scrollView: {
        flex: 1,
    },
    content: {
        padding: 16,
    },
    imageSection: {
        backgroundColor: '#FFF',
        borderRadius: 12,
        padding: 12,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 2,
    },
    imagePreview: {
        width: '100%',
        height: 200,
        borderRadius: 8,
    },
    errorBox: {
        flexDirection: 'row',
        backgroundColor: '#FEF2F2',
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#FCA5A5',
        marginBottom: 16,
    },
    errorText: {
        fontSize: 13,
        color: '#991B1B',
        marginBottom: 2,
    },
    answersContainer: {
        backgroundColor: '#FFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 2,
    },
    answersHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
    },
    answersGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    answerCard: {
        width: '18%',
        backgroundColor: '#F9FAFB',
        padding: 10,
        borderRadius: 8,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    answerCardLowConfidence: {
        borderColor: '#F59E0B',
        backgroundColor: '#FFFBEB',
    },
    answerNumber: {
        fontSize: 10,
        color: '#6B7280',
        marginBottom: 4,
    },
    answerValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#4F46E5',
        marginBottom: 4,
    },
    confidenceBar: {
        width: '100%',
        height: 3,
        backgroundColor: '#E5E7EB',
        borderRadius: 2,
        overflow: 'hidden',
    },
    confidenceFill: {
        height: '100%',
    },
    verificationContainer: {
        backgroundColor: '#FFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 2,
    },
    scoreBox: {
        backgroundColor: '#4F46E5',
        borderRadius: 12,
        padding: 20,
        marginTop: 12,
        alignItems: 'center',
    },
    scoreLabel: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.8)',
        marginBottom: 4,
    },
    scoreValue: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#FFF',
    },
    statsContainer: {
        flexDirection: 'row',
        gap: 8,
        flexWrap: 'wrap',
    },
    statCard: {
        flex: 1,
        backgroundColor: '#FFF',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 2,
    },
    statValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#111827',
        marginTop: 8,
    },
    statLabel: {
        fontSize: 11,
        color: '#6B7280',
        marginTop: 4,
        textAlign: 'center',
    },
    footer: {
        flexDirection: 'row',
        gap: 12,
        padding: 16,
        backgroundColor: '#FFF',
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    buttonSecondary: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#FFF',
        paddingVertical: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#D1D5DB',
    },
    buttonSecondaryText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#374151',
    },
    buttonPrimary: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#4F46E5',
        paddingVertical: 14,
        borderRadius: 12,
    },
    buttonPrimaryText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFF',
    },
});
