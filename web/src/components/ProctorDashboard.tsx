'use client';

import React, { useState, useEffect } from 'react';
import { Users, Eye, AlertTriangle, CheckCircle, Camera, Monitor } from 'lucide-react';

interface LiveSession {
    id: string;
    student_name: string;
    student_email: string;
    started_at: string;
    total_alerts: number;
    identity_verified: boolean;
    latest_snapshot?: string;
}

interface ProctorDashboardProps {
    quizId: string;
}

export default function ProctorDashboard({ quizId }: ProctorDashboardProps) {
    const [liveSessions, setLiveSessions] = useState<LiveSession[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedSession, setSelectedSession] = useState<string | null>(null);
    const [refreshInterval, setRefreshInterval] = useState(5000); // 5 seconds

    useEffect(() => {
        loadLiveSessions();

        const interval = setInterval(loadLiveSessions, refreshInterval);
        return () => clearInterval(interval);
    }, [quizId, refreshInterval]);

    const loadLiveSessions = async () => {
        try {
            const response = await fetch(`/api/v1/proctoring/live/${quizId}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
            });

            if (response.ok) {
                const data = await response.json();
                setLiveSessions(data.liveSessions);
            }
        } catch (error) {
            console.error('Load live sessions error:', error);
        } finally {
            setLoading(false);
        }
    };

    const getAlertColor = (alertCount: number) => {
        if (alertCount === 0) return 'text-green-600 bg-green-50';
        if (alertCount < 3) return 'text-yellow-600 bg-yellow-50';
        if (alertCount < 5) return 'text-orange-600 bg-orange-50';
        return 'text-red-600 bg-red-50';
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl shadow-lg p-6 text-white">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold mb-2">Live Proctoring Dashboard</h2>
                        <p className="text-indigo-100">
                            Monitoring {liveSessions.length} active exam session(s)
                        </p>
                    </div>
                    <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-3">
                        <div className="flex items-center gap-2">
                            <Eye size={24} />
                            <span className="text-3xl font-bold">{liveSessions.length}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Live sessions grid */}
            {liveSessions.length === 0 ? (
                <div className="bg-white rounded-lg shadow p-12 text-center">
                    <Users className="mx-auto text-gray-400 mb-4" size={48} />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                        No Active Sessions
                    </h3>
                    <p className="text-gray-500">
                        Students will appear here when they start the exam
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {liveSessions.map((session) => (
                        <div
                            key={session.id}
                            className={`bg-white rounded-lg shadow-md border-2 transition-all cursor-pointer hover:shadow-lg ${selectedSession === session.id
                                    ? 'border-indigo-600'
                                    : 'border-gray-200'
                                }`}
                            onClick={() => setSelectedSession(session.id)}
                        >
                            {/* Webcam snapshot */}
                            <div className="relative h-40 bg-gray-900 rounded-t-lg overflow-hidden">
                                {session.latest_snapshot ? (
                                    <img
                                        src={session.latest_snapshot}
                                        alt={session.student_name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="flex items-center justify-center h-full">
                                        <Camera className="text-gray-600" size={32} />
                                    </div>
                                )}

                                {/* Live indicator */}
                                <div className="absolute top-2 left-2 bg-red-600 text-white px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1">
                                    <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                                    LIVE
                                </div>

                                {/* Alert badge */}
                                {session.total_alerts > 0 && (
                                    <div className="absolute top-2 right-2">
                                        <div className="bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                                            {session.total_alerts}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Student info */}
                            <div className="p-4">
                                <h3 className="font-semibold text-gray-900 truncate mb-1">
                                    {session.student_name}
                                </h3>
                                <p className="text-xs text-gray-500 truncate mb-3">
                                    {session.student_email}
                                </p>

                                {/* Status indicators */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-600">Identity</span>
                                        {session.identity_verified ? (
                                            <span className="flex items-center gap-1 text-green-600">
                                                <CheckCircle size={14} />
                                                Verified
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1 text-red-600">
                                                <AlertTriangle size={14} />
                                                Not Verified
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-600">Alerts</span>
                                        <span
                                            className={`px-2 py-0.5 rounded-full font-medium ${getAlertColor(
                                                session.total_alerts
                                            )}`}
                                        >
                                            {session.total_alerts}
                                        </span>
                                    </div>

                                    <div className="text-xs text-gray-500 pt-2 border-t">
                                        Started{' '}
                                        {new Date(session.started_at).toLocaleTimeString()}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Auto-refresh control */}
            <div className="bg-gray-50 rounded-lg p-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-700">
                    <Monitor size={16} />
                    <span>Auto-refreshing every {refreshInterval / 1000}s</span>
                </div>
                <select
                    value={refreshInterval}
                    onChange={(e) => setRefreshInterval(Number(e.target.value))}
                    className="px-3 py-1 border border-gray-300 rounded-md text-sm"
                >
                    <option value={3000}>3 seconds</option>
                    <option value={5000}>5 seconds</option>
                    <option value={10000}>10 seconds</option>
                    <option value={30000}>30 seconds</option>
                </select>
            </div>
        </div>
    );
}
