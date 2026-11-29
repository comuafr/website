// Table des adresses traduites. Les données vivent dans routes.json pour être
// lues aussi par astro.config.mjs (sitemap) sans dupliquer la table.
import routes from './routes.json';

export type Locale = 'fr' | 'en';
export type RouteKey = keyof typeof routes.fr;

export const locales: Locale[] = ['fr', 'en'];
export const defaultLocale: Locale = 'fr';

export const routeMap: Record<Locale, Record<string, string>> = routes;

export const reverseRouteMap = Object.fromEntries(
  locales.map(locale => [
    locale,
    Object.fromEntries(Object.entries(routeMap[locale]).map(([fr, translated]) => [translated, fr])),
  ]),
) as Record<Locale, Record<string, string>>;
