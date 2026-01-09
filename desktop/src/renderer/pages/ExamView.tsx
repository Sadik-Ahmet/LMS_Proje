import React, { useState, useEffect } from 'react';

const API_URL = 'http://localhost:5000/api/v1';

interface Question {
    id: string;
    text: string;
    type: 'multiple_choice' | 'true_false' | 'short_answer' | 'code' | 'ordering';
    options?: string[];
    points?: number;
}

interface Exam {
    id: number;
    title: string;
    exam_code: string;
    duration_minutes: number;
    questions?: Question[];
}

interface ExamViewProps {
    exam: Exam;
    token: string;
    onComplete: () => void;
    onExitSeb: () => void;
}

// Sample questions (in real app, fetch from backend)
const sampleQuestions: Question[] = [
    {
        id: 'q1',
        type: 'multiple_choice',
        text: 'Hangisi bir programlama dili değildir?',
        options: ['Python', 'JavaScript', 'HTML', 'Java'],
        points: 10,
    },
    {
        id: 'q2',
        type: 'true_false',
        text: 'CSS bir programlama dilidir.',
        options: ['Doğru', 'Yanlış'],
        points: 5,
    },
    {
        id: 'q3',
        type: 'short_answer',
        text: 'HTTP\'nin açılımı nedir?',
        points: 10,
    },
    {
        id: 'q4',
        type: 'multiple_choice',
        text: 'React hangi şirket tarafından geliştirilmiştir?',
        options: ['Google', 'Microsoft', 'Facebook/Meta', 'Amazon'],
        points: 10,
    },
];

export const ExamView: React.FC<ExamViewProps> = ({
    exam,
    token,
    onComplete,
    onExitSeb,
}) => {
    const [answers, setAnswers] = useState<Record<string, any>>({});
    const [timeRemaining, setTimeRemaining] = useState(exam.duration_minutes * 60);
    const [submitting, setSubmitting] = useState(false);
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    const questions = exam.questions || sampleQuestions;

    useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    useEffect(() => {
        // Enter exam mode
        if (window.electronAPI) {
            window.electronAPI.enterExamMode();
        }

        return () => {
            // Cleanup on unmount
            if (window.electronAPI) {
                window.electronAPI.exitExamMode();
            }
        };
    }, []);

    useEffect(() => {
        if (timeRemaining <= 0) {
            handleSubmit();
            return;
        }

        const timer = setInterval(() => {
            setTimeRemaining((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [timeRemaining]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleSubmit = async () => {
        if (submitting) return;

        if (!confirm('Sınavı tamamlamak istediğinizden emin misiniz?')) {
            return;
        }

        setSubmitting(true);

        try {
            // Save locally first
            if (window.electronAPI) {
                await window.electronAPI.storeSet(`exam_result_${exam.id}`, {
                    examId: exam.id,
                    answers,
                    submittedAt: new Date().toISOString(),
                    timeSpent: exam.duration_minutes * 60 - timeRemaining,
                });
            }

            // Try to sync online
            if (isOnline) {
                await fetch(`${API_URL}/exam-attempts/${exam.id}/submit`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ answers }),
                });
            }

            // Exit exam mode and SEB
            if (window.electronAPI) {
                await window.electronAPI.exitExamMode();
            }

            alert('Sınav başarıyla tamamlandı!');
            onComplete();
        } catch (error) {
            console.error('Submit error:', error);
            alert('Sınav kaydedildi. Bağlantı kurulduğunda otomatik gönderilecek.');
            onComplete();
        } finally {
            setSubmitting(false);
        }
    };

    const handleExitSeb = async () => {
        if (confirm('SEB\'den çıkmak sınavı yarıda bırakacaktır. Emin misiniz?')) {
            if (window.electronAPI) {
                await window.electronAPI.exitExamMode();
            }
            onExitSeb();
        }
    };

    const answeredCount = Object.keys(answers).length;
    const progressPercent = (answeredCount / questions.length) * 100;

    return (
        <div className="exam-view">
            {/* Fixed Header */}
            <header className="exam-header">
                <div className="exam-info">
                    <h1>{exam.title}</h1>
                    <span className="exam-code">{exam.exam_code}</span>
                </div>
                <div className="exam-status">
                    <div className={`timer ${timeRemaining < 300 ? 'warning' : ''}`}>
                        ⏱️ {formatTime(timeRemaining)}
                    </div>
                    <div className={`online-status ${isOnline ? 'online' : 'offline'}`}>
                        {isOnline ? '🟢 Online' : '🔴 Offline'}
                    </div>
                </div>
                <button onClick={handleExitSeb} className="exit-seb-btn">
                    🚪 SEB'den Çık
                </button>
            </header>

            {/* Progress Bar */}
            <div className="progress-container">
                <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
                </div>
                <span className="progress-text">{answeredCount}/{questions.length} soru yanıtlandı</span>
            </div>

            {/* Questions */}
            <main className="questions-container">
                {questions.map((question, index) => (
                    <div key={question.id} className={`question-card ${answers[question.id] !== undefined ? 'answered' : ''}`}>
                        <div className="question-header">
                            <span className="question-number">Soru {index + 1}</span>
                            <span className="question-type">{question.type.replace('_', ' ')}</span>
                            {question.points && <span className="question-points">{question.points} puan</span>}
                        </div>
                        <p className="question-text">{question.text}</p>

                        {/* Multiple Choice / True False */}
                        {(question.type === 'multiple_choice' || question.type === 'true_false') && question.options && (
                            <div className="options">
                                {question.options.map((option, optIdx) => (
                                    <label key={optIdx} className={`option ${answers[question.id] === optIdx ? 'selected' : ''}`}>
                                        <input
                                            type="radio"
                                            name={`q_${question.id}`}
                                            checked={answers[question.id] === optIdx}
                                            onChange={() => setAnswers({ ...answers, [question.id]: optIdx })}
                                        />
                                        <span>{option}</span>
                                    </label>
                                ))}
                            </div>
                        )}

                        {/* Short Answer */}
                        {question.type === 'short_answer' && (
                            <input
                                type="text"
                                className="text-input"
                                placeholder="Cevabınızı yazın..."
                                value={answers[question.id] || ''}
                                onChange={(e) => setAnswers({ ...answers, [question.id]: e.target.value })}
                            />
                        )}

                        {/* Code */}
                        {question.type === 'code' && (
                            <textarea
                                className="code-input"
                                placeholder="// Kodunuzu buraya yazın..."
                                rows={6}
                                value={answers[question.id] || ''}
                                onChange={(e) => setAnswers({ ...answers, [question.id]: e.target.value })}
                            />
                        )}
                    </div>
                ))}
            </main>

            {/* Fixed Footer */}
            <footer className="exam-footer">
                <div className="footer-info">
                    <span>💾 Cevaplar otomatik kaydediliyor</span>
                </div>
                <button
                    onClick={handleSubmit}
                    className="submit-btn"
                    disabled={submitting}
                >
                    {submitting ? '⏳ Gönderiliyor...' : '✅ Sınavı Tamamla'}
                </button>
            </footer>
        </div>
    );
};

export default ExamView;
