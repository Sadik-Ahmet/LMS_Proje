'use client';

import React, { useRef, useState, useEffect } from 'react';

interface VideoPlayerProps {
    src: string;
    title?: string;
    moduleId?: string;
    onProgress?: (seconds: number) => void;
    onComplete?: () => void;
    initialPosition?: number; // Resume from saved position
}

export default function VideoPlayer({
    src,
    title,
    moduleId,
    onProgress,
    onComplete,
    initialPosition = 0,
}: VideoPlayerProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(1);
    const [playbackRate, setPlaybackRate] = useState(1);
    const [showControls, setShowControls] = useState(true);
    const [isHLS, setIsHLS] = useState(false);

    useEffect(() => {
        // Check if HLS/DASH
        if (src.includes('.m3u8')) {
            setIsHLS(true);
            loadHLSVideo();
        }

        // Resume from saved position
        if (initialPosition > 0 && videoRef.current) {
            videoRef.current.currentTime = initialPosition;
        }
    }, [src]);

    const loadHLSVideo = async () => {
        if (typeof window === 'undefined') return;

        // HLS.js for browsers that don't support native HLS
        if (videoRef.current && !videoRef.current.canPlayType('application/vnd.apple.mpegurl')) {
            const Hls = (await import('hls.js')).default;

            if (Hls.isSupported()) {
                const hls = new Hls({
                    enableWorker: true,
                    lowLatencyMode: true,
                });

                hls.loadSource(src);
                hls.attachMedia(videoRef.current);

                hls.on(Hls.Events.MANIFEST_PARSED, () => {
                    console.log('HLS manifest loaded');
                });

                hls.on(Hls.Events.ERROR, (event, data) => {
                    console.error('HLS Error:', data);
                });
            }
        }
    };

    const togglePlay = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    const handleTimeUpdate = () => {
        if (videoRef.current) {
            const current = videoRef.current.currentTime;
            setCurrentTime(current);

            // Save progress every 5 seconds
            if (Math.floor(current) % 5 === 0 && onProgress) {
                onProgress(current);
            }
        }
    };

    const handleLoadedMetadata = () => {
        if (videoRef.current) {
            setDuration(videoRef.current.duration);
        }
    };

    const handleEnded = () => {
        setIsPlaying(false);
        if (onComplete) {
            onComplete();
        }
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        const time = parseFloat(e.target.value);
        if (videoRef.current) {
            videoRef.current.currentTime = time;
            setCurrentTime(time);
        }
    };

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const vol = parseFloat(e.target.value);
        setVolume(vol);
        if (videoRef.current) {
            videoRef.current.volume = vol;
        }
    };

    const changePlaybackRate = (rate: number) => {
        setPlaybackRate(rate);
        if (videoRef.current) {
            videoRef.current.playbackRate = rate;
        }
    };

    const toggleFullscreen = () => {
        if (videoRef.current) {
            if (document.fullscreenElement) {
                document.exitFullscreen();
            } else {
                videoRef.current.requestFullscreen();
            }
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="video-player-container bg-black rounded-lg overflow-hidden">
            {title && (
                <div className="video-header bg-gray-900 px-4 py-2">
                    <h3 className="text-white font-medium">{title}</h3>
                </div>
            )}

            <div
                className="relative"
                onMouseEnter={() => setShowControls(true)}
                onMouseLeave={() => setShowControls(isPlaying ? false : true)}
            >
                <video
                    ref={videoRef}
                    className="w-full aspect-video"
                    src={!isHLS ? src : undefined}
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    onEnded={handleEnded}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                >
                    Your browser does not support video playback.
                </video>

                {/* Custom Controls */}
                {showControls && (
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                        {/* Progress Bar */}
                        <input
                            type="range"
                            min="0"
                            max={duration || 0}
                            value={currentTime}
                            onChange={handleSeek}
                            className="w-full mb-2 cursor-pointer"
                            style={{
                                background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${(currentTime / duration) * 100}%, #4b5563 ${(currentTime / duration) * 100}%, #4b5563 100%)`,
                            }}
                        />

                        <div className="flex items-center justify-between text-white">
                            <div className="flex items-center space-x-3">
                                {/* Play/Pause */}
                                <button
                                    onClick={togglePlay}
                                    className="hover:text-blue-400 transition"
                                >
                                    {isPlaying ? '⏸️' : '▶️'}
                                </button>

                                {/* Time */}
                                <span className="text-sm">
                                    {formatTime(currentTime)} / {formatTime(duration)}
                                </span>

                                {/* Volume */}
                                <div className="flex items-center space-x-2">
                                    <span>🔊</span>
                                    <input
                                        type="range"
                                        min="0"
                                        max="1"
                                        step="0.1"
                                        value={volume}
                                        onChange={handleVolumeChange}
                                        className="w-20"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center space-x-3">
                                {/* Playback Speed */}
                                <select
                                    value={playbackRate}
                                    onChange={(e) => changePlaybackRate(parseFloat(e.target.value))}
                                    className="bg-gray-700 text-white rounded px-2 py-1 text-sm"
                                >
                                    <option value="0.5">0.5x</option>
                                    <option value="0.75">0.75x</option>
                                    <option value="1">1x</option>
                                    <option value="1.25">1.25x</option>
                                    <option value="1.5">1.5x</option>
                                    <option value="2">2x</option>
                                </select>

                                {/* Fullscreen */}
                                <button
                                    onClick={toggleFullscreen}
                                    className="hover:text-blue-400 transition"
                                >
                                    ⛶
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
