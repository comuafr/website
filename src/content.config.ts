import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { optionIds, partTypes } from './lib/options';
import { frenchSpacing } from './lib/typography.js';

// Chaque produit a un fichier français (champs partagés + textes) et, en option,
// un fichier anglais qui ne contient que les textes. Voir src/lib/catalog.ts.
const slugFromPath = ({ entry }: { entry: string }) => entry.replace(/^.*\//, '').replace(/\.md$/, '');

// L'admin peut écrire un champ facultatif vide (`''` ou `null`) : on le traite comme absent.
const optionalText = z.string().nullish().transform(value => value || undefined);
// Textes affichés : typographie française appliquée à la lecture (voir src/lib/typography.js).
const display = z.string().transform(frenchSpacing);
const optionalDisplay = optionalText.transform(value => value && frenchSpacing(value));
const optionalNumber = z.number().positive().nullish().transform(value => value ?? undefined);
const list = <T extends z.ZodType>(item: T) => z.array(item).nullish().transform(value => value ?? []);

const spec = z.object({ label: display, value: display });

const text = {
  name: z.string(),
  // Titre de l'onglet et des résultats de recherche ; à défaut, le nom du produit.
  seoTitle: optionalText,
  summary: display,
  specs: list(spec),
};

const shared = {
  price: z.number().nonnegative(),
  images: z.array(z.string()).min(1),
  drawing: optionalText,
  // Notice à télécharger : fichier de public/notices (« /notices/… ») ou adresse d'une notice en ligne.
  manual: optionalText,
  availability: z.enum(['sur-commande', 'en-stock', 'indisponible']),
  leadTimeWeeks: optionalNumber,
  weightKg: optionalNumber,
  options: list(z.enum(optionIds)),
  order: z.number().default(0),
};

const wheelText = { ...text, tagline: display };
// `model` est le nom court (« Louise ») : badges de compatibilité, filtres, colonnes du comparatif.
const wheelShared = { ...shared, model: z.string(), plansUrl: optionalText, warrantyYears: optionalNumber };
const partShared = {
  ...shared,
  reference: optionalText,
  // Marque d'un autre fabricant (IMO…) ; `madeInFrance` : pièce fabriquée par COMUA à l'atelier.
  // Sans l'un ni l'autre, la fiche n'affirme ni marque ni origine.
  brand: optionalText,
  madeInFrance: z.boolean().default(false),
  type: z.enum(partTypes),
  fits: list(z.string()),
  otherBrands: list(z.string()),
};

// Avis de clients. `published` : date de mise en ligne ; `purchased` : mois de l'achat ou de la
// livraison (les deux dates doivent accompagner un avis publié, art. D. 111-17 du Code de la consommation).
const optionalDate = z.coerce.date().nullish().transform(value => value ?? undefined);
const reviewText = { context: display, highlight: display, photoCaption: optionalDisplay };
const reviewShared = {
  author: z.string(),
  wheel: optionalText,
  part: optionalText,
  published: optionalDate,
  purchased: optionalDate,
  photo: optionalText,
  order: z.number().default(0),
};

// Questions et réponses d'une page ou d'un guide (liste facultative).
const faqs = z.array(z.object({ q: display, a: display })).nullish().transform(value => (value?.length ? value : undefined));

// Fichier anglais : uniquement des textes, tous facultatifs (repli sur le français).
const translation = (fields: z.ZodRawShape) => z.object(fields).partial();

export const collections = {
  wheels: defineCollection({
    loader: glob({ pattern: 'fr/*.md', base: './src/content/wheels', generateId: slugFromPath }),
    schema: z.object({ ...wheelText, ...wheelShared }),
  }),
  wheelsEn: defineCollection({
    loader: glob({ pattern: 'en/*.md', base: './src/content/wheels', generateId: slugFromPath }),
    schema: translation(wheelText),
  }),
  parts: defineCollection({
    loader: glob({ pattern: 'fr/*.md', base: './src/content/parts', generateId: slugFromPath }),
    schema: z.object({ ...text, ...partShared }),
  }),
  partsEn: defineCollection({
    loader: glob({ pattern: 'en/*.md', base: './src/content/parts', generateId: slugFromPath }),
    schema: translation(text),
  }),
  reviews: defineCollection({
    loader: glob({ pattern: 'fr/*.md', base: './src/content/reviews', generateId: slugFromPath }),
    schema: z.object({ ...reviewText, ...reviewShared }),
  }),
  reviewsEn: defineCollection({
    loader: glob({ pattern: 'en/*.md', base: './src/content/reviews', generateId: slugFromPath }),
    schema: translation(reviewText),
  }),
  // Guides : articles en français. `wheels` et `parts` désignent les produits dont parle le guide.
  guides: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/guides' }),
    schema: z.object({
      title: display,
      seoTitle: optionalDisplay,
      description: display,
      published: z.coerce.date(),
      updated: optionalDate,
      cover: optionalText,
      wheels: list(z.string()),
      parts: list(z.string()),
      faqs,
    }),
  }),
  pages: defineCollection({
    loader: glob({ pattern: '{fr,en}/*.md', base: './src/content/pages' }),
    schema: z.object({
      title: display,
      subtitle: optionalDisplay,
      description: display,
      faqs,
    }),
  }),
};
