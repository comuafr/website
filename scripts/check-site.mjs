// Contrôles après build : node scripts/check-site.mjs  (ou : npm run check)
//  1. chaque lien interne des pages générées mène à un fichier existant ;
//  2. chaque redirection de public/_redirects pointe vers une page existante ;
//  3. chaque clé de traduction utilisée dans le code existe en français et en anglais ;
//  4. aucun prix n'est recopié en dur dans un texte (source unique : la fiche du produit) ;
//  5. liste des marqueurs [À COMPLÉTER] restants (avertissement, bloquant avec --strict) ;
//  6. les catégories de pièces sont les mêmes dans le schéma, les traductions et l'admin ;
//  7. chaque adresse de l'ancien site (scripts/anciennes-adresses.txt) est servie ou redirigée ;
//  8. données structurées lisibles ; titre (65 caractères au plus) et description (160 au plus)
//     des pages indexables (avertissement au-delà : les moteurs les tronquent) ;
//  9. chaque adresse annoncée aux moteurs (canonique, autre langue, plan du site) est servie ;
// 10. chaque photo du contenu a un texte alternatif (avertissement : Bing le signale) ;
// 11. IndexNow et dates du plan du site : la clé de netlify.toml est publiée ; l'extension repère
//     les pages modifiées, garde la date des autres et date chaque adresse du plan du site.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { pageHashes, datedPages, changedUrls, withLastmod } from '../plugins/indexnow/pages.js';
import * as indexNowPlugin from '../plugins/indexnow/index.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const strict = process.argv.includes('--strict');
const errors = [];
const warnings = [];

const walk = (dir, test) =>
  readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path, test) : test(path) ? [path] : [];
  });

if (!existsSync(dist)) {
  console.error('dist/ introuvable : lancer `npm run build` d\'abord.');
  process.exit(1);
}

/** Une adresse du site existe si dist contient le fichier, ou le dossier avec index.html. */
function served(urlPath) {
  const clean = decodeURIComponent(urlPath.split(/[?#]/)[0]);
  const target = join(dist, clean);
  if (!existsSync(target)) return false;
  return statSync(target).isFile() || existsSync(join(target, 'index.html'));
}

// 1. Liens internes
const pages = walk(dist, path => path.endsWith('.html'));
let linkCount = 0;
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  for (const [, attribute] of html.matchAll(/\s(?:href|src)="(\/[^"]*)"/g)) {
    linkCount += 1;
    if (!served(attribute)) errors.push(`Lien cassé dans ${page.slice(dist.length)} → ${attribute}`);
  }
  for (const [, srcset] of html.matchAll(/\ssrcset="([^"]*)"/g)) {
    for (const candidate of srcset.split(',')) {
      const url = candidate.trim().split(/\s+/)[0];
      if (url.startsWith('/') && !served(url)) errors.push(`Image manquante dans ${page.slice(dist.length)} → ${url}`);
    }
  }
}

// 2. Redirections
const redirects = readFileSync(join(root, 'public/_redirects'), 'utf8')
  .split('\n')
  .map(line => line.trim())
  .filter(line => line && !line.startsWith('#'));
for (const line of redirects) {
  const [from, to, status, ...rest] = line.split(/\s+/);
  // 301 : redirection ; 200 : réécriture (la cible est servie à l'adresse demandée).
  if (!from?.startsWith('/') || !to?.startsWith('/') || !['301', '200'].includes(status) || rest.length) {
    errors.push(`Redirection mal formée : « ${line} »`);
    continue;
  }
  if (served(from) && !from.includes('*') && !from.includes(':')) errors.push(`Redirection masquée par une vraie page : ${from}`);
  // Une cible à paramètre (:slug) ne peut être vérifiée qu'à l'usage.
  if (!to.includes(':') && !served(to)) errors.push(`Redirection vers une page inexistante : ${from} → ${to}`);
}

// 3. Clés de traduction
const flatten = (object, prefix = '') =>
  Object.entries(object).flatMap(([key, value]) =>
    typeof value === 'object' ? flatten(value, `${prefix}${key}.`) : [`${prefix}${key}`],
  );
