'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Camera, AlertCircle, CheckCircle, Users, Video } from 'lucide-react';

interface ExamProctoringProps {
    sessionId: string;
    quizId: string;
    onIdentityVerified: () => void;
    onSessionEnd: () => void;
    settings: {
        require_webcam: boolean;
        require_identity_verification: boolean;
        snapshot_interval_seconds: number;
        detect_multiple_faces: boolean;
        detect_no_face: boolean;
    };
}

export default function ExamProctoring({
    sessionId,
    quizId,
    onIdentityVerified,
    onSessionEnd,
    settings,
}: ExamProctoringProps) {
    const [webcamActive, setWebcamActive] = useState(false);
    const [identityVerified, setIdentityVerified] = useState(false);
    const [alerts, setAlerts] = useState<any[]>([]);
    const [snapshotCount, setSnapshotCount] = useState(0);

    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const snapshotIntervalRef = useRef<NodeJS.Timeout | null>(null);

    // Initialize webcam
    useEffect(() => {
        if (settings.require_webcam) {
            initWebcam();
        }

        return () => {
            stopWebcam();
        };
    }, [settings.require_webcam]);

    // Start snapshot interval after identity verification
    useEffect(() => {
        if (identityVerified && settings.snapshot_interval_seconds > 0) {
            startSnapshotInterval();
        }

        return () => {
            if (snapshotIntervalRef.current) {
                clearInterval(snapshotIntervalRef.current);
            }
        };
    }, [identityVerified, settings.snapshot_interval_seconds]);

    const initWebcam = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 1280, height: 720 },
                audio: false,
            });

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                streamRef.current = stream;
                setWebcamActive(true);
            }
        } catch (error) {
            console.error('Webcam access error:', error);
            alert('Webcam access is required for this exam. Please allow camera access.');
        }
    };

    const stopWebcam = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
            setWebcamActive(false);
        }
    };

    const captureSnapshot = async (): Promise<Blob | null> => {
        if (!videoRef.current || !canvasRef.current) return null;

        const canvas = canvasRef.current;
        const video = videoRef.current;

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const context = canvas.getContext('2d');
        if (!context) return null;

        context.drawImage(video, 0, 0);

        return new Promise((resolve) => {
            canvas.toBlob((blob) => {
                resolve(blob);
            }, 'image/jpeg', 0.85);
        });
    };

    const uploadIdentityPhoto = async () => {
        const blob = await captureSnapshot();
        if (!blob) return;

        const formData = new FormData();
        formData.append('photo', blob, 'identity.jpg');

        try {
            const response = await fetch(`/api/v1/proctoring/sessions/${sessionId}/identity`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
                body: formData,
            });

            if (response.ok) {
                setIdentityVerified(true);
                onIdentityVerified();
            } else {
                const data = await response.json();
                alert(`Identity verification failed: ${data.reason || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Identity upload error:', error);
            alert('Failed to upload identity photo');
        }
    };

    const uploadSnapshot = async () => {
        const blob = await captureSnapshot();
        if (!blob) return;

        const formData = new FormData();
        formData.append('snapshot', blob, `snapshot_${Date.now()}.jpg`);

        try {
            const response = await fetch(`/api/v1/proctoring/sessions/${sessionId}/snapshot`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
                body: formData,
            });

            if (response.ok) {
                const data = await response.json();
                setSnapshotCount(prev => prev + 1);

                if (data.alerts && data.alerts.length > 0) {
                    setAlerts(prev => [...prev, ...data.alerts]);
                }
            }
        } catch (error) {
            console.error('Snapshot upload error:', error);
        }
    };

    const startSnapshotInterval = () => {
        if (snapshotIntervalRef.current) {
            clearInterval(snapshotIntervalRef.current);
        }

        snapshotIntervalRef.current = setInterval(() => {
            uploadSnapshot();
        }, settings.snapshot_interval_seconds * 1000);

        // Upload first snapshot immediately
        uploadSnapshot();
    };

    const handleEndSession = async () => {
        try {
            await fetch(`/api/v1/proctoring/sessions/${sessionId}/end`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
            });

            stopWebcam();
            onSessionEnd();
        } catch (error) {
            console.error('End session error:', error);
        }
    };

    return (
        <div className="fixed bottom-4 right-4 z-50">
            {/* Webcam preview */}
            <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-white">
                        <Video size={18} />
                        <span className="font-medium text-sm">Proctoring Active</span>
                    </div>
                    {webcamActive && (
                        <div className="flex items-center gap-1">
                            <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
                            <span className="text-xs text-white">Recording</span>
                        </div>
                    )}
                </div>

                <div className="p-3">
                    {/* Video preview */}
                    <div className="relative">
                        <video
                            ref={videoRef}
                            autoPlay
                            muted
                            playsInline
                            className="w-64 h-48 bg-gray-900 rounded-lg object-cover"
                        />
                        <canvas ref={canvasRef} className="hidden" />

                        {/* Status overlay */}
                        {!webcamActive && (
                            <div className="absolute inset-0 bg-gray-900 rounded-lg flex items-center justify-center">
                                <Camera className="text-gray-500" size={32} />
                            </div>
                        )}
                    </div>

                    {/* Identity verification */}
                    {settings.require_identity_verification && !identityVerified && webcamActive && (
                        <div className="mt-3">
                            <button
                                onClick={uploadIdentityPhoto}
                                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                            >
                                <Camera size={16} />
                                Verify Identity
                            </button>
                            <p className="text-xs text-gray-500 mt-1 text-center">
                                Take a clear photo of your face
                            </p>
                        </div>
                    )}

                    {/* Status indicators */}
                    <div className="mt-3 space-y-2">
                        {identityVerified && (
                            <div className="flex items-center gap-2 text-green-600 text-sm">
                                <CheckCircle size={16} />
                                <span>Identity Verified</span>
                            </div>
                        )}

                        {snapshotCount > 0 && (
                            <div className="text-xs text-gray-500">
                                {snapshotCount} snapshots captured
                            </div>
                        )}

                        {alerts.length > 0 && (
                            <div className="flex items-center gap-2 text-amber-600 text-sm">
                                <AlertCircle size={16} />
                                <span>{alerts.length} alert(s)</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Alerts panel */}
            {alerts.length > 0 && (
                <div className="mt-2 bg-amber-50 border border-amber-200 rounded-lg p-3 max-w-xs">
                    <div className="flex items-start gap-2">
                        <AlertCircle className="text-amber-600 flex-shrink-0 mt-0.5" size={16} />
                        <div>
                            <p className="text-sm font-medium text-amber-900">
                                Proctoring Alert
                            </p>
                            <p className="text-xs text-amber-700 mt-1">
                                {alerts[alerts.length - 1].details?.message}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
