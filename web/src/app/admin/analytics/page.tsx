'use client';

import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge, Progress } from '@/components/ui';
import {
    BarChart3,
    TrendingUp,
    Users,
    BookOpen,
    Clock,
    Download,
    Calendar,
    ArrowUpRight,
    ArrowDownRight
} from 'lucide-react';

const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
};

// Sample data
const overviewStats = [
    { label: 'Toplam Kayıt', value: '12,845', change: '+12.5%', trend: 'up' },
    { label: 'Aktif Kullanıcı', value: '8,432', change: '+8.2%', trend: 'up' },
    { label: 'Tamamlanan Ders', value: '3,247', change: '+23.1%', trend: 'up' },
    { label: 'Ortalama Süre', value: '45dk', change: '-5.4%', trend: 'down' },
];

const coursePerformance = [
    { name: 'React ile Modern Web', students: 1250, completion: 78, rating: 4.8 },
    { name: 'Python Veri Bilimi', students: 980, completion: 65, rating: 4.9 },
    { name: 'Node.js Backend', students: 756, completion: 82, rating: 4.7 },
    { name: 'Docker Fundamentals', students: 524, completion: 71, rating: 4.6 },
    { name: 'TypeScript Mastery', students: 489, completion: 85, rating: 4.8 },
];

export default function AnalyticsPage() {
    return (
        <motion.div
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
            className="space-y-6"
        >
            {/* Header */}
            <motion.div variants={fadeInUp} className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
                        Analitik
                    </h1>
                    <p className="text-[var(--text-secondary)] mt-1">
                        Platform performansını ve kullanıcı istatistiklerini takip edin.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" leftIcon={<Calendar className="w-4 h-4" />}>
                        Son 30 Gün
                    </Button>
                    <Button variant="outline" leftIcon={<Download className="w-4 h-4" />}>
                        Rapor İndir
                    </Button>
                </div>
            </motion.div>

            {/* Overview Stats */}
            <motion.div variants={fadeInUp} className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                {overviewStats.map((stat, index) => (
                    <Card key={index} variant="glass" padding="md">
                        <p className="text-sm text-[var(--text-secondary)]">{stat.label}</p>
                        <p className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)] mt-1">
                            {stat.value}
                        </p>
                        <div className={`flex items-center gap-1 mt-2 text-sm font-medium ${stat.trend === 'up' ? 'text-[var(--success)]' : 'text-[var(--error)]'
                            }`}>
                            {stat.trend === 'up' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                            {stat.change}
                        </div>
                    </Card>
                ))}
            </motion.div>

            {/* Charts Placeholder */}
            <motion.div variants={fadeInUp} className="grid lg:grid-cols-2 gap-6">
                <Card variant="default" padding="lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-[var(--primary-400)]" />
                            Haftalık Kayıtlar
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-64 flex items-center justify-center bg-[var(--bg-tertiary)] rounded-xl">
                            <p className="text-[var(--text-muted)]">Grafik alanı</p>
                        </div>
                    </CardContent>
                </Card>

                <Card variant="default" padding="lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="w-5 h-5 text-[var(--secondary-400)]" />
                            Kullanıcı Aktivitesi
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-64 flex items-center justify-center bg-[var(--bg-tertiary)] rounded-xl">
                            <p className="text-[var(--text-muted)]">Grafik alanı</p>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Course Performance */}
            <motion.div variants={fadeInUp}>
                <Card variant="default" padding="lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-[var(--success)]" />
                            Ders Performansı
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="text-left text-sm text-[var(--text-muted)]">
                                        <th className="pb-4 font-medium">Ders</th>
                                        <th className="pb-4 font-medium">Öğrenci</th>
                                        <th className="pb-4 font-medium">Tamamlanma</th>
                                        <th className="pb-4 font-medium">Puan</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[var(--border-default)]">
                                    {coursePerformance.map((course, index) => (
                                        <tr key={index}>
                                            <td className="py-4 font-medium text-[var(--text-primary)]">{course.name}</td>
                                            <td className="py-4 text-[var(--text-secondary)]">{course.students}</td>
                                            <td className="py-4">
                                                <div className="flex items-center gap-3">
                                                    <Progress value={course.completion} size="sm" variant="gradient" className="w-24" />
                                                    <span className="text-sm text-[var(--text-secondary)]">%{course.completion}</span>
                                                </div>
                                            </td>
                                            <td className="py-4">
                                                <Badge variant="warning" size="sm">⭐ {course.rating}</Badge>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </motion.div>
    );
}
