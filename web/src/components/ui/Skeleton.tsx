'use client';

import { type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
    variant?: 'default' | 'circular' | 'rounded';
    animation?: 'pulse' | 'shimmer' | 'none';
}

export const Skeleton = ({
    className,
    variant = 'default',
    animation = 'shimmer',
    ...props
}: SkeletonProps) => {
    const variants = {
        default: 'rounded-lg',
        circular: 'rounded-full',
        rounded: 'rounded-2xl',
    };

    const animations = {
        pulse: 'animate-pulse',
        shimmer: 'bg-[length:200%_100%] animate-shimmer',
        none: '',
    };

    const bgStyles =
        animation === 'shimmer'
            ? 'bg-gradient-to-r from-[var(--neutral-800)] via-[var(--neutral-700)] to-[var(--neutral-800)]'
            : 'bg-[var(--neutral-800)]';

    return (
        <div
            className={cn(
                'relative overflow-hidden',
                bgStyles,
                variants[variant],
                animations[animation],
                className
            )}
            {...props}
        />
    );
};

export interface SkeletonTextProps {
    lines?: number;
    className?: string;
    lastLineWidth?: string;
}

export const SkeletonText = ({
    lines = 3,
    className,
    lastLineWidth = '60%',
}: SkeletonTextProps) => {
    return (
        <div className={cn('space-y-3', className)}>
            {Array.from({ length: lines }).map((_, index) => (
                <Skeleton
                    key={index}
                    className="h-4"
                    style={{
                        width: index === lines - 1 ? lastLineWidth : '100%',
                    }}
                />
            ))}
        </div>
    );
};

export interface SkeletonCardProps {
    className?: string;
    hasImage?: boolean;
    hasAvatar?: boolean;
}

export const SkeletonCard = ({
    className,
    hasImage = false,
    hasAvatar = false,
}: SkeletonCardProps) => {
    return (
        <div
            className={cn(
                'rounded-2xl bg-[var(--bg-card)] border border-[var(--border-default)] p-6',
                className
            )}
        >
            {hasImage && (
                <Skeleton className="w-full h-40 mb-4" variant="rounded" />
            )}

            <div className="flex items-start gap-4">
                {hasAvatar && (
                    <Skeleton className="w-12 h-12 shrink-0" variant="circular" />
                )}

                <div className="flex-1 space-y-4">
                    <Skeleton className="h-6 w-3/4" />
                    <SkeletonText lines={2} lastLineWidth="80%" />
                </div>
            </div>

            <div className="flex items-center gap-3 mt-6">
                <Skeleton className="h-9 w-24" />
                <Skeleton className="h-9 w-24" />
            </div>
        </div>
    );
};

export default Skeleton;
