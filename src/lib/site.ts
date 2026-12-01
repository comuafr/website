import settings from '../content/site/settings.json';
import home from '../content/site/home.json';
import workshop from '../content/site/atelier.json';
import { formatPrice, type Locale } from '../i18n';
import { frenchSpacing } from './typography.js';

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

/** Applique la typographie française à tous les textes d'un contenu. */
function spaced<T>(value: T): T {
  if (typeof value === 'string') return frenchSpacing(value) as T;
  if (Array.isArray(value)) return value.map(spaced) as T;
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, spaced(item)])) as T;
  return value;
}

/** Textes d'accueil : la traduction, complétée par le français là où elle manque. */
export function getHome(locale: Locale): HomeContent {
  return spaced(locale === 'fr' ? home.fr : merge(home.fr, (home as Record<string, unknown>)[locale]));
}

/** La devise de l'atelier, entre guillemets selon la langue. */
export function getMotto(locale: Locale): string {
  const { motto } = getHome(locale);
  return locale === 'fr' ? frenchSpacing(`« ${motto} »`) : `“${motto}”`;
}

// « L'atelier en images » : une liste unique pour les deux langues. Chaque texte a sa
// version anglaise facultative à côté (`title_en`, `text_en`, `caption_en`), pour que
// les photos ne soient envoyées qu'une fois.
interface WorkshopSource {
  title: string;
  title_en?: string | null;
  text?: string | null;
  text_en?: string | null;
  photos?: { image: string; caption?: string | null; caption_en?: string | null }[] | null;
}

export interface WorkshopPhoto {
  /** Chemin de la photo dans src/assets/uploads, à résoudre avec `resolveImage`. */
  image: string;
  /** Légende affichée sous la photo ; vide si aucune n'a été saisie. */
  caption: string;
  alt: string;
}

export interface WorkshopSection {
  title: string;
  text: string;
  photos: WorkshopPhoto[];
}

export function getWorkshop(locale: Locale): WorkshopSection[] {
  const pick = (fr?: string | null, en?: string | null) => (locale === 'en' && en) || fr || '';
  return (spaced(workshop.sections) as WorkshopSource[]).map(section => {
    const title = pick(section.title, section.title_en);
    return {
      title,
      text: pick(section.text, section.text_en),
      photos: (section.photos ?? []).map(photo => {
        const caption = pick(photo.caption, photo.caption_en);
        return { image: photo.image, caption, alt: caption || title };
      }),
    };
  });
}

/** Quelques photos pour l'accueil : la première de chaque rubrique, puis les suivantes. */
export function workshopHighlights(locale: Locale, count: number): WorkshopPhoto[] {
  const sections = getWorkshop(locale);
  const depth = Math.max(0, ...sections.map(section => section.photos.length));
  const ordered = Array.from({ length: depth }, (_, rank) => sections.flatMap(section => section.photos[rank] ?? []));
  return ordered.flat().slice(0, count);
}

export const siteUrl = 'https://comua.fr';

/** Variables des libellés d'options : `{discount}` est la remise d'un tour commandé sans girelle. */
export const optionVars = (locale: Locale) => ({ discount: formatPrice(settings.orders.wheelHeadDiscount, locale) });
