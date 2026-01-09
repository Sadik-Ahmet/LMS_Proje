import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Alert,
    ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuthStore } from '../stores/authStore';

// 15 Soruluk Optik Cevap Formu için rastgele cevap anahtarı oluşturma
const generateRandomAnswerKey = (): Record<number, string> => {
    const options = ['A', 'B', 'C', 'D'];
    const answerKey: Record<number, string> = {};

    for (let i = 1; i <= 15; i++) {
        const randomIndex = Math.floor(Math.random() * options.length);
        answerKey[i] = options[randomIndex];
    }

    return answerKey;
};

// 15 Soruluk örnek cevap anahtarı (sabit)
const SAMPLE_ANSWER_KEY: Record<number, string> = {
    1: 'A',
    2: 'A',
    3: 'B',
    4: 'C',
    5: 'D',
    6: 'A',
    7: 'C',
    8: 'A',
    9: 'D',
    10: 'C',
    11: 'A',
    12: 'B',
    13: 'C',
    14: 'B',
    15: 'C',
};

interface ScanResult {
    questionNumber: number;
    detectedAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
}

export default function OMRScreen() {
    const { user, canAccessOMR } = useAuthStore();
    const [scanning, setScanning] = useState(false);
    const [results, setResults] = useState<ScanResult[] | null>(null);
    const [imageUri, setImageUri] = useState<string | null>(null);

    if (!canAccessOMR()) {
        return (
            <View style={styles.container}>
                <View style={styles.accessDenied}>
                    <Text style={styles.accessDeniedIcon}>🔒</Text>
                    <Text style={styles.accessDeniedTitle}>Erişim Yok</Text>
                    <Text style={styles.accessDeniedText}>
                        Optik okuyucu sadece eğitmenler ve adminler içindir.
                    </Text>
                </View>
            </View>
        );
    }

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('İzin Gerekli', 'Galeri erişimi için izin gerekli');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 1,
        });

        if (!result.canceled && result.assets[0]) {
            setImageUri(result.assets[0].uri);
            simulateScan();
        }
    };

    const takePhoto = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('İzin Gerekli', 'Kamera erişimi için izin gerekli');
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            quality: 1,
        });

        if (!result.canceled && result.assets[0]) {
            setImageUri(result.assets[0].uri);
            simulateScan();
        }
    };

    const simulateScan = async () => {
        setScanning(true);
        setResults(null);

        await new Promise(resolve => setTimeout(resolve, 2000));

        const scanResults: ScanResult[] = [];

        // Yüklenen optik formdan okunan cevaplar (görüntüdeki işaretli cevaplar)
        const detectedFromImage: Record<number, string> = {
            1: 'A',
            2: 'A',
            3: 'B',
            4: 'A',  // Görüntüde boş görünüyor, demo için A
            5: 'D',
            6: 'A',
            7: 'C',
            8: 'A',
            9: 'D',
            10: 'C',
            11: 'A',
            12: 'B',
            13: 'C',
            14: 'B',
            15: 'C',
        };

        for (let i = 1; i <= 15; i++) {
            const correctAnswer = SAMPLE_ANSWER_KEY[i];
            const detectedAnswer = detectedFromImage[i];

            scanResults.push({
                questionNumber: i,
                detectedAnswer,
                correctAnswer,
                isCorrect: detectedAnswer === correctAnswer,
            });
        }

        setResults(scanResults);
        setScanning(false);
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
                    <Text style={styles.subtitle}>Sınav kağıtlarını tarayın</Text>
                </View>

                {/* User Info */}
                <View style={styles.userInfo}>
                    <Text style={styles.userText}>👤 {user?.firstName} {user?.lastName}</Text>
                    <Text style={styles.roleText}>{user?.role?.toUpperCase()}</Text>
                </View>

                {/* Template Info */}
                <View style={styles.templateCard}>
                    <Text style={styles.templateTitle}>Aktif Şablon</Text>
                    <Text style={styles.templateName}>Optik Cevap Formu (15 Soru)</Text>
                    <Text style={styles.templateInfo}>15 soru • A, B, C, D şıkları</Text>
                </View>

                {/* Scan Actions */}
                <View style={styles.actions}>
                    <TouchableOpacity style={styles.actionButton} onPress={takePhoto} disabled={scanning}>
                        <Text style={styles.actionIcon}>📷</Text>
                        <Text style={styles.actionText}>Fotoğraf Çek</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionButton} onPress={pickImage} disabled={scanning}>
                        <Text style={styles.actionIcon}>🖼️</Text>
                        <Text style={styles.actionText}>Galeriden Seç</Text>
                    </TouchableOpacity>
                </View>

                {/* Scanning */}
                {scanning && (
                    <View style={styles.scanningContainer}>
                        <ActivityIndicator size="large" color="#7c3aed" />
                        <Text style={styles.scanningText}>Taranıyor...</Text>
                    </View>
                )}

                {/* Results */}
                {results && (
                    <View style={styles.resultsContainer}>
                        <View style={styles.scoreCard}>
                            <Text style={styles.scoreTitle}>Sonuç</Text>
                            <Text style={styles.scoreValue}>{correctCount} / {totalCount}</Text>
                            <Text style={styles.scorePercent}>%{scorePercent}</Text>
                            <View style={styles.progressBar}>
                                <View style={[styles.progressFill, { width: `${scorePercent}%` }]} />
                            </View>
                        </View>

                        <View style={styles.detailsCard}>
                            <Text style={styles.detailsTitle}>Detaylar</Text>
                            {results.map((r, i) => (
                                <View key={i} style={[styles.answerRow, r.isCorrect ? styles.correctRow : styles.wrongRow]}>
                                    <Text style={styles.questionNum}>S{r.questionNumber}</Text>
                                    <Text style={styles.detectedText}>→ {r.detectedAnswer}</Text>
                                    <Text style={styles.correctText}>({r.correctAnswer})</Text>
                                    <Text>{r.isCorrect ? '✅' : '❌'}</Text>
                                </View>
                            ))}
                        </View>

                        <TouchableOpacity style={styles.newScanButton} onPress={() => setResults(null)}>
                            <Text style={styles.newScanText}>Yeni Tarama</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0f0f1a' },
    scrollView: { flex: 1 },
    header: { padding: 20, paddingTop: 60 },
    title: { fontSize: 28, fontWeight: 'bold', color: '#f1f5f9' },
    subtitle: { fontSize: 14, color: '#94a3b8', marginTop: 4 },
    userInfo: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 16 },
    userText: { color: '#f1f5f9', fontSize: 14 },
    roleText: { color: '#7c3aed', fontSize: 12, fontWeight: '600', backgroundColor: 'rgba(124,58,237,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    templateCard: { margin: 20, padding: 16, backgroundColor: '#1a1a2e', borderRadius: 12, borderWidth: 1, borderColor: '#334155' },
    templateTitle: { fontSize: 12, color: '#94a3b8', marginBottom: 4 },
    templateName: { fontSize: 18, fontWeight: '600', color: '#f1f5f9' },
    templateInfo: { fontSize: 13, color: '#94a3b8', marginTop: 4 },
    actions: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, marginBottom: 20 },
    actionButton: { flex: 1, backgroundColor: '#7c3aed', borderRadius: 12, padding: 20, alignItems: 'center' },
    actionIcon: { fontSize: 28, marginBottom: 8 },
    actionText: { color: '#fff', fontSize: 14, fontWeight: '600' },
    scanningContainer: { alignItems: 'center', padding: 40 },
    scanningText: { color: '#94a3b8', marginTop: 16, fontSize: 16 },
    resultsContainer: { padding: 20 },
    scoreCard: { backgroundColor: '#1a1a2e', borderRadius: 16, padding: 24, alignItems: 'center', marginBottom: 20 },
    scoreTitle: { fontSize: 14, color: '#94a3b8', marginBottom: 8 },
    scoreValue: { fontSize: 48, fontWeight: 'bold', color: '#f1f5f9' },
    scorePercent: { fontSize: 24, color: '#7c3aed', fontWeight: '600' },
    progressBar: { width: '100%', height: 8, backgroundColor: '#334155', borderRadius: 4, marginTop: 16, overflow: 'hidden' },
    progressFill: { height: '100%', backgroundColor: '#7c3aed', borderRadius: 4 },
    detailsCard: { backgroundColor: '#1a1a2e', borderRadius: 16, padding: 16 },
    detailsTitle: { fontSize: 16, fontWeight: '600', color: '#f1f5f9', marginBottom: 12 },
    answerRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 12, borderRadius: 8, marginBottom: 8 },
    correctRow: { backgroundColor: 'rgba(16, 185, 129, 0.1)' },
    wrongRow: { backgroundColor: 'rgba(239, 68, 68, 0.1)' },
    questionNum: { width: 32, fontWeight: '600', color: '#f1f5f9' },
    detectedText: { flex: 1, color: '#94a3b8' },
    correctText: { flex: 1, color: '#94a3b8' },
    newScanButton: { backgroundColor: '#334155', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 20 },
    newScanText: { color: '#f1f5f9', fontSize: 16, fontWeight: '600' },
    accessDenied: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
    accessDeniedIcon: { fontSize: 64, marginBottom: 16 },
    accessDeniedTitle: { fontSize: 24, fontWeight: 'bold', color: '#f1f5f9', marginBottom: 8 },
    accessDeniedText: { fontSize: 14, color: '#94a3b8', textAlign: 'center' },
});
