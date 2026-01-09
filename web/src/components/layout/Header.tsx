'use client';

import { cn } from '@/lib/utils';
import { useSidebar } from './Sidebar';
import { useTheme } from '@/contexts/ThemeContext';
import { Bell, Search, Menu, Sun, Moon, Globe } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import {
    Dropdown,
    DropdownTrigger,
    DropdownContent,
    DropdownItem,
    DropdownLabel,
    DropdownSeparator
} from '../ui/Dropdown';
import { useState } from 'react';

interface HeaderProps {
    user?: {
        firstName?: string;
        lastName?: string;
        email?: string;
        avatar?: string;
    };
    showSearch?: boolean;
    onLogout?: () => void;
    className?: string;
}

export const Header = ({
    user,
    showSearch = true,
    onLogout,
    className
}: HeaderProps) => {
    const { collapsed, setMobileOpen } = useSidebar();
    const { theme, setTheme, resolvedTheme } = useTheme();
    const [language, setLanguage] = useState('tr');

    const languages = [
        { code: 'tr', label: 'Türkçe', flag: '🇹🇷' },
        { code: 'en', label: 'English', flag: '🇬🇧' },
        { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
    ];

    const currentLang = languages.find(l => l.code === language);

    return (
        <header
            className={cn(
                'sticky top-0 z-30 h-16 flex items-center gap-4 px-4 lg:px-8',
                'bg-[var(--bg-primary)]/80 backdrop-blur-lg',
                'border-b border-[var(--border-default)]',
                'transition-all duration-300',
                collapsed ? 'lg:ml-[72px]' : 'lg:ml-[260px]',
                className
            )}
        >
            {/* Mobile Menu Toggle */}
            <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden flex items-center justify-center w-10 h-10 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors"
            >
                <Menu className="w-5 h-5" />
            </button>

            {/* Search Bar */}
            {showSearch && (
                <div className="hidden md:flex flex-1 max-w-xl">
                    <div className="relative w-full">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
                        <input
                            type="text"
                            placeholder="Ara..."
                            className={cn(
                                'w-full h-11 pl-12 pr-4 rounded-xl',
                                'bg-[var(--bg-tertiary)] border border-[var(--border-default)]',
                                'text-[var(--text-primary)] placeholder:text-[var(--text-muted)]',
                                'focus:outline-none focus:ring-2 focus:ring-[var(--primary-500)]/30 focus:border-[var(--primary-500)]',
                                'transition-all'
                            )}
                        />
                    </div>
                </div>
            )}

            {/* Spacer */}
            <div className="flex-1 md:hidden" />

            {/* Right Actions */}
            <div className="flex items-center gap-2">
                {/* Theme Toggle */}
                <button
                    onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
                    className="flex items-center justify-center w-10 h-10 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors"
                >
                    {resolvedTheme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>

                {/* Language Switcher */}
                <Dropdown>
                    <DropdownTrigger asChild>
                        <button className="flex items-center justify-center w-10 h-10 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors">
                            <span className="text-lg">{currentLang?.flag}</span>
                        </button>
                    </DropdownTrigger>
                    <DropdownContent>
                        <DropdownLabel>Dil Seçin</DropdownLabel>
                        {languages.map((lang) => (
                            <DropdownItem
                                key={lang.code}
                                onSelect={() => setLanguage(lang.code)}
                                icon={<span className="text-lg">{lang.flag}</span>}
                            >
                                {lang.label}
                            </DropdownItem>
                        ))}
                    </DropdownContent>
                </Dropdown>

                {/* Notifications */}
                <Dropdown>
                    <DropdownTrigger asChild>
                        <button className="relative flex items-center justify-center w-10 h-10 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-[var(--error)] rounded-full border-2 border-[var(--bg-primary)]" />
                        </button>
                    </DropdownTrigger>
                    <DropdownContent className="w-80">
                        <DropdownLabel>Bildirimler</DropdownLabel>
                        <DropdownSeparator />
                        <div className="p-3 text-center text-sm text-[var(--text-secondary)]">
                            Yeni bildirim yok
                        </div>
                    </DropdownContent>
                </Dropdown>

                {/* User Menu */}
                <Dropdown>
                    <DropdownTrigger asChild>
                        <button className="flex items-center gap-3 p-1.5 pr-3 rounded-xl hover:bg-[var(--bg-tertiary)] transition-colors">
                            <Avatar
                                size="sm"
                                firstName={user?.firstName}
                                lastName={user?.lastName}
                                src={user?.avatar}
                                status="online"
                            />
                            <div className="hidden md:block text-left">
                                <p className="text-sm font-medium text-[var(--text-primary)]">
                                    {user?.firstName} {user?.lastName}
                                </p>
                            </div>
                        </button>
                    </DropdownTrigger>
                    <DropdownContent>
                        <div className="px-3 py-2">
                            <p className="text-sm font-medium text-[var(--text-primary)]">
                                {user?.firstName} {user?.lastName}
                            </p>
                            <p className="text-xs text-[var(--text-muted)]">{user?.email}</p>
                        </div>
                        <DropdownSeparator />
                        <DropdownItem icon={<span>👤</span>}>Profil</DropdownItem>
                        <DropdownItem icon={<span>⚙️</span>}>Ayarlar</DropdownItem>
                        <DropdownSeparator />
                        <DropdownItem destructive onSelect={onLogout} icon={<span>🚪</span>}>
                            Çıkış Yap
                        </DropdownItem>
                    </DropdownContent>
                </Dropdown>
            </div>
        </header>
    );
};

export default Header;
