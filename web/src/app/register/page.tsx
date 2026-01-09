'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Mail, Lock, User, ArrowRight, Github, Chrome, CheckCircle } from 'lucide-react';
import { Button, Input, Alert } from '@/components/ui';
import { useAuthStore } from '@/store/authStore';
import { useLocale } from '@/contexts';

const benefits = [
    '500+ ders içeriğine erişim',
    'Sertifika kazanma imkanı',
    'Mobil uygulama desteği',
    'Kişiselleştirilmiş öğrenme',
    'İlerleme takibi',
    '7/24 destek',
];

export default function RegisterPage() {
    const router = useRouter();
    const { register, isLoading } = useAuthStore();
    const { t } = useLocale();

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: '',
    });
    const [acceptTerms, setAcceptTerms] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError(t('errors.passwordMismatch'));
            return;
        }

        if (!acceptTerms) {
            setError('Kullanım şartlarını kabul etmelisiniz.');
            return;
        }

        try {
            await register(formData.email, formData.password, formData.firstName, formData.lastName);
            router.push('/student');
        } catch (err: any) {
            setError(err.response?.data?.error || t('errors.serverError'));
        }
    };

    // Password strength
    const getPasswordStrength = (password: string) => {
        let strength = 0;
        if (password.length >= 8) strength++;
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
        if (/\d/.test(password)) strength++;
        if (/[^a-zA-Z\d]/.test(password)) strength++;
        return strength;
    };

    const passwordStrength = getPasswordStrength(formData.password);
    const strengthLabels = ['Çok Zayıf', 'Zayıf', 'Orta', 'Güçlü', 'Çok Güçlü'];
    const strengthColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500', 'bg-emerald-500'];

    return (
        <div className="min-h-screen flex bg-[var(--bg-primary)]">
            {/* Left Side - Form */}
            <div className="flex-1 flex items-center justify-center p-8 lg:p-12">
                <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5 }}
                    className="w-full max-w-md"
                >
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-3 mb-8">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--primary-500)] to-[var(--secondary-500)] flex items-center justify-center">
                            <span className="text-white font-bold text-xl">L</span>
                        </div>
                        <span className="text-xl font-bold text-[var(--text-primary)]">LMS Platform</span>
                    </Link>

                    <div className="mb-8">
                        <h2 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
                            {t('auth.createAccount')}
                        </h2>
                        <p className="text-[var(--text-secondary)]">
                            Hemen ücretsiz hesap oluşturun ve öğrenmeye başlayın.
                        </p>
                    </div>

                    {/* Error Alert */}
                    {error && (
                        <Alert variant="error" className="mb-6" dismissible onDismiss={() => setError('')}>
                            {error}
                        </Alert>
                    )}

                    {/* Social Register */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <Button variant="outline" leftIcon={<Chrome className="w-5 h-5" />} className="w-full">
                            Google
                        </Button>
                        <Button variant="outline" leftIcon={<Github className="w-5 h-5" />} className="w-full">
                            GitHub
                        </Button>
                    </div>

                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-[var(--border-default)]" />
                        </div>
                        <div className="relative flex justify-center">
                            <span className="px-4 bg-[var(--bg-primary)] text-sm text-[var(--text-muted)]">
                                veya e-posta ile
                            </span>
                        </div>
                    </div>

                    {/* Register Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid grid-cols-2 gap-4">
                            <Input
                                label={t('auth.firstName')}
                                name="firstName"
                                placeholder="Ad"
                                value={formData.firstName}
                                onChange={handleChange}
                                leftIcon={<User className="w-5 h-5" />}
                                required
                            />
                            <Input
                                label={t('auth.lastName')}
                                name="lastName"
                                placeholder="Soyad"
                                value={formData.lastName}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <Input
                            label={t('auth.email')}
                            type="email"
                            name="email"
                            placeholder="ornek@email.com"
                            value={formData.email}
                            onChange={handleChange}
                            leftIcon={<Mail className="w-5 h-5" />}
                            required
                        />

                        <div>
                            <Input
                                label={t('auth.password')}
                                type="password"
                                name="password"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={handleChange}
                                leftIcon={<Lock className="w-5 h-5" />}
                                required
                            />
                            {formData.password && (
                                <div className="mt-2">
                                    <div className="flex gap-1 mb-1">
                                        {[...Array(4)].map((_, i) => (
                                            <div
                                                key={i}
                                                className={`h-1.5 flex-1 rounded-full transition-colors ${i < passwordStrength
                                                        ? strengthColors[passwordStrength - 1]
                                                        : 'bg-[var(--neutral-700)]'
                                                    }`}
                                            />
                                        ))}
                                    </div>
                                    <p className="text-xs text-[var(--text-muted)]">
                                        Şifre gücü: {strengthLabels[passwordStrength]}
                                    </p>
                                </div>
                            )}
                        </div>

                        <Input
                            label={t('auth.confirmPassword')}
                            type="password"
                            name="confirmPassword"
                            placeholder="••••••••"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            leftIcon={<Lock className="w-5 h-5" />}
                            error={
                                formData.confirmPassword && formData.password !== formData.confirmPassword
                                    ? t('errors.passwordMismatch')
                                    : undefined
                            }
                            success={
                                formData.confirmPassword && formData.password === formData.confirmPassword
                                    ? 'Şifreler eşleşiyor'
                                    : undefined
                            }
                            required
                        />

                        <label className="flex items-start gap-3 cursor-pointer group">
                            <div className="relative mt-0.5">
                                <input
                                    type="checkbox"
                                    checked={acceptTerms}
                                    onChange={(e) => setAcceptTerms(e.target.checked)}
                                    className="sr-only peer"
                                />
                                <div className="w-5 h-5 rounded-md border-2 border-[var(--border-strong)] peer-checked:border-[var(--primary-500)] peer-checked:bg-[var(--primary-500)] transition-colors">
                                    {acceptTerms && (
                                        <svg className="w-full h-full text-white p-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                        </svg>
                                    )}
                                </div>
                            </div>
                            <span className="text-sm text-[var(--text-secondary)]">
                                <Link href="/terms" className="text-[var(--primary-400)] hover:text-[var(--primary-300)]">
                                    Kullanım Şartları
                                </Link>
                                'nı ve{' '}
                                <Link href="/privacy" className="text-[var(--primary-400)] hover:text-[var(--primary-300)]">
                                    Gizlilik Politikası
                                </Link>
                                'nı okudum ve kabul ediyorum.
                            </span>
                        </label>

                        <Button
                            type="submit"
                            fullWidth
                            size="lg"
                            isLoading={isLoading}
                            rightIcon={<ArrowRight className="w-5 h-5" />}
                        >
                            {t('auth.signUp')}
                        </Button>
                    </form>

                    <p className="mt-8 text-center text-[var(--text-secondary)]">
                        {t('auth.alreadyHaveAccount')}{' '}
                        <Link
                            href="/login"
                            className="text-[var(--primary-400)] hover:text-[var(--primary-300)] font-medium transition-colors"
                        >
                            {t('auth.signIn')}
                        </Link>
                    </p>
                </motion.div>
            </div>

            {/* Right Side - Decorative */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary-600)] to-[var(--secondary-600)]" />
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />

                {/* Floating Elements */}
                <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-float" />

                <div className="relative z-10 flex flex-col justify-center p-12 text-white">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <h2 className="text-3xl font-bold mb-6">
                            Neden LMS Platform?
                        </h2>
                        <div className="space-y-4">
                            {benefits.map((benefit, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.4, delay: 0.1 * index }}
                                    className="flex items-center gap-3"
                                >
                                    <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                                        <CheckCircle className="w-4 h-4" />
                                    </div>
                                    <span className="text-white/90">{benefit}</span>
                                </motion.div>
                            ))}
                        </div>

                        <div className="mt-12 p-6 rounded-2xl bg-white/10 backdrop-blur-xl">
                            <p className="text-lg italic text-white/90 mb-4">
                                "LMS platformu sayesinde eğitim kalitemiz önemli ölçüde arttı. Kesinlikle tavsiye ediyorum."
                            </p>
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center font-bold">
                                    AY
                                </div>
                                <div>
                                    <div className="font-semibold">Dr. Ayşe Yılmaz</div>
                                    <div className="text-sm text-white/60">Eğitim Direktörü</div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
