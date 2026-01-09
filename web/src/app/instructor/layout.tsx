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
    SidebarFooter,
    SidebarToggle,
    Header
} from '@/components/layout';
import { Avatar, Badge } from '@/components/ui';
import {
    LayoutDashboard,
    BookOpen,
    Users,
    BarChart3,
    Settings,
    LogOut,
    GraduationCap,
    MessageSquare,
    Bell,
    Calendar,
    Award,
    HelpCircle,
    PlusCircle
} from 'lucide-react';

export default function InstructorLayout({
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

    if (!isAuthenticated) {
        return null;
    }

    return (
        <SidebarProvider>
            <div className="min-h-screen bg-[var(--bg-primary)]">
                <Sidebar>
                    <SidebarHeader logo={
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--success)] to-[var(--primary-500)] flex items-center justify-center shrink-0">
                            <GraduationCap className="w-5 h-5 text-white" />
                        </div>
                    } title="Eğitmen Paneli" />

                    <SidebarContent>
                        <SidebarGroup>
                            <SidebarItem
                                href="/instructor"
                                icon={<LayoutDashboard className="w-5 h-5" />}
                                label="Dashboard"
                            />
                        </SidebarGroup>

                        <SidebarGroup label="Dersler">
                            <SidebarItem
                                href="/instructor/courses"
                                icon={<BookOpen className="w-5 h-5" />}
                                label="Derslerim"
                                badge={<Badge variant="primary" size="sm">5</Badge>}
                            />
                            <SidebarItem
                                href="/instructor/courses/create"
                                icon={<PlusCircle className="w-5 h-5" />}
                                label="Yeni Ders"
                            />
                            <SidebarItem
                                href="/instructor/students"
                                icon={<Users className="w-5 h-5" />}
                                label="Öğrencilerim"
                            />
                            <SidebarItem
                                href="/instructor/grades"
                                icon={<Award className="w-5 h-5" />}
                                label="Not Yönetimi"
                            />
                        </SidebarGroup>

                        <SidebarGroup label="İletişim">
                            <SidebarItem
                                href="/instructor/announcements"
                                icon={<Bell className="w-5 h-5" />}
                                label="Duyurular"
                            />
                            <SidebarItem
                                href="/instructor/messages"
                                icon={<MessageSquare className="w-5 h-5" />}
                                label="Mesajlar"
                            />
                            <SidebarItem
                                href="/instructor/calendar"
                                icon={<Calendar className="w-5 h-5" />}
                                label="Takvim"
                            />
                        </SidebarGroup>

                        <SidebarGroup label="Raporlar">
                            <SidebarItem
                                href="/instructor/analytics"
                                icon={<BarChart3 className="w-5 h-5" />}
                                label="Analitik"
                            />
                        </SidebarGroup>

                        <SidebarGroup label="Hesap">
                            <SidebarItem
                                href="/instructor/settings"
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
                                <Badge variant="success" size="sm">Eğitmen</Badge>
                            </div>
                            <SidebarToggle />
                        </div>
                        <button
                            onClick={handleLogout}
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
                    onLogout={handleLogout}
                />

                <main className="lg:ml-[260px] transition-all duration-300 p-6 lg:p-8">
                    {children}
                </main>
            </div>
        </SidebarProvider>
    );
}
