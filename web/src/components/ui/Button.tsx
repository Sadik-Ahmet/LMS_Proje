'use client';

import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
    isLoading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    (
        {
            className,
            variant = 'primary',
            size = 'md',
            isLoading = false,
            leftIcon,
            rightIcon,
            fullWidth = false,
            disabled,
            children,
            ...props
        },
        ref
    ) => {
        const baseStyles = `
      relative inline-flex items-center justify-center gap-2
      font-medium rounded-xl transition-all duration-200
      focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-primary)]
      disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none
    `;

        const variants = {
            primary: `
        bg-gradient-to-r from-[var(--primary-600)] to-[var(--primary-500)]
        text-white shadow-lg shadow-[var(--primary-600)]/25
        hover:shadow-xl hover:shadow-[var(--primary-600)]/30 hover:scale-[1.02]
        focus-visible:ring-[var(--primary-500)]
        active:scale-[0.98]
      `,
            secondary: `
        bg-gradient-to-r from-[var(--secondary-600)] to-[var(--secondary-500)]
        text-white shadow-lg shadow-[var(--secondary-600)]/25
        hover:shadow-xl hover:shadow-[var(--secondary-600)]/30 hover:scale-[1.02]
        focus-visible:ring-[var(--secondary-500)]
        active:scale-[0.98]
      `,
            outline: `
        bg-transparent border-2 border-[var(--border-strong)]
        text-[var(--text-primary)]
        hover:bg-[var(--bg-elevated)] hover:border-[var(--primary-500)] hover:text-[var(--primary-400)]
        focus-visible:ring-[var(--primary-500)]
        active:scale-[0.98]
      `,
            ghost: `
        bg-transparent text-[var(--text-secondary)]
        hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]
        focus-visible:ring-[var(--neutral-500)]
        active:scale-[0.98]
      `,
            danger: `
        bg-gradient-to-r from-[var(--error)] to-[#dc2626]
        text-white shadow-lg shadow-[var(--error)]/25
        hover:shadow-xl hover:shadow-[var(--error)]/30 hover:scale-[1.02]
        focus-visible:ring-[var(--error)]
        active:scale-[0.98]
      `,
            success: `
        bg-gradient-to-r from-[var(--success)] to-[#059669]
        text-white shadow-lg shadow-[var(--success)]/25
        hover:shadow-xl hover:shadow-[var(--success)]/30 hover:scale-[1.02]
        focus-visible:ring-[var(--success)]
        active:scale-[0.98]
      `,
        };

        const sizes = {
            xs: 'text-xs px-2.5 py-1.5 min-h-[28px]',
            sm: 'text-sm px-3 py-2 min-h-[36px]',
            md: 'text-sm px-4 py-2.5 min-h-[42px]',
            lg: 'text-base px-6 py-3 min-h-[48px]',
            xl: 'text-lg px-8 py-4 min-h-[56px]',
        };

        return (
            <button
                ref={ref}
                className={cn(
                    baseStyles,
                    variants[variant],
                    sizes[size],
                    fullWidth && 'w-full',
                    className
                )}
                disabled={disabled || isLoading}
                {...props}
            >
                {isLoading ? (
                    <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Yükleniyor...</span>
                    </>
                ) : (
                    <>
                        {leftIcon && <span className="inline-flex">{leftIcon}</span>}
                        {children}
                        {rightIcon && <span className="inline-flex">{rightIcon}</span>}
                    </>
                )}
            </button>
        );
    }
);

Button.displayName = 'Button';

export default Button;
