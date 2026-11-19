import ptDict from './dictionaries/pt.json';
import enDict from './dictionaries/en.json';
import esDict from './dictionaries/es.json';
import frDict from './dictionaries/fr.json';

export type ResonareLocale = 'pt' | 'en' | 'es' | 'fr';
export type ResonareDictionary = typeof ptDict;

export const SUPPORTED_LOCALES: ResonareLocale[] = ['pt', 'en', 'es', 'fr'];

const dictionaries: Record<ResonareLocale, ResonareDictionary> = {
  pt: ptDict,
  en: enDict,
  es: esDict,
  fr: frDict,
};

export function getDictionary(locale: string = 'pt'): ResonareDictionary {
  const normalized = (locale.toLowerCase().slice(0, 2) as ResonareLocale) || 'pt';
  return dictionaries[normalized] || dictionaries.pt;
}

