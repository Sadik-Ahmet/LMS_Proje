'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge, Progress, Avatar } from '@/components/ui';
import { useLocale } from '@/contexts';
import {
    BookOpen,
    Clock,
    Award,
    TrendingUp,
    PlayCircle,
    ChevronRight,
    Calendar,
    Bell,
    Target,
    Flame,
    Star
} from 'lucide-react';

// Animation variants
const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
};

const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.1 }
    }
};

// Sample data
const stats = [
    { label: 'Kayıtlı Ders', value: '12', icon: BookOpen, color: 'from-purple-500 to-indigo-500', change: '+2' },
    { label: 'Tamamlanan', value: '8', icon: Award, color: 'from-emerald-500 to-teal-500', change: '+1' },
    { label: 'Öğrenme Süresi', value: '47s', icon: Clock, color: 'from-blue-500 to-cyan-500', change: '+5s' },
    { label: 'Sertifika', value: '5', icon: Award, color: 'from-orange-500 to-amber-500', change: '+1' },
];

const continueLearning = [
    {
        id: 1,
        title: 'React ile Modern Web Geliştirme',
        instructor: 'Ahmet Yılmaz',
        progress: 68,
        thumbnail: '🎨',
        duration: '12s 30dk',
        nextLesson: 'Hooks ve State Yönetimi',
    },
    {
        id: 2,
        title: 'Python ile Veri Bilimi',
        instructor: 'Mehmet Kaya',
        progress: 45,
        thumbnail: '🐍',
        duration: '16s 45dk',
        nextLesson: 'Pandas ile Veri Analizi',
    },
    {
        id: 3,
        title: 'Node.js Backend Development',
        instructor: 'Ali Demir',
        progress: 32,
        thumbnail: '🚀',
        duration: '8s 15dk',
        nextLesson: 'Express.js Middleware',
    },
];

const upcomingDeadlines = [
    { id: 1, title: 'React Final Projesi', course: 'React ile Modern Web', dueDate: '2 gün', type: 'project' },
    { id: 2, title: 'Python Quiz 3', course: 'Python ile Veri Bilimi', dueDate: '5 gün', type: 'quiz' },
    { id: 3, title: 'API Tasarımı Ödevi', course: 'Node.js Backend', dueDate: '1 hafta', type: 'assignment' },
];

const recentActivity = [
    { id: 1, action: 'Ders tamamlandı', target: 'React Hooks Temelleri', time: '2 saat önce', icon: '✅' },
    { id: 2, action: 'Quiz tamamlandı', target: 'Python Değişkenler', time: '5 saat önce', icon: '📝' },
    { id: 3, action: 'Sertifika kazanıldı', target: 'JavaScript Temelleri', time: '1 gün önce', icon: '🏆' },
    { id: 4, action: 'Yeni derse kayıt', target: 'Docker Fundamentals', time: '2 gün önce', icon: '📚' },
];

