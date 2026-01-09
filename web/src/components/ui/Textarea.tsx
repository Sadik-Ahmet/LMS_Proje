'use client';

import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle, CheckCircle } from 'lucide-react';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    helperText?: string;
    error?: string;
    success?: string;
    resize?: 'none' | 'vertical' | 'horizontal' | 'both';
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
    (
        {
            className,
            label,
            helperText,
            error,
            success,
            resize = 'vertical',
            disabled,
            ...props
        },
        ref
    ) => {
        const resizeStyles = {
            none: 'resize-none',
            vertical: 'resize-y',
            horizontal: 'resize-x',
            both: 'resize',
        };

        const getStatusStyles = () => {
            if (error) return 'border-[var(--error)] focus:border-[var(--error)] focus:ring-[var(--error)]/20';
            if (success) return 'border-[var(--success)] focus:border-[var(--success)] focus:ring-[var(--success)]/20';
            return 'border-[var(--border-default)] focus:border-[var(--primary-500)] focus:ring-[var(--primary-500)]/20';
        };

        return (
            <div className={cn('w-full', className)}>
                {label && (
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
                        {label}
                    </label>
                )}

                <div className="relative">
                    <textarea
                        ref={ref}
                        disabled={disabled}
                        className={cn(
                            'w-full min-h-[120px] px-4 py-3 rounded-xl border',
                            'bg-[var(--bg-tertiary)] text-[var(--text-primary)]',
                            'placeholder:text-[var(--text-muted)]',
                            'focus:outline-none focus:ring-4 focus:bg-[var(--bg-elevated)]',
                            'transition-all duration-200',
                            'disabled:opacity-50 disabled:cursor-not-allowed',
                            resizeStyles[resize],
                            getStatusStyles()
                        )}
                        {...props}
                    />

                    {error && (
                        <div className="absolute top-3 right-3 text-[var(--error)]">
                            <AlertCircle className="w-5 h-5" />
                        </div>
                    )}

                    {success && !error && (
                        <div className="absolute top-3 right-3 text-[var(--success)]">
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

Textarea.displayName = 'Textarea';

export default Textarea;
