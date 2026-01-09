'use client';

import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useState } from 'react';

export interface TabsProps {
    defaultValue?: string;
    value?: string;
    onValueChange?: (value: string) => void;
    children: React.ReactNode;
    className?: string;
}

export const Tabs = ({
    defaultValue,
    value,
    onValueChange,
    children,
    className,
}: TabsProps) => {
    return (
        <TabsPrimitive.Root
            defaultValue={defaultValue}
            value={value}
            onValueChange={onValueChange}
            className={className}
        >
            {children}
        </TabsPrimitive.Root>
    );
};

export interface TabsListProps {
    children: React.ReactNode;
    className?: string;
    variant?: 'underline' | 'pills' | 'segment';
}

export const TabsList = ({
    children,
    className,
    variant = 'underline',
}: TabsListProps) => {
    const variants = {
        underline: 'border-b border-[var(--border-default)] gap-6',
        pills: 'gap-2 p-1 rounded-xl bg-[var(--bg-tertiary)]',
        segment: 'p-1 rounded-xl bg-[var(--bg-tertiary)] gap-1',
    };

    return (
        <TabsPrimitive.List
            className={cn('flex items-center', variants[variant], className)}
        >
            {children}
        </TabsPrimitive.List>
    );
};

export interface TabsTriggerProps {
    value: string;
    children: React.ReactNode;
    className?: string;
    variant?: 'underline' | 'pills' | 'segment';
    icon?: React.ReactNode;
}

export const TabsTrigger = ({
    value,
    children,
    className,
    variant = 'underline',
    icon,
}: TabsTriggerProps) => {
    const baseStyles = 'relative flex items-center gap-2 font-medium transition-colors focus:outline-none';

    const variants = {
        underline: `
      pb-3 text-[var(--text-secondary)]
      hover:text-[var(--text-primary)]
      data-[state=active]:text-[var(--primary-400)]
    `,
        pills: `
      px-4 py-2 rounded-lg text-sm
      text-[var(--text-secondary)]
      hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]
      data-[state=active]:bg-[var(--primary-600)] data-[state=active]:text-white
    `,
        segment: `
      flex-1 px-4 py-2 rounded-lg text-sm text-center
      text-[var(--text-secondary)]
      hover:text-[var(--text-primary)]
      data-[state=active]:bg-[var(--bg-elevated)] data-[state=active]:text-[var(--text-primary)] data-[state=active]:shadow-sm
    `,
    };

    return (
        <TabsPrimitive.Trigger
            value={value}
            className={cn(baseStyles, variants[variant], className)}
        >
            {icon}
            {children}
            {variant === 'underline' && (
                <motion.div
                    layoutId="tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--primary-500)] hidden data-[state=active]:block"
                />
            )}
        </TabsPrimitive.Trigger>
    );
};

export interface TabsContentProps {
    value: string;
    children: React.ReactNode;
    className?: string;
}

export const TabsContent = ({ value, children, className }: TabsContentProps) => {
    return (
        <TabsPrimitive.Content
            value={value}
            className={cn('mt-4 focus:outline-none animate-fade-in', className)}
        >
            {children}
        </TabsPrimitive.Content>
    );
};

export default Tabs;
