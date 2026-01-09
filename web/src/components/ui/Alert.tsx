'use client';

import { cn } from '@/lib/utils';
import { AlertCircle, CheckCircle, Info, XCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface AlertProps {
    variant?: 'info' | 'success' | 'warning' | 'error';
    title?: string;
    children: React.ReactNode;
    dismissible?: boolean;
    onDismiss?: () => void;
    className?: string;
    icon?: React.ReactNode;
}

export const Alert = ({
    variant = 'info',
    title,
    children,
    dismissible = false,
    onDismiss,
    className,
    icon,
}: AlertProps) => {
    const variants = {
        info: {
            container: 'bg-[var(--info)]/10 border-[var(--info)]/30 text-[var(--info)]',
            icon: <Info className="w-5 h-5" />,
        },
        success: {
            container: 'bg-[var(--success)]/10 border-[var(--success)]/30 text-[var(--success)]',
            icon: <CheckCircle className="w-5 h-5" />,
        },
        warning: {
            container: 'bg-[var(--warning)]/10 border-[var(--warning)]/30 text-[var(--warning)]',
            icon: <AlertCircle className="w-5 h-5" />,
        },
        error: {
            container: 'bg-[var(--error)]/10 border-[var(--error)]/30 text-[var(--error)]',
            icon: <XCircle className="w-5 h-5" />,
        },
    };

    const config = variants[variant];

    return (
        <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={cn(
                'relative flex gap-4 p-4 rounded-xl border',
                config.container,
                className
            )}
        >
            <div className="flex-shrink-0 mt-0.5">
                {icon || config.icon}
            </div>
            <div className="flex-1 min-w-0">
                {title && (
                    <h4 className="font-semibold mb-1">{title}</h4>
                )}
                <div className="text-sm opacity-90">{children}</div>
            </div>
            {dismissible && (
                <button
                    onClick={onDismiss}
                    className="flex-shrink-0 p-1 rounded-lg hover:bg-white/10 transition-colors"
                >
                    <X className="w-4 h-4" />
                </button>
            )}
        </motion.div>
    );
};

export default Alert;
