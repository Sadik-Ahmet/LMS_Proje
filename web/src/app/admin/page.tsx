'use client';

import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Avatar, Progress } from '@/components/ui';
import { useAuthStore } from '@/store/authStore';
import {
    Users,
    BookOpen,
    Award,
    TrendingUp,
    TrendingDown,
    ArrowUpRight,
    ArrowDownRight,
    MoreVertical,
    Plus,
    Download,
    RefreshCw,
    Eye,
    Clock,
    Activity,
    DollarSign
} from 'lucide-react';

// Animation variants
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
    {
        label: 'Toplam Kullanıcı',
        value: '12,845',
        change: '+12.5%',
        trend: 'up',
        icon: Users,
        color: 'from-purple-500 to-indigo-500'
    },
    {
        label: 'Aktif Ders',
        value: '586',
        change: '+8.2%',
        trend: 'up',
        icon: BookOpen,
        color: 'from-blue-500 to-cyan-500'
    },
    {
        label: 'Verilen Sertifika',
        value: '3,247',
        change: '+23.1%',
        trend: 'up',
        icon: Award,
        color: 'from-emerald-500 to-teal-500'
    },
    {
        label: 'Aylık Gelir',
        value: '₺145K',
        change: '-2.4%',
        trend: 'down',
        icon: DollarSign,
        color: 'from-orange-500 to-amber-500'
    },
];

const recentUsers = [
    { id: 1, name: 'Ahmet Yılmaz', email: 'ahmet@email.com', role: 'student', status: 'active', joinedAt: '2 saat önce' },
    { id: 2, name: 'Zeynep Kaya', email: 'zeynep@email.com', role: 'instructor', status: 'active', joinedAt: '5 saat önce' },
    { id: 3, name: 'Mehmet Demir', email: 'mehmet@email.com', role: 'student', status: 'pending', joinedAt: '1 gün önce' },
    { id: 4, name: 'Ayşe Öz', email: 'ayse@email.com', role: 'student', status: 'active', joinedAt: '2 gün önce' },
    { id: 5, name: 'Can Yıldırım', email: 'can@email.com', role: 'student', status: 'active', joinedAt: '3 gün önce' },
];

const recentActivity = [
    { id: 1, user: 'Ahmet Yılmaz', action: 'dersi tamamladı', target: 'React Fundamentals', time: '5 dk önce', color: 'success' },
    { id: 2, user: 'Zeynep Kaya', action: 'yeni ders ekledi', target: 'Python Advanced', time: '15 dk önce', color: 'primary' },
    { id: 3, user: 'Sistem', action: 'yedekleme tamamlandı', target: 'Veritabanı', time: '1 saat önce', color: 'info' },
    { id: 4, user: 'Mehmet Demir', action: 'sınav başlattı', target: 'JavaScript Quiz', time: '2 saat önce', color: 'warning' },
    { id: 5, user: 'Admin', action: 'kullanıcı askıya alındı', target: 'user@example.com', time: '3 saat önce', color: 'error' },
];

const topCourses = [
    { id: 1, title: 'React ile Modern Web', students: 1250, completion: 78, revenue: '₺45.000' },
    { id: 2, title: 'Python Veri Bilimi', students: 980, completion: 65, revenue: '₺38.000' },
    { id: 3, title: 'Node.js Backend', students: 756, completion: 82, revenue: '₺29.000' },
    { id: 4, title: 'Docker Fundamentals', students: 524, completion: 71, revenue: '₺21.000' },
];

