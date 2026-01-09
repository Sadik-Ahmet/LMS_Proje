import React, { useRef, useEffect, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import Video from 'react-native-video';
import Slider from '@react-native-community/slider';

interface MobileVideoPlayerProps {
    uri: string;
    title?: string;
    onProgress?: (seconds: number) => void;
    onComplete?: () => void;
    initialPosition?: number;
}

export default function MobileVideoPlayer({
    uri,
    title,
    onProgress,
    onComplete,
    initialPosition = 0,
}: MobileVideoPlayerProps) {
    const videoRef = useRef<Video>(null);
    const [paused, setPaused] = useState(true);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [rate, setRate] = useState(1.0);
    const [showControls, setShowControls] = useState(true);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (initialPosition > 0 && videoRef.current) {
            videoRef.current.seek(initialPosition);
        }
    }, []);

    const handleProgress = (data: any) => {
        setCurrentTime(data.currentTime);

        // Save progress every 5 seconds
        if (Math.floor(data.currentTime) % 5 === 0 && onProgress) {
            onProgress(data.currentTime);
        }
    };

    const handleLoad = (data: any) => {
        setDuration(data.duration);
        setLoading(false);
    };

    const handleEnd = () => {
        setPaused(true);
        if (onComplete) {
            onComplete();
        }
    };

    const togglePlay = () => {
        setPaused(!paused);
    };

    const handleSeek = (value: number) => {
        if (videoRef.current) {
            videoRef.current.seek(value);
        }
    };

    const changeRate = (newRate: number) => {
        setRate(newRate);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <View style={styles.container}>
            {title && (
                <View style={styles.header}>
                    <Text style={styles.title}>{title}</Text>
                </View>
            )}

            <TouchableOpacity
                style={styles.videoContainer}
                activeOpacity={1}
                onPress={() => setShowControls(!showControls)}
            >
                <Video
                    ref={videoRef}
                    source={{ uri }}
                    style={styles.video}
                    paused={paused}
                    rate={rate}
                    onProgress={handleProgress}
                    onLoad={handleLoad}
                    onEnd={handleEnd}
                    resizeMode="contain"
                    controls={false}
                    repeat={false}
                />

                {loading && (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#fff" />
                    </View>
                )}

                {showControls && !loading && (
                    <View style={styles.controls}>
                        {/* Play/Pause Button */}
                        <TouchableOpacity style={styles.playButton} onPress={togglePlay}>
                            <Text style={styles.playIcon}>{paused ? '▶️' : '⏸️'}</Text>
                        </TouchableOpacity>

                        {/* Progress Bar */}
                        <View style={styles.progressContainer}>
                            <Slider
                                style={styles.slider}
                                minimumValue={0}
                                maximumValue={duration}
                                value={currentTime}
                                onValueChange={handleSeek}
                                minimumTrackTintColor="#3b82f6"
                                maximumTrackTintColor="#ffffff40"
                                thumbTintColor="#3b82f6"
                            />
                            <View style={styles.timeContainer}>
                                <Text style={styles.timeText}>
                                    {formatTime(currentTime)} / {formatTime(duration)}
                                </Text>
                            </View>
                        </View>

                        {/* Speed Control */}
                        <View style={styles.speedContainer}>
                            {[0.5, 0.75, 1, 1.25, 1.5, 2].map((speed) => (
                                <TouchableOpacity
                                    key={speed}
                                    style={[
                                        styles.speedButton,
                                        rate === speed && styles.speedButtonActive,
                                    ]}
                                    onPress={() => changeRate(speed)}
                                >
                                    <Text
                                        style={[
                                            styles.speedText,
                                            rate === speed && styles.speedTextActive,
                                        ]}
                                    >
                                        {speed}x
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                )}
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#000',
        borderRadius: 8,
        overflow: 'hidden',
    },
    header: {
        backgroundColor: '#1a1a1a',
        padding: 12,
    },
    title: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    videoContainer: {
        position: 'relative',
        aspectRatio: 16 / 9,
    },
    video: {
        width: '100%',
        height: '100%',
    },
    loadingContainer: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.7)',
    },
    controls: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
    },
    playButton: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'rgba(255,255,255,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    playIcon: {
        fontSize: 24,
    },
    progressContainer: {
        position: 'absolute',
        bottom: 60,
        left: 16,
        right: 16,
    },
    slider: {
        width: '100%',
        height: 40,
    },
    timeContainer: {
        marginTop: 4,
    },
    timeText: {
        color: '#fff',
        fontSize: 12,
        textAlign: 'center',
    },
    speedContainer: {
        position: 'absolute',
        bottom: 16,
        flexDirection: 'row',
        gap: 8,
    },
    speedButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 4,
        backgroundColor: 'rgba(255,255,255,0.2)',
    },
    speedButtonActive: {
        backgroundColor: '#3b82f6',
    },
    speedText: {
        color: '#fff',
        fontSize: 12,
    },
    speedTextActive: {
        fontWeight: 'bold',
    },
});
