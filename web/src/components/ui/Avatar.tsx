'use client';

import { forwardRef, type ImgHTMLAttributes } from 'react';
import { cn, getInitials, getColorFromString } from '@/lib/utils';

export interface AvatarProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'size'> {
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
    firstName?: string;
    lastName?: string;
    status?: 'online' | 'offline' | 'busy' | 'away';
    rounded?: 'full' | 'lg';
}

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
    (
        {
            className,
            size = 'md',
            src,
            alt,
            firstName,
            lastName,
            status,
            rounded = 'full',
            ...props
        },
        ref
    ) => {
        const initials = getInitials(firstName, lastName);
        const bgColor = getColorFromString(`${firstName}${lastName}`);

        const sizes = {
            xs: 'w-6 h-6 text-xs',
            sm: 'w-8 h-8 text-sm',
            md: 'w-10 h-10 text-base',
            lg: 'w-12 h-12 text-lg',
            xl: 'w-16 h-16 text-xl',
            '2xl': 'w-20 h-20 text-2xl',
        };

        const statusColors = {
            online: 'bg-[var(--success)]',
            offline: 'bg-[var(--neutral-500)]',
            busy: 'bg-[var(--error)]',
            away: 'bg-[var(--warning)]',
        };

        const statusSizes = {
            xs: 'w-1.5 h-1.5 border',
            sm: 'w-2 h-2 border',
            md: 'w-2.5 h-2.5 border-2',
            lg: 'w-3 h-3 border-2',
            xl: 'w-4 h-4 border-2',
            '2xl': 'w-5 h-5 border-2',
        };

        const roundedStyles = {
            full: 'rounded-full',
            lg: 'rounded-xl',
        };

        return (
            <div
                ref={ref}
                className={cn('relative inline-flex shrink-0', className)}
            >
                {src ? (
                    <img
                        src={src}
                        alt={alt || `${firstName} ${lastName}`}
                        className={cn(
                            'object-cover',
                            sizes[size],
                            roundedStyles[rounded]
                        )}
                        {...props}
                    />
                ) : (
                    <div
                        className={cn(
                            'flex items-center justify-center font-semibold text-white',
                            sizes[size],
                            roundedStyles[rounded]
                        )}
                        style={{ backgroundColor: bgColor }}
                    >
                        {initials || '?'}
                    </div>
                )}

                {status && (
                    <span
                        className={cn(
                            'absolute bottom-0 right-0 rounded-full border-[var(--bg-primary)]',
                            statusColors[status],
                            statusSizes[size]
                        )}
                    />
                )}
            </div>
        );
    }
);

Avatar.displayName = 'Avatar';

export interface AvatarGroupProps {
    children: React.ReactNode;
    max?: number;
    size?: AvatarProps['size'];
    className?: string;
}

export const AvatarGroup = ({
    children,
    max = 4,
    size = 'md',
    className,
}: AvatarGroupProps) => {
    const childArray = Array.isArray(children) ? children : [children];
    const visibleChildren = childArray.slice(0, max);
    const remainingCount = childArray.length - max;

    const overlapStyles = {
        xs: '-ml-2',
        sm: '-ml-2.5',
        md: '-ml-3',
        lg: '-ml-4',
        xl: '-ml-5',
        '2xl': '-ml-6',
    };

    const sizes = {
        xs: 'w-6 h-6 text-xs',
        sm: 'w-8 h-8 text-xs',
        md: 'w-10 h-10 text-sm',
        lg: 'w-12 h-12 text-base',
        xl: 'w-16 h-16 text-lg',
        '2xl': 'w-20 h-20 text-xl',
    };

    return (
        <div className={cn('flex items-center', className)}>
            {visibleChildren.map((child, index) => (
                <div
                    key={index}
                    className={cn(
                        'ring-2 ring-[var(--bg-primary)] rounded-full',
                        index > 0 && overlapStyles[size]
                    )}
                >
                    {child}
                </div>
            ))}
            {remainingCount > 0 && (
                <div
                    className={cn(
                        'flex items-center justify-center rounded-full bg-[var(--neutral-700)] text-[var(--text-primary)] font-medium ring-2 ring-[var(--bg-primary)]',
                        sizes[size],
                        overlapStyles[size]
                    )}
                >
                    +{remainingCount}
                </div>
            )}
        </div>
    );
};

export default Avatar;
