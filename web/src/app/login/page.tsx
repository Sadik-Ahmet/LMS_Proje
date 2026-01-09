'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Github, Chrome } from 'lucide-react';
import { Button, Input, Alert } from '@/components/ui';
import { useAuthStore } from '@/store/authStore';
import { useLocale } from '@/contexts';

export default function LoginPage() {
    const router = useRouter();
    const { login, isLoading } = useAuthStore();
    const { t } = useLocale();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            await login(email, password);
            // Get the updated user from store for role-based redirect
            const { user } = useAuthStore.getState();
            // Redirect based on role
            if (user && ['admin', 'super_admin', 'instructor'].includes(user.role)) {
                router.push('/admin');
            } else {
                router.push('/student');
            }
        } catch (err: any) {
            setError(err.response?.data?.error || t('auth.invalidCredentials'));
        }
    };

    return (
        <div className="min-h-screen flex bg-[var(--bg-primary)]">
            {/* Left Side - Decorative */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary-600)] to-[var(--secondary-600)]" />
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />

                {/* Floating Elements */}
                <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-float" />
                <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-white/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />

                <div className="relative z-10 flex flex-col justify-center items-center p-12 text-white">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-center"
                    >
                        <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center mx-auto mb-8">
                            <span className="text-4xl font-bold">L</span>
                        </div>
                        <h1 className="text-4xl font-bold mb-4">LMS Platform</h1>
                        <p className="text-lg text-white/80 max-w-md">
                            Modern ve güvenli öğrenme yönetim sistemi ile eğitimi dijitalleştirin.
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.6, delay: 0.3 }}
                        className="mt-16 grid grid-cols-3 gap-8 text-center"
                    >
                        <div>
                            <div className="text-3xl font-bold">50K+</div>
                            <div className="text-sm text-white/60">Kullanıcı</div>
                        </div>
                        <div>
                            <div className="text-3xl font-bold">500+</div>
                            <div className="text-sm text-white/60">Ders</div>
                        </div>
                        <div>
                            <div className="text-3xl font-bold">99.9%</div>
                            <div className="text-sm text-white/60">Uptime</div>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="flex-1 flex items-center justify-center p-8 lg:p-12">
                <motion.div
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5 }}
                    className="w-full max-w-md"
                >
                    {/* Mobile Logo */}
                    <div className="lg:hidden flex items-center gap-3 mb-8">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--primary-500)] to-[var(--secondary-500)] flex items-center justify-center">
                            <span className="text-white font-bold text-xl">L</span>
                        </div>
                        <span className="text-xl font-bold text-[var(--text-primary)]">LMS Platform</span>
                    </div>

                    <div className="mb-8">
                        <h2 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
                            {t('auth.welcomeBack')}
                        </h2>
                        <p className="text-[var(--text-secondary)]">
                            Hesabınıza giriş yaparak devam edin.
                        </p>
                    </div>

                    {/* Error Alert */}
                    {error && (
                        <Alert variant="error" className="mb-6" dismissible onDismiss={() => setError('')}>
                            {error}
                        </Alert>
                    )}

                    {/* Social Login */}
                    <div className="grid grid-cols-2 gap-4 mb-8">
                        <Button variant="outline" leftIcon={<Chrome className="w-5 h-5" />} className="w-full">
                            Google
                        </Button>
                        <Button variant="outline" leftIcon={<Github className="w-5 h-5" />} className="w-full">
                            GitHub
                        </Button>
                    </div>

                    <div className="relative my-8">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-[var(--border-default)]" />
                        </div>
                        <div className="relative flex justify-center">
                            <span className="px-4 bg-[var(--bg-primary)] text-sm text-[var(--text-muted)]">
                                veya e-posta ile
                            </span>
                        </div>
                    </div>

                    {/* Login Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <Input
                            label={t('auth.email')}
                            type="email"
                            placeholder="ornek@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            leftIcon={<Mail className="w-5 h-5" />}
                            required
                        />

                        <Input
                            label={t('auth.password')}
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            leftIcon={<Lock className="w-5 h-5" />}
                            required
                        />

                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2 cursor-pointer group">
                                <div className="relative">
                                    <input
                                        type="checkbox"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                        className="sr-only peer"
                                    />
                                    <div className="w-5 h-5 rounded-md border-2 border-[var(--border-strong)] peer-checked:border-[var(--primary-500)] peer-checked:bg-[var(--primary-500)] transition-colors">
                                        {rememberMe && (
                                            <svg className="w-full h-full text-white p-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                            </svg>
                                        )}
                                    </div>
                                </div>
                                <span className="text-sm text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">
                                    {t('auth.rememberMe')}
                                </span>
                            </label>

                            <Link
                                href="/forgot-password"
                                className="text-sm text-[var(--primary-400)] hover:text-[var(--primary-300)] transition-colors"
                            >
                                {t('auth.forgotPassword')}
                            </Link>
                        </div>

                        <Button
                            type="submit"
                            fullWidth
                            size="lg"
                            isLoading={isLoading}
                            rightIcon={<ArrowRight className="w-5 h-5" />}
                        >
                            {t('auth.signIn')}
                        </Button>
                    </form>

                    <p className="mt-8 text-center text-[var(--text-secondary)]">
                        {t('auth.dontHaveAccount')}{' '}
                        <Link
                            href="/register"
                            className="text-[var(--primary-400)] hover:text-[var(--primary-300)] font-medium transition-colors"
                        >
                            {t('auth.signUp')}
                        </Link>
                    </p>

                    {/* Demo Credentials */}
                    <div className="mt-8 p-4 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-default)]">
                        <p className="text-xs text-[var(--text-muted)] mb-2">Demo Hesapları:</p>
                        <div className="space-y-1 text-xs text-[var(--text-secondary)]">
                            <p>👨‍🎓 student@lms.com / password123</p>
                            <p>👨‍🏫 instructor@lms.com / password123</p>
                            <p>⚙️ admin@lms.com / admin</p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
