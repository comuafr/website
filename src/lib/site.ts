import settings from '../content/site/settings.json';
import home from '../content/site/home.json';
import type { Locale } from '../i18n';

export { settings };

export type HomeContent = typeof home.fr;

function merge<T>(base: T, override: unknown): T {
  if (override == null || override === '') return base;
  if (Array.isArray(base)) return (Array.isArray(override) && override.length ? override : base) as T;
  if (typeof base !== 'object' || base === null) return override as T;
  const result = { ...base } as Record<string, unknown>;
  for (const [key, value] of Object.entries(override as Record<string, unknown>)) {
    result[key] = merge(result[key], value);
  }
  return result as T;
}

/** Textes d'accueil : la traduction, complétée par le français là où elle manque. */
export function getHome(locale: Locale): HomeContent {
  return locale === 'fr' ? home.fr : merge(home.fr, (home as Record<string, unknown>)[locale]);
}

export const siteUrl = 'https://comua.fr';
