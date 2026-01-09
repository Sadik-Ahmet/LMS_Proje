'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import api from '@/lib/api';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge, Progress } from '@/components/ui';
import {
    ArrowLeft,
    Clock,
    Users,
    Star,
    BookOpen,
    Play,
    Lock
} from 'lucide-react';

interface Course {
    id: number;
    title: string;
    code: string;
    description: string;
    instructor_name?: string;
    level?: string;
    is_published?: boolean;
    password_protected?: boolean;
    duration_hours?: number;
    enrolled_students?: number;
    modules_count?: number;
    language?: string;
    enrollment_limit?: number;
}

export default function CourseDetailPage() {
    const params = useParams();
    const router = useRouter();
    const courseId = params.id as string;

    const [course, setCourse] = useState<Course | null>(null);
    const [loading, setLoading] = useState(true);
    const [enrolling, setEnrolling] = useState(false);
    const [enrolled, setEnrolled] = useState(false);
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (courseId) {
            fetchCourse();
        }
    }, [courseId]);

    const fetchCourse = async () => {
        try {
            setLoading(true);
            const response = await api.get<{ course: Course }>(`/courses/${courseId}`);
            setCourse(response.data.course);
        } catch (error) {
            console.error('Failed to fetch course:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEnroll = async () => {
        if (!course) return;

        setError('');
        setEnrolling(true);

        try {
            const payload: Record<string, string> = {};
            if (course.password_protected && password) {
                payload.enrollmentPassword = password;
            }

            await api.post(`/courses/${courseId}/enroll`, payload);
            setEnrolled(true);
        } catch (err: unknown) {
            const error = err as { response?: { data?: { error?: string } } };
            setError(error.response?.data?.error || 'Kayıt başarısız');
        } finally {
            setEnrolling(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--primary-500)]"></div>
            </div>
        );
    }

    if (!course) {
        return (
            <div className="text-center py-12">
                <p className="text-[var(--text-secondary)] mb-4">Ders bulunamadı</p>
                <Button onClick={() => router.push('/student/courses')}>
                    Derslere Dön
                </Button>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
        >
            {/* Back Button */}
            <button
                onClick={() => router.push('/student/courses')}
                className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
                <ArrowLeft className="w-4 h-4" />
                Derslere Dön
            </button>

            {/* Course Header */}
            <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    {/* Hero */}
                    <div className="h-48 rounded-2xl bg-gradient-to-br from-[var(--primary-600)] to-[var(--secondary-600)] p-8 flex flex-col justify-end">
                        <div className="flex items-center gap-2 mb-3">
                            <Badge variant="outline" className="bg-white/20 border-white/30 text-white">
                                {course.code}
                            </Badge>
                            {course.level && (
                                <Badge variant="outline" className="bg-white/20 border-white/30 text-white capitalize">
                                    {course.level}
                                </Badge>
                            )}
                            <Badge variant={course.is_published ? 'success' : 'warning'}>
                                {course.is_published ? 'Yayında' : 'Taslak'}
                            </Badge>
                        </div>
                        <h1 className="text-2xl lg:text-3xl font-bold text-white">{course.title}</h1>
                        {course.instructor_name && (
                            <p className="text-white/80 mt-2">Eğitmen: {course.instructor_name}</p>
                        )}
                    </div>

                    {/* Description */}
                    <Card variant="default" padding="lg" className="mt-6">
                        <CardHeader>
                            <CardTitle>Bu Ders Hakkında</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-[var(--text-secondary)] whitespace-pre-wrap">
                                {course.description || 'Açıklama bulunmuyor.'}
                            </p>
                        </CardContent>
                    </Card>

                    {/* Course Details */}
                    <Card variant="default" padding="lg" className="mt-6">
                        <CardHeader>
                            <CardTitle>Ders Detayları</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                {course.duration_hours && (
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-[var(--primary-600)]/20 flex items-center justify-center">
                                            <Clock className="w-5 h-5 text-[var(--primary-400)]" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-[var(--text-muted)]">Süre</p>
                                            <p className="font-medium text-[var(--text-primary)]">{course.duration_hours} saat</p>
                                        </div>
                                    </div>
                                )}
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-[var(--success)]/20 flex items-center justify-center">
                                        <Users className="w-5 h-5 text-[var(--success)]" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-[var(--text-muted)]">Öğrenci</p>
                                        <p className="font-medium text-[var(--text-primary)]">{course.enrolled_students || 0}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-[var(--secondary-500)]/20 flex items-center justify-center">
                                        <BookOpen className="w-5 h-5 text-[var(--secondary-400)]" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-[var(--text-muted)]">Modül</p>
                                        <p className="font-medium text-[var(--text-primary)]">{course.modules_count || 0}</p>
                                    </div>
                                </div>
                                {course.language && (
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-[var(--warning)]/20 flex items-center justify-center">
                                            <span className="text-lg">🌍</span>
                                        </div>
                                        <div>
                                            <p className="text-sm text-[var(--text-muted)]">Dil</p>
                                            <p className="font-medium text-[var(--text-primary)] capitalize">{course.language}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Sidebar - Enrollment */}
                <div>
                    <Card variant="glass" padding="lg" className="sticky top-24">
                        {enrolled ? (
                            <div className="text-center py-4">
                                <div className="w-16 h-16 rounded-full bg-[var(--success)]/20 flex items-center justify-center mx-auto mb-4">
                                    <span className="text-3xl">✅</span>
                                </div>
                                <p className="text-lg font-bold text-[var(--success)] mb-2">Kayıt Başarılı!</p>
                                <p className="text-[var(--text-secondary)] mb-6">Bu derse kayıtlısınız.</p>
                                <Button fullWidth leftIcon={<Play className="w-4 h-4" />}>
                                    Derse Git
                                </Button>
                            </div>
                        ) : (
                            <div>
                                <h3 className="text-xl font-bold text-[var(--text-primary)] mb-4">Bu Derse Kaydol</h3>

                                {error && (
                                    <div className="mb-4 p-3 bg-[var(--error)]/10 border border-[var(--error)]/30 rounded-xl">
                                        <p className="text-sm text-[var(--error)]">{error}</p>
                                    </div>
                                )}

                                {course.password_protected && (
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                                            <Lock className="w-4 h-4 inline mr-1" />
                                            Kayıt Şifresi
                                        </label>
                                        <input
                                            type="password"
                                            placeholder="Şifreyi girin"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-default)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary-500)]/30"
                                        />
                                    </div>
                                )}

                                <Button
                                    onClick={handleEnroll}
                                    isLoading={enrolling}
                                    fullWidth
                                    size="lg"
                                >
                                    Şimdi Kaydol
                                </Button>

                                {course.enrollment_limit && (
                                    <p className="text-sm text-[var(--text-muted)] mt-4 text-center">
                                        Maksimum {course.enrollment_limit} öğrenci
                                    </p>
                                )}
                            </div>
                        )}
                    </Card>
                </div>
            </div>
        </motion.div>
    );
}
