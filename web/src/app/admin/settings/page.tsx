'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent, Button, Input, Alert } from '@/components/ui';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui';
import {
    Settings,
    Globe,
    Shield,
    Bell,
    Database,
    Mail,
    Palette,
    Lock,
    Save,
    RefreshCw,
    Upload,
    Key,
    Server,
    Cloud
} from 'lucide-react';

const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
};

export default function SettingsPage() {
    const [saved, setSaved] = useState(false);

    const [generalSettings, setGeneralSettings] = useState({
        siteName: 'LMS Platform',
        siteUrl: 'https://lms.example.com',
        supportEmail: 'support@lms.example.com',
        timezone: 'Europe/Istanbul',
        language: 'tr',
        maintenanceMode: false,
    });

    const [securitySettings, setSecuritySettings] = useState({
        twoFactorRequired: false,
        sessionTimeout: 60,
        maxLoginAttempts: 5,
        passwordMinLength: 8,
        requireUppercase: true,
        requireNumbers: true,
        requireSpecialChars: false,
    });

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    return (
        <motion.div
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
            className="max-w-4xl mx-auto space-y-6"
        >
            {/* Header */}
            <motion.div variants={fadeInUp} className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
                        Sistem Ayarları
                    </h1>
                    <p className="text-[var(--text-secondary)] mt-1">
                        Platform ayarlarını yönetin
                    </p>
                </div>
                <Button leftIcon={<Save className="w-4 h-4" />} onClick={handleSave}>
                    Kaydet
                </Button>
            </motion.div>

            {saved && (
                <Alert variant="success" dismissible onDismiss={() => setSaved(false)}>
                    Ayarlar başarıyla kaydedildi!
                </Alert>
            )}

            {/* Settings Tabs */}
            <motion.div variants={fadeInUp}>
                <Tabs defaultValue="general">
                    <TabsList variant="pills">
                        <TabsTrigger value="general" variant="pills" icon={<Settings className="w-4 h-4" />}>
                            Genel
                        </TabsTrigger>
                        <TabsTrigger value="security" variant="pills" icon={<Shield className="w-4 h-4" />}>
                            Güvenlik
                        </TabsTrigger>
                        <TabsTrigger value="email" variant="pills" icon={<Mail className="w-4 h-4" />}>
                            E-posta
                        </TabsTrigger>
                        <TabsTrigger value="appearance" variant="pills" icon={<Palette className="w-4 h-4" />}>
                            Görünüm
                        </TabsTrigger>
                    </TabsList>

                    {/* General Settings */}
                    <TabsContent value="general">
                        <Card variant="default" padding="lg" className="mt-6">
                            <CardTitle className="mb-6 flex items-center gap-2">
                                <Globe className="w-5 h-5 text-[var(--primary-400)]" />
                                Genel Ayarlar
                            </CardTitle>
                            <div className="space-y-6">
                                <div className="grid md:grid-cols-2 gap-6">
                                    <Input
                                        label="Site Adı"
                                        value={generalSettings.siteName}
                                        onChange={(e) => setGeneralSettings({ ...generalSettings, siteName: e.target.value })}
                                    />
                                    <Input
                                        label="Site URL"
                                        value={generalSettings.siteUrl}
                                        onChange={(e) => setGeneralSettings({ ...generalSettings, siteUrl: e.target.value })}
                                    />
                                </div>

                                <Input
                                    label="Destek E-postası"
                                    type="email"
                                    value={generalSettings.supportEmail}
                                    onChange={(e) => setGeneralSettings({ ...generalSettings, supportEmail: e.target.value })}
                                    leftIcon={<Mail className="w-5 h-5" />}
                                />

                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                            Saat Dilimi
                                        </label>
                                        <select
                                            value={generalSettings.timezone}
                                            onChange={(e) => setGeneralSettings({ ...generalSettings, timezone: e.target.value })}
                                            className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-default)] text-[var(--text-primary)]"
                                        >
                                            <option value="Europe/Istanbul">Europe/Istanbul (GMT+3)</option>
                                            <option value="UTC">UTC (GMT+0)</option>
                                            <option value="Europe/London">Europe/London (GMT+0/+1)</option>
                                            <option value="Europe/Berlin">Europe/Berlin (GMT+1/+2)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                            Varsayılan Dil
                                        </label>
                                        <select
                                            value={generalSettings.language}
                                            onChange={(e) => setGeneralSettings({ ...generalSettings, language: e.target.value })}
                                            className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-default)] text-[var(--text-primary)]"
                                        >
                                            <option value="tr">Türkçe</option>
                                            <option value="en">English</option>
                                            <option value="de">Deutsch</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--bg-tertiary)]">
                                    <div>
                                        <p className="font-medium text-[var(--text-primary)]">Bakım Modu</p>
                                        <p className="text-sm text-[var(--text-secondary)]">
                                            Siteyi geçici olarak kapatır
                                        </p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={generalSettings.maintenanceMode}
                                            onChange={(e) => setGeneralSettings({ ...generalSettings, maintenanceMode: e.target.checked })}
                                            className="sr-only peer"
                                        />
                                        <div className="w-11 h-6 bg-[var(--neutral-700)] peer-focus:ring-2 peer-focus:ring-[var(--primary-500)]/30 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--warning)]"></div>
                                    </label>
                                </div>
                            </div>
                        </Card>
                    </TabsContent>

                    {/* Security Settings */}
                    <TabsContent value="security">
                        <Card variant="default" padding="lg" className="mt-6">
                            <CardTitle className="mb-6 flex items-center gap-2">
                                <Lock className="w-5 h-5 text-[var(--error)]" />
                                Güvenlik Ayarları
                            </CardTitle>
                            <div className="space-y-6">
                                <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--bg-tertiary)]">
                                    <div>
                                        <p className="font-medium text-[var(--text-primary)]">İki Faktörlü Doğrulama Zorunlu</p>
                                        <p className="text-sm text-[var(--text-secondary)]">
                                            Tüm kullanıcılar için 2FA zorunlu olsun
                                        </p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={securitySettings.twoFactorRequired}
                                            onChange={(e) => setSecuritySettings({ ...securitySettings, twoFactorRequired: e.target.checked })}
                                            className="sr-only peer"
                                        />
                                        <div className="w-11 h-6 bg-[var(--neutral-700)] peer-focus:ring-2 peer-focus:ring-[var(--primary-500)]/30 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--primary-600)]"></div>
                                    </label>
                                </div>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <Input
                                        label="Oturum Zaman Aşımı (dakika)"
                                        type="number"
                                        value={securitySettings.sessionTimeout}
                                        onChange={(e) => setSecuritySettings({ ...securitySettings, sessionTimeout: parseInt(e.target.value) })}
                                    />
                                    <Input
                                        label="Maks. Giriş Denemesi"
                                        type="number"
                                        value={securitySettings.maxLoginAttempts}
                                        onChange={(e) => setSecuritySettings({ ...securitySettings, maxLoginAttempts: parseInt(e.target.value) })}
                                    />
                                </div>

                                <div className="border-t border-[var(--border-default)] pt-6">
                                    <h4 className="font-medium text-[var(--text-primary)] mb-4">Şifre Politikası</h4>
                                    <div className="space-y-3">
                                        <Input
                                            label="Minimum Şifre Uzunluğu"
                                            type="number"
                                            value={securitySettings.passwordMinLength}
                                            onChange={(e) => setSecuritySettings({ ...securitySettings, passwordMinLength: parseInt(e.target.value) })}
                                            className="max-w-xs"
                                        />
                                        {[
                                            { key: 'requireUppercase', label: 'Büyük harf zorunlu' },
                                            { key: 'requireNumbers', label: 'Rakam zorunlu' },
                                            { key: 'requireSpecialChars', label: 'Özel karakter zorunlu' },
                                        ].map((item) => (
                                            <div key={item.key} className="flex items-center gap-3">
                                                <input
                                                    type="checkbox"
                                                    checked={securitySettings[item.key as keyof typeof securitySettings] as boolean}
                                                    onChange={(e) => setSecuritySettings({ ...securitySettings, [item.key]: e.target.checked })}
                                                    className="w-4 h-4 rounded border-[var(--border-strong)] bg-[var(--bg-tertiary)]"
                                                />
                                                <span className="text-[var(--text-secondary)]">{item.label}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </TabsContent>

                    {/* Email Settings */}
                    <TabsContent value="email">
                        <Card variant="default" padding="lg" className="mt-6">
                            <CardTitle className="mb-6 flex items-center gap-2">
                                <Mail className="w-5 h-5 text-[var(--info)]" />
                                E-posta Ayarları
                            </CardTitle>
                            <div className="space-y-6">
                                <div className="grid md:grid-cols-2 gap-6">
                                    <Input label="SMTP Sunucu" placeholder="smtp.example.com" />
                                    <Input label="SMTP Port" placeholder="587" type="number" />
                                </div>
                                <div className="grid md:grid-cols-2 gap-6">
                                    <Input label="SMTP Kullanıcı" placeholder="username" />
                                    <Input label="SMTP Şifre" type="password" placeholder="••••••••" />
                                </div>
                                <Input label="Gönderen Adı" placeholder="LMS Platform" />
                                <Input label="Gönderen E-posta" type="email" placeholder="noreply@lms.example.com" />
                                <div className="flex gap-3">
                                    <Button variant="outline" leftIcon={<RefreshCw className="w-4 h-4" />}>
                                        Test E-postası Gönder
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    </TabsContent>

                    {/* Appearance Settings */}
                    <TabsContent value="appearance">
                        <Card variant="default" padding="lg" className="mt-6">
                            <CardTitle className="mb-6 flex items-center gap-2">
                                <Palette className="w-5 h-5 text-[var(--secondary-400)]" />
                                Görünüm Ayarları
                            </CardTitle>
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-4">
                                        Logo
                                    </label>
                                    <div className="flex items-center gap-4">
                                        <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-[var(--primary-500)] to-[var(--secondary-500)] flex items-center justify-center">
                                            <span className="text-3xl font-bold text-white">L</span>
                                        </div>
                                        <Button variant="outline" leftIcon={<Upload className="w-4 h-4" />}>
                                            Logo Yükle
                                        </Button>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-4">
                                        Ana Renk
                                    </label>
                                    <div className="flex items-center gap-3">
                                        {['#7c3aed', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'].map((color) => (
                                            <button
                                                key={color}
                                                className="w-10 h-10 rounded-xl border-2 border-transparent hover:border-white/30 transition-colors"
                                                style={{ backgroundColor: color }}
                                            />
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-4">
                                        Varsayılan Tema
                                    </label>
                                    <div className="flex gap-4">
                                        {[
                                            { value: 'dark', label: 'Koyu', icon: '🌙' },
                                            { value: 'light', label: 'Açık', icon: '☀️' },
                                            { value: 'system', label: 'Sistem', icon: '💻' },
                                        ].map((theme) => (
                                            <button
                                                key={theme.value}
                                                className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-default)] hover:border-[var(--primary-500)] transition-colors"
                                            >
                                                <span className="text-xl">{theme.icon}</span>
                                                <span className="text-[var(--text-primary)]">{theme.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </TabsContent>
                </Tabs>
            </motion.div>
        </motion.div>
    );
}
