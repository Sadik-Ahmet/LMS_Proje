'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge, Progress, Avatar } from '@/components/ui';
import { useAuthStore } from '@/store/authStore';
import {
    BookOpen,
    Users,
    TrendingUp,
    Star,
    Clock,
    Plus,
    ArrowUpRight,
    Eye,
    MessageSquare,
    Bell,
    Award,
    PlayCircle,
    ChevronRight
} from 'lucide-react';

const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
};

const staggerContainer = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

// Sample data
const stats = [
    { label: 'Toplam Ders', value: '5', icon: BookOpen, color: 'from-purple-500 to-indigo-500', change: '+1 bu ay' },
    { label: 'Toplam Öğrenci', value: '2,847', icon: Users, color: 'from-blue-500 to-cyan-500', change: '+124 bu ay' },
    { label: 'Ortalama Puan', value: '4.8', icon: Star, color: 'from-yellow-500 to-orange-500', change: '+0.2' },
    { label: 'Tamamlanma', value: '%72', icon: TrendingUp, color: 'from-emerald-500 to-teal-500', change: '+5%' },
];

const myCourses = [
    { id: 1, title: 'React ile Modern Web', students: 1250, rating: 4.8, revenue: '₺45K', status: 'published', thumbnail: '🎨' },
    { id: 2, title: 'Node.js Backend', students: 756, rating: 4.7, revenue: '₺29K', status: 'published', thumbnail: '🚀' },
    { id: 3, title: 'TypeScript Mastery', students: 520, rating: 4.9, revenue: '₺21K', status: 'published', thumbnail: '📘' },
    { id: 4, title: 'Next.js Full Stack', students: 321, rating: 4.6, revenue: '₺12K', status: 'published', thumbnail: '⚡' },
    { id: 5, title: 'GraphQL API Design', students: 0, rating: 0, revenue: '₺0', status: 'draft', thumbnail: '📊', progress: 65 },
];

const recentActivity = [
    { id: 1, type: 'enrollment', message: 'Ahmet Y. dersine kayıt oldu', course: 'React ile Modern Web', time: '5 dk önce' },
    { id: 2, type: 'review', message: 'Zeynep K. 5 yıldız verdi', course: 'Node.js Backend', time: '1 saat önce' },
    { id: 3, type: 'question', message: 'Mehmet D. soru sordu', course: 'React ile Modern Web', time: '2 saat önce' },
    { id: 4, type: 'completion', message: 'Ayşe Ö. dersi tamamladı', course: 'TypeScript Mastery', time: '3 saat önce' },
];

const pendingTasks = [
    { id: 1, title: '12 yeni soru yanıtlanmayı bekliyor', type: 'questions' },
    { id: 2, title: '5 ödev değerlendirilmeyi bekliyor', type: 'assignments' },
    { id: 3, title: 'GraphQL dersi %65 tamamlandı', type: 'course' },
];

