'use client';

import { forwardRef, useState, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
    label?: string;
    helperText?: string;
    error?: string;
    success?: string;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    size?: 'sm' | 'md' | 'lg';
    variant?: 'default' | 'filled';
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    (
        {
            className,
            label,
            helperText,
            error,
            success,
            leftIcon,
            rightIcon,
            size = 'md',
            variant = 'default',
            type,
            disabled,
            ...props
        },
        ref
    ) => {
        const [showPassword, setShowPassword] = useState(false);
        const [isFocused, setIsFocused] = useState(false);

        const isPassword = type === 'password';
        const inputType = isPassword && showPassword ? 'text' : type;

        const sizes = {
            sm: 'text-sm px-3 py-2 min-h-[36px]',
            md: 'text-base px-4 py-2.5 min-h-[44px]',
            lg: 'text-lg px-4 py-3 min-h-[52px]',
        };

        const variants = {
            default: `
        bg-[var(--bg-tertiary)] border-[var(--border-default)]
        focus:bg-[var(--bg-elevated)] focus:border-[var(--primary-500)]
      `,
            filled: `
        bg-[var(--bg-elevated)] border-transparent
        focus:bg-[var(--bg-tertiary)] focus:border-[var(--primary-500)]
      `,
        };

        const getStatusStyles = () => {
            if (error) return 'border-[var(--error)] focus:border-[var(--error)] focus:ring-[var(--error)]/20';
            if (success) return 'border-[var(--success)] focus:border-[var(--success)] focus:ring-[var(--success)]/20';
            return '';
        };

        return (
            <div className={cn('w-full', className)}>
                {label && (
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                        {label}
                    </label>
                )}

                <div className="relative">
                    {leftIcon && (
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]">
                            {leftIcon}
                        </div>
                    )}

                    <input
                        ref={ref}
                        type={inputType}
                        disabled={disabled}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                        className={cn(
                            'w-full rounded-xl border transition-all duration-200',
                            'text-[var(--text-primary)] placeholder:text-[var(--text-muted)]',
                            'focus:outline-none focus:ring-4',
                            'disabled:opacity-50 disabled:cursor-not-allowed',
                            variants[variant],
                            sizes[size],
                            getStatusStyles(),
                            leftIcon && 'pl-10',
                            (rightIcon || isPassword) && 'pr-10',
                            isFocused && !error && !success && 'ring-4 ring-[var(--primary-500)]/20'
                        )}
                        {...props}
                    />

                    {isPassword && (
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
                        >
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                    )}

                    {!isPassword && rightIcon && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]">
                            {rightIcon}
                        </div>
                    )}

                    {error && !isPassword && !rightIcon && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--error)]">
                            <AlertCircle className="w-5 h-5" />
                        </div>
                    )}

                    {success && !isPassword && !rightIcon && !error && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--success)]">
                            <CheckCircle className="w-5 h-5" />
                        </div>
                    )}
                </div>

                {(helperText || error || success) && (
                    <p
                        className={cn(
                            'mt-2 text-sm',
                            error && 'text-[var(--error)]',
                            success && !error && 'text-[var(--success)]',
                            !error && !success && 'text-[var(--text-tertiary)]'
                        )}
                    >
                        {error || success || helperText}
                    </p>
                )}
            </div>
        );
    }
);

Input.displayName = 'Input';

export default Input;
