import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { resolveImage } from './images';
import { getWheels, getParts, type Product } from './catalog';

// Guides de l'atelier : articles en français (rubrique « Guides » de l'admin). Ils n'ont pas
// de version anglaise ; les pages qui les affichent passent `frenchOnly` à la mise en page.

export interface Guide {
  slug: string;
  title: string;
  /** Titre pour les moteurs de recherche ; à défaut, le titre affiché. */
  seoTitle?: string;
  description: string;
  published: Date;
  updated?: Date;
  cover?: ImageMetadata;
  /** Tours et pièces dont parle le guide ; leur prix est lu dans le catalogue. */
  products: Product[];
  faqs?: Array<{ q: string; a: string }>;
  path: string;
  entry: CollectionEntry<'guides'>;
}

export async function getGuides(): Promise<Guide[]> {
  const catalogue = [...(await getWheels('fr')), ...(await getParts('fr'))];
  const find = (guide: string, id: string) => {
    const product = catalogue.find(candidate => candidate.id === id);
    if (!product) throw new Error(`Guide « ${guide} » : produit inconnu « ${id} ».`);
    return product;
  };

  return (await getCollection('guides'))
    .map(entry => {
      const { wheels, parts, cover, ...data } = entry.data;
      return {
        ...data,
        slug: entry.id,
        cover: cover ? resolveImage(cover) : undefined,
        products: [...wheels.map(slug => find(entry.id, `wheels/${slug}`)), ...parts.map(slug => find(entry.id, `parts/${slug}`))],
        path: `/guides/${entry.id}/`,
        entry,
      };
    })
    // Du plus récent au plus ancien.
    .sort((a, b) => b.published.getTime() - a.published.getTime());
}

/** Guides qui parlent d'un produit donné (`wheels/louise`, `parts/girelle`…). */
export async function guidesFor(productId: string): Promise<Guide[]> {
  return (await getGuides()).filter(guide => guide.products.some(product => product.id === productId));
}
