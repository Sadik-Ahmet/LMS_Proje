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
import { Avatar } from '@/components/ui';
import {
    LayoutDashboard,
    BookOpen,
    GraduationCap,
    Award,
    Bell,
    User,
    Settings,
    LogOut,
    Calendar,
    MessageSquare,
    HelpCircle
} from 'lucide-react';

export default function StudentLayout({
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
        }
    }, [isAuthenticated, router]);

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
                    <SidebarHeader title="LMS Platform" />

                    <SidebarContent>
                        <SidebarGroup>
                            <SidebarItem
                                href="/student"
                                icon={<LayoutDashboard className="w-5 h-5" />}
                                label="Dashboard"
                            />
                            <SidebarItem
                                href="/student/courses"
                                icon={<BookOpen className="w-5 h-5" />}
                                label="Derslerim"
                            />
                            <SidebarItem
                                href="/student/catalog"
                                icon={<GraduationCap className="w-5 h-5" />}
                                label="Ders Keşfet"
                            />
                            <SidebarItem
                                href="/student/certificates"
                                icon={<Award className="w-5 h-5" />}
                                label="Sertifikalar"
                            />
                        </SidebarGroup>

                        <SidebarGroup label="İletişim">
                            <SidebarItem
                                href="/student/calendar"
                                icon={<Calendar className="w-5 h-5" />}
                                label="Takvim"
                            />
                            <SidebarItem
                                href="/student/messages"
                                icon={<MessageSquare className="w-5 h-5" />}
                                label="Mesajlar"
                            />
                            <SidebarItem
                                href="/student/notifications"
                                icon={<Bell className="w-5 h-5" />}
                                label="Bildirimler"
                            />
                        </SidebarGroup>

                        <SidebarGroup label="Hesap">
                            <SidebarItem
                                href="/student/profile"
                                icon={<User className="w-5 h-5" />}
                                label="Profilim"
                            />
                            <SidebarItem
                                href="/student/settings"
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
                                <p className="text-xs text-[var(--text-muted)] truncate">{user?.email}</p>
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
