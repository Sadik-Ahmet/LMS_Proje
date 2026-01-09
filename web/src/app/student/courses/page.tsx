'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Card, Button, Badge, Progress, Input } from '@/components/ui';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui';
import {
    Search,
    Filter,
    Grid3X3,
    List,
    Clock,
    Users,
    Star,
    PlayCircle,
    ChevronRight,
    BookOpen
} from 'lucide-react';

// Sample courses data
const courses = [
    {
        id: 1,
        title: 'React ile Modern Web Geliştirme',
        instructor: 'Ahmet Yılmaz',
        thumbnail: '🎨',
        progress: 68,
        duration: '12s 30dk',
        lessons: 48,
        rating: 4.8,
        students: 1250,
        status: 'in-progress',
        category: 'Web Development',
        lastAccessed: '2 saat önce',
    },
    {
        id: 2,
        title: 'Python ile Veri Bilimi',
        instructor: 'Mehmet Kaya',
        thumbnail: '🐍',
        progress: 45,
        duration: '16s 45dk',
        lessons: 64,
        rating: 4.9,
        students: 2340,
        status: 'in-progress',
        category: 'Data Science',
        lastAccessed: '1 gün önce',
    },
    {
        id: 3,
        title: 'Node.js Backend Development',
        instructor: 'Ali Demir',
        thumbnail: '🚀',
        progress: 32,
        duration: '8s 15dk',
        lessons: 36,
        rating: 4.7,
        students: 890,
        status: 'in-progress',
        category: 'Backend',
        lastAccessed: '3 gün önce',
    },
    {
        id: 4,
        title: 'JavaScript Temelleri',
        instructor: 'Zeynep Öz',
        thumbnail: '⚡',
        progress: 100,
        duration: '10s 20dk',
        lessons: 42,
        rating: 4.9,
        students: 3200,
        status: 'completed',
        category: 'Web Development',
        lastAccessed: '1 hafta önce',
    },
    {
        id: 5,
        title: 'TypeScript Mastery',
        instructor: 'Can Yıldırım',
        thumbnail: '📘',
        progress: 100,
        duration: '6s 45dk',
        lessons: 28,
        rating: 4.8,
        students: 1100,
        status: 'completed',
        category: 'Web Development',
        lastAccessed: '2 hafta önce',
    },
    {
        id: 6,
        title: 'Docker Fundamentals',
        instructor: 'Emre Kılıç',
        thumbnail: '🐳',
        progress: 0,
        duration: '5s 30dk',
        lessons: 24,
        rating: 4.6,
        students: 720,
        status: 'not-started',
        category: 'DevOps',
        lastAccessed: 'Henüz başlanmadı',
    },
];

const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
};

