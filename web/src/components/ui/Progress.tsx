'use client';

import { cn } from '@/lib/utils';

export interface ProgressProps {
    value: number;
    max?: number;
    size?: 'sm' | 'md' | 'lg';
    variant?: 'default' | 'gradient' | 'success' | 'warning' | 'error';
    showValue?: boolean;
    className?: string;
    label?: string;
}

export const Progress = ({
    value,
    max = 100,
    size = 'md',
    variant = 'default',
    showValue = false,
    className,
    label,
}: ProgressProps) => {
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

    const sizes = {
        sm: 'h-1.5',
        md: 'h-2.5',
        lg: 'h-4',
    };

    const variants = {
        default: 'bg-[var(--primary-500)]',
        gradient: 'bg-gradient-to-r from-[var(--primary-500)] to-[var(--secondary-400)]',
        success: 'bg-[var(--success)]',
        warning: 'bg-[var(--warning)]',
        error: 'bg-[var(--error)]',
    };

    return (
        <div className={cn('w-full', className)}>
            {(label || showValue) && (
                <div className="flex items-center justify-between mb-2">
                    {label && (
                        <span className="text-sm font-medium text-[var(--text-secondary)]">
                            {label}
                        </span>
                    )}
                    {showValue && (
                        <span className="text-sm font-medium text-[var(--text-primary)]">
                            {Math.round(percentage)}%
                        </span>
                    )}
                </div>
            )}
            <div
                className={cn(
                    'w-full rounded-full bg-[var(--neutral-800)] overflow-hidden',
                    sizes[size]
                )}
            >
                <div
                    className={cn(
                        'h-full rounded-full transition-all duration-500 ease-out',
                        variants[variant]
                    )}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
};

export interface CircularProgressProps {
    value: number;
    max?: number;
    size?: number;
    strokeWidth?: number;
    variant?: 'default' | 'gradient' | 'success' | 'warning' | 'error';
    showValue?: boolean;
    className?: string;
}

export const CircularProgress = ({
    value,
    max = 100,
    size = 80,
    strokeWidth = 8,
    variant = 'gradient',
    showValue = true,
    className,
}: CircularProgressProps) => {
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (percentage / 100) * circumference;

    const gradientId = `progress-gradient-${Math.random().toString(36).substr(2, 9)}`;

    const colors = {
        default: '#8b5cf6',
        gradient: `url(#${gradientId})`,
        success: '#10b981',
        warning: '#f59e0b',
        error: '#ef4444',
    };

    return (
        <div className={cn('relative inline-flex', className)}>
            <svg width={size} height={size} className="-rotate-90">
                <defs>
                    <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#8b5cf6" />
                        <stop offset="100%" stopColor="#3b82f6" />
                    </linearGradient>
                </defs>
                {/* Background circle */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke="var(--neutral-800)"
                    strokeWidth={strokeWidth}
                />
                {/* Progress circle */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={colors[variant]}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    className="transition-all duration-500 ease-out"
                />
            </svg>
            {showValue && (
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-lg font-semibold text-[var(--text-primary)]">
                        {Math.round(percentage)}%
                    </span>
                </div>
            )}
        </div>
    );
};

export default Progress;
