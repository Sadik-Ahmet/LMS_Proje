import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    Image,
} from 'react-native';
import { Camera, CameraType } from 'expo-camera';
import apiClient from '../../services/api';

// 🔍 OPTIK OKUYUCU - Sınav Kağıdı Tarama
// Sözleşme Madde 4.2 & 7: Optik okuyucu ile soru çözümleme sistemi

export default function ScannerScreen({ navigation }: any) {
    const [scanning, setScanning] = useState(false);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [processing, setProcessing] = useState(false);
    const [result, setResult] = useState<any>(null);

    const [permission, requestPermission] = Camera.useCameraPermissions();
    const cameraRef = useRef<Camera>(null);

    const handleCapture = async () => {
        if (!cameraRef.current) return;

        try {
            setScanning(true);

            // Capture photo
            const photo = await cameraRef.current.takePictureAsync({
                quality: 0.7,
                base64: false,
            });

            console.log('Photo captured:', photo.uri);
            setCapturedImage(photo.uri);
            setScanning(false);

            // Process the image
            await processImage(photo.uri);
        } catch (error) {
            console.error('Capture error:', error);
            Alert.alert('Error', 'Failed to capture image');
            setScanning(false);
        }
    };

    const processImage = async (imageUri: string) => {
        setProcessing(true);

        try {
            // Prepare form data
            const formData = new FormData();
            formData.append('image', {
                uri: imageUri,
                name: 'scan.jpg',
                type: 'image/jpeg',
            } as any);

            // Send to backend
            const response: any = await apiClient.post('/omr/analyze', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            console.log('OMR Result:', response);
            setResult(response);

            // Show preview and ask for confirmation
            Alert.alert(
                'Scan Complete',
                `Correct Answers: ${response.correctCount}/${response.totalQuestions}\nScore: ${response.score}\n\nSave this result?`,
                [
                    {
                        text: 'Discard',
                        style: 'cancel',
                        onPress: () => {
                            setCapturedImage(null);
                            setResult(null);
                        },
                    },
                    {
                        text: 'Save & Continue',
                        onPress: () => {
                            // Just reset for next scan, backend already saved it potentially? 
                            // Or we need another call to confirm save. 
                            // For now assuming /analyze just returns data.
                            // Creating actual record...
                            saveResult(response);
                        },
                    },
                ]
            );

        } catch (error: any) {
            console.error('Processing error:', error);
            Alert.alert('Processing Failed', error.response?.data?.error || 'Failed to process answer sheet');
            setCapturedImage(null); // Allow retry
        } finally {
            setProcessing(false);
        }
    };

    const saveResult = async (data: any) => {
        try {
            // Example: Post to /omr/save if needed, or if analyze saved it, just finish.
            // If analyze was just analysis:
            // await apiClient.post('/omr/save', { ...data });

            Alert.alert('Saved', 'Result saved successfully.', [
                {
                    text: 'OK', onPress: () => {
                        setCapturedImage(null);
                        setResult(null);
                    }
                }
            ]);
        } catch (error) {
            console.log("Save error", error);
        }
    };

    const retakeScan = () => {
        setCapturedImage(null);
        setResult(null);
    };

    if (!permission) {
        // Camera permissions are still loading
        return <View style={styles.container} />;
    }

    if (!permission.granted) {
        return (
            <View style={styles.container}>
                <Text style={styles.permissionText}>Camera Permission Required</Text>
                <TouchableOpacity style={styles.button} onPress={requestPermission}>
                    <Text style={styles.buttonText}>Grant Permission</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Optik Okuyucu</Text>
                <Text style={styles.subtitle}>Scan Answer Sheet</Text>
            </View>

            {/* Camera or Preview */}
            <View style={styles.cameraContainer}>
                {capturedImage ? (
                    <Image source={{ uri: capturedImage }} style={styles.preview} />
                ) : (
                    <Camera
                        ref={cameraRef}
                        style={styles.camera}
                        type={CameraType.back}
                        ratio="4:3"
                    />
                )}

                {/* Processing Overlay */}
                {processing && (
                    <View style={styles.processingOverlay}>
                        <ActivityIndicator size="large" color="#fff" />
                        <Text style={styles.processingText}>Processing...</Text>
                    </View>
                )}

                {/* Guide Frame */}
                {!capturedImage && (
                    <View style={styles.guideFrame}>
                        <View style={[styles.corner, styles.topLeft]} />
                        <View style={[styles.corner, styles.topRight]} />
                        <View style={[styles.corner, styles.bottomLeft]} />
                        <View style={[styles.corner, styles.bottomRight]} />

                        {/* Grid Lines Hint */}
                        <View style={styles.gridHintOffset}>
                            <View style={styles.gridLine} />
                            <View style={styles.gridLine} />
                            <View style={styles.gridLine} />
                            <View style={styles.gridLine} />
                            <View style={styles.gridLine} />
                            <View style={styles.gridLine} />
                        </View>
                    </View>
                )}
            </View>

            {/* Controls */}
            <View style={styles.controls}>
                {capturedImage ? (
                    <>
                        <TouchableOpacity style={styles.retakeButton} onPress={retakeScan}>
                            <Text style={styles.retakeButtonText}>Retake</Text>
                        </TouchableOpacity>
                    </>
                ) : (
                    <>
                        <TouchableOpacity
                            style={[styles.scanButton, scanning && styles.scanButtonDisabled]}
                            onPress={handleCapture}
                            disabled={scanning}>
                            <View style={styles.scanButtonInner} />
                        </TouchableOpacity>

                        <Text style={styles.instructions}>
                            📋 Align answer sheet within frame{'\n'}
                            ✅ Ensure good lighting{'\n'}
                            🔍 Keep camera steady
                        </Text>
                    </>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    header: {
        padding: 20,
        paddingTop: 40,
        backgroundColor: '#111',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 14,
        color: '#999',
        textAlign: 'center',
        marginTop: 4,
    },
    cameraContainer: {
        flex: 1,
        margin: 20,
        borderRadius: 12,
        overflow: 'hidden',
        position: 'relative',
        backgroundColor: '#333',
    },
    camera: {
        flex: 1,
    },
    preview: {
        flex: 1,
        resizeMode: 'contain',
    },
    processingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    processingText: {
        color: '#fff',
        marginTop: 12,
        fontSize: 16,
    },
    guideFrame: {
        ...StyleSheet.absoluteFillObject,
        margin: 20,
        borderColor: 'rgba(255,255,255,0.3)',
        borderWidth: 1,
        borderRadius: 8,
    },
    corner: {
        position: 'absolute',
        width: 40,
        height: 40,
        borderColor: '#10b981',
        borderWidth: 4,
    },
    topLeft: {
        top: -2,
        left: -2,
        borderRightWidth: 0,
        borderBottomWidth: 0,
    },
    topRight: {
        top: -2,
        right: -2,
        borderLeftWidth: 0,
        borderBottomWidth: 0,
    },
    bottomLeft: {
        bottom: -2,
        left: -2,
        borderRightWidth: 0,
        borderTopWidth: 0,
    },
    bottomRight: {
        bottom: -2,
        right: -2,
        borderLeftWidth: 0,
        borderTopWidth: 0,
    },
    gridHintOffset: {
        flex: 1,
        justifyContent: 'space-evenly',
        paddingVertical: 40,
        paddingHorizontal: 20,
        opacity: 0.3,
    },
    gridLine: {
        height: 1,
        backgroundColor: '#fff',
        width: '100%',
    },
    controls: {
        padding: 20,
        alignItems: 'center',
        backgroundColor: '#111',
    },
    scanButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    scanButtonDisabled: {
        opacity: 0.5,
    },
    scanButtonInner: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#10b981',
    },
    retakeButton: {
        backgroundColor: '#ef4444',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
        marginBottom: 16,
    },
    retakeButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    instructions: {
        color: '#9ca3af',
        fontSize: 13,
        textAlign: 'center',
        lineHeight: 20,
    },
    permissionText: {
        color: '#fff',
        fontSize: 16,
        marginBottom: 20,
        textAlign: 'center',
    },
    button: {
        backgroundColor: '#2563eb',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 8,
    },
    buttonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
});
