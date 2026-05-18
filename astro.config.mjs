// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

import sitemap from '@astrojs/sitemap';

// Mirrored from src/i18n/routes.ts. Kept inline so the sitemap serialize callback
// (which runs in Node at build time) doesn't need to import TS. If a route is
// added or renamed in routes.ts, update it here too.
const routeMap = {
  fr: { usinage:'usinage', soudure:'soudure', poterie:'poterie', ingenierie:'ingenierie', contact:'contact', 'mentions-legales':'mentions-legales', 'politique-retours':'politique-retours', 'a-propos':'a-propos', faq:'faq' },
  en: { usinage:'machining', soudure:'welding', poterie:'pottery', ingenierie:'engineering', contact:'contact', 'mentions-legales':'legal-notice', 'politique-retours':'return-policy', 'a-propos':'about', faq:'faq' },
  de: { usinage:'zerspanung', soudure:'schweissen', poterie:'toepferei', ingenierie:'ingenieurwesen', contact:'kontakt', 'mentions-legales':'impressum', 'politique-retours':'rueckgaberichtlinie', 'a-propos':'ueber-uns', faq:'faq' },
  es: { usinage:'mecanizado', soudure:'soldadura', poterie:'alfareria', ingenierie:'ingenieria', contact:'contacto', 'mentions-legales':'aviso-legal', 'politique-retours':'politica-devoluciones', 'a-propos':'sobre-nosotros', faq:'preguntas-frecuentes' },
  it: { usinage:'lavorazione', soudure:'saldatura', poterie:'ceramica', ingenierie:'ingegneria', contact:'contatto', 'mentions-legales':'note-legali', 'politique-retours':'politica-resi', 'a-propos':'chi-siamo', faq:'faq' },
};

const locales = /** @type {const} */ (['fr', 'en', 'de', 'es', 'it']);
const reverseMap = Object.fromEntries(
  locales.map(l => [l, Object.fromEntries(Object.entries(routeMap[l]).map(([fr, tr]) => [tr, fr]))])
);

const buildDate = new Date().toISOString();

/**
 * Given a fully-qualified URL from the sitemap, return its hreflang alternates
 * using the project's i18n routeMap. Returns [] when the page is not
 * multilingual (e.g. /merci/), so the URL ships without xhtml:link entries.
 */
function alternatesFor(urlStr) {
  const u = new URL(urlStr);
  const noSlash = u.pathname.replace(/\/$/, '');

  let locale = 'fr';
  let rest = noSlash;
  for (const l of ['en', 'de', 'es', 'it']) {
    if (noSlash === `/${l}` || noSlash.startsWith(`/${l}/`)) {
      locale = l;
      rest = noSlash.substring(`/${l}`.length);
      break;
    }
  }
  const restClean = rest.replace(/^\//, '');

  if (!restClean) {
    return locales.map(l => ({ lang: l, url: `${u.origin}${l === 'fr' ? '/' : `/${l}/`}` }));
  }

  const segments = restClean.split('/');
  const firstSegment = segments[0];
  const frFirst = (reverseMap[locale] && reverseMap[locale][firstSegment]) || firstSegment;

  // Skip pages that aren't part of the translated route set (e.g. /merci/).
  if (!(frFirst in routeMap.fr)) return [];

  const restPath = segments.slice(1).join('/');

  return locales.map(l => {
    const translated = routeMap[l][frFirst];
    const prefix = l === 'fr' ? '' : `/${l}`;
    const tail = restPath ? `/${translated}/${restPath}` : `/${translated}`;
    return { lang: l, url: `${u.origin}${prefix}${tail}/` };
  });
}

// https://astro.build/config
export default defineConfig({
  site: 'https://comua.fr',
  i18n: {
    defaultLocale: 'fr',
    locales: ['fr', 'en', 'de', 'es', 'it'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  vite: {
    plugins: [tailwindcss()]
  },

  integrations: [sitemap({
    serialize(item) {
      try {
        item.lastmod = buildDate;
        const links = alternatesFor(item.url);
        if (links.length > 0) item.links = links;
      } catch {
        // Keep the item as-is if anything goes wrong; sitemap is best-effort.
      }
      return item;
    },
  })]
});
