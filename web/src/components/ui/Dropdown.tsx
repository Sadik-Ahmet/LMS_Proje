'use client';

import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { cn } from '@/lib/utils';
import { Check, ChevronRight, Circle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Dropdown = DropdownMenuPrimitive.Root;
export const DropdownTrigger = DropdownMenuPrimitive.Trigger;
export const DropdownGroup = DropdownMenuPrimitive.Group;
export const DropdownPortal = DropdownMenuPrimitive.Portal;
export const DropdownSub = DropdownMenuPrimitive.Sub;
export const DropdownRadioGroup = DropdownMenuPrimitive.RadioGroup;

export interface DropdownContentProps {
    children: React.ReactNode;
    className?: string;
    align?: 'start' | 'center' | 'end';
    sideOffset?: number;
}

export const DropdownContent = ({
    children,
    className,
    align = 'end',
    sideOffset = 4,
}: DropdownContentProps) => {
    return (
        <DropdownMenuPrimitive.Portal>
            <DropdownMenuPrimitive.Content
                align={align}
                sideOffset={sideOffset}
                className={cn(
                    'z-[var(--z-dropdown)] min-w-[200px] overflow-hidden',
                    'rounded-xl border border-[var(--border-default)]',
                    'bg-[var(--bg-elevated)] p-1.5',
                    'shadow-xl',
                    'animate-scale-in origin-top-right',
                    className
                )}
            >
                {children}
            </DropdownMenuPrimitive.Content>
        </DropdownMenuPrimitive.Portal>
    );
};

export interface DropdownItemProps {
    children: React.ReactNode;
    className?: string;
    inset?: boolean;
    disabled?: boolean;
    onSelect?: () => void;
    icon?: React.ReactNode;
    shortcut?: string;
    destructive?: boolean;
}

export const DropdownItem = ({
    children,
    className,
    inset,
    disabled,
    onSelect,
    icon,
    shortcut,
    destructive,
}: DropdownItemProps) => {
    return (
        <DropdownMenuPrimitive.Item
            disabled={disabled}
            onSelect={onSelect}
            className={cn(
                'relative flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer',
                'text-sm font-medium outline-none transition-colors',
                'focus:bg-[var(--bg-tertiary)]',
                'data-[disabled]:opacity-50 data-[disabled]:pointer-events-none',
                inset && 'pl-10',
                destructive
                    ? 'text-[var(--error)] focus:bg-[var(--error)]/10'
                    : 'text-[var(--text-secondary)] focus:text-[var(--text-primary)]',
                className
            )}
        >
            {icon && <span className="flex-shrink-0">{icon}</span>}
            <span className="flex-1">{children}</span>
            {shortcut && (
                <span className="ml-auto text-xs text-[var(--text-muted)]">
                    {shortcut}
                </span>
            )}
        </DropdownMenuPrimitive.Item>
    );
};

export interface DropdownLabelProps {
    children: React.ReactNode;
    className?: string;
}

export const DropdownLabel = ({ children, className }: DropdownLabelProps) => {
    return (
        <DropdownMenuPrimitive.Label
            className={cn(
                'px-3 py-2 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider',
                className
            )}
        >
            {children}
        </DropdownMenuPrimitive.Label>
    );
};

export const DropdownSeparator = ({ className }: { className?: string }) => {
    return (
        <DropdownMenuPrimitive.Separator
            className={cn('my-1.5 h-px bg-[var(--border-default)]', className)}
        />
    );
};

export interface DropdownCheckboxItemProps {
    children: React.ReactNode;
    checked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
    className?: string;
}

export const DropdownCheckboxItem = ({
    children,
    checked,
    onCheckedChange,
    className,
}: DropdownCheckboxItemProps) => {
    return (
        <DropdownMenuPrimitive.CheckboxItem
            checked={checked}
            onCheckedChange={onCheckedChange}
            className={cn(
                'relative flex items-center gap-3 px-3 py-2 pl-10 rounded-lg cursor-pointer',
                'text-sm font-medium outline-none transition-colors',
                'text-[var(--text-secondary)] focus:text-[var(--text-primary)]',
                'focus:bg-[var(--bg-tertiary)]',
                className
            )}
        >
            <span className="absolute left-3 flex items-center justify-center">
                <DropdownMenuPrimitive.ItemIndicator>
                    <Check className="w-4 h-4 text-[var(--primary-500)]" />
                </DropdownMenuPrimitive.ItemIndicator>
            </span>
            {children}
        </DropdownMenuPrimitive.CheckboxItem>
    );
};

export interface DropdownRadioItemProps {
    value: string;
    children: React.ReactNode;
    className?: string;
}

export const DropdownRadioItem = ({
    value,
    children,
    className,
}: DropdownRadioItemProps) => {
    return (
        <DropdownMenuPrimitive.RadioItem
            value={value}
            className={cn(
                'relative flex items-center gap-3 px-3 py-2 pl-10 rounded-lg cursor-pointer',
                'text-sm font-medium outline-none transition-colors',
                'text-[var(--text-secondary)] focus:text-[var(--text-primary)]',
                'focus:bg-[var(--bg-tertiary)]',
                className
            )}
        >
            <span className="absolute left-3 flex items-center justify-center">
                <DropdownMenuPrimitive.ItemIndicator>
                    <Circle className="w-2 h-2 fill-[var(--primary-500)] text-[var(--primary-500)]" />
                </DropdownMenuPrimitive.ItemIndicator>
            </span>
            {children}
        </DropdownMenuPrimitive.RadioItem>
    );
};

export interface DropdownSubTriggerProps {
    children: React.ReactNode;
    className?: string;
    icon?: React.ReactNode;
}

export const DropdownSubTrigger = ({
    children,
    className,
    icon,
}: DropdownSubTriggerProps) => {
    return (
        <DropdownMenuPrimitive.SubTrigger
            className={cn(
                'relative flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer',
                'text-sm font-medium outline-none transition-colors',
                'text-[var(--text-secondary)] focus:text-[var(--text-primary)]',
                'focus:bg-[var(--bg-tertiary)]',
                className
            )}
        >
            {icon && <span className="flex-shrink-0">{icon}</span>}
            <span className="flex-1">{children}</span>
            <ChevronRight className="w-4 h-4 ml-auto" />
        </DropdownMenuPrimitive.SubTrigger>
    );
};

export interface DropdownSubContentProps {
    children: React.ReactNode;
    className?: string;
}

export const DropdownSubContent = ({
    children,
    className,
}: DropdownSubContentProps) => {
    return (
        <DropdownMenuPrimitive.SubContent
            className={cn(
                'z-[var(--z-dropdown)] min-w-[200px] overflow-hidden',
                'rounded-xl border border-[var(--border-default)]',
                'bg-[var(--bg-elevated)] p-1.5',
                'shadow-xl',
                'animate-slide-in-right',
                className
            )}
        >
            {children}
        </DropdownMenuPrimitive.SubContent>
    );
};

export default Dropdown;
