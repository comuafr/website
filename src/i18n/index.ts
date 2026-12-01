import fr from './translations/fr.json';
import en from './translations/en.json';
import { routeMap, reverseRouteMap, locales, defaultLocale, type Locale, type RouteKey } from './routes';
import { frenchSpacing } from '../lib/typography.js';

export { routeMap, reverseRouteMap, locales, defaultLocale };
export type { Locale, RouteKey };

const translations: Record<Locale, Record<string, unknown>> = { fr, en };

export const localeNames: Record<Locale, string> = { fr: 'Français', en: 'English' };
export const ogLocales: Record<Locale, string> = { fr: 'fr_FR', en: 'en_GB' };
const intlLocales: Record<Locale, string> = { fr: 'fr-FR', en: 'en-GB' };

export function getLocale(Astro: { currentLocale?: string }): Locale {
  const loc = Astro.currentLocale;
  return loc && locales.includes(loc as Locale) ? (loc as Locale) : defaultLocale;
}

function lookup(obj: unknown, path: string): string | undefined {
  let current = obj;
  for (const part of path.split('.')) {
    if (current == null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === 'string' ? current : undefined;
}

/**
 * Texte d'interface par clé pointée. Repli sur le français, puis sur la clé.
 * Les `{nom}` sont remplacés par `vars.nom`.
 */
export function t(key: string, locale: Locale = defaultLocale, vars: Record<string, string | number> = {}): string {
  const text = lookup(translations[locale], key) ?? lookup(translations.fr, key) ?? key;
  return frenchSpacing(text.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match)));
}

function splitSuffix(path: string): [string, string] {
  const index = path.search(/[?#]/);
  return index === -1 ? [path, ''] : [path.slice(0, index), path.slice(index)];
}

/**
 * Adresse localisée à partir de l'adresse française (`/tours-de-potier/louise`).
 * Toujours terminée par `/` (Astro émet `<chemin>/index.html`) ; `?…` et `#…` conservés.
 */
export function localePath(frPath: string, locale: Locale): string {
  const [path, suffix] = splitSuffix(frPath);
  const segments = path.split('/').filter(Boolean);
  if (locale !== defaultLocale) {
    if (segments.length) segments[0] = routeMap[locale][segments[0]] ?? segments[0];
    segments.unshift(locale);
  }
  return '/' + segments.map(segment => `${segment}/`).join('') + suffix;
}

/** Inverse de `localePath` : `/en/spare-parts/girelle/` → `/pieces-detachees/girelle/`. */
export function frenchPath(pathname: string, locale: Locale): string {
  const segments = pathname.split('/').filter(Boolean);
  if (locale !== defaultLocale) {
    if (segments[0] === locale) segments.shift();
    if (segments.length) segments[0] = reverseRouteMap[locale][segments[0]] ?? segments[0];
  }
  return '/' + segments.map(segment => `${segment}/`).join('');
}

/** Adresses alternatives (hreflang) d'une adresse française. */
export function getAlternateUrls(frPath: string, site: string): Array<{ locale: Locale; url: string }> {
  return locales.map(locale => ({ locale, url: `${site}${localePath(frPath, locale)}` }));
}

/**
 * `getStaticPaths` d'une page présente dans les deux langues.
 * Le paramètre `[...locale]` vaut `undefined` en français (pas de préfixe) et `en` en anglais ;
 * `param` est le nom du segment traduit dans le nom de fichier (`[wheels]`, `[contact]`…).
 */
export function localizedPaths(param?: string, routeKey?: RouteKey) {
  return locales.map(locale => ({
    params: {
      locale: locale === defaultLocale ? undefined : locale,
      ...(param && routeKey ? { [param]: routeMap[locale][routeKey] } : {}),
    },
    props: { locale },
  }));
}

export function formatPrice(amount: number, locale: Locale): string {
  return new Intl.NumberFormat(intlLocales[locale], {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

/** Date en toutes lettres (« 1er décembre 2026 ») ou mois seul (« mars 2024 »). */
export function formatDate(date: Date, locale: Locale, precision: 'day' | 'month' = 'day'): string {
  const text = new Intl.DateTimeFormat(intlLocales[locale], {
    ...(precision === 'day' && { day: 'numeric' }),
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
  // En français, le premier du mois s'écrit « 1er ».
  return locale === 'fr' ? text.replace(/^1 /, '1er ') : text;
}

export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(intlLocales[locale]).format(value);
}