export default function StudentDashboard() {
    const { user } = useAuthStore();
    const { t } = useLocale();

    const greeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Günaydın';
        if (hour < 18) return 'İyi günler';
        return 'İyi akşamlar';
    };

    return (
        <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="space-y-8"
        >
            {/* Welcome Header */}
            <motion.div variants={fadeInUp} className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
                        {greeting()}, {user?.first_name}! 👋
                    </h1>
                    <p className="text-[var(--text-secondary)] mt-1">
                        Öğrenme yolculuğunuza devam edin ve hedeflerinize ulaşın.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--warning)]/10 border border-[var(--warning)]/30">
                        <Flame className="w-5 h-5 text-[var(--warning)]" />
                        <span className="font-medium text-[var(--warning)]">7 günlük seri!</span>
                    </div>
                </div>
            </motion.div>

            {/* Stats Cards */}
            <motion.div variants={fadeInUp} className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                {stats.map((stat, index) => (
                    <Card key={index} variant="glass" padding="md" hover>
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm text-[var(--text-secondary)]">{stat.label}</p>
                                <p className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)] mt-1">
                                    {stat.value}
                                </p>
                                <Badge variant="success" size="sm" className="mt-2">
                                    {stat.change} bu hafta
                                </Badge>
                            </div>
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                                <stat.icon className="w-6 h-6 text-white" />
                            </div>
                        </div>
                    </Card>
                ))}
            </motion.div>

            {/* Main Content Grid */}
            <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
                {/* Continue Learning */}
                <motion.div variants={fadeInUp} className="lg:col-span-2">
                    <Card variant="default" padding="lg">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <PlayCircle className="w-5 h-5 text-[var(--primary-400)]" />
                                Öğrenmeye Devam Et
                            </CardTitle>
                            <Link href="/student/courses">
                                <Button variant="ghost" size="sm" rightIcon={<ChevronRight className="w-4 h-4" />}>
                                    Tümünü Gör
                                </Button>
                            </Link>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {continueLearning.map((course) => (
                                    <Link key={course.id} href={`/student/courses/${course.id}/learn`}>
                                        <div className="flex items-center gap-4 p-4 rounded-xl bg-[var(--bg-tertiary)] hover:bg-[var(--bg-elevated)] transition-colors group">
                                            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[var(--primary-600)] to-[var(--secondary-600)] flex items-center justify-center text-3xl">
                                                {course.thumbnail}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-semibold text-[var(--text-primary)] group-hover:text-[var(--primary-400)] transition-colors truncate">
                                                    {course.title}
                                                </h3>
                                                <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                                                    Sonraki: {course.nextLesson}
                                                </p>
                                                <div className="flex items-center gap-4 mt-2">
                                                    <Progress value={course.progress} size="sm" variant="gradient" className="flex-1" />
                                                    <span className="text-sm font-medium text-[var(--text-secondary)]">
                                                        %{course.progress}
                                                    </span>
                                                </div>
                                            </div>
                                            <Button variant="primary" size="sm" className="shrink-0">
                                                Devam Et
                                            </Button>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Upcoming Deadlines */}
                <motion.div variants={fadeInUp}>
                    <Card variant="default" padding="lg">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-[var(--warning)]" />
                                Yaklaşan Teslimler
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {upcomingDeadlines.map((deadline) => (
                                    <div
                                        key={deadline.id}
                                        className="flex items-start gap-3 p-3 rounded-xl bg-[var(--bg-tertiary)]"
                                    >
                                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg ${deadline.type === 'quiz'
                                                ? 'bg-[var(--info)]/20 text-[var(--info)]'
                                                : deadline.type === 'project'
                                                    ? 'bg-[var(--warning)]/20 text-[var(--warning)]'
                                                    : 'bg-[var(--primary-600)]/20 text-[var(--primary-400)]'
                                            }`}>
                                            {deadline.type === 'quiz' ? '📝' : deadline.type === 'project' ? '🎯' : '📄'}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-[var(--text-primary)] text-sm truncate">
                                                {deadline.title}
                                            </p>
                                            <p className="text-xs text-[var(--text-muted)] truncate">
                                                {deadline.course}
                                            </p>
                                        </div>
                                        <Badge variant={deadline.dueDate.includes('gün') && parseInt(deadline.dueDate) <= 2 ? 'error' : 'outline'} size="sm">
                                            {deadline.dueDate}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Recent Activity */}
                    <Card variant="default" padding="lg" className="mt-6">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-[var(--success)]" />
                                Son Aktiviteler
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {recentActivity.map((activity) => (
                                    <div key={activity.id} className="flex items-start gap-3">
                                        <span className="text-lg">{activity.icon}</span>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm text-[var(--text-primary)]">
                                                <span className="font-medium">{activity.action}:</span>{' '}
                                                {activity.target}
                                            </p>
                                            <p className="text-xs text-[var(--text-muted)]">{activity.time}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </motion.div>
    );
}
