import React, { useState } from 'react';

const API_URL = 'http://localhost:5000/api/v1';

interface User {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    role: string;
}

interface LoginPageProps {
    onLogin: (user: User, token: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Giriş başarısız');
            }

            // Save to electron store
            if (window.electronAPI) {
                await window.electronAPI.saveUser(data.user, data.tokens.accessToken);
                await window.electronAPI.storeSet('access_token', data.tokens.accessToken);
            }

            onLogin(data.user, data.tokens.accessToken);
        } catch (err: any) {
            setError(err.message || 'Giriş başarısız');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-header">
                    <div className="logo">📚</div>
                    <h1>LMS Sınav Sistemi</h1>
                    <p>Güvenli sınav ortamına hoş geldiniz</p>
                </div>

                <form onSubmit={handleSubmit} className="login-form">
                    {error && <div className="error-message">{error}</div>}

                    <div className="form-group">
                        <label htmlFor="email">E-posta</label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="ornek@email.com"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Şifre</label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <button type="submit" className="login-btn" disabled={loading}>
                        {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
                    </button>
                </form>

                <div className="demo-credentials">
                    <p>Demo Hesapları:</p>
                    <small>
                        <strong>Öğrenci:</strong> student@lms.com / password123<br />
                        <strong>Eğitmen:</strong> instructor@lms.com / password123<br />
                        <strong>Admin:</strong> admin@lms.com / admin
                    </small>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
