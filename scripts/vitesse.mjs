// Mesure du chargement des pages construites, dans Chrome, sur une connexion mobile lente simulée :
//   npm run build && npm run vitesse
// Sert à comparer deux états du site (avant et après une modification), pas à prédire la note de
// PageSpeed : le serveur est local, seuls le débit, la latence et le processeur sont bridés.
// Pour chaque page : premier affichage (FCP), affichage du plus grand élément (LCP), fichiers qui
// bloquent le premier affichage, nombre de requêtes et poids transféré. Médiane de trois passages.
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import puppeteer from 'puppeteer-core';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
if (!existsSync(dist)) {
  console.error('dist/ introuvable : lancer `npm run build` d\'abord.');
  process.exit(1);
}
const pages = process.argv.slice(2).length ? process.argv.slice(2) : ['/', '/tours-de-potier/louise/', '/pieces-detachees/', '/guides/quel-tour-de-potier-professionnel-choisir/'];
const RUNS = 3;
// Proche du profil « 4G lente » de Lighthouse : 150 ms de latence, 1,6 Mbit/s en réception.
const network = { latency: 150, download: (1.6 * 1024 * 1024) / 8, upload: (750 * 1024) / 8 };

// Serveur de fichiers pour dist/, avec compression des textes comme le fait l'hébergeur.
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const compressible = new Set(['.html', '.js', '.css', '.json', '.xml', '.txt', '.svg']);
const server = createServer((request, response) => {
  let file = join(dist, decodeURIComponent(new URL(request.url, 'http://x').pathname));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) {
    response.writeHead(404);
    return response.end();
  }
  const extension = extname(file);
  const body = readFileSync(file);
  const headers = { 'content-type': types[extension] ?? 'application/octet-stream' };
  if (compressible.has(extension)) {
    headers['content-encoding'] = 'gzip';
    return response.writeHead(200, headers).end(gzipSync(body));
  }
  response.writeHead(200, headers).end(body);
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const BASE = `http://127.0.0.1:${server.address().port}`;

const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
const median = values => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

async function measure(path) {
  const page = await browser.newPage();
  await page.setViewport({ width: 412, height: 823, deviceScaleFactor: 2, isMobile: true });
  await page.setCacheEnabled(false);
  await page.emulateNetworkConditions(network);
  await page.emulateCPUThrottling(4);
  // La mesure d'audience ne part pas vers l'extérieur pendant l'essai.
  await page.setRequestInterception(true);
  page.on('request', request => (request.url().startsWith(BASE) ? request.continue() : request.abort()));
  await page.evaluateOnNewDocument(() => {
    window.__lcp = 0;
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) window.__lcp = entry.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  });
  await page.goto(BASE + path, { waitUntil: 'networkidle0' });
  const result = await page.evaluate(() => {
    const resources = performance.getEntriesByType('resource');
    const navigation = performance.getEntriesByType('navigation')[0];
    return {
      fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0,
      lcp: window.__lcp,
      blocking: resources.filter(entry => entry.renderBlockingStatus === 'blocking').map(entry => entry.name.split('/').pop()),
      requests: resources.length + 1,
      bytes: resources.reduce((sum, entry) => sum + entry.transferSize, navigation.transferSize),
      html: navigation.transferSize,
    };
  });
  await page.close();
  return result;
}

console.log('page | premier affichage | plus grand élément | fichiers bloquants | requêtes | poids transféré (dont page)');
for (const path of pages) {
  const runs = [];
  for (let i = 0; i < RUNS; i += 1) runs.push(await measure(path));
  const last = runs[runs.length - 1];
  console.log(
    `${path} | ${Math.round(median(runs.map(run => run.fcp)))} ms | ${Math.round(median(runs.map(run => run.lcp)))} ms | ${last.blocking.length ? last.blocking.join(', ') : 'aucun'} | ${last.requests} | ${Math.round(last.bytes / 1024)} Ko (${Math.round(last.html / 1024)} Ko)`,
  );
}
await browser.close();
server.close();