const translations = Object.fromEntries(
  ['fr', 'en'].map(locale => [locale, new Set(flatten(JSON.parse(readFileSync(join(root, `src/i18n/translations/${locale}.json`), 'utf8'))))]),
);
const sources = walk(join(root, 'src'), path => /\.(astro|ts)$/.test(path));
const usedKeys = new Set();
for (const source of sources) {
  for (const [, key] of readFileSync(source, 'utf8').matchAll(/\bt\(\s*'([\w.-]+)'/g)) usedKeys.add(key);
}
for (const key of usedKeys) {
  for (const locale of ['fr', 'en']) {
    if (!translations[locale].has(key)) errors.push(`Clé de traduction absente (${locale}) : ${key}`);
  }
}
for (const key of translations.fr) if (!translations.en.has(key)) errors.push(`Clé absente en anglais : ${key}`);
for (const key of translations.en) if (!translations.fr.has(key)) errors.push(`Clé absente en français : ${key}`);

// 4. Prix à source unique
const content = walk(join(root, 'src/content'), path => /\.(md|json)$/.test(path));
const prices = content
  .filter(path => /\/(wheels|parts)\/fr\//.test(path))
  .map(path => ({ path, price: readFileSync(path, 'utf8').match(/^price:\s*([\d.]+)/m)?.[1] }))
  .filter(item => item.price && item.price.length >= 3);
for (const { path, price } of prices) {
  const escaped = price.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`(?<![\\d.,])${escaped.replace(/(\d)(?=(\d{3})+$)/g, '$1[\\s\\u202f\\u00a0]?')}\\s*(€|euros?)`, 'i');
  for (const other of [...content, ...sources]) {
    if (other !== path && pattern.test(readFileSync(other, 'utf8'))) {
      errors.push(`Prix recopié en dur (${price} €) dans ${other.slice(root.length + 1)} — il doit venir de ${path.slice(root.length + 1)}`);
    }
  }
}

// 5. Marqueurs à compléter
for (const file of content) {
  const count = readFileSync(file, 'utf8').split('[À COMPLÉTER]').length - 1;
  if (count) (strict ? errors : warnings).push(`${count} marqueur(s) [À COMPLÉTER] dans ${file.slice(root.length + 1)}`);
}

// 6. Catégories de pièces
const readJson = path => JSON.parse(readFileSync(join(root, path), 'utf8'));
const partTypes = readJson('src/lib/part-types.json');
const admin = yaml.load(readFileSync(join(root, 'public/admin/config.yml'), 'utf8'));
const adminTypes = admin.collections
  .find(collection => collection.name === 'parts')
  .fields.find(field => field.name === 'type')
  .options.map(option => option.value);
const sameList = (a, b) => a.length === b.length && a.every((value, index) => value === b[index]);
if (!sameList(partTypes, adminTypes)) {
  errors.push(`Catégories de pièces différentes entre src/lib/part-types.json et public/admin/config.yml : ${partTypes} ≠ ${adminTypes}`);
}
for (const locale of ['fr', 'en']) {
  const labelled = Object.keys(readJson(`src/i18n/translations/${locale}.json`).finder.types);
  if (!sameList(partTypes, labelled)) errors.push(`Catégories de pièces sans libellé (${locale}) : ${partTypes} ≠ ${labelled}`);
}

// 7. Adresses de l'ancien site : servies telles quelles, ou redirigées vers une page existante
//    (règles appariées comme le fait Netlify : segment par segment, « :nom » et « * »).
const withoutSlash = path => (path.length > 1 ? path.replace(/\/+$/, '') : path);
function redirectTarget(path) {
  const segments = withoutSlash(path).split('/').filter(Boolean);
  for (const line of redirects) {
    const [from, to] = line.split(/\s+/);
    const pattern = withoutSlash(from).split('/').filter(Boolean);
    const params = {};
    let matches = pattern.includes('*') || pattern.length === segments.length;
    for (let i = 0; i < pattern.length && matches; i++) {
      if (pattern[i] === '*') { params.splat = segments.slice(i).join('/'); break; }
      if (i >= segments.length) matches = false;
      else if (pattern[i].startsWith(':')) params[pattern[i].slice(1)] = segments[i];
      else if (pattern[i] !== segments[i]) matches = false;
    }
    if (matches) return to.replace(/:(\w+)/g, (_, name) => params[name] ?? '');
  }
  return null;
}
const legacy = readFileSync(join(root, 'scripts/anciennes-adresses.txt'), 'utf8').split('\n').map(line => line.trim()).filter(line => line && !line.startsWith('#'));
for (const path of legacy) {
  if (served(path)) continue;
  const target = redirectTarget(path);
  if (!target) errors.push(`Ancienne adresse sans contrepartie : ${path}`);
  else if (!served(target)) errors.push(`Ancienne adresse redirigée vers une page absente : ${path} → ${target}`);
}

// 8. Données structurées, titres et descriptions
const decode = text => text.replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code))).replace(/&quot;/g, '"').replace(/&amp;/g, '&');
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const path = page.slice(dist.length);
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(json);
    } catch {
      errors.push(`Données structurées illisibles dans ${path}`);
    }
  }
  if (/<meta name="robots" content="noindex/.test(html)) continue;
  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
  const description = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
  if (!title || !description) errors.push(`Titre ou description absent : ${path}`);
  if (title.length > 65) warnings.push(`Titre de ${title.length} caractères (65 au plus) : ${path}`);
  if (description.length > 160) warnings.push(`Description de ${description.length} caractères (160 au plus) : ${path}`);
}

