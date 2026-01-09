import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Image,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { useAuthStore } from '../store/authStore';

// Simple OMR Template for 6 questions, 4 options (A, B, C, D)
const SIMPLE_TEMPLATE = {
    name: 'Basit Test (6 Soru)',
    questionCount: 6,
    options: ['A', 'B', 'C', 'D'],
};

// Sample answer key for demo
const SAMPLE_ANSWER_KEY: Record<number, string> = {
    1: 'C', // 3rd option filled
    2: 'D', // 4th option filled  
    3: 'C', // 3rd option filled
    4: 'A', // 1st option filled
    5: 'D', // 4th option filled
    6: 'B', // 2nd option filled
};

interface ScanResult {
    questionNumber: number;
    detectedAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    confidence: number;
}

export default function OMRScannerScreen() {
    const { user, canAccessOMR } = useAuthStore();
    const [imageUri, setImageUri] = useState<string | null>(null);
    const [scanning, setScanning] = useState(false);
    const [results, setResults] = useState<ScanResult[] | null>(null);

    // Check access
    if (!canAccessOMR()) {
        return (
            <View style={styles.container}>
                <View style={styles.accessDenied}>
                    <Text style={styles.accessDeniedIcon}>🔒</Text>
                    <Text style={styles.accessDeniedTitle}>Erişim Yok</Text>
                    <Text style={styles.accessDeniedText}>
                        Optik okuyucu özelliği sadece eğitmenler ve adminler için kullanılabilir.
                    </Text>
                </View>
            </View>
        );
    }

    const simulateScan = async () => {
        setScanning(true);
        setResults(null);

        // Simulate processing time
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Generate simulated results based on the uploaded image pattern
        const scanResults: ScanResult[] = [];

        for (let i = 1; i <= SIMPLE_TEMPLATE.questionCount; i++) {
            const correctAnswer = SAMPLE_ANSWER_KEY[i];
            // Simulate detection - 80% correct detection rate
            const random = Math.random();
            let detectedAnswer: string;
            let confidence: number;

            if (random < 0.80) {
                detectedAnswer = correctAnswer;
                confidence = 0.85 + Math.random() * 0.14;
            } else {
                const wrongOptions = SIMPLE_TEMPLATE.options.filter(o => o !== correctAnswer);
                detectedAnswer = wrongOptions[Math.floor(Math.random() * wrongOptions.length)];
                confidence = 0.50 + Math.random() * 0.30;
            }

            scanResults.push({
                questionNumber: i,
                detectedAnswer,
                correctAnswer,
                isCorrect: detectedAnswer === correctAnswer,
                confidence,
            });
        }

        setResults(scanResults);
        setScanning(false);
    };

    const handleTakePhoto = () => {
        Alert.alert(
            'Fotoğraf Çek',
            'Expo Go için kamera erişimi gerekli. Demo modunda simülasyon yapılacak.',
            [
                { text: 'İptal', style: 'cancel' },
                { text: 'Demo Tara', onPress: simulateScan },
            ]
        );
    };

    const handlePickImage = () => {
        Alert.alert(
            'Görsel Seç',
            'Galeriden görsel seçme özelliği. Demo modunda simülasyon yapılacak.',
            [
                { text: 'İptal', style: 'cancel' },
                { text: 'Demo Tara', onPress: simulateScan },
            ]
        );
    };

    const correctCount = results?.filter(r => r.isCorrect).length || 0;
    const totalCount = results?.length || 0;
    const scorePercent = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

    return (
        <View style={styles.container}>
            <ScrollView style={styles.scrollView}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>📋 Optik Okuyucu</Text>
                    <Text style={styles.subtitle}>
                        Sınav kağıtlarını tarayın ve otomatik değerlendirin
                    </Text>
                </View>

                {/* User Info */}
                <View style={styles.userInfo}>
                    <Text style={styles.userText}>
                        👤 {user?.firstName} {user?.lastName}
                    </Text>
                    <Text style={styles.roleText}>{user?.role?.toUpperCase()}</Text>
                </View>

                {/* Template Info */}
                <View style={styles.templateCard}>
                    <Text style={styles.templateTitle}>Aktif Şablon</Text>
                    <Text style={styles.templateName}>{SIMPLE_TEMPLATE.name}</Text>
                    <Text style={styles.templateInfo}>
                        {SIMPLE_TEMPLATE.questionCount} soru • {SIMPLE_TEMPLATE.options.join(', ')} şıkları
                    </Text>
                </View>

                {/* Scan Actions */}
                <View style={styles.actions}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={handleTakePhoto}
                        disabled={scanning}
                    >
                        <Text style={styles.actionIcon}>📷</Text>
                        <Text style={styles.actionText}>Fotoğraf Çek</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={handlePickImage}
                        disabled={scanning}
                    >
                        <Text style={styles.actionIcon}>🖼️</Text>
                        <Text style={styles.actionText}>Galeriden Seç</Text>
                    </TouchableOpacity>
                </View>

                {/* Scanning Indicator */}
                {scanning && (
                    <View style={styles.scanningContainer}>
                        <ActivityIndicator size="large" color="#7c3aed" />
                        <Text style={styles.scanningText}>Optik form taranıyor...</Text>
                    </View>
                )}

                {/* Results */}
                {results && (
                    <View style={styles.resultsContainer}>
                        {/* Score Summary */}
                        <View style={styles.scoreCard}>
                            <Text style={styles.scoreTitle}>Tarama Sonucu</Text>
                            <Text style={styles.scoreValue}>
                                {correctCount} / {totalCount}
                            </Text>
                            <Text style={styles.scorePercent}>%{scorePercent}</Text>
                            <View style={styles.progressBar}>
                                <View
                                    style={[
                                        styles.progressFill,
                                        { width: `${scorePercent}%` }
                                    ]}
                                />
                            </View>
                        </View>

                        {/* Answer Details */}
                        <View style={styles.detailsCard}>
                            <Text style={styles.detailsTitle}>Cevap Detayları</Text>
                            {results.map((result, index) => (
                                <View
                                    key={index}
                                    style={[
                                        styles.answerRow,
                                        result.isCorrect ? styles.correctRow : styles.wrongRow
                                    ]}
                                >
                                    <Text style={styles.questionNum}>S{result.questionNumber}</Text>
                                    <Text style={styles.detectedText}>
                                        Tespit: {result.detectedAnswer}
                                    </Text>
                                    <Text style={styles.correctText}>
                                        Doğru: {result.correctAnswer}
                                    </Text>
                                    <Text style={[
                                        styles.statusIcon,
                                        result.isCorrect ? styles.correctIcon : styles.wrongIcon
                                    ]}>
                                        {result.isCorrect ? '✅' : '❌'}
                                    </Text>
                                </View>
                            ))}
                        </View>

                        {/* Actions */}
                        <TouchableOpacity
                            style={styles.newScanButton}
                            onPress={() => setResults(null)}
                        >
                            <Text style={styles.newScanText}>Yeni Tarama</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f0f1a',
    },
    scrollView: {
        flex: 1,
    },
    header: {
        padding: 20,
        paddingTop: 40,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#f1f5f9',
    },
    subtitle: {
        fontSize: 14,
        color: '#94a3b8',
        marginTop: 4,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        marginBottom: 16,
    },
    userText: {
        color: '#f1f5f9',
        fontSize: 14,
    },
    roleText: {
        color: '#7c3aed',
        fontSize: 12,
        fontWeight: '600',
        backgroundColor: 'rgba(124, 58, 237, 0.2)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    templateCard: {
        margin: 20,
        padding: 16,
        backgroundColor: '#1a1a2e',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#334155',
    },
    templateTitle: {
        fontSize: 12,
        color: '#94a3b8',
        marginBottom: 4,
    },
    templateName: {
        fontSize: 18,
        fontWeight: '600',
        color: '#f1f5f9',
    },
    templateInfo: {
        fontSize: 13,
        color: '#94a3b8',
        marginTop: 4,
    },
    actions: {
        flexDirection: 'row',
        gap: 12,
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    actionButton: {
        flex: 1,
        backgroundColor: '#7c3aed',
        borderRadius: 12,
        padding: 20,
        alignItems: 'center',
    },
    actionIcon: {
        fontSize: 28,
        marginBottom: 8,
    },
    actionText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    scanningContainer: {
        alignItems: 'center',
        padding: 40,
    },
    scanningText: {
        color: '#94a3b8',
        marginTop: 16,
        fontSize: 16,
    },
    resultsContainer: {
        padding: 20,
    },
    scoreCard: {
        backgroundColor: '#1a1a2e',
        borderRadius: 16,
        padding: 24,
        alignItems: 'center',
        marginBottom: 20,
    },
    scoreTitle: {
        fontSize: 14,
        color: '#94a3b8',
        marginBottom: 8,
    },
    scoreValue: {
        fontSize: 48,
        fontWeight: 'bold',
        color: '#f1f5f9',
    },
    scorePercent: {
        fontSize: 24,
        color: '#7c3aed',
        fontWeight: '600',
    },
    progressBar: {
        width: '100%',
        height: 8,
        backgroundColor: '#334155',
        borderRadius: 4,
        marginTop: 16,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#7c3aed',
        borderRadius: 4,
    },
    detailsCard: {
        backgroundColor: '#1a1a2e',
        borderRadius: 16,
        padding: 16,
    },
    detailsTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#f1f5f9',
        marginBottom: 12,
    },
    answerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 12,
        borderRadius: 8,
        marginBottom: 8,
    },
    correctRow: {
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
    },
    wrongRow: {
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
    },
    questionNum: {
        width: 32,
        fontWeight: '600',
        color: '#f1f5f9',
    },
    detectedText: {
        flex: 1,
        color: '#94a3b8',
        fontSize: 13,
    },
    correctText: {
        flex: 1,
        color: '#94a3b8',
        fontSize: 13,
    },
    statusIcon: {
        fontSize: 18,
    },
    correctIcon: {
        color: '#10b981',
    },
    wrongIcon: {
        color: '#ef4444',
    },
    newScanButton: {
        backgroundColor: '#334155',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        marginTop: 20,
    },
    newScanText: {
        color: '#f1f5f9',
        fontSize: 16,
        fontWeight: '600',
    },
    accessDenied: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    accessDeniedIcon: {
        fontSize: 64,
        marginBottom: 16,
    },
    accessDeniedTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#f1f5f9',
        marginBottom: 8,
    },
    accessDeniedText: {
        fontSize: 14,
        color: '#94a3b8',
        textAlign: 'center',
    },
});
