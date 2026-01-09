'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, createContext, useContext } from 'react';
import { ChevronLeft, ChevronDown, ChevronRight } from 'lucide-react';

// Sidebar Context
interface SidebarContextType {
    collapsed: boolean;
    setCollapsed: (collapsed: boolean) => void;
    mobileOpen: boolean;
    setMobileOpen: (open: boolean) => void;
}

const SidebarContext = createContext<SidebarContextType | null>(null);

export const useSidebar = () => {
    const context = useContext(SidebarContext);
    if (!context) throw new Error('useSidebar must be used within SidebarProvider');
    return context;
};

// Sidebar Provider
interface SidebarProviderProps {
    children: React.ReactNode;
    defaultCollapsed?: boolean;
}

export const SidebarProvider = ({ children, defaultCollapsed = false }: SidebarProviderProps) => {
    const [collapsed, setCollapsed] = useState(defaultCollapsed);
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <SidebarContext.Provider value={{ collapsed, setCollapsed, mobileOpen, setMobileOpen }}>
            {children}
        </SidebarContext.Provider>
    );
};

// Sidebar Root
interface SidebarProps {
    children: React.ReactNode;
    className?: string;
}

export const Sidebar = ({ children, className }: SidebarProps) => {
    const { collapsed, mobileOpen, setMobileOpen } = useSidebar();

    return (
        <>
            {/* Mobile Overlay */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setMobileOpen(false)}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <aside
                className={cn(
                    'fixed top-0 left-0 z-50 h-screen flex flex-col',
                    'bg-[var(--bg-secondary)] border-r border-[var(--border-default)]',
                    'transition-all duration-300 ease-in-out',
                    collapsed ? 'w-[72px]' : 'w-[260px]',
                    // Mobile
                    'md:translate-x-0',
                    mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
                    className
                )}
            >
                {children}
            </aside>
        </>
    );
};

// Sidebar Header
interface SidebarHeaderProps {
    children?: React.ReactNode;
    logo?: React.ReactNode;
    title?: string;
    className?: string;
}

export const SidebarHeader = ({ children, logo, title, className }: SidebarHeaderProps) => {
    const { collapsed } = useSidebar();

    return (
        <div
            className={cn(
                'flex items-center h-16 px-4 border-b border-[var(--border-default)]',
                collapsed ? 'justify-center' : 'gap-3',
                className
            )}
        >
            {children || (
                <>
                    {logo || (
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--primary-500)] to-[var(--secondary-500)] flex items-center justify-center shrink-0">
                            <span className="text-white font-bold text-lg">L</span>
                        </div>
                    )}
                    {!collapsed && title && (
                        <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-lg font-bold text-[var(--text-primary)]"
                        >
                            {title}
                        </motion.span>
                    )}
                </>
            )}
        </div>
    );
};

// Sidebar Content
interface SidebarContentProps {
    children: React.ReactNode;
    className?: string;
}

export const SidebarContent = ({ children, className }: SidebarContentProps) => {
    return (
        <nav className={cn('flex-1 overflow-y-auto py-4 px-3', className)}>
            {children}
        </nav>
    );
};

// Sidebar Footer
interface SidebarFooterProps {
    children: React.ReactNode;
    className?: string;
}

export const SidebarFooter = ({ children, className }: SidebarFooterProps) => {
    return (
        <div className={cn('p-3 border-t border-[var(--border-default)]', className)}>
            {children}
        </div>
    );
};

// Sidebar Group
interface SidebarGroupProps {
    children: React.ReactNode;
    label?: string;
    className?: string;
}

export const SidebarGroup = ({ children, label, className }: SidebarGroupProps) => {
    const { collapsed } = useSidebar();

    return (
        <div className={cn('mb-6', className)}>
            {label && !collapsed && (
                <h4 className="px-3 mb-2 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                    {label}
                </h4>
            )}
            <div className="space-y-1">
                {children}
            </div>
        </div>
    );
};

// Sidebar Item
interface SidebarItemProps {
    href: string;
    icon: React.ReactNode;
    label: string;
    badge?: React.ReactNode;
    className?: string;
}

export const SidebarItem = ({ href, icon, label, badge, className }: SidebarItemProps) => {
    const pathname = usePathname();
    const { collapsed, setMobileOpen } = useSidebar();
    const isActive = pathname === href;

    return (
        <Link
            href={href}
            onClick={() => setMobileOpen(false)}
            className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
                'group relative',
                isActive
                    ? 'bg-[var(--primary-600)] text-white shadow-lg shadow-[var(--primary-600)]/25'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]',
                collapsed && 'justify-center px-2',
                className
            )}
        >
            <span className={cn(
                'flex-shrink-0 w-5 h-5',
                isActive && 'text-white'
            )}>
                {icon}
            </span>

            {!collapsed && (
                <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex-1 text-sm font-medium"
                >
                    {label}
                </motion.span>
            )}

            {!collapsed && badge && (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {badge}
                </motion.span>
            )}

            {/* Tooltip for collapsed state */}
            {collapsed && (
                <div className="absolute left-full ml-3 px-3 py-1.5 bg-[var(--bg-elevated)] rounded-lg text-sm font-medium text-[var(--text-primary)] shadow-xl border border-[var(--border-default)] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50">
                    {label}
                </div>
            )}
        </Link>
    );
};

// Sidebar Collapsible
interface SidebarCollapsibleProps {
    icon: React.ReactNode;
    label: string;
    children: React.ReactNode;
    defaultOpen?: boolean;
    className?: string;
}

export const SidebarCollapsible = ({
    icon,
    label,
    children,
    defaultOpen = false,
    className
}: SidebarCollapsibleProps) => {
    const [open, setOpen] = useState(defaultOpen);
    const { collapsed } = useSidebar();

    if (collapsed) {
        // When collapsed, render as a simple item with submenu on hover
        return (
            <div className={cn('relative group', className)}>
                <button
                    className="flex items-center justify-center w-full px-2 py-2.5 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors"
                >
                    <span className="w-5 h-5">{icon}</span>
                </button>

                {/* Flyout submenu */}
                <div className="absolute left-full top-0 ml-3 py-2 px-2 bg-[var(--bg-elevated)] rounded-xl shadow-xl border border-[var(--border-default)] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 min-w-[180px]">
                    <div className="px-3 py-1.5 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                        {label}
                    </div>
                    <div className="space-y-1 mt-1">
                        {children}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={className}>
            <button
                onClick={() => setOpen(!open)}
                className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors"
            >
                <span className="w-5 h-5 shrink-0">{icon}</span>
                <span className="flex-1 text-left text-sm font-medium">{label}</span>
                <ChevronDown
                    className={cn(
                        'w-4 h-4 transition-transform duration-200',
                        open && 'rotate-180'
                    )}
                />
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                    >
                        <div className="pl-8 mt-1 space-y-1">
                            {children}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

// Sidebar Toggle Button
interface SidebarToggleProps {
    className?: string;
}

export const SidebarToggle = ({ className }: SidebarToggleProps) => {
    const { collapsed, setCollapsed } = useSidebar();

    return (
        <button
            onClick={() => setCollapsed(!collapsed)}
            className={cn(
                'hidden lg:flex items-center justify-center w-8 h-8 rounded-lg',
                'bg-[var(--bg-tertiary)] text-[var(--text-secondary)]',
                'hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]',
                'transition-colors',
                className
            )}
        >
            {collapsed ? (
                <ChevronRight className="w-4 h-4" />
            ) : (
                <ChevronLeft className="w-4 h-4" />
            )}
        </button>
    );
};

export default Sidebar;