export default function InstructorDashboard() {
    const { user } = useAuthStore();

    return (
        <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="space-y-8"
        >
            {/* Header */}
            <motion.div variants={fadeInUp} className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
                        Merhaba, {user?.first_name}! 👋
                    </h1>
                    <p className="text-[var(--text-secondary)] mt-1">
                        İşte derslerinizin ve öğrencilerinizin genel durumu.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Link href="/instructor/courses/create">
                        <Button leftIcon={<Plus className="w-4 h-4" />}>
                            Yeni Ders Oluştur
                        </Button>
                    </Link>
                </div>
            </motion.div>

            {/* Stats */}
            <motion.div variants={fadeInUp} className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                {stats.map((stat, index) => (
                    <Card key={index} variant="glass" padding="md" hover>
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm text-[var(--text-secondary)]">{stat.label}</p>
                                <p className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)] mt-1">
                                    {stat.value}
                                </p>
                                <p className="text-xs text-[var(--success)] mt-2 flex items-center gap-1">
                                    <ArrowUpRight className="w-3 h-3" />
                                    {stat.change}
                                </p>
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
                {/* My Courses */}
                <motion.div variants={fadeInUp} className="lg:col-span-2">
                    <Card variant="default" padding="lg">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BookOpen className="w-5 h-5 text-[var(--primary-400)]" />
                                Derslerim
                            </CardTitle>
                            <Link href="/instructor/courses">
                                <Button variant="ghost" size="sm" rightIcon={<ChevronRight className="w-4 h-4" />}>
                                    Tümü
                                </Button>
                            </Link>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {myCourses.map((course) => (
                                    <div key={course.id} className="flex items-center gap-4 p-4 rounded-xl bg-[var(--bg-tertiary)] hover:bg-[var(--bg-elevated)] transition-colors group">
                                        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[var(--primary-600)] to-[var(--secondary-600)] flex items-center justify-center text-2xl">
                                            {course.thumbnail}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h4 className="font-semibold text-[var(--text-primary)] truncate">
                                                    {course.title}
                                                </h4>
                                                <Badge variant={course.status === 'published' ? 'success' : 'warning'} size="sm">
                                                    {course.status === 'published' ? 'Yayında' : 'Taslak'}
                                                </Badge>
                                            </div>
                                            <div className="flex items-center gap-4 text-sm text-[var(--text-muted)]">
                                                <span className="flex items-center gap-1">
                                                    <Users className="w-4 h-4" />
                                                    {course.students}
                                                </span>
                                                {course.rating > 0 && (
                                                    <span className="flex items-center gap-1 text-yellow-500">
                                                        <Star className="w-4 h-4 fill-current" />
                                                        {course.rating}
                                                    </span>
                                                )}
                                                <span className="text-[var(--success)]">{course.revenue}</span>
                                            </div>
                                            {course.status === 'draft' && course.progress && (
                                                <Progress value={course.progress} size="sm" variant="warning" className="mt-2" />
                                            )}
                                        </div>
                                        <Button variant="outline" size="sm" className="shrink-0 opacity-0 group-hover:opacity-100">
                                            <Eye className="w-4 h-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Right Column */}
                <div className="space-y-6">
                    {/* Pending Tasks */}
                    <motion.div variants={fadeInUp}>
                        <Card variant="default" padding="lg">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Bell className="w-5 h-5 text-[var(--warning)]" />
                                    Bekleyen İşler
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {pendingTasks.map((task) => (
                                        <div key={task.id} className="p-3 rounded-xl bg-[var(--bg-tertiary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer">
                                            <p className="text-sm text-[var(--text-primary)]">{task.title}</p>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Recent Activity */}
                    <motion.div variants={fadeInUp}>
                        <Card variant="default" padding="lg">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <PlayCircle className="w-5 h-5 text-[var(--success)]" />
                                    Son Aktiviteler
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {recentActivity.map((activity) => (
                                        <div key={activity.id} className="flex items-start gap-3">
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${activity.type === 'enrollment' ? 'bg-[var(--primary-600)]/20 text-[var(--primary-400)]' :
                                                    activity.type === 'review' ? 'bg-yellow-500/20 text-yellow-500' :
                                                        activity.type === 'question' ? 'bg-[var(--info)]/20 text-[var(--info)]' :
                                                            'bg-[var(--success)]/20 text-[var(--success)]'
                                                }`}>
                                                {activity.type === 'enrollment' ? <Users className="w-4 h-4" /> :
                                                    activity.type === 'review' ? <Star className="w-4 h-4" /> :
                                                        activity.type === 'question' ? <MessageSquare className="w-4 h-4" /> :
                                                            <Award className="w-4 h-4" />}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm text-[var(--text-primary)]">{activity.message}</p>
                                                <p className="text-xs text-[var(--text-muted)]">{activity.course} · {activity.time}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>
            </div>
        </motion.div>
    );
}
