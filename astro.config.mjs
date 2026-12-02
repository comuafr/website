// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { frenchSpacing } from './src/lib/typography.js';

// Même table d'adresses que le site (src/i18n/routes.ts) : une seule source.
const routes = JSON.parse(readFileSync(new URL('./src/i18n/routes.json', import.meta.url), 'utf8'));
const frenchKey = Object.fromEntries(Object.entries(routes.en).map(([fr, en]) => [en, fr]));

/**
 * Alternatives de langue d'une adresse du sitemap ; `[]` si la page n'existe que dans une langue.
 * @param {string} urlString
 */
function alternatesFor(urlString) {
  const url = new URL(urlString);
  const segments = url.pathname.split('/').filter(Boolean);
  if (segments[0] === 'en') {
    segments.shift();
    if (segments.length) segments[0] = frenchKey[segments[0]] ?? segments[0];
  }
  if (segments.length && !(segments[0] in routes.fr)) return [];
  /** @param {'fr' | 'en'} locale */
  const path = locale => {
    const localized = [...segments];
    if (locale === 'en') {
      if (localized.length) localized[0] = routes.en[localized[0]];
      localized.unshift('en');
    }
    return `${url.origin}/${localized.map(segment => `${segment}/`).join('')}`;
  };
  return [
    { lang: 'fr', url: path('fr') },
    { lang: 'en', url: path('en') },
    { lang: 'x-default', url: path('fr') },
  ];
}

/** Typographie française dans les textes Markdown (descriptions, pages). */
function remarkFrenchSpacing() {
  /** @param {{ type: string, value?: string, children?: any[] }} node */
  const walk = node => {
    if (node.type === 'text' && node.value) node.value = frenchSpacing(node.value);
    node.children?.forEach(walk);
  };
  return walk;
}

// https://astro.build/config
export default defineConfig({
  site: 'https://comua.fr',
  i18n: {
    defaultLocale: 'fr',
    locales: ['fr', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  markdown: {
    remarkPlugins: [remarkFrenchSpacing],
  },
  // Les styles (une dizaine de Ko compressés) sont écrits dans chaque page : le navigateur n'attend
  // plus un second fichier avant le premier affichage, et découvre les polices tout de suite.
  build: {
    inlineStylesheets: 'always',
  },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    sitemap({
      // Le bon de commande est en noindex : inutile de le soumettre.
      filter: page => !/\/(commande|order)\/$/.test(page),
      serialize(item) {
        // Pas de date ici : la date de dernière modification de chaque page est inscrite après la
        // construction par plugins/indexnow, qui sait quelles pages ont réellement changé.
        const links = alternatesFor(item.url);
        if (links.length > 0) item.links = links;
        return item;
      },
    }),
  ],
});
