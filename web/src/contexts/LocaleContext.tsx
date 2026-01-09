'use client';

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import trLocale from '@/locales/tr.json';
import enLocale from '@/locales/en.json';
import deLocale from '@/locales/de.json';

type Locale = 'tr' | 'en' | 'de';

interface LocaleContextType {
    locale: Locale;
    setLocale: (locale: Locale) => void;
    t: (key: string, params?: Record<string, string | number>) => string;
}

const locales = {
    tr: trLocale,
    en: enLocale,
    de: deLocale,
} as const;

// Helper to get nested value from object
const getNestedValue = (obj: Record<string, unknown>, path: string): string | undefined => {
    const keys = path.split('.');
    let current: unknown = obj;

    for (const key of keys) {
        if (current && typeof current === 'object' && key in current) {
            current = (current as Record<string, unknown>)[key];
        } else {
            return undefined;
        }
    }

    return typeof current === 'string' ? current : undefined;
};

// Create translate function
const createTranslateFunction = (locale: Locale) => (key: string, params?: Record<string, string | number>): string => {
    const value = getNestedValue(locales[locale] as unknown as Record<string, unknown>, key);

    if (!value) {
        console.warn(`Translation key not found: ${key}`);
        return key;
    }

    if (!params) return value;

    // Replace {param} with actual values
    return value.replace(/\{(\w+)\}/g, (_, paramKey) => {
        return String(params[paramKey] ?? `{${paramKey}}`);
    });
};

// Default context value for SSR
const defaultContextValue: LocaleContextType = {
    locale: 'tr',
    setLocale: () => { },
    t: createTranslateFunction('tr'),
};

const LocaleContext = createContext<LocaleContextType>(defaultContextValue);

export const useLocale = () => {
    return useContext(LocaleContext);
};

interface LocaleProviderProps {
    children: ReactNode;
    defaultLocale?: Locale;
    storageKey?: string;
}

export const LocaleProvider = ({
    children,
    defaultLocale = 'tr',
    storageKey = 'lms-locale',
}: LocaleProviderProps) => {
    const [locale, setLocaleState] = useState<Locale>(defaultLocale);

    useEffect(() => {
        const stored = localStorage.getItem(storageKey) as Locale | null;
        if (stored && locales[stored]) {
            setLocaleState(stored);
        } else {
            // Detect browser locale
            const browserLocale = navigator.language.split('-')[0] as Locale;
            if (locales[browserLocale]) {
                setLocaleState(browserLocale);
            }
        }
    }, [storageKey]);

    const setLocale = (newLocale: Locale) => {
        setLocaleState(newLocale);
        localStorage.setItem(storageKey, newLocale);
        document.documentElement.lang = newLocale;
    };

    const t = createTranslateFunction(locale);

    return (
        <LocaleContext.Provider value={{ locale, setLocale, t }}>
            {children}
        </LocaleContext.Provider>
    );
};

export default LocaleProvider;
