import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { resolveImage } from './images';
import { localePath, t, formatNumber, type Locale } from '../i18n';
import type { OptionId } from './options';

// Vue fusionnée d'un produit : champs partagés du fichier français + textes de
// la langue demandée, avec repli sur le français champ par champ.

type Spec = { label: string; value: string };
type Availability = 'sur-commande' | 'en-stock' | 'indisponible';

interface ProductBase {
  /** Identifiant stable utilisé dans le panier : `wheels/louise`, `parts/girelle`. */
  id: string;
  slug: string;
  name: string;
  /** Titre pour les moteurs de recherche ; le nom reste celui affiché, du panier et des listes. */
  seoTitle?: string;
  summary: string;
  specs: Spec[];
  price: number;
  images: ImageMetadata[];
  drawing?: ImageMetadata;
  /** Notice à télécharger : chemin du site ou adresse complète. */
  manual?: string;
  availability: Availability;
  leadTimeWeeks?: number;
  weightKg?: number;
  options: OptionId[];
  order: number;
  /** Adresse dans la langue demandée. */
  path: string;
  /** Adresse française, clé des alternatives hreflang. */
  frPath: string;
  /** Entrée dont le corps Markdown est affiché (traduction si elle existe). */
  entry: CollectionEntry<'wheels' | 'wheelsEn' | 'parts' | 'partsEn'>;
}

export interface Wheel extends ProductBase {
  kind: 'wheel';
  /** Nom court : « Louise ». */
  model: string;
  tagline: string;
  plansUrl?: string;
  /** Durée de la garantie commerciale, en années. */
  warrantyYears?: number;
}

export interface Part extends ProductBase {
  kind: 'part';
  reference?: string;
  /** Marque d'un autre fabricant ; vide pour une pièce COMUA ou d'origine non précisée. */
  brand?: string;
  /** Pièce fabriquée par COMUA dans son atelier. */
  madeInFrance: boolean;
  type: string;
  fits: string[];
  otherBrands: string[];
}

export type Product = Wheel | Part;

type SourceEntry = CollectionEntry<'wheels'> | CollectionEntry<'parts'>;
type TranslationEntry = CollectionEntry<'wheelsEn'> | CollectionEntry<'partsEn'>;

/** Textes de la traduction par-dessus la fiche française ; un champ vide ou absent garde le français. */
function translated<Data extends object>(data: Data, translation: TranslationEntry | undefined): Data {
  if (!translation) return data;
  const filled = Object.entries(translation.data).filter(
    ([, value]) => value != null && value !== '' && !(Array.isArray(value) && value.length === 0),
  );
  return { ...data, ...Object.fromEntries(filled) };
}

function build<Entry extends SourceEntry>(
  entry: Entry,
  translation: TranslationEntry | undefined,
  section: 'tours-de-potier' | 'pieces-detachees',
  locale: Locale,
) {
  const { images, drawing, ...data } = translated<Entry['data']>(entry.data, translation);
  const frPath = `/${section}/${entry.id}/`;
  return {
    ...data,
    id: `${entry.collection}/${entry.id}`,
    slug: entry.id,
    images: images.map(resolveImage),
    drawing: drawing ? resolveImage(drawing) : undefined,
    path: localePath(frPath, locale),
    frPath,
    entry: translation?.body?.trim() ? translation : entry,
  };
}

const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;

export async function getWheels(locale: Locale): Promise<Wheel[]> {
  const entries = await getCollection('wheels');
  const translations = locale === 'en' ? await getCollection('wheelsEn') : [];
  return entries
    .map(entry => ({
      kind: 'wheel' as const,
      ...build(entry, translations.find(tr => tr.id === entry.id), 'tours-de-potier', locale),
    }))
    .sort(byOrder);
}

export async function getParts(locale: Locale): Promise<Part[]> {
  const entries = await getCollection('parts');
  const translations = locale === 'en' ? await getCollection('partsEn') : [];
  return entries
    .map(entry => ({
      kind: 'part' as const,
      ...build(entry, translations.find(tr => tr.id === entry.id), 'pieces-detachees', locale),
    }))
    .sort(byOrder);
}

/** Une pièce sans compatibilité renseignée est « à vérifier » : elle reste visible sous tous les filtres. */
export function isUniversal(part: Part): boolean {
  return part.fits.length === 0 && part.otherBrands.length === 0;
}

export function partsFor(parts: Part[], wheelSlug: string): Part[] {
  return parts.filter(part => part.fits.includes(wheelSlug));
}

/** Fiche technique complète : référence, fabricant ou marque, caractéristiques saisies, puis poids, délai et garantie issus des champs partagés. */
export function specRows(product: Product, locale: Locale): Spec[] {
  const rows: Spec[] = [];
  if (product.kind === 'part' && product.reference) {
    rows.push({ label: t('product.reference', locale), value: product.reference });
  }
  if (product.kind === 'part' && product.madeInFrance) {
    rows.push({ label: t('product.made_by', locale), value: t('product.made_by_value', locale) });
  } else if (product.kind === 'part' && product.brand) {
    rows.push({ label: t('product.brand', locale), value: product.brand });
  }
  rows.push(...product.specs);
  if (product.weightKg) {
    rows.push({ label: t('product.weight', locale), value: `${formatNumber(product.weightKg, locale)} kg` });
  }
  if (product.availability === 'sur-commande' && product.leadTimeWeeks) {
    rows.push({
      label: t('product.lead_time', locale),
      value: t('product.lead_time_value', locale, { weeks: product.leadTimeWeeks }),
    });
  }
  if (product.kind === 'wheel' && product.warrantyYears) {
    rows.push({ label: t('product.warranty', locale), value: t('product.warranty_value', locale, { years: product.warrantyYears }) });
  }
  return rows;
}
