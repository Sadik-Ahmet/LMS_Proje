import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as RNLocalize from 'react-native-localize';

import tr from './locales/tr';
import en from './locales/en';
import de from './locales/de';

const RESOURCES = {
    tr: { translation: tr },
    en: { translation: en },
    de: { translation: de },
};

const LANGUAGE_DETECTOR = {
    type: 'languageDetector',
    async: true,
    detect: (callback: (lang: string) => void) => {
        const bestLanguage = RNLocalize.findBestLanguageTag(['en', 'tr', 'de']);
        callback(bestLanguage?.languageTag || 'tr');
    },
    init: () => { },
    cacheUserLanguage: () => { },
};

i18n
    //.use(LANGUAGE_DETECTOR) // Basic detection
    .use(initReactI18next)
    .init({
        compatibilityJSON: 'v4',
        resources: RESOURCES,
        lng: 'tr', // Default to Turkish for now, or use detector
        fallbackLng: 'en',
        interpolation: {
            escapeValue: false, // react already safes from xss
        },
    });

export default i18n;
