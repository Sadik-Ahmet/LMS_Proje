'use client';

import { useTranslation } from '@/contexts/I18nContext';

export default function LanguageSwitcher() {
    const { locale, setLocale } = useTranslation();

    return (
        <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
            <button
                onClick={() => setLocale('tr')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition ${locale === 'tr'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
            >
                🇹🇷 TR
            </button>
            <button
                onClick={() => setLocale('en')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition ${locale === 'en'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
            >
                🇬🇧 EN
            </button>
        </div>
    );
}
