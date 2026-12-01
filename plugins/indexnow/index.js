// Extension de build Netlify : après chaque mise en ligne de production, signale aux moteurs
// qui suivent IndexNow (Bing, Yandex, Seznam, Naver…) les pages ajoutées, modifiées ou supprimées.
//
// Seules les pages qui ont changé sont signalées. Pour le savoir, chaque mise en ligne publie
// `indexnow-pages.json` (une empreinte par page) ; la suivante le relit sur le site en ligne
// avant d'être déployée et compare. Rien ici ne peut faire échouer une mise en ligne : en cas
// d'erreur, le signalement est abandonné et les pages seront découvertes par le plan du site.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const ENDPOINT = 'https://api.indexnow.org/indexnow';
const MANIFEST = 'indexnow-pages.json';
// Liste à signaler, gardée entre l'étape d'avant déploiement et celle d'après.
const PENDING = join(tmpdir(), 'indexnow-a-signaler.json');
const production = () => process.env.CONTEXT === 'production';

/**
 * Empreinte de chaque page du plan du site : titre, description et contenu principal,
 * c'est-à-dire ce qu'un moteur en retient. L'en-tête et le pied de page n'y entrent pas.
 * @param {string} dir dossier du site construit
 * @returns {Record<string, string>} adresse complète → empreinte
 */
export function pageHashes(dir) {
  const sitemaps = readdirSync(dir).filter(name => /^sitemap-\d+\.xml$/.test(name));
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
 * Adresses à signaler : nouvelles, modifiées, ou disparues depuis la mise en ligne précédente.
 * @param {Record<string, string>} previous
 * @param {Record<string, string>} current
 */
export function changedUrls(previous, current) {
  const changed = Object.keys(current).filter(url => previous[url] !== current[url]);
  const removed = Object.keys(previous).filter(url => !(url in current));
  return [...changed, ...removed];
}

/** Avant le déploiement : publier les empreintes du jour et les comparer à celles du site en ligne. */
export async function onPostBuild({ constants }) {
  if (!production()) return;
  try {
    rmSync(PENDING, { force: true });
    const current = pageHashes(constants.PUBLISH_DIR);
    const [first] = Object.keys(current);
    if (!first) return;
    writeFileSync(join(constants.PUBLISH_DIR, MANIFEST), JSON.stringify(current));
    const origin = new URL(first).origin;
    // Première mise en ligne avec l'extension, ou site injoignable : tout est considéré comme nouveau.
    let previous = {};
    try {
      const response = await fetch(`${origin}/${MANIFEST}`, { signal: AbortSignal.timeout(15000) });
      if (response.ok) previous = await response.json();
    } catch {
      // Pas d'empreintes précédentes lisibles.
    }
    writeFileSync(PENDING, JSON.stringify({ origin, urls: changedUrls(previous, current) }));
  } catch (error) {
    console.warn(`IndexNow : préparation abandonnée (${error.message}).`);
  }
}

/** Une fois la mise en ligne réussie : signaler les adresses retenues. */
export async function onSuccess({ inputs, utils }) {
  if (!production() || !existsSync(PENDING)) return;
  try {
    const { origin, urls } = JSON.parse(readFileSync(PENDING, 'utf8'));
    if (urls.length === 0) {
      utils.status.show({ title: 'IndexNow', summary: 'Aucune page modifiée : rien à signaler.' });
      return;
    }
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: new URL(origin).host, key: inputs.key, keyLocation: `${origin}/${inputs.key}.txt`, urlList: urls }),
      signal: AbortSignal.timeout(20000),
    });
    // 200 : adresses reçues ; 202 : reçues, clé en cours de vérification.
    const accepted = response.status === 200 || response.status === 202;
    const summary = accepted ? `${urls.length} page(s) signalée(s) aux moteurs.` : `Signalement refusé (code ${response.status}).`;
    console.log(`IndexNow : ${summary}`);
    utils.status.show({ title: 'IndexNow', summary, text: urls.join('\n') });
  } catch (error) {
    console.warn(`IndexNow : signalement abandonné (${error.message}).`);
  }
}
