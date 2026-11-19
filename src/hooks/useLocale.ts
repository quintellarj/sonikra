import { useState, useEffect, useCallback } from 'react';
import { SupportedLocale, getTranslations, TranslationDictionary } from '../i18n/index.ts';
import { applySystemTranslationToDom, translateString } from '../i18n/systemTranslator.ts';

const LOCALE_STORAGE_KEY = 'resonare_locale_v1';
const LOCALE_CHANGE_EVENT = 'resonare:locale-change';

function getStoredLocale(fallback: SupportedLocale = 'pt'): SupportedLocale {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY) as SupportedLocale | null;
    if (saved && ['pt', 'en', 'es', 'fr'].includes(saved)) {
      return saved;
    }
  }
  return fallback;
}

let globalCurrentLocale: SupportedLocale = getStoredLocale('pt');

export function useLocale(initialLocale: SupportedLocale = 'pt') {
  const [locale, setLocaleState] = useState<SupportedLocale>(() =>
    getStoredLocale(initialLocale)
  );

  useEffect(() => {
    const handleGlobalLocaleChange = (event: Event) => {
      const customEvent = event as CustomEvent<SupportedLocale>;
      if (customEvent.detail) {
        setLocaleState(customEvent.detail);
      }
    };

    window.addEventListener(LOCALE_CHANGE_EVENT, handleGlobalLocaleChange);
    return () => {
      window.removeEventListener(LOCALE_CHANGE_EVENT, handleGlobalLocaleChange);
    };
  }, []);

  const setLocale = useCallback((newLocale: SupportedLocale) => {
    globalCurrentLocale = newLocale;
    setLocaleState(newLocale);
    if (typeof window !== 'undefined') {
      localStorage.setItem(LOCALE_STORAGE_KEY, newLocale);
      document.documentElement.lang = newLocale;
      window.dispatchEvent(new CustomEvent<SupportedLocale>(LOCALE_CHANGE_EVENT, { detail: newLocale }));
      window.requestAnimationFrame(() => {
        applySystemTranslationToDom(newLocale);
      });
    }
  }, []);

  const t: TranslationDictionary = getTranslations(locale);
  const tr = useCallback((text: string) => translateString(text, locale), [locale]);

  return {
    locale,
    setLocale,
    t,
    tr,
  };
}

export function getGlobalLocale(): SupportedLocale {
  return globalCurrentLocale;
}
