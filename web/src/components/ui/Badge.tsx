'use client';

import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'outline';
    size?: 'sm' | 'md' | 'lg';
    dot?: boolean;
    pulse?: boolean;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
    (
        {
            className,
            variant = 'default',
            size = 'md',
            dot = false,
            pulse = false,
            children,
            ...props
        },
        ref
    ) => {
        const variants = {
            default: 'bg-[var(--neutral-700)] text-[var(--text-primary)]',
            primary: 'bg-[var(--primary-600)]/20 text-[var(--primary-400)] border border-[var(--primary-500)]/30',
            secondary: 'bg-[var(--secondary-600)]/20 text-[var(--secondary-400)] border border-[var(--secondary-500)]/30',
            success: 'bg-[var(--success)]/20 text-[var(--success)] border border-[var(--success)]/30',
            warning: 'bg-[var(--warning)]/20 text-[var(--warning)] border border-[var(--warning)]/30',
            error: 'bg-[var(--error)]/20 text-[var(--error)] border border-[var(--error)]/30',
            info: 'bg-[var(--info)]/20 text-[var(--info)] border border-[var(--info)]/30',
            outline: 'bg-transparent border border-[var(--border-strong)] text-[var(--text-secondary)]',
        };

        const sizes = {
            sm: 'text-xs px-2 py-0.5',
            md: 'text-xs px-2.5 py-1',
            lg: 'text-sm px-3 py-1.5',
        };

        return (
            <span
                ref={ref}
                className={cn(
                    'inline-flex items-center gap-1.5 font-medium rounded-full',
                    variants[variant],
                    sizes[size],
                    className
                )}
                {...props}
            >
                {dot && (
                    <span
                        className={cn(
                            'w-1.5 h-1.5 rounded-full bg-current',
                            pulse && 'animate-pulse'
                        )}
                    />
                )}
                {children}
            </span>
        );
    }
);

Badge.displayName = 'Badge';

export default Badge;
