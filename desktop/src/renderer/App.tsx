import React, { useState, useEffect } from 'react';
import { LoginPage, StudentDashboard, AdminDashboard, ExamView } from './pages';
import './App.css';

interface User {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    role: string;
}

declare global {
    interface Window {
        electronAPI?: {
            storeGet: (key: string) => Promise<any>;
            storeSet: (key: string, value: any) => Promise<void>;
            storeDelete: (key: string) => Promise<void>;
            getOfflineUser: () => Promise<any>;
            saveUser: (user: any, token: string) => Promise<void>;
        };
    }
}

interface Exam {
    id: number;
    title: string;
    description: string;
    exam_code: string;
    duration_minutes: number;
    is_active: boolean;
}

type Page = 'login' | 'student' | 'admin' | 'exam';

function App() {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState<Page>('login');
    const [currentExam, setCurrentExam] = useState<Exam | null>(null);
    const [loading, setLoading] = useState(true);

    // Check for saved session on mount
    useEffect(() => {
        checkSavedSession();
    }, []);

    const checkSavedSession = async () => {
        try {
            let sessionFound = false;

            // 1. Try to restore session
            if (window.electronAPI) {
                const savedToken = await window.electronAPI.storeGet('access_token');
                const result = await window.electronAPI.getOfflineUser();

                if (savedToken && result.success && result.user) {
                    setUser(result.user.user_data);
                    setToken(savedToken);
                    navigateByRole(result.user.user_data.role);
                    sessionFound = true;
                }
            }

            // 2. If no session, perform Auto-Login (Bypass)
            if (!sessionFound) {
                console.log('No session found. Attempting auto-login as student@lms.com...');
                const API_URL = 'http://localhost:5000/api/v1';

                const response = await fetch(`${API_URL}/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: 'student@lms.com', password: 'password123' }),
                });

                const data = await response.json();

                if (response.ok && data.tokens) {
                    console.log('Auto-login successful');

                    // Persist session
                    if (window.electronAPI) {
                        await window.electronAPI.saveUser(data.user, data.tokens.accessToken);
                        await window.electronAPI.storeSet('access_token', data.tokens.accessToken);
                    }

                    setUser(data.user);
                    setToken(data.tokens.accessToken);
                    navigateByRole(data.user.role || 'student');
                } else {
                    console.error('Auto-login failed:', data.error);
                    setToken('error'); // Flag for UI
                }
            }
        } catch (error) {
            console.log('Session check / Auto-login error:', error);
            setToken('error'); // Flag for UI
        } finally {
            setLoading(false);
        }
    };

    const navigateByRole = (role: string) => {
        if (role === 'admin' || role === 'super_admin' || role === 'instructor') {
            setCurrentPage('admin');
        } else {
            setCurrentPage('student');
        }
    };

    const handleLogin = (loggedUser: User, authToken: string) => {
        setUser(loggedUser);
        setToken(authToken);
        navigateByRole(loggedUser.role);
    };

    const handleLogout = async () => {
        try {
            if (window.electronAPI) {
                await window.electronAPI.storeDelete('access_token');
            }
        } catch (error) {
            console.log('Logout cleanup error:', error);
        }
        setUser(null);
        setToken(null);
        setCurrentPage('login');
    };

    const handleStartExam = (exam: Exam) => {
        setCurrentExam(exam);
        setCurrentPage('exam');
    };

    const handleExamComplete = () => {
        setCurrentExam(null);
        setCurrentPage('student');
    };

    const handleExitSeb = () => {
        setCurrentExam(null);
        setCurrentPage('student');
    };

    if (loading) {
        return (
            <div className="loading-screen" style={{ flexDirection: 'column', gap: '20px' }}>
                <div className="spinner" />
                <p>Sistem başlatılıyor...</p>
                <p style={{ fontSize: '14px', opacity: 0.8 }}>Öğrenci girişi yapılıyor (student@lms.com)...</p>
            </div>
        );
    }

    if (!user && currentPage === 'login') {
        return (
            <div className="login-container">
                <div className="login-card">
                    <div style={{ textAlign: 'center', padding: '20px' }}>
                        <div className="logo" style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</div>
                        <h2>Giriş Başarısız</h2>
                        <p>Otomatik giriş yapılamadı.</p>
                        <p style={{ color: 'red', margin: '10px 0' }}>Hata: {token === 'error' ? 'Bağlantı hatası veya hatalı şifre' : 'Bilinmeyen hata'}</p>
                        <button onClick={() => window.location.reload()} className="login-btn">
                            Tekrar Dene
                        </button>
                        <div style={{ marginTop: '20px', borderTop: '1px solid #eee', paddingTop: '20px' }}>
                            <small>Manuel Giriş:</small>
                            <LoginPage onLogin={handleLogin} />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Render based on current page
    switch (currentPage) {
        case 'login':
            return <LoginPage onLogin={handleLogin} />;

        case 'student':
            return user && token ? (
                <StudentDashboard
                    user={user}
                    token={token}
                    onStartExam={handleStartExam}
                    onLogout={handleLogout}
                />
            ) : (
                <LoginPage onLogin={handleLogin} />
            );

        case 'admin':
            return user && token ? (
                <AdminDashboard
                    user={user}
                    token={token}
                    onLogout={handleLogout}
                />
            ) : (
                <LoginPage onLogin={handleLogin} />
            );

        case 'exam':
            return currentExam && token ? (
                <ExamView
                    exam={currentExam}
                    token={token}
                    onComplete={handleExamComplete}
                    onExitSeb={handleExitSeb}
                />
            ) : (
                <StudentDashboard
                    user={user!}
                    token={token!}
                    onStartExam={handleStartExam}
                    onLogout={handleLogout}
                />
            );

        default:
            return <LoginPage onLogin={handleLogin} />;
    }
}

export default App;
