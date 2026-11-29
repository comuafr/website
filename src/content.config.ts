import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { optionIds } from './lib/options';

// Chaque produit a un fichier français (champs partagés + textes) et, en option,
// un fichier anglais qui ne contient que les textes. Voir src/lib/catalog.ts.
const slugFromPath = ({ entry }: { entry: string }) => entry.replace(/^.*\//, '').replace(/\.md$/, '');

// L'admin peut écrire un champ facultatif vide (`''` ou `null`) : on le traite comme absent.
const optionalText = z.string().nullish().transform(value => value || undefined);
const optionalNumber = z.number().positive().nullish().transform(value => value ?? undefined);
const list = <T extends z.ZodType>(item: T) => z.array(item).nullish().transform(value => value ?? []);

const spec = z.object({ label: z.string(), value: z.string() });

const text = {
  name: z.string(),
  summary: z.string(),
  specs: list(spec),
};

const shared = {
  price: z.number().nonnegative(),
  images: z.array(z.string()).min(1),
  drawing: optionalText,
  availability: z.enum(['sur-commande', 'en-stock', 'indisponible']),
  leadTimeWeeks: optionalNumber,
  weightKg: optionalNumber,
  options: list(z.enum(optionIds)),
  order: z.number().default(0),
};

const wheelText = { ...text, tagline: z.string() };
// `model` est le nom court (« Louise ») : badges de compatibilité, filtres, colonnes du comparatif.
const wheelShared = { ...shared, model: z.string(), plansUrl: optionalText };
const partShared = {
  ...shared,
  reference: optionalText,
  type: z.enum(['girelles', 'rondeaux', 'pedales', 'bacs', 'motorisation', 'electrique', 'visserie', 'autre']),
  fits: list(z.string()),
  otherBrands: list(z.string()),
};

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
  pages: defineCollection({
    loader: glob({ pattern: '{fr,en}/*.md', base: './src/content/pages' }),
    schema: z.object({
      title: z.string(),
      subtitle: optionalText,
      description: z.string(),
      faqs: z.array(z.object({ q: z.string(), a: z.string() })).nullish().transform(value => (value?.length ? value : undefined)),
    }),
  }),
};
