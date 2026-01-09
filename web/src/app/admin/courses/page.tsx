'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Card, Button, Input, Badge, Progress } from '@/components/ui';
import { Dropdown, DropdownTrigger, DropdownContent, DropdownItem, DropdownSeparator } from '@/components/ui';
import {
    Search,
    Plus,
    MoreVertical,
    Edit,
    Trash2,
    Eye,
    Copy,
    BookOpen,
    Users,
    Star,
    Clock,
    ChevronLeft,
    ChevronRight,
    Filter,
    Grid3X3,
    List
} from 'lucide-react';

// Sample courses data
const courses = [
    { id: 1, title: 'React ile Modern Web Geliştirme', instructor: 'Ahmet Yılmaz', students: 1250, lessons: 48, rating: 4.8, status: 'published', price: '₺299', progress: 78 },
    { id: 2, title: 'Python ile Veri Bilimi', instructor: 'Mehmet Kaya', students: 980, lessons: 64, rating: 4.9, status: 'published', price: '₺399', progress: 100 },
    { id: 3, title: 'Node.js Backend Development', instructor: 'Ali Demir', students: 756, lessons: 36, rating: 4.7, status: 'published', price: '₺249', progress: 100 },
    { id: 4, title: 'Docker Fundamentals', instructor: 'Emre Kılıç', students: 524, lessons: 24, rating: 4.6, status: 'draft', price: '₺199', progress: 65 },
    { id: 5, title: 'TypeScript Mastery', instructor: 'Can Yıldırım', students: 1100, lessons: 28, rating: 4.8, status: 'published', price: '₺279', progress: 100 },
    { id: 6, title: 'AWS Cloud Practitioner', instructor: 'Zeynep Öz', students: 0, lessons: 42, rating: 0, status: 'draft', price: '₺449', progress: 30 },
];

const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
};

