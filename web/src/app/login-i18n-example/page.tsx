'use client';

import { useTranslation } from '@/contexts/I18nContext';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPageExample() {
    const { t } = useTranslation();
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email) {
            setError(t('auth.emailRequired'));
            return;
        }
        if (!password) {
            setError(t('auth.passwordRequired'));
            return;
        }

        // Login logic here
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
            <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
                <h1 className="text-3xl font-bold text-center mb-6">
                    {t('auth.loginTitle')}
                </h1>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md mb-4">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            {t('common.email')}
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500"
                            placeholder={t('common.email')}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            {t('common.password')}
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500"
                            placeholder={t('common.password')}
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-blue-500 text-white py-2 rounded-md font-medium hover:bg-blue-600 transition"
                    >
                        {t('common.login')}
                    </button>
                </form>

                <p className="text-center text-sm text-gray-600 mt-4">
                    {t('auth.noAccount')}{' '}
                    <a href="/register" className="text-blue-500 hover:underline">
                        {t('common.register')}
                    </a>
                </p>
            </div>
        </div>
    );
}
