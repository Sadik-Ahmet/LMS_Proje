'use client';

import { Fragment } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export interface ModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    children: React.ReactNode;
}

export const Modal = ({ open, onOpenChange, children }: ModalProps) => {
    return (
        <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
            {children}
        </DialogPrimitive.Root>
    );
};

export const ModalTrigger = DialogPrimitive.Trigger;

export interface ModalContentProps {
    children: React.ReactNode;
    className?: string;
    size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
    showClose?: boolean;
}

export const ModalContent = ({
    children,
    className,
    size = 'md',
    showClose = true,
}: ModalContentProps) => {
    const sizes = {
        sm: 'max-w-sm',
        md: 'max-w-md',
        lg: 'max-w-lg',
        xl: 'max-w-xl',
        full: 'max-w-4xl',
    };

    return (
        <DialogPrimitive.Portal>
            <AnimatePresence>
                <DialogPrimitive.Overlay asChild>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[var(--z-modal-backdrop)] bg-black/60 backdrop-blur-sm"
                    />
                </DialogPrimitive.Overlay>
                <DialogPrimitive.Content asChild>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className={cn(
                            'fixed left-1/2 top-1/2 z-[var(--z-modal)] -translate-x-1/2 -translate-y-1/2',
                            'w-[calc(100%-2rem)] rounded-2xl',
                            'bg-[var(--bg-elevated)] border border-[var(--border-default)]',
                            'shadow-2xl p-6',
                            'focus:outline-none',
                            sizes[size],
                            className
                        )}
                    >
                        {showClose && (
                            <DialogPrimitive.Close className="absolute top-4 right-4 p-2 rounded-lg text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors">
                                <X className="w-5 h-5" />
                            </DialogPrimitive.Close>
                        )}
                        {children}
                    </motion.div>
                </DialogPrimitive.Content>
            </AnimatePresence>
        </DialogPrimitive.Portal>
    );
};

export interface ModalHeaderProps {
    children: React.ReactNode;
    className?: string;
}

export const ModalHeader = ({ children, className }: ModalHeaderProps) => (
    <div className={cn('mb-6', className)}>{children}</div>
);

export const ModalTitle = DialogPrimitive.Title;

export interface ModalTitleStyledProps {
    children: React.ReactNode;
    className?: string;
}

export const ModalTitleStyled = ({ children, className }: ModalTitleStyledProps) => (
    <DialogPrimitive.Title
        className={cn('text-xl font-semibold text-[var(--text-primary)]', className)}
    >
        {children}
    </DialogPrimitive.Title>
);

export interface ModalDescriptionProps {
    children: React.ReactNode;
    className?: string;
}

export const ModalDescription = ({ children, className }: ModalDescriptionProps) => (
    <DialogPrimitive.Description
        className={cn('text-sm text-[var(--text-secondary)] mt-2', className)}
    >
        {children}
    </DialogPrimitive.Description>
);

export interface ModalFooterProps {
    children: React.ReactNode;
    className?: string;
}

export const ModalFooter = ({ children, className }: ModalFooterProps) => (
    <div
        className={cn(
            'flex items-center justify-end gap-3 mt-6 pt-6 border-t border-[var(--border-default)]',
            className
        )}
    >
        {children}
    </div>
);

export const ModalClose = DialogPrimitive.Close;

export default Modal;
