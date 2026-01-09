'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent, Button, Input, Badge, Avatar } from '@/components/ui';
import { Dropdown, DropdownTrigger, DropdownContent, DropdownItem, DropdownSeparator } from '@/components/ui';
import {
    Search,
    Filter,
    Plus,
    MoreVertical,
    Edit,
    Trash2,
    Eye,
    Mail,
    Ban,
    CheckCircle,
    Download,
    Upload,
    ChevronLeft,
    ChevronRight,
    Users
} from 'lucide-react';

// Sample users data


const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
};

export default function UsersPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedRole, setSelectedRole] = useState('all');
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [selectedUsers, setSelectedUsers] = useState<number[]>([]);

    // Fetch users
    const { data: users = [], isLoading, error } = useQuery({
        queryKey: ['users'],
        queryFn: async () => {
            const response = await api.get('/users');
            return response.data;
        }
    });

    // Client-side filtering (ideally should be server-side)
    const filteredUsers = users.filter((user: any) => {
        const matchesSearch =
            (user.first_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (user.last_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (user.email || '').toLowerCase().includes(searchQuery.toLowerCase());
        const matchesRole = selectedRole === 'all' || user.role === selectedRole;
        const matchesStatus = selectedStatus === 'all' || user.status === selectedStatus; // Assuming backend has status, otherwise this might need adjustment
        return matchesSearch && matchesRole && matchesStatus;
    });

    const toggleUserSelection = (userId: number) => {
        setSelectedUsers(prev =>
            prev.includes(userId)
                ? prev.filter(id => id !== userId)
                : [...prev, userId]
        );
    };

    const toggleAllUsers = () => {
        if (selectedUsers.length === filteredUsers.length) {
            setSelectedUsers([]);
        } else {
            setSelectedUsers(filteredUsers.map((u: any) => u.id));
        }
    };

    const getRoleBadge = (role: string) => {
        switch (role) {
            case 'admin':
            case 'super_admin':
                return <Badge variant="error" size="sm">Admin</Badge>;
            case 'instructor':
                return <Badge variant="primary" size="sm">Eğitmen</Badge>;
            default:
                return <Badge variant="outline" size="sm">Öğrenci</Badge>;
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'active':
                return <Badge variant="success" size="sm" dot>Aktif</Badge>;
            case 'suspended':
                return <Badge variant="error" size="sm" dot>Askıda</Badge>;
            case 'pending':
                return <Badge variant="warning" size="sm" dot>Beklemede</Badge>;
            default:
                // Fallback for undefined status
                return <Badge variant="outline" size="sm">Aktif</Badge>;
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[var(--primary-500)]"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-[400px] text-[var(--error)]">
                Kullanıcılar yüklenirken bir hata oluştu.
            </div>
        );
    }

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
                        Kullanıcı Yönetimi
                    </h1>
                    <p className="text-[var(--text-secondary)] mt-1">
                        {users.length} kullanıcı · {filteredUsers.length} gösteriliyor
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" leftIcon={<Upload className="w-4 h-4" />}>
                        İçe Aktar
                    </Button>
                    <Button variant="outline" leftIcon={<Download className="w-4 h-4" />}>
                        Dışa Aktar
                    </Button>
                    <Button leftIcon={<Plus className="w-4 h-4" />}>
                        Kullanıcı Ekle
                    </Button>
                </div>
            </motion.div>

            {/* Filters */}
            <motion.div variants={fadeInUp}>
                <Card variant="default" padding="md">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1">
                            <Input
                                placeholder="Kullanıcı ara..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                leftIcon={<Search className="w-5 h-5" />}
                            />
                        </div>
                        <div className="flex items-center gap-3">
                            <select
                                value={selectedRole}
                                onChange={(e) => setSelectedRole(e.target.value)}
                                className="px-4 py-2.5 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-default)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary-500)]/30"
                            >
                                <option value="all">Tüm Roller</option>
                                <option value="student">Öğrenci</option>
                                <option value="instructor">Eğitmen</option>
                                <option value="admin">Admin</option>
                            </select>
                            <select
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                                className="px-4 py-2.5 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-default)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary-500)]/30"
                            >
                                <option value="all">Tüm Durumlar</option>
                                <option value="active">Aktif</option>
                                <option value="pending">Beklemede</option>
                                <option value="suspended">Askıda</option>
                            </select>
                        </div>
                    </div>
                </Card>
            </motion.div>

            {/* Bulk Actions */}
            {selectedUsers.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-4 p-4 rounded-xl bg-[var(--primary-600)]/20 border border-[var(--primary-500)]/30"
                >
                    <span className="text-sm font-medium text-[var(--primary-400)]">
                        {selectedUsers.length} kullanıcı seçildi
                    </span>
                    <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline" leftIcon={<Mail className="w-4 h-4" />}>
                            E-posta Gönder
                        </Button>
                        <Button size="sm" variant="outline" leftIcon={<CheckCircle className="w-4 h-4" />}>
                            Aktif Et
                        </Button>
                        <Button size="sm" variant="danger" leftIcon={<Ban className="w-4 h-4" />}>
                            Askıya Al
                        </Button>
                    </div>
                </motion.div>
            )}

            {/* Users Table */}
            <motion.div variants={fadeInUp}>
                <Card variant="default" padding="none">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-[var(--border-default)]">
                                    <th className="p-4 text-left">
                                        <input
                                            type="checkbox"
                                            checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0}
                                            onChange={toggleAllUsers}
                                            className="w-4 h-4 rounded border-[var(--border-strong)] bg-[var(--bg-tertiary)]"
                                        />
                                    </th>
                                    <th className="p-4 text-left text-sm font-medium text-[var(--text-muted)]">Kullanıcı</th>
                                    <th className="p-4 text-left text-sm font-medium text-[var(--text-muted)]">Rol</th>
                                    <th className="p-4 text-left text-sm font-medium text-[var(--text-muted)]">Durum</th>
                                    <th className="p-4 text-left text-sm font-medium text-[var(--text-muted)]">Dersler</th>
                                    <th className="p-4 text-left text-sm font-medium text-[var(--text-muted)]">Kayıt Tarihi</th>
                                    <th className="p-4 text-left text-sm font-medium text-[var(--text-muted)]"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUsers.map((user: any) => (
                                    <tr
                                        key={user.id}
                                        className="border-b border-[var(--border-default)] hover:bg-[var(--bg-tertiary)] transition-colors group"
                                    >
                                        <td className="p-4">
                                            <input
                                                type="checkbox"
                                                checked={selectedUsers.includes(user.id)}
                                                onChange={() => toggleUserSelection(user.id)}
                                                className="w-4 h-4 rounded border-[var(--border-strong)] bg-[var(--bg-tertiary)]"
                                            />
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <Avatar size="sm" firstName={user.first_name} lastName={user.last_name} />
                                                <div>
                                                    <p className="font-medium text-[var(--text-primary)]">
                                                        {user.first_name} {user.last_name}
                                                    </p>
                                                    <p className="text-sm text-[var(--text-muted)]">{user.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">{getRoleBadge(user.role)}</td>
                                        <td className="p-4">{getStatusBadge(user.status || 'active')}</td>
                                        <td className="p-4 text-sm text-[var(--text-secondary)]">{user.enrolled_courses_count || 0}</td>
                                        <td className="p-4 text-sm text-[var(--text-secondary)]">
                                            {user.created_at ? new Date(user.created_at).toLocaleDateString('tr-TR') : '-'}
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
                                                    <DropdownItem icon={<Mail className="w-4 h-4" />}>E-posta Gönder</DropdownItem>
                                                    <DropdownSeparator />
                                                    <DropdownItem icon={<Ban className="w-4 h-4" />} destructive>Askıya Al</DropdownItem>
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
                            1-{filteredUsers.length} / {users.length} kullanıcı gösteriliyor
                        </p>
                        <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" disabled>
                                <ChevronLeft className="w-4 h-4" />
                            </Button>
                            <Button variant="primary" size="sm">1</Button>
                            <Button variant="outline" size="sm">2</Button>
                            <Button variant="outline" size="sm">3</Button>
                            <Button variant="outline" size="sm">
                                <ChevronRight className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </Card>
            </motion.div>
        </motion.div>
    );
}