export default function CoursesPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [statusFilter, setStatusFilter] = useState('all');

    const filteredCourses = courses.filter(course => {
        const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            course.instructor.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || course.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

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
                        Ders Yönetimi
                    </h1>
                    <p className="text-[var(--text-secondary)] mt-1">
                        {courses.length} ders · {courses.filter(c => c.status === 'published').length} yayında
                    </p>
                </div>
                <Link href="/admin/courses/create">
                    <Button leftIcon={<Plus className="w-4 h-4" />}>
                        Yeni Ders Oluştur
                    </Button>
                </Link>
            </motion.div>

            {/* Filters */}
            <motion.div variants={fadeInUp}>
                <Card variant="default" padding="md">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1">
                            <Input
                                placeholder="Ders veya eğitmen ara..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                leftIcon={<Search className="w-5 h-5" />}
                            />
                        </div>
                        <div className="flex items-center gap-3">
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="px-4 py-2.5 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-default)] text-[var(--text-primary)]"
                            >
                                <option value="all">Tüm Durumlar</option>
                                <option value="published">Yayında</option>
                                <option value="draft">Taslak</option>
                            </select>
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
                    </div>
                </Card>
            </motion.div>

            {/* Courses Grid/List */}
            <motion.div variants={fadeInUp}>
                {viewMode === 'grid' ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredCourses.map((course) => (
                            <Card key={course.id} variant="default" padding="none" hover className="overflow-hidden group">
                                <div className="h-36 bg-gradient-to-br from-[var(--primary-600)] to-[var(--secondary-600)] relative">
                                    <div className="absolute top-3 right-3">
                                        <Badge variant={course.status === 'published' ? 'success' : 'warning'}>
                                            {course.status === 'published' ? 'Yayında' : 'Taslak'}
                                        </Badge>
                                    </div>
                                    <div className="absolute top-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Dropdown>
                                            <DropdownTrigger asChild>
                                                <Button variant="ghost" size="sm" className="bg-black/30 text-white hover:bg-black/50">
                                                    <MoreVertical className="w-4 h-4" />
                                                </Button>
                                            </DropdownTrigger>
                                            <DropdownContent>
                                                <DropdownItem icon={<Eye className="w-4 h-4" />}>Görüntüle</DropdownItem>
                                                <DropdownItem icon={<Edit className="w-4 h-4" />}>Düzenle</DropdownItem>
                                                <DropdownItem icon={<Copy className="w-4 h-4" />}>Kopyala</DropdownItem>
                                                <DropdownSeparator />
                                                <DropdownItem icon={<Trash2 className="w-4 h-4" />} destructive>Sil</DropdownItem>
                                            </DropdownContent>
                                        </Dropdown>
                                    </div>
                                </div>

                                <div className="p-5">
                                    <h3 className="font-semibold text-[var(--text-primary)] mb-1 line-clamp-2">
                                        {course.title}
                                    </h3>
                                    <p className="text-sm text-[var(--text-muted)] mb-4">
                                        {course.instructor}
                                    </p>

                                    <div className="flex items-center justify-between text-sm mb-4">
                                        <span className="flex items-center gap-1 text-[var(--text-secondary)]">
                                            <Users className="w-4 h-4" />
                                            {course.students}
                                        </span>
                                        <span className="flex items-center gap-1 text-[var(--text-secondary)]">
                                            <BookOpen className="w-4 h-4" />
                                            {course.lessons} ders
                                        </span>
                                        {course.rating > 0 && (
                                            <span className="flex items-center gap-1 text-yellow-500">
                                                <Star className="w-4 h-4 fill-current" />
                                                {course.rating}
                                            </span>
                                        )}
                                    </div>

                                    {course.status === 'draft' && (
                                        <div className="mb-4">
                                            <div className="flex justify-between text-xs text-[var(--text-muted)] mb-1">
                                                <span>İçerik hazırlığı</span>
                                                <span>%{course.progress}</span>
                                            </div>
                                            <Progress value={course.progress} size="sm" variant="warning" />
                                        </div>
                                    )}

                                    <div className="flex items-center justify-between pt-4 border-t border-[var(--border-default)]">
                                        <span className="text-lg font-bold text-[var(--primary-400)]">
                                            {course.price}
                                        </span>
                                        <Link href={`/admin/courses/${course.id}/edit`}>
                                            <Button size="sm" variant="outline">Düzenle</Button>
                                        </Link>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <Card variant="default" padding="none">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-[var(--border-default)]">
                                        <th className="p-4 text-left text-sm font-medium text-[var(--text-muted)]">Ders</th>
                                        <th className="p-4 text-left text-sm font-medium text-[var(--text-muted)]">Eğitmen</th>
                                        <th className="p-4 text-left text-sm font-medium text-[var(--text-muted)]">Öğrenci</th>
                                        <th className="p-4 text-left text-sm font-medium text-[var(--text-muted)]">Puan</th>
                                        <th className="p-4 text-left text-sm font-medium text-[var(--text-muted)]">Fiyat</th>
                                        <th className="p-4 text-left text-sm font-medium text-[var(--text-muted)]">Durum</th>
                                        <th className="p-4 text-left text-sm font-medium text-[var(--text-muted)]"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredCourses.map((course) => (
                                        <tr key={course.id} className="border-b border-[var(--border-default)] hover:bg-[var(--bg-tertiary)] group">
                                            <td className="p-4">
                                                <p className="font-medium text-[var(--text-primary)]">{course.title}</p>
                                                <p className="text-sm text-[var(--text-muted)]">{course.lessons} ders</p>
                                            </td>
                                            <td className="p-4 text-[var(--text-secondary)]">{course.instructor}</td>
                                            <td className="p-4 text-[var(--text-secondary)]">{course.students}</td>
                                            <td className="p-4">
                                                {course.rating > 0 ? (
                                                    <span className="flex items-center gap-1 text-yellow-500">
                                                        <Star className="w-4 h-4 fill-current" />
                                                        {course.rating}
                                                    </span>
                                                ) : (
                                                    <span className="text-[var(--text-muted)]">-</span>
                                                )}
                                            </td>
                                            <td className="p-4 font-medium text-[var(--primary-400)]">{course.price}</td>
                                            <td className="p-4">
                                                <Badge variant={course.status === 'published' ? 'success' : 'warning'}>
                                                    {course.status === 'published' ? 'Yayında' : 'Taslak'}
                                                </Badge>
                                            </td>
                                            <td className="p-4">
                                                <Dropdown>
                                                    <DropdownTrigger asChild>
                                                        <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100">
                                                            <MoreVertical className="w-4 h-4" />
                                                        </Button>
                                                    </DropdownTrigger>
                                                    <DropdownContent>
                                                        <DropdownItem icon={<Eye className="w-4 h-4" />}>Görüntüle</DropdownItem>
                                                        <DropdownItem icon={<Edit className="w-4 h-4" />}>Düzenle</DropdownItem>
                                                        <DropdownItem icon={<Copy className="w-4 h-4" />}>Kopyala</DropdownItem>
                                                        <DropdownSeparator />
                                                        <DropdownItem icon={<Trash2 className="w-4 h-4" />} destructive>Sil</DropdownItem>
                                                    </DropdownContent>
                                                </Dropdown>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="flex items-center justify-between p-4 border-t border-[var(--border-default)]">
                            <p className="text-sm text-[var(--text-muted)]">
                                1-{filteredCourses.length} / {courses.length} ders gösteriliyor
                            </p>
                            <div className="flex items-center gap-2">
                                <Button variant="outline" size="sm" disabled>
                                    <ChevronLeft className="w-4 h-4" />
                                </Button>
                                <Button variant="primary" size="sm">1</Button>
                                <Button variant="outline" size="sm">
                                    <ChevronRight className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    </Card>
                )}
            </motion.div>
        </motion.div>
    );
}
