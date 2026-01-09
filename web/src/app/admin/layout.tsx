'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import {
    SidebarProvider,
    Sidebar,
    SidebarHeader,
    SidebarContent,
    SidebarGroup,
    SidebarItem,
    SidebarCollapsible,
    SidebarFooter,
    SidebarToggle,
    Header,
    useSidebar // Add this import
} from '@/components/layout';
import { cn } from '@/lib/utils'; // Add this import
import { Avatar, Badge } from '@/components/ui';
import {
    LayoutDashboard,
    Users,
    BookOpen,
    GraduationCap,
    BarChart3,
    Settings,
    LogOut,
    Shield,
    Bell,
    FileText,
    HelpCircle,
    Video,
    MessageSquare,
    Scan,
    Award
} from 'lucide-react';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const { user, logout, isAuthenticated, checkAuth } = useAuthStore();

    useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/login');
        } else if (user && !['admin', 'super_admin', 'instructor'].includes(user.role)) {
            router.push('/student');
        }
    }, [isAuthenticated, user, router]);

    const handleLogout = async () => {
        await logout();
        router.push('/login');
    };

    if (!isAuthenticated || !user || !['admin', 'super_admin', 'instructor'].includes(user.role)) {
        return null;
    }

    return (
        <SidebarProvider>
            <AdminLayoutContent user={user} onLogout={handleLogout}>
                {children}
            </AdminLayoutContent>
        </SidebarProvider>
    );
}

function AdminLayoutContent({
    children,
    user,
    onLogout
}: {
    children: React.ReactNode;
    user: any;
    onLogout: () => void;
}) {
    const { collapsed } = useSidebar();

    return (
        <div className="min-h-screen bg-[var(--bg-primary)]">
            <Sidebar>
                <SidebarHeader logo={
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--error)] to-[var(--warning)] flex items-center justify-center shrink-0">
                        <Shield className="w-5 h-5 text-white" />
                    </div>
                } title="Admin Panel" />

                <SidebarContent>
                    <SidebarGroup>
                        <SidebarItem
                            href="/admin"
                            icon={<LayoutDashboard className="w-5 h-5" />}
                            label="Dashboard"
                        />
                    </SidebarGroup>

                    <SidebarGroup label="Yönetim">
                        <SidebarItem
                            href="/admin/users"
                            icon={<Users className="w-5 h-5" />}
                            label="Kullanıcılar"
                            badge={<Badge variant="primary" size="sm">1.2K</Badge>}
                        />
                        <SidebarCollapsible
                            icon={<BookOpen className="w-5 h-5" />}
                            label="Dersler"
                        >
                            <SidebarItem
                                href="/admin/courses"
                                icon={<BookOpen className="w-4 h-4" />}
                                label="Tüm Dersler"
                            />
                            <SidebarItem
                                href="/admin/courses/create"
                                icon={<GraduationCap className="w-4 h-4" />}
                                label="Yeni Ders"
                            />
                        </SidebarCollapsible>
                        <SidebarItem
                            href="/admin/quizzes"
                            icon={<FileText className="w-5 h-5" />}
                            label="Sınavlar"
                        />
                        <SidebarItem
                            href="/admin/certificates"
                            icon={<Award className="w-5 h-5" />}
                            label="Sertifikalar"
                        />
                    </SidebarGroup>

                    <SidebarGroup label="Araçlar">
                        <SidebarItem
                            href="/admin/proctoring"
                            icon={<Video className="w-5 h-5" />}
                            label="Proctoring"
                            badge={<Badge variant="warning" size="sm" dot pulse>3</Badge>}
                        />
                        <SidebarItem
                            href="/admin/omr"
                            icon={<Scan className="w-5 h-5" />}
                            label="Optik Okuyucu"
                        />
                        <SidebarItem
                            href="/admin/analytics"
                            icon={<BarChart3 className="w-5 h-5" />}
                            label="Analitik"
                        />
                    </SidebarGroup>

                    <SidebarGroup label="Sistem">
                        <SidebarItem
                            href="/admin/announcements"
                            icon={<Bell className="w-5 h-5" />}
                            label="Duyurular"
                        />
                        <SidebarItem
                            href="/admin/messages"
                            icon={<MessageSquare className="w-5 h-5" />}
                            label="Mesajlar"
                        />
                        <SidebarItem
                            href="/admin/settings"
                            icon={<Settings className="w-5 h-5" />}
                            label="Ayarlar"
                        />
                        <SidebarItem
                            href="/help"
                            icon={<HelpCircle className="w-5 h-5" />}
                            label="Yardım"
                        />
                    </SidebarGroup>
                </SidebarContent>

                <SidebarFooter>
                    <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-[var(--bg-tertiary)] transition-colors">
                        <Avatar
                            size="md"
                            firstName={user?.first_name}
                            lastName={user?.last_name}
                            status="online"
                        />
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                                {user?.first_name} {user?.last_name}
                            </p>
                            <Badge variant="error" size="sm">{user?.role === 'super_admin' ? 'Süper Admin' : 'Admin'}</Badge>
                        </div>
                        <SidebarToggle />
                    </div>
                    <button
                        onClick={onLogout}
                        className="flex items-center gap-3 w-full mt-2 px-3 py-2.5 rounded-xl text-[var(--text-secondary)] hover:text-[var(--error)] hover:bg-[var(--error)]/10 transition-colors"
                    >
                        <LogOut className="w-5 h-5" />
                        <span className="text-sm font-medium">Çıkış Yap</span>
                    </button>
                </SidebarFooter>
            </Sidebar>

            <Header
                user={{
                    firstName: user?.first_name,
                    lastName: user?.last_name,
                    email: user?.email,
                }}
                onLogout={onLogout}
            />

            <main
                className={cn(
                    "transition-all duration-300 p-6 lg:p-8",
                    collapsed ? "md:ml-[72px]" : "md:ml-[260px]"
                )}
            >
                {children}
            </main>
        </div>
    );
}
