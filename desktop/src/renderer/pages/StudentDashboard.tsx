import React, { useState, useEffect } from 'react';

const API_URL = 'http://localhost:5000/api/v1';

interface Exam {
    id: number;
    title: string;
    description: string;
    exam_code: string;
    duration_minutes: number;
    start_date: string;
    end_date: string;
    is_active: boolean;
    question_count?: number;
}

interface User {
    id: number;
    first_name: string;
    last_name: string;
    role: string;
}

interface StudentDashboardProps {
    user: User;
    token: string;
    onStartExam: (exam: Exam) => void;
    onLogout: () => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
    user,
    token,
    onStartExam,
    onLogout,
}) => {
    const [exams, setExams] = useState<Exam[]>([]);
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState<number | null>(null);

    useEffect(() => {
        fetchExams();
    }, []);

    const fetchExams = async () => {
        try {
            const response = await fetch(`${API_URL}/exams`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await response.json();
            setExams(data.exams || []);
        } catch (error) {
            console.error('Failed to fetch exams:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadSeb = async (exam: Exam) => {
        setDownloading(exam.id);
        try {
            // Download SEB config file
            const response = await fetch(`${API_URL}/seb/config/${exam.id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (!response.ok) {
                throw new Error('SEB dosyası indirilemedi');
            }

            const blob = await response.blob();

            // Create download link
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `sinav_${exam.exam_code}.seb`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            a.remove();

            // Try to open with SEB (if electron API available)
            if (window.electronAPI?.openSebFile) {
                // Get downloads folder path and open
                const downloadPath = `${process.env.USERPROFILE || process.env.HOME}/Downloads/sinav_${exam.exam_code}.seb`;
                await window.electronAPI.openSebFile(downloadPath);
            }

            alert('SEB dosyası indirildi! Dosyayı açarak sınava girebilirsiniz.');
        } catch (error: any) {
            alert(error.message || 'SEB dosyası indirilemedi');
        } finally {
            setDownloading(null);
        }
    };

    const handleDirectStart = (exam: Exam) => {
        if (confirm(`"${exam.title}" sınavına başlamak istediğinizden emin misiniz?`)) {
            onStartExam(exam);
        }
    };

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <div className="header-left">
                    <h1>🎓 Öğrenci Paneli</h1>
                    <span className="user-name">Hoş geldin, {user.first_name}!</span>
                </div>
                <button onClick={onLogout} className="logout-btn">
                    Çıkış Yap
                </button>
            </header>

            <main className="dashboard-content">
                <h2>📝 Mevcut Sınavlar</h2>

                {loading ? (
                    <div className="loading">Sınavlar yükleniyor...</div>
                ) : exams.length === 0 ? (
                    <div className="empty-state">
                        <p>Şu anda aktif sınav bulunmamaktadır.</p>
                    </div>
                ) : (
                    <div className="exam-grid">
                        {exams.map((exam) => (
                            <div key={exam.id} className="exam-card">
                                <div className="exam-header">
                                    <h3>{exam.title}</h3>
                                    <span className={`status ${exam.is_active ? 'active' : 'inactive'}`}>
                                        {exam.is_active ? '✅ Aktif' : '⏸️ Pasif'}
                                    </span>
                                </div>
                                <p className="exam-description">{exam.description || 'Açıklama yok'}</p>
                                <div className="exam-details">
                                    <span>⏱️ {exam.duration_minutes} dakika</span>
                                    <span>📋 Kod: {exam.exam_code}</span>
                                </div>
                                <div className="exam-actions">
                                    <button
                                        onClick={() => handleDownloadSeb(exam)}
                                        className="seb-btn"
                                        disabled={downloading === exam.id || !exam.is_active}
                                    >
                                        {downloading === exam.id ? '⏳ İndiriliyor...' : '🔒 SEB İndir'}
                                    </button>
                                    <button
                                        onClick={() => handleDirectStart(exam)}
                                        className="start-btn"
                                        disabled={!exam.is_active}
                                    >
                                        ▶️ Doğrudan Başla
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default StudentDashboard;
