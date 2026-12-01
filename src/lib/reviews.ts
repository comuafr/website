import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { resolveImage } from './images';
import { getWheels, getParts } from './catalog';
import { localePath, type Locale } from '../i18n';

// Avis de clients : le fichier français porte l'avis d'origine, le fichier anglais sa
// traduction (facultative). Sans traduction, la page anglaise affiche le texte français.

export interface Review {
  slug: string;
  /** Nom affiché, tel que le client a accepté de le voir publié. */
  author: string;
  /** Ce que le client a acheté et dans quel cadre. */
  context: string;
  /** Une phrase de l'avis, reprise sur l'accueil et sur la fiche du produit. */
  highlight: string;
  photo?: ImageMetadata;
  photoCaption?: string;
  /** Date de mise en ligne de l'avis. */
  published?: Date;
  /** Mois de l'achat ou de la livraison. */
  purchased?: Date;
  /** Produit concerné, quand il est connu. */
  product?: { id: string; name: string; path: string };
  /** Vrai quand le texte affiché est une traduction de l'avis d'origine. */
  translated: boolean;
  /** Entrée dont le corps est affiché. */
  entry: CollectionEntry<'reviews' | 'reviewsEn'>;
  /** Ancre de l'avis sur la page des avis. */
  path: string;
}

export async function getReviews(locale: Locale): Promise<Review[]> {
  const entries = await getCollection('reviews');
  const translations = locale === 'en' ? await getCollection('reviewsEn') : [];
  const products = [...(await getWheels(locale)), ...(await getParts(locale))];

  return entries
    .map(entry => {
      const translation = translations.find(candidate => candidate.id === entry.id);
      // Texte de la traduction s'il existe, sinon celui de l'avis d'origine.
      const text = (field: 'context' | 'highlight' | 'photoCaption'): string | undefined =>
        (translation?.data[field] as string | undefined) || (entry.data[field] as string | undefined);
      const productId = entry.data.wheel ? `wheels/${entry.data.wheel}` : entry.data.part ? `parts/${entry.data.part}` : undefined;
      const product = products.find(candidate => candidate.id === productId);
      const translated = Boolean(translation?.body?.trim());
      return {
        slug: entry.id,
        author: entry.data.author,
        context: text('context')!,
        highlight: text('highlight')!,
        photo: entry.data.photo ? resolveImage(entry.data.photo) : undefined,
        photoCaption: text('photoCaption'),
        published: entry.data.published,
        purchased: entry.data.purchased,
        product: product && { id: product.id, name: product.name, path: product.path },
        translated,
        entry: translated ? translation! : entry,
        path: `${localePath('/avis/', locale)}#${entry.id}`,
        order: entry.data.order,
      };
    })
    // Du plus récemment publié au plus ancien ; à date égale, l'ordre saisi dans l'admin.
    .sort((a, b) => (b.published?.getTime() ?? 0) - (a.published?.getTime() ?? 0) || a.order - b.order);
}

/** Avis portant sur un produit donné (`wheels/louise`, `parts/girelle`…). */
export async function reviewsFor(locale: Locale, productId: string): Promise<Review[]> {
  return (await getReviews(locale)).filter(review => review.product?.id === productId);
}

const intl: Record<Locale, string> = { fr: 'fr-FR', en: 'en-GB' };

export function formatReviewDate(date: Date, locale: Locale, precision: 'day' | 'month'): string {
  const text = new Intl.DateTimeFormat(intl[locale], {
    ...(precision === 'day' && { day: 'numeric' }),
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
  // En français, le premier du mois s'écrit « 1er ».
  return locale === 'fr' ? text.replace(/^1 /, '1er ') : text;
}
