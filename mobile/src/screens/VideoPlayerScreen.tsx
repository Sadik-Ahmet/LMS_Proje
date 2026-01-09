import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    StatusBar,
    ActivityIndicator,
    Alert,
} from 'react-native';
import Video, { OnProgressData, OnLoadData } from 'react-native-video';
import { useRoute, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Slider from '@react-native-community/slider';

const { width, height } = Dimensions.get('window');

interface RouteParams {
    videoUrl: string;
    title?: string;
    moduleId?: string;
    lastPosition?: number;
}

export default function VideoPlayerScreen() {
    const route = useRoute();
    const navigation = useNavigation();
    const { videoUrl, title, moduleId, lastPosition = 0 } = route.params as RouteParams;

    const videoRef = useRef<Video>(null);
    const [paused, setPaused] = useState(false);
    const [currentTime, setCurrentTime] = useState(lastPosition);
    const [duration, setDuration] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [showControls, setShowControls] = useState(true);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [playbackRate, setPlaybackRate] = useState(1.0);
    const [isSeeking, setIsSeeking] = useState(false);

    // Hide controls after 3 seconds of inactivity
    useEffect(() => {
        if (showControls && !paused) {
            const timeout = setTimeout(() => setShowControls(false), 3000);
            return () => clearTimeout(timeout);
        }
    }, [showControls, paused]);

    // Save progress periodically
    useEffect(() => {
        if (!moduleId) return;

        const interval = setInterval(() => {
            if (currentTime > 0 && duration > 0) {
                saveProgress(currentTime);
            }
        }, 10000); // Save every 10 seconds

        return () => clearInterval(interval);
    }, [currentTime, duration, moduleId]);

    const saveProgress = async (position: number) => {
        try {
            // TODO: Call API to save progress
            // await apiClient.post(`/modules/${moduleId}/progress`, {
            //   position,
            //   completed: position / duration > 0.9,
            // });
            console.log('Progress saved:', position);
        } catch (error) {
            console.error('Failed to save progress:', error);
        }
    };

    const onLoad = (data: OnLoadData) => {
        setDuration(data.duration);
        setIsLoading(false);

        // Resume from last position
        if (lastPosition > 0 && videoRef.current) {
            videoRef.current.seek(lastPosition);
        }
    };

    const onProgress = (data: OnProgressData) => {
        if (!isSeeking) {
            setCurrentTime(data.currentTime);
        }
    };

    const onEnd = () => {
        setPaused(true);
        setCurrentTime(0);
        if (videoRef.current) {
            videoRef.current.seek(0);
        }

        // Mark as completed
        if (moduleId) {
            saveProgress(duration);
        }
    };

    const onError = (error: any) => {
        console.error('Video playback error:', error);
        Alert.alert(
            'Playback Error',
            'Failed to load video. Please check your connection and try again.',
            [
                { text: 'Retry', onPress: () => setIsLoading(true) },
                { text: 'Go Back', onPress: () => navigation.goBack() },
            ]
        );
    };

    const togglePlayPause = () => {
        setPaused(!paused);
        setShowControls(true);
    };

    const handleSeek = (value: number) => {
        setCurrentTime(value);
        if (videoRef.current) {
            videoRef.current.seek(value);
        }
        setIsSeeking(false);
    };

    const skipForward = () => {
        const newTime = Math.min(currentTime + 10, duration);
        setCurrentTime(newTime);
        if (videoRef.current) {
            videoRef.current.seek(newTime);
        }
    };

    const skipBackward = () => {
        const newTime = Math.max(currentTime - 10, 0);
        setCurrentTime(newTime);
        if (videoRef.current) {
            videoRef.current.seek(newTime);
        }
    };

    const cyclePlaybackRate = () => {
        const rates = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];
        const currentIndex = rates.indexOf(playbackRate);
        const nextIndex = (currentIndex + 1) % rates.length;
        setPlaybackRate(rates[nextIndex]);
        setShowControls(true);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <View style={styles.container}>
            <StatusBar hidden={isFullscreen} />

            <Video
                ref={videoRef}
                source={{ uri: videoUrl }}
                style={isFullscreen ? styles.videoFullscreen : styles.video}
                paused={paused}
                onLoad={onLoad}
                onProgress={onProgress}
                onEnd={onEnd}
                onError={onError}
                resizeMode="contain"
                rate={playbackRate}
                progressUpdateInterval={1000}
            />

            {/* Loading indicator */}
            {isLoading && (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#FFF" />
                    <Text style={styles.loadingText}>Loading video...</Text>
                </View>
            )}

            {/* Tap to show/hide controls */}
            <TouchableOpacity
                style={styles.tapArea}
                activeOpacity={1}
                onPress={() => setShowControls(!showControls)}
            />

            {/* Controls overlay */}
            {showControls && !isLoading && (
                <View style={styles.controlsContainer}>
                    {/* Top bar */}
                    <View style={styles.topBar}>
                        <TouchableOpacity
                            style={styles.backButton}
                            onPress={() => navigation.goBack()}
                        >
                            <Icon name="arrow-left" size={24} color="#FFF" />
                        </TouchableOpacity>
                        <Text style={styles.title} numberOfLines={1}>
                            {title || 'Video'}
                        </Text>
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={() => setIsFullscreen(!isFullscreen)}
                        >
                            <Icon
                                name={isFullscreen ? 'fullscreen-exit' : 'fullscreen'}
                                size={24}
                                color="#FFF"
                            />
                        </TouchableOpacity>
                    </View>

                    {/* Center play/pause button */}
                    <View style={styles.centerControls}>
                        <TouchableOpacity
                            style={styles.skipButton}
                            onPress={skipBackward}
                        >
                            <Icon name="rewind-10" size={36} color="#FFF" />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.playButton}
                            onPress={togglePlayPause}
                        >
                            <Icon
                                name={paused ? 'play' : 'pause'}
                                size={48}
                                color="#FFF"
                            />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.skipButton}
                            onPress={skipForward}
                        >
                            <Icon name="fast-forward-10" size={36} color="#FFF" />
                        </TouchableOpacity>
                    </View>

                    {/* Bottom bar */}
                    <View style={styles.bottomBar}>
                        {/* Time and slider */}
                        <View style={styles.progressContainer}>
                            <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
                            <Slider
                                style={styles.slider}
                                minimumValue={0}
                                maximumValue={duration}
                                value={currentTime}
                                onValueChange={(value) => {
                                    setIsSeeking(true);
                                    setCurrentTime(value);
                                }}
                                onSlidingComplete={handleSeek}
                                minimumTrackTintColor="#4F46E5"
                                maximumTrackTintColor="#FFF3"
                                thumbTintColor="#4F46E5"
                            />
                            <Text style={styles.timeText}>{formatTime(duration)}</Text>
                        </View>

                        {/* Additional controls */}
                        <View style={styles.additionalControls}>
                            <TouchableOpacity
                                style={styles.speedButton}
                                onPress={cyclePlaybackRate}
                            >
                                <Text style={styles.speedText}>{playbackRate}x</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.iconButton}>
                                <Icon name="closed-caption" size={24} color="#FFF" />
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.iconButton}>
                                <Icon name="cog" size={24} color="#FFF" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    video: {
        width,
        height: width * (9 / 16), // 16:9 aspect ratio
        backgroundColor: '#000',
    },
    videoFullscreen: {
        width: height,
        height: width,
        transform: [{ rotate: '90deg' }],
    },
    loadingContainer: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#000',
    },
    loadingText: {
        color: '#FFF',
        marginTop: 12,
        fontSize: 16,
    },
    tapArea: {
        ...StyleSheet.absoluteFillObject,
    },
    controlsContainer: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'space-between',
    },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: 50,
        paddingBottom: 16,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        flex: 1,
        color: '#FFF',
        fontSize: 16,
        fontWeight: '600',
        marginHorizontal: 12,
    },
    iconButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    centerControls: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 40,
    },
    playButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(79, 70, 229, 0.9)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    skipButton: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    bottomBar: {
        padding: 16,
        paddingBottom: 32,
    },
    progressContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    timeText: {
        color: '#FFF',
        fontSize: 12,
        minWidth: 45,
        textAlign: 'center',
    },
    slider: {
        flex: 1,
        marginHorizontal: 8,
    },
    additionalControls: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    speedButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
    },
    speedText: {
        color: '#FFF',
        fontSize: 14,
        fontWeight: '600',
    },
});