export default function AdminDashboard() {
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
                        Dashboard
                    </h1>
                    <p className="text-[var(--text-secondary)] mt-1">
                        Hoş geldiniz, {user?.first_name}. İşte platformunuzun genel durumu.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" leftIcon={<Download className="w-4 h-4" />}>
                        Rapor İndir
                    </Button>
                    <Button leftIcon={<Plus className="w-4 h-4" />}>
                        Yeni Ders
                    </Button>
                </div>
            </motion.div>

            {/* Stats Grid */}
            <motion.div variants={fadeInUp} className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                {stats.map((stat, index) => (
                    <Card key={index} variant="glass" padding="md" hover>
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm text-[var(--text-secondary)]">{stat.label}</p>
                                <p className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)] mt-1">
                                    {stat.value}
                                </p>
                                <div className={`flex items-center gap-1 mt-2 text-sm font-medium ${stat.trend === 'up' ? 'text-[var(--success)]' : 'text-[var(--error)]'
                                    }`}>
                                    {stat.trend === 'up' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                                    {stat.change}
                                    <span className="text-[var(--text-muted)] font-normal">bu ay</span>
                                </div>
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
                {/* Recent Users */}
                <motion.div variants={fadeInUp} className="lg:col-span-2">
                    <Card variant="default" padding="lg">
                        <CardHeader>
                            <CardTitle>Son Kayıt Olan Kullanıcılar</CardTitle>
                            <Button variant="ghost" size="sm">
                                Tümünü Gör
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="text-left text-sm text-[var(--text-muted)]">
                                            <th className="pb-4 font-medium">Kullanıcı</th>
                                            <th className="pb-4 font-medium">Rol</th>
                                            <th className="pb-4 font-medium">Durum</th>
                                            <th className="pb-4 font-medium">Kayıt</th>
                                            <th className="pb-4 font-medium"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[var(--border-default)]">
                                        {recentUsers.map((user) => (
                                            <tr key={user.id} className="group">
                                                <td className="py-4">
                                                    <div className="flex items-center gap-3">
                                                        <Avatar size="sm" firstName={user.name.split(' ')[0]} lastName={user.name.split(' ')[1]} />
                                                        <div>
                                                            <p className="font-medium text-[var(--text-primary)]">{user.name}</p>
                                                            <p className="text-sm text-[var(--text-muted)]">{user.email}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-4">
                                                    <Badge variant={user.role === 'instructor' ? 'primary' : 'outline'} size="sm">
                                                        {user.role === 'instructor' ? 'Eğitmen' : 'Öğrenci'}
                                                    </Badge>
                                                </td>
                                                <td className="py-4">
                                                    <Badge
                                                        variant={user.status === 'active' ? 'success' : 'warning'}
                                                        size="sm"
                                                        dot
                                                    >
                                                        {user.status === 'active' ? 'Aktif' : 'Beklemede'}
                                                    </Badge>
                                                </td>
                                                <td className="py-4 text-sm text-[var(--text-secondary)]">
                                                    {user.joinedAt}
                                                </td>
                                                <td className="py-4">
                                                    <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100">
                                                        <Eye className="w-4 h-4" />
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Activity Feed */}
                <motion.div variants={fadeInUp}>
                    <Card variant="default" padding="lg">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Activity className="w-5 h-5 text-[var(--primary-400)]" />
                                Son Aktiviteler
                            </CardTitle>
                            <Button variant="ghost" size="sm" className="p-2">
                                <RefreshCw className="w-4 h-4" />
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {recentActivity.map((activity) => (
                                    <div key={activity.id} className="flex items-start gap-3">
                                        <div className={`w-2 h-2 rounded-full mt-2 ${activity.color === 'success' ? 'bg-[var(--success)]' :
                                                activity.color === 'primary' ? 'bg-[var(--primary-500)]' :
                                                    activity.color === 'info' ? 'bg-[var(--info)]' :
                                                        activity.color === 'warning' ? 'bg-[var(--warning)]' :
                                                            'bg-[var(--error)]'
                                            }`} />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm text-[var(--text-primary)]">
                                                <span className="font-medium">{activity.user}</span>
                                                {' '}{activity.action}{' '}
                                                <span className="text-[var(--primary-400)]">{activity.target}</span>
                                            </p>
                                            <p className="text-xs text-[var(--text-muted)] flex items-center gap-1 mt-0.5">
                                                <Clock className="w-3 h-3" />
                                                {activity.time}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>

            {/* Top Courses */}
            <motion.div variants={fadeInUp}>
                <Card variant="default" padding="lg">
                    <CardHeader>
                        <CardTitle>En Popüler Dersler</CardTitle>
                        <Button variant="ghost" size="sm">
                            Tümünü Gör
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                            {topCourses.map((course, index) => (
                                <div key={course.id} className="p-4 rounded-xl bg-[var(--bg-tertiary)] hover:bg-[var(--bg-elevated)] transition-colors">
                                    <div className="flex items-center gap-2 mb-3">
                                        <span className="text-2xl font-bold text-[var(--primary-400)]">#{index + 1}</span>
                                        <h4 className="font-medium text-[var(--text-primary)] truncate">{course.title}</h4>
                                    </div>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-[var(--text-muted)]">Öğrenci</span>
                                            <span className="font-medium text-[var(--text-primary)]">{course.students}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-[var(--text-muted)]">Tamamlanma</span>
                                            <span className="font-medium text-[var(--text-primary)]">%{course.completion}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-[var(--text-muted)]">Gelir</span>
                                            <span className="font-medium text-[var(--success)]">{course.revenue}</span>
                                        </div>
                                    </div>
                                    <Progress value={course.completion} size="sm" variant="gradient" className="mt-3" />
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </motion.div>
    );
}
