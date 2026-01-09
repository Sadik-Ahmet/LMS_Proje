'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, CheckCircle, Send } from 'lucide-react';
import { Button, Input, Alert } from '@/components/ui';
import { useLocale } from '@/contexts';

export default function ForgotPasswordPage() {
    const { t } = useLocale();
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1500));
            setIsSubmitted(true);
        } catch (err: any) {
            setError(t('errors.serverError'));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] p-6">
            <div className="absolute inset-0 bg-mesh pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="relative w-full max-w-md"
            >
                <div className="p-8 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-default)] shadow-2xl">
                    {!isSubmitted ? (
                        <>
                            <Link
                                href="/login"
                                className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors mb-8"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                Giriş sayfasına dön
                            </Link>

                            <div className="text-center mb-8">
                                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--primary-500)] to-[var(--secondary-500)] flex items-center justify-center mx-auto mb-6">
                                    <Mail className="w-8 h-8 text-white" />
                                </div>
                                <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-2">
                                    {t('auth.forgotPassword')}?
                                </h1>
                                <p className="text-[var(--text-secondary)]">
                                    E-posta adresinizi girin, size şifre sıfırlama bağlantısı gönderelim.
                                </p>
                            </div>

                            {error && (
                                <Alert variant="error" className="mb-6" dismissible onDismiss={() => setError('')}>
                                    {error}
                                </Alert>
                            )}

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

                                <Button
                                    type="submit"
                                    fullWidth
                                    size="lg"
                                    isLoading={isLoading}
                                    rightIcon={<Send className="w-5 h-5" />}
                                >
                                    Sıfırlama Bağlantısı Gönder
                                </Button>
                            </form>
                        </>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center py-8"
                        >
                            <div className="w-20 h-20 rounded-full bg-[var(--success)]/20 flex items-center justify-center mx-auto mb-6">
                                <CheckCircle className="w-10 h-10 text-[var(--success)]" />
                            </div>
                            <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-3">
                                E-posta Gönderildi!
                            </h2>
                            <p className="text-[var(--text-secondary)] mb-8">
                                <strong>{email}</strong> adresine şifre sıfırlama bağlantısı gönderdik.
                                Lütfen gelen kutunuzu kontrol edin.
                            </p>

                            <div className="space-y-3">
                                <Link href="/login">
                                    <Button fullWidth variant="primary">
                                        Giriş Sayfasına Dön
                                    </Button>
                                </Link>
                                <Button
                                    fullWidth
                                    variant="ghost"
                                    onClick={() => setIsSubmitted(false)}
                                >
                                    Farklı E-posta Dene
                                </Button>
                            </div>

                            <p className="mt-6 text-xs text-[var(--text-muted)]">
                                E-posta almadınız mı? Spam klasörünüzü kontrol edin veya{' '}
                                <button
                                    onClick={() => setIsSubmitted(false)}
                                    className="text-[var(--primary-400)] hover:text-[var(--primary-300)]"
                                >
                                    tekrar deneyin
                                </button>
                                .
                            </p>
                        </motion.div>
                    )}
                </div>
            </motion.div>
        </div>
    );
}