export default function CoursesPage() {
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('all');

    const filteredCourses = courses.filter(course => {
        const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            course.instructor.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesTab = activeTab === 'all' ||
            (activeTab === 'in-progress' && course.status === 'in-progress') ||
            (activeTab === 'completed' && course.status === 'completed') ||
            (activeTab === 'not-started' && course.status === 'not-started');
        return matchesSearch && matchesTab;
    });

    const stats = {
        total: courses.length,
        inProgress: courses.filter(c => c.status === 'in-progress').length,
        completed: courses.filter(c => c.status === 'completed').length,
        notStarted: courses.filter(c => c.status === 'not-started').length,
    };

    return (
        <motion.div
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
            className="space-y-8"
        >
            {/* Header */}
            <motion.div variants={fadeInUp} className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)]">
                        Derslerim
                    </h1>
                    <p className="text-[var(--text-secondary)] mt-1">
                        {stats.total} ders kayıtlı · {stats.completed} tamamlandı
                    </p>
                </div>
                <Link href="/student/catalog">
                    <Button rightIcon={<ChevronRight className="w-4 h-4" />}>
                        Yeni Ders Keşfet
                    </Button>
                </Link>
            </motion.div>

            {/* Quick Stats */}
            <motion.div variants={fadeInUp} className="grid grid-cols-3 gap-4">
                <Card variant="glass" padding="md">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[var(--primary-600)]/20 flex items-center justify-center">
                            <PlayCircle className="w-5 h-5 text-[var(--primary-400)]" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-[var(--text-primary)]">{stats.inProgress}</p>
                            <p className="text-sm text-[var(--text-secondary)]">Devam Eden</p>
                        </div>
                    </div>
                </Card>
                <Card variant="glass" padding="md">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[var(--success)]/20 flex items-center justify-center">
                            <BookOpen className="w-5 h-5 text-[var(--success)]" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-[var(--text-primary)]">{stats.completed}</p>
                            <p className="text-sm text-[var(--text-secondary)]">Tamamlanan</p>
                        </div>
                    </div>
                </Card>
                <Card variant="glass" padding="md">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[var(--neutral-600)]/20 flex items-center justify-center">
                            <Clock className="w-5 h-5 text-[var(--text-secondary)]" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-[var(--text-primary)]">{stats.notStarted}</p>
                            <p className="text-sm text-[var(--text-secondary)]">Başlanmadı</p>
                        </div>
                    </div>
                </Card>
            </motion.div>

            {/* Filters & Search */}
            <motion.div variants={fadeInUp} className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                    <Input
                        placeholder="Ders veya eğitmen ara..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        leftIcon={<Search className="w-5 h-5" />}
                    />
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" leftIcon={<Filter className="w-4 h-4" />}>
                        Filtrele
                    </Button>
                    <div className="flex rounded-xl border border-[var(--border-default)] p-1">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-2 rounded-lg transition-colors ${viewMode === 'grid'
                                    ? 'bg-[var(--primary-600)] text-white'
                                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                }`}
                        >
                            <Grid3X3 className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-2 rounded-lg transition-colors ${viewMode === 'list'
                                    ? 'bg-[var(--primary-600)] text-white'
                                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                }`}
                        >
                            <List className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </motion.div>

            {/* Tabs */}
            <motion.div variants={fadeInUp}>
                <Tabs defaultValue="all" onValueChange={setActiveTab}>
                    <TabsList variant="pills">
                        <TabsTrigger value="all" variant="pills">Tümü ({stats.total})</TabsTrigger>
                        <TabsTrigger value="in-progress" variant="pills">Devam Eden ({stats.inProgress})</TabsTrigger>
                        <TabsTrigger value="completed" variant="pills">Tamamlanan ({stats.completed})</TabsTrigger>
                        <TabsTrigger value="not-started" variant="pills">Başlanmadı ({stats.notStarted})</TabsTrigger>
                    </TabsList>

                    <TabsContent value={activeTab}>
                        {filteredCourses.length === 0 ? (
                            <div className="text-center py-16">
                                <BookOpen className="w-16 h-16 text-[var(--text-muted)] mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-[var(--text-primary)] mb-2">
                                    Ders bulunamadı
                                </h3>
                                <p className="text-[var(--text-secondary)]">
                                    Arama kriterlerinize uygun ders bulunmuyor.
                                </p>
                            </div>
                        ) : viewMode === 'grid' ? (
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
                                {filteredCourses.map((course) => (
                                    <Link key={course.id} href={`/student/courses/${course.id}`}>
                                        <Card variant="default" padding="none" hover className="overflow-hidden group">
                                            {/* Thumbnail */}
                                            <div className="h-40 bg-gradient-to-br from-[var(--primary-600)] to-[var(--secondary-600)] flex items-center justify-center text-6xl relative">
                                                {course.thumbnail}
                                                {course.status === 'completed' && (
                                                    <div className="absolute top-3 right-3">
                                                        <Badge variant="success">Tamamlandı</Badge>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Content */}
                                            <div className="p-5">
                                                <Badge variant="outline" size="sm" className="mb-3">
                                                    {course.category}
                                                </Badge>
                                                <h3 className="font-semibold text-[var(--text-primary)] group-hover:text-[var(--primary-400)] transition-colors mb-2 line-clamp-2">
                                                    {course.title}
                                                </h3>
                                                <p className="text-sm text-[var(--text-secondary)] mb-4">
                                                    {course.instructor}
                                                </p>

                                                {/* Progress */}
                                                <div className="mb-4">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <span className="text-xs text-[var(--text-muted)]">İlerleme</span>
                                                        <span className="text-xs font-medium text-[var(--text-secondary)]">%{course.progress}</span>
                                                    </div>
                                                    <Progress value={course.progress} size="sm" variant={course.progress === 100 ? 'success' : 'gradient'} />
                                                </div>

                                                {/* Stats */}
                                                <div className="flex items-center justify-between text-sm text-[var(--text-muted)]">
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="w-4 h-4" />
                                                        {course.duration}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Star className="w-4 h-4 text-yellow-500" />
                                                        {course.rating}
                                                    </span>
                                                </div>
                                            </div>
                                        </Card>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className="space-y-4 mt-6">
                                {filteredCourses.map((course) => (
                                    <Link key={course.id} href={`/student/courses/${course.id}`}>
                                        <Card variant="default" padding="md" hover className="flex items-center gap-6 group">
                                            <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-[var(--primary-600)] to-[var(--secondary-600)] flex items-center justify-center text-4xl shrink-0">
                                                {course.thumbnail}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <Badge variant="outline" size="sm">{course.category}</Badge>
                                                    {course.status === 'completed' && <Badge variant="success" size="sm">Tamamlandı</Badge>}
                                                </div>
                                                <h3 className="font-semibold text-[var(--text-primary)] group-hover:text-[var(--primary-400)] transition-colors truncate">
                                                    {course.title}
                                                </h3>
                                                <p className="text-sm text-[var(--text-secondary)]">{course.instructor}</p>
                                            </div>
                                            <div className="hidden md:flex items-center gap-6 text-sm text-[var(--text-secondary)]">
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-4 h-4" />
                                                    {course.duration}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Star className="w-4 h-4 text-yellow-500" />
                                                    {course.rating}
                                                </span>
                                            </div>
                                            <div className="w-32">
                                                <Progress value={course.progress} size="sm" variant={course.progress === 100 ? 'success' : 'gradient'} showValue />
                                            </div>
                                            <Button variant="primary" size="sm">
                                                {course.progress === 0 ? 'Başla' : course.progress === 100 ? 'Tekrar İzle' : 'Devam Et'}
                                            </Button>
                                        </Card>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </TabsContent>
                </Tabs>
            </motion.div>
        </motion.div>
    );
}
