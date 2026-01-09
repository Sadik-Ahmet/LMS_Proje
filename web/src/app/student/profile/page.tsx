'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent, Button, Input, Textarea, Avatar, Badge, Alert } from '@/components/ui';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui';
import { useAuthStore } from '@/store/authStore';
import { useLocale } from '@/contexts';
import {
    User,
    Mail,
    Phone,
    MapPin,
    Camera,
    Lock,
    Bell,
    Shield,
    Save,
    Eye,
    EyeOff,
    CheckCircle
} from 'lucide-react';

export default function ProfilePage() {
    const { user } = useAuthStore();
    const { t } = useLocale();
    const [isEditing, setIsEditing] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const [formData, setFormData] = useState({
        firstName: user?.first_name || '',
        lastName: user?.last_name || '',
        email: user?.email || '',
        phone: '+90 555 123 4567',
        bio: 'Web geliştirme ve veri bilimi alanlarında kendimi geliştiriyorum. Sürekli öğrenmeye açık biriyim.',
        location: 'İstanbul, Türkiye',
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    const [notifications, setNotifications] = useState({
        emailCourse: true,
        emailCertificate: true,
        emailNewsletter: false,
        pushReminder: true,
        pushAnnouncement: true,
    });

    const handleProfileSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // API call would go here
        setShowSuccess(true);
        setIsEditing(false);
        setTimeout(() => setShowSuccess(false), 3000);
    };

    const fadeInUp = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <motion.div
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
            className="max-w-4xl mx-auto space-y-8"
        >
            {/* Header */}
            <motion.div variants={fadeInUp}>
                <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
                    {t('profile.myProfile')}
                </h1>
                <p className="text-[var(--text-secondary)] mt-1">
                    Profil bilgilerinizi ve ayarlarınızı yönetin.
                </p>
            </motion.div>

            {showSuccess && (
                <Alert variant="success" dismissible onDismiss={() => setShowSuccess(false)}>
                    Profiliniz başarıyla güncellendi!
                </Alert>
            )}

            {/* Profile Card */}
            <motion.div variants={fadeInUp}>
                <Card variant="default" padding="lg">
                    <div className="flex flex-col md:flex-row items-start gap-6">
                        {/* Avatar */}
                        <div className="relative">
                            <Avatar
                                size="2xl"
                                firstName={user?.first_name}
                                lastName={user?.last_name}
                            />
                            <button className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-[var(--primary-600)] flex items-center justify-center text-white shadow-lg hover:bg-[var(--primary-500)] transition-colors">
                                <Camera className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Info */}
                        <div className="flex-1">
                            <div className="flex items-start justify-between">
                                <div>
                                    <h2 className="text-xl font-bold text-[var(--text-primary)]">
                                        {user?.first_name} {user?.last_name}
                                    </h2>
                                    <p className="text-[var(--text-secondary)]">{user?.email}</p>
                                    <div className="flex items-center gap-2 mt-2">
                                        <Badge variant="primary">Öğrenci</Badge>
                                        <Badge variant="success" dot>Aktif</Badge>
                                    </div>
                                </div>
                                <Button
                                    variant={isEditing ? 'outline' : 'primary'}
                                    onClick={() => setIsEditing(!isEditing)}
                                >
                                    {isEditing ? 'İptal' : 'Düzenle'}
                                </Button>
                            </div>

                            <p className="mt-4 text-[var(--text-secondary)]">
                                {formData.bio}
                            </p>

                            <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-[var(--text-muted)]">
                                <span className="flex items-center gap-1">
                                    <MapPin className="w-4 h-4" />
                                    {formData.location}
                                </span>
                                <span className="flex items-center gap-1">
                                    <Phone className="w-4 h-4" />
                                    {formData.phone}
                                </span>
                            </div>
                        </div>
                    </div>
                </Card>
            </motion.div>

            {/* Tabs */}
            <motion.div variants={fadeInUp}>
                <Tabs defaultValue="personal">
                    <TabsList variant="underline">
                        <TabsTrigger value="personal" variant="underline" icon={<User className="w-4 h-4" />}>
                            Kişisel Bilgiler
                        </TabsTrigger>
                        <TabsTrigger value="security" variant="underline" icon={<Shield className="w-4 h-4" />}>
                            Güvenlik
                        </TabsTrigger>
                        <TabsTrigger value="notifications" variant="underline" icon={<Bell className="w-4 h-4" />}>
                            Bildirimler
                        </TabsTrigger>
                    </TabsList>

                    {/* Personal Info Tab */}
                    <TabsContent value="personal">
                        <Card variant="default" padding="lg" className="mt-6">
                            <form onSubmit={handleProfileSubmit} className="space-y-6">
                                <div className="grid md:grid-cols-2 gap-6">
                                    <Input
                                        label="Ad"
                                        value={formData.firstName}
                                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                        leftIcon={<User className="w-5 h-5" />}
                                        disabled={!isEditing}
                                    />
                                    <Input
                                        label="Soyad"
                                        value={formData.lastName}
                                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                        disabled={!isEditing}
                                    />
                                </div>

                                <Input
                                    label="E-posta"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    leftIcon={<Mail className="w-5 h-5" />}
                                    disabled={!isEditing}
                                />

                                <Input
                                    label="Telefon"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    leftIcon={<Phone className="w-5 h-5" />}
                                    disabled={!isEditing}
                                />

                                <Input
                                    label="Konum"
                                    value={formData.location}
                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                    leftIcon={<MapPin className="w-5 h-5" />}
                                    disabled={!isEditing}
                                />

                                <Textarea
                                    label="Hakkımda"
                                    value={formData.bio}
                                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                    disabled={!isEditing}
                                    rows={4}
                                />

                                {isEditing && (
                                    <div className="flex justify-end">
                                        <Button type="submit" leftIcon={<Save className="w-4 h-4" />}>
                                            Değişiklikleri Kaydet
                                        </Button>
                                    </div>
                                )}
                            </form>
                        </Card>
                    </TabsContent>

                    {/* Security Tab */}
                    <TabsContent value="security">
                        <Card variant="default" padding="lg" className="mt-6">
                            <CardTitle className="mb-6">Şifre Değiştir</CardTitle>
                            <form className="space-y-6 max-w-md">
                                <Input
                                    label="Mevcut Şifre"
                                    type="password"
                                    value={passwordData.currentPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                    leftIcon={<Lock className="w-5 h-5" />}
                                />
                                <Input
                                    label="Yeni Şifre"
                                    type="password"
                                    value={passwordData.newPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                    leftIcon={<Lock className="w-5 h-5" />}
                                    helperText="En az 8 karakter, büyük/küçük harf ve rakam içermeli"
                                />
                                <Input
                                    label="Yeni Şifre (Tekrar)"
                                    type="password"
                                    value={passwordData.confirmPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                    leftIcon={<Lock className="w-5 h-5" />}
                                />
                                <Button type="submit">
                                    Şifreyi Güncelle
                                </Button>
                            </form>

                            <div className="border-t border-[var(--border-default)] mt-8 pt-8">
                                <CardTitle className="mb-4">İki Faktörlü Doğrulama</CardTitle>
                                <p className="text-[var(--text-secondary)] mb-4">
                                    Hesabınızı daha güvenli hale getirmek için iki faktörlü doğrulamayı etkinleştirin.
                                </p>
                                <Button variant="outline" leftIcon={<Shield className="w-4 h-4" />}>
                                    2FA'yı Etkinleştir
                                </Button>
                            </div>
                        </Card>
                    </TabsContent>

                    {/* Notifications Tab */}
                    <TabsContent value="notifications">
                        <Card variant="default" padding="lg" className="mt-6">
                            <CardTitle className="mb-6">E-posta Bildirimleri</CardTitle>
                            <div className="space-y-4">
                                {[
                                    { key: 'emailCourse', label: 'Ders güncellemeleri', desc: 'Kayıtlı dersler hakkında bildirimler' },
                                    { key: 'emailCertificate', label: 'Sertifika bildirimleri', desc: 'Yeni sertifika kazandığınızda' },
                                    { key: 'emailNewsletter', label: 'Bülten', desc: 'Haftalık eğitim önerileri' },
                                ].map((item) => (
                                    <div key={item.key} className="flex items-center justify-between p-4 rounded-xl bg-[var(--bg-tertiary)]">
                                        <div>
                                            <p className="font-medium text-[var(--text-primary)]">{item.label}</p>
                                            <p className="text-sm text-[var(--text-secondary)]">{item.desc}</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={notifications[item.key as keyof typeof notifications]}
                                                onChange={(e) => setNotifications({ ...notifications, [item.key]: e.target.checked })}
                                                className="sr-only peer"
                                            />
                                            <div className="w-11 h-6 bg-[var(--neutral-700)] peer-focus:ring-2 peer-focus:ring-[var(--primary-500)]/30 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--primary-600)]"></div>
                                        </label>
                                    </div>
                                ))}
                            </div>

                            <div className="border-t border-[var(--border-default)] mt-8 pt-8">
                                <CardTitle className="mb-6">Push Bildirimleri</CardTitle>
                                <div className="space-y-4">
                                    {[
                                        { key: 'pushReminder', label: 'Hatırlatmalar', desc: 'Ders ve ödev hatırlatmaları' },
                                        { key: 'pushAnnouncement', label: 'Duyurular', desc: 'Eğitmen ve platform duyuruları' },
                                    ].map((item) => (
                                        <div key={item.key} className="flex items-center justify-between p-4 rounded-xl bg-[var(--bg-tertiary)]">
                                            <div>
                                                <p className="font-medium text-[var(--text-primary)]">{item.label}</p>
                                                <p className="text-sm text-[var(--text-secondary)]">{item.desc}</p>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={notifications[item.key as keyof typeof notifications]}
                                                    onChange={(e) => setNotifications({ ...notifications, [item.key]: e.target.checked })}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-[var(--neutral-700)] peer-focus:ring-2 peer-focus:ring-[var(--primary-500)]/30 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--primary-600)]"></div>
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </Card>
                    </TabsContent>
                </Tabs>
            </motion.div>
        </motion.div>
    );
}