// 10. Photos sans texte alternatif dans le contenu (hors en-tête et pied de page)
for (const page of pages) {
  const main = readFileSync(page, 'utf8').match(/<main[\s\S]*<\/main>/)?.[0] ?? '';
  const bare = [...main.matchAll(/<img\b[^>]*>/g)].filter(([tag]) => !/\salt="[^"]+"/.test(tag));
  if (bare.length) warnings.push(`${bare.length} photo(s) sans texte alternatif : ${page.slice(dist.length)}`);
}

// 9. Adresses annoncées aux moteurs
const announced = new Set();
for (const page of pages) {
  for (const [, path] of readFileSync(page, 'utf8').matchAll(/<link rel="(?:canonical|alternate)"[^>]*href="https:\/\/comua\.fr([^"]*)"/g)) announced.add(path || '/');
}
for (const file of walk(dist, path => /sitemap-\d+\.xml$/.test(path))) {
  for (const [, path] of readFileSync(file, 'utf8').matchAll(/https:\/\/comua\.fr(\/[^<"]*)/g)) announced.add(path);
}
for (const path of announced) if (!served(path)) errors.push(`Adresse annoncée aux moteurs mais absente du site : ${path}`);

// 11. IndexNow
const indexNowKey = readFileSync(join(root, 'netlify.toml'), 'utf8').match(/package = "\/plugins\/indexnow"[\s\S]*?key = "([0-9a-f-]{8,128})"/)?.[1];
if (!indexNowKey) errors.push('IndexNow : clé absente de netlify.toml');
else if (!existsSync(join(dist, `${indexNowKey}.txt`)) || readFileSync(join(dist, `${indexNowKey}.txt`), 'utf8').trim() !== indexNowKey) {
  errors.push(`IndexNow : le fichier ${indexNowKey}.txt doit être publié et contenir la clé`);
}
// Netlify refuse une extension qui exporte autre chose que ses étapes (la construction échoue).
const netlifyEvents = ['onPreBuild', 'onBuild', 'onPostBuild', 'onError', 'onSuccess', 'onEnd', 'onPreDev', 'onDev'];
for (const name of Object.keys(indexNowPlugin)) {
  if (!netlifyEvents.includes(name)) errors.push(`IndexNow : plugins/indexnow/index.js ne doit exporter que des étapes Netlify, pas « ${name} »`);
}
const hashes = pageHashes(dist);
const hashed = Object.keys(hashes);
if (hashed.length < 40) errors.push(`IndexNow : ${hashed.length} pages seulement repérées dans le plan du site`);
const firstDeploy = datedPages({}, hashes, '2026-01-01');
if (changedUrls({}, firstDeploy).length !== hashed.length) errors.push('IndexNow : une première mise en ligne doit signaler toutes les pages');
const unchanged = datedPages(firstDeploy, hashes, '2026-02-02');
if (changedUrls(firstDeploy, unchanged).length !== 0 || Object.values(unchanged).some(page => page.modified !== '2026-01-01')) {
  errors.push('IndexNow : sans changement, rien ne doit être signalé et les dates doivent être conservées');
}
const edited = datedPages({ ...firstDeploy, [hashed[0]]: { hash: 'autre', modified: '2026-01-01' }, 'https://comua.fr/disparue/': { hash: 'x', modified: '2026-01-01' } }, hashes, '2026-03-03');
if (edited[hashed[0]].modified !== '2026-03-03' || edited[hashed[1]].modified !== '2026-01-01') errors.push('Plan du site : seule la page modifiée doit changer de date');
if (changedUrls({ ...firstDeploy, [hashed[0]]: { hash: 'autre', modified: '2026-01-01' }, 'https://comua.fr/disparue/': { hash: 'x', modified: '2026-01-01' } }, edited).join() !== [hashed[0], 'https://comua.fr/disparue/'].join()) {
  errors.push('IndexNow : une page modifiée et une page supprimée doivent être signalées, et elles seules');
}
for (const file of walk(dist, path => /sitemap-\d+\.xml$/.test(path))) {
  const xml = readFileSync(file, 'utf8');
  if (xml.includes('<lastmod>')) errors.push('Plan du site : la date de modification ne doit pas être écrite à la construction (elle l\'est par plugins/indexnow)');
  const dated = withLastmod(xml, edited);
  const dates = [...dated.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)];
  if (dates.length !== (xml.match(/<loc>/g) ?? []).length || dates.some(([, url, date]) => edited[url]?.modified !== date) || withLastmod(dated, edited) !== dated) {
    errors.push('Plan du site : chaque adresse doit recevoir sa date de modification, une seule fois');
  }
}

console.log(`${legacy.length} anciennes adresses, ${pages.length} pages, ${linkCount} liens internes, ${redirects.length} redirections, ${usedKeys.size} clés de traduction contrôlés.`);
for (const warning of warnings) console.warn(`⚠ ${warning}`);
for (const error of errors) console.error(`✗ ${error}`);
if (errors.length) process.exit(1);
console.log('✓ Aucun problème bloquant.');
