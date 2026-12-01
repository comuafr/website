// Fonctions de l'extension IndexNow qui ne dépendent ni de Netlify ni du réseau : empreintes des
// pages, dates de modification, adresses à signaler. Elles vivent ici, et non dans index.js, parce
// que Netlify refuse une extension dont le fichier principal exporte autre chose que ses étapes.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export const SITEMAP = /^sitemap-\d+\.xml$/;

/**
 * Empreinte de chaque page du plan du site : titre, description et contenu principal,
 * c'est-à-dire ce qu'un moteur en retient. L'en-tête et le pied de page n'y entrent pas.
 * @param {string} dir dossier du site construit
 * @returns {Record<string, string>} adresse complète → empreinte
 */
export function pageHashes(dir) {
  const sitemaps = readdirSync(dir).filter(name => SITEMAP.test(name));
  const urls = sitemaps.flatMap(name => [...readFileSync(join(dir, name), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]));
  const hashes = {};
  for (const url of urls) {
    const file = join(dir, decodeURIComponent(new URL(url).pathname), 'index.html');
    if (!existsSync(file)) continue;
    const html = readFileSync(file, 'utf8');
    const parts = [/<title>[^<]*<\/title>/, /<meta name="description"[^>]*>/, /<main[\s\S]*<\/main>/].map(pattern => html.match(pattern)?.[0] ?? '');
    hashes[url] = createHash('sha256').update(parts.join('\n')).digest('hex').slice(0, 16);
  }
  return hashes;
}

/**
 * Empreinte et date de dernière modification de chaque page. Une page inchangée garde la date
 * relevée lors de la mise en ligne précédente ; une page nouvelle ou modifiée reçoit celle du jour.
 * @typedef {Record<string, { hash: string, modified: string }>} Pages
 * @param {Pages} previous pages de la mise en ligne précédente
 * @param {Record<string, string>} hashes empreintes du jour
 * @param {string} today date du jour, AAAA-MM-JJ
 * @returns {Pages}
 */
export function datedPages(previous, hashes, today) {
  return Object.fromEntries(
    Object.entries(hashes).map(([url, hash]) => [url, { hash, modified: previous[url]?.hash === hash ? previous[url].modified : today }]),
  );
}

/**
 * Adresses à signaler : nouvelles, modifiées, ou disparues depuis la mise en ligne précédente.
 * @param {Pages} previous
 * @param {Pages} current
 */
export function changedUrls(previous, current) {
  const changed = Object.keys(current).filter(url => previous[url]?.hash !== current[url].hash);
  const removed = Object.keys(previous).filter(url => !(url in current));
  return [...changed, ...removed];
}

/**
 * Plan du site avec, pour chaque page, sa date de dernière modification.
 * @param {string} xml contenu d'un fichier sitemap-N.xml
 * @param {Pages} pages
 */
export function withLastmod(xml, pages) {
  return xml.replace(/<loc>([^<]+)<\/loc>(?:<lastmod>[^<]*<\/lastmod>)?/g, (_, url) => `<loc>${url}</loc>${pages[url] ? `<lastmod>${pages[url].modified}</lastmod>` : ''}`);
}
