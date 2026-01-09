import React, { useState, useEffect } from 'react';

const API_URL = 'http://localhost:5000/api/v1';

interface Exam {
    id: number;
    title: string;
    description: string;
    exam_code: string;
    duration_minutes: number;
    is_active: boolean;
}

interface User {
    id: number;
    first_name: string;
    last_name: string;
    role: string;
}

interface AdminDashboardProps {
    user: User;
    token: string;
    onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
    user,
    token,
    onLogout,
}) => {
    const [exams, setExams] = useState<Exam[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [creating, setCreating] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        exam_code: '',
        duration_minutes: 60,
        course_id: 1,
    });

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

    const handleCreateExam = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreating(true);

        try {
            const response = await fetch(`${API_URL}/exams`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    ...formData,
                    start_date: new Date().toISOString(),
                    end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
                    is_active: true,
                }),
            });

            if (!response.ok) {
                throw new Error('Sınav oluşturulamadı');
            }

            alert('Sınav başarıyla oluşturuldu!');
            setShowCreateModal(false);
            setFormData({ title: '', description: '', exam_code: '', duration_minutes: 60, course_id: 1 });
            fetchExams();
        } catch (error: any) {
            alert(error.message || 'Sınav oluşturulamadı');
        } finally {
            setCreating(false);
        }
    };

    const toggleExamStatus = async (exam: Exam) => {
        try {
            const response = await fetch(`${API_URL}/exams/${exam.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ is_active: !exam.is_active }),
            });

            if (response.ok) {
                fetchExams();
            }
        } catch (error) {
            console.error('Failed to toggle exam status:', error);
        }
    };

    const deleteExam = async (examId: number) => {
        if (!confirm('Bu sınavı silmek istediğinizden emin misiniz?')) return;

        try {
            await fetch(`${API_URL}/exams/${examId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });
            fetchExams();
        } catch (error) {
            console.error('Failed to delete exam:', error);
        }
    };

    const isAdmin = user.role === 'admin' || user.role === 'super_admin';

    return (
        <div className="dashboard-container admin">
            <header className="dashboard-header">
                <div className="header-left">
                    <h1>{isAdmin ? '⚙️ Admin Paneli' : '👨‍🏫 Eğitmen Paneli'}</h1>
                    <span className="user-name">{user.first_name} {user.last_name}</span>
                    <span className="role-badge">{user.role}</span>
                </div>
                <button onClick={onLogout} className="logout-btn">
                    Çıkış Yap
                </button>
            </header>

            <main className="dashboard-content">
                <div className="section-header">
                    <h2>📋 Sınav Yönetimi</h2>
                    <button onClick={() => setShowCreateModal(true)} className="create-btn">
                        ➕ Yeni Sınav Oluştur
                    </button>
                </div>

                {loading ? (
                    <div className="loading">Yükleniyor...</div>
                ) : (
                    <div className="exam-table-container">
                        <table className="exam-table">
                            <thead>
                                <tr>
                                    <th>Başlık</th>
                                    <th>Kod</th>
                                    <th>Süre</th>
                                    <th>Durum</th>
                                    <th>İşlemler</th>
                                </tr>
                            </thead>
                            <tbody>
                                {exams.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="empty">Henüz sınav yok</td>
                                    </tr>
                                ) : (
                                    exams.map((exam) => (
                                        <tr key={exam.id}>
                                            <td>{exam.title}</td>
                                            <td><code>{exam.exam_code}</code></td>
                                            <td>{exam.duration_minutes} dk</td>
                                            <td>
                                                <span className={`status ${exam.is_active ? 'active' : 'inactive'}`}>
                                                    {exam.is_active ? 'Aktif' : 'Pasif'}
                                                </span>
                                            </td>
                                            <td className="actions">
                                                <button onClick={() => toggleExamStatus(exam)} className="toggle-btn">
                                                    {exam.is_active ? '⏸️' : '▶️'}
                                                </button>
                                                <button onClick={() => deleteExam(exam.id)} className="delete-btn">
                                                    🗑️
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>

            {/* Create Exam Modal */}
            {showCreateModal && (
                <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h2>Yeni Sınav Oluştur</h2>
                        <form onSubmit={handleCreateExam}>
                            <div className="form-group">
                                <label>Sınav Başlığı</label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    placeholder="Örn: Matematik Final Sınavı"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Sınav Kodu</label>
                                <input
                                    type="text"
                                    value={formData.exam_code}
                                    onChange={(e) => setFormData({ ...formData, exam_code: e.target.value.toUpperCase() })}
                                    placeholder="Örn: MATH101"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Açıklama</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Sınav hakkında kısa açıklama..."
                                    rows={3}
                                />
                            </div>
                            <div className="form-group">
                                <label>Süre (dakika)</label>
                                <input
                                    type="number"
                                    value={formData.duration_minutes}
                                    onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) })}
                                    min={5}
                                    max={300}
                                />
                            </div>
                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowCreateModal(false)} className="cancel-btn">
                                    İptal
                                </button>
                                <button type="submit" className="submit-btn" disabled={creating}>
                                    {creating ? 'Oluşturuluyor...' : 'Oluştur'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
