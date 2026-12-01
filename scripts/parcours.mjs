// Parcours du site construit dans un vrai navigateur : npm run parcours
// (lancer `npm run build` avant ; Chrome est attendu dans /usr/bin/google-chrome, sinon CHROME=…).
// Aucun formulaire n'est réellement envoyé : Formspree et la mesure d'audience sont interceptés.
// Options : --captures <dossier> enregistre une image des pages principales.
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, mkdirSync } from 'node:fs';
import { join, extname, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const shotsDir = process.argv.includes('--captures') ? resolve(process.argv[process.argv.indexOf('--captures') + 1]) : null;
if (!existsSync(dist)) {
  console.error('dist/ introuvable : lancer `npm run build` d\'abord.');
  process.exit(1);
}

// --- Petit serveur de fichiers pour dist/
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.pdf': 'application/pdf', '.yml': 'text/yaml' };
const server = createServer((request, response) => {
  let file = join(dist, decodeURIComponent(new URL(request.url, 'http://x').pathname));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) {
    response.writeHead(404, { 'content-type': types['.html'] });
    return response.end(readFileSync(join(dist, '404.html')));
  }
  response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
  response.end(readFileSync(file));
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const BASE = `http://127.0.0.1:${server.address().port}`;

// --- Outillage
const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
const results = [];
const consoleErrors = [];
let posted = null;
const check = (name, ok, detail = '') => {
  results.push(Boolean(ok));
  console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : `  → ${String(detail).slice(0, 400)}`}`);
};
async function open(path, { mobile = false, js = true } = {}) {
  const page = await browser.newPage();
  await page.setJavaScriptEnabled(js);
  await page.setViewport(mobile ? { width: 390, height: 844 } : { width: 1280, height: 900 });
  await page.setRequestInterception(true);
  page.on('request', async request => {
    const url = request.url();
    if (url.includes('/js/umami.js') || url.includes('umami.is')) return request.respond({ status: 200, contentType: 'text/javascript', body: '' });
    if (url.includes('formspree.io')) {
      posted = await request.fetchPostData();
      return request.respond({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"ok":true}' });
    }
    request.continue();
  });
  page.on('console', message => message.type() === 'error' && consoleErrors.push(`${path}: ${message.text()}`));
  page.on('pageerror', error => consoleErrors.push(`${path}: ${error.message}`));
  await page.goto(BASE + path, { waitUntil: 'networkidle0' });
  return page;
}
/** Texte visible, espaces insécables ramenées à des espaces simples. */
const clean = text => text.replace(/[  ]/g, ' ');
const text = async page => clean(await page.evaluate(() => document.body.innerText));
const all = async (page, selector) => page.$$eval(selector, nodes => nodes.map(node => node.textContent.replace(/\s+/g, ' ').trim()));
const count = (page, selector) => page.$$eval(selector, nodes => nodes.length);
const fits = page => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const imagesLoad = page =>
  page.evaluate(async () => {
    for (const image of document.images) image.loading = 'eager';
    await Promise.all([...document.images].map(image => (image.complete ? null : new Promise(done => { image.onload = image.onerror = done; }))));
    return [...document.images].every(image => image.naturalWidth > 0);
  });
/** Texte de la zone principale, y compris les blocs repliés, sans les données destinées aux moteurs. */
const mainText = async page =>
  clean(
    await page.$eval('main', node => {
      const copy = node.cloneNode(true);
      copy.querySelectorAll('script, style').forEach(element => element.remove());
      return copy.textContent.replace(/\s+/g, ' ');
    }),
  );
const MOTTO = '« Les deux sources d’où jaillit toute richesse sont la terre et le travailleur »';
const curly = text => clean(text).replace(/'/g, '’').replace(/\s+/g, ' ').trim();

// ---------- Accueil
{
  const page = await open('/');
  const body = await text(page);
  check('accueil : titre, pas de marque concurrente', (await page.$eval('h1', n => n.textContent)).includes('Tours de potier') && !/shimpo/i.test(body));
  check('accueil : devise en bandeau et en pied de page', curly(await page.$eval('section[data-motto] blockquote', n => n.textContent)) === MOTTO && curly(await page.$eval('footer [data-motto]', n => n.textContent)) === MOTTO);
  check('accueil : trois avis de clients et lien vers la page', (await count(page, '[data-home-reviews] [data-review-highlight]')) === 3 && (await count(page, '[data-home-reviews] a[href="/avis/"]')) === 1);
  check('accueil : photos de l’atelier, fabrication sans « 100 % »', (await count(page, '[data-workshop-strip] img')) === 4 && !body.includes('100 %'));
  check('accueil : toutes les images se chargent', await imagesLoad(page));
  if (shotsDir) { mkdirSync(shotsDir, { recursive: true }); await page.screenshot({ path: join(shotsDir, 'accueil.png'), fullPage: true }); }
  await page.close();
}

// ---------- Avis de clients
{
  const page = await open('/avis/');
  const authors = await all(page, '[data-review] h2');
  const body = await text(page);
  check('avis : trois avis, du plus récent au plus ancien puis dans l’ordre saisi', authors.join('|') === 'Eliette L.|Pauline P.|Jean-Luc B.', authors.join('|'));
  check('avis : textes d’origine, remarques comprises', body.includes('le système de démontage de la girelle et de la cuve') && body.includes('Finalement les trous sont trop larges') && body.includes('entraxe') && !body.includes('anthrax'));
  check('avis : formules de politesse et mentions privées retirées', !/Bien cordialement|je ne vois aucun inconvénient|avis sur Google/i.test(body));
  check('avis : date de publication et mois de l’achat sur chaque avis', (body.match(/Publié le 1er décembre 2026/g) ?? []).length === 3 && ['Achat : mars 2024', 'Achat : mai 2025', 'Achat : août 2024'].every(date => body.includes(date)));
  check('avis : note sur la façon dont ils sont publiés', (await page.$eval('[data-reviews-note]', n => n.textContent)).includes('publiés avec leur accord'));
  check('avis : photo du client et liens vers les produits', (await count(page, '#jean-luc-b img')) === 1 && (await page.$$eval('[data-review] header a', links => links.map(a => a.getAttribute('href')).join('|'))) === '/tours-de-potier/louise/|/pieces-detachees/girelle/|/pieces-detachees/pedale-pour-tour/' && (await imagesLoad(page)));
  check('avis : présent dans le menu et le pied de page', (await count(page, 'header nav a[href="/avis/"]')) >= 1 && (await count(page, 'footer a[href="/avis/"]')) === 1);
  if (shotsDir) await page.screenshot({ path: join(shotsDir, 'avis.png'), fullPage: true });
  await page.close();
  const mobile = await open('/avis/', { mobile: true });
  check('avis mobile : pas de débordement horizontal', await fits(mobile));
  await mobile.close();
  const en = await open('/en/reviews/');
  const enBody = await text(en);
  check('avis en anglais : traduits et signalés comme tels', enBody.includes('The pedal you sold me is of excellent quality') && (enBody.match(/translated from French/g) ?? []).length === 3 && enBody.includes('Purchase: March 2024'));
  await en.close();
}

// ---------- Tours : fiche, options, commande
{
  const tours = await open('/tours-de-potier/');
  check('page Tours : « électrique » dans le titre et le H1, bloc ateliers et écoles', /électrique/.test(await tours.title()) && (await text(tours)).includes('Pour les ateliers, les écoles et les associations'));
  await tours.close();

  const page = await open('/tours-de-potier/louise/');
  const body = await text(page);
  check('Louise : bac à choisir, deux options gratuites, pas de champ couleur', (await all(page, '[data-choice="bac"] label')).join('|') === 'Acier|Plastique (type RK3E)' && (await all(page, '[data-free-options] label')).join('|') === 'Girelle striée|Girelle à ergots' && (await count(page, '[name="opt:couleur"]')) === 0);
  check('Louise : personnalisation par téléphone, garantie, notice', (await page.$eval('[data-customization-note]', n => n.textContent)).includes('par téléphone') && (await page.$eval('[data-warranty]', a => a.getAttribute('href'))) === '/garantie/' && (await page.$eval('[data-manual]', a => a.getAttribute('href'))).endsWith('/notice/notice.pdf'));
  check('Louise : moteur présenté comme importé, pas de marque concurrente', body.includes('importé, certification CE industrielle (BER-MAR), fourni par IMO Jeambrun') && !/shimpo/i.test(body));
  check('Louise : mention de reprise discrète, hors du bloc de commande', (await page.$eval('[data-no-withdrawal]', n => !n.closest('form') && !n.classList.contains('notice'))) && !(await page.$eval('form[data-basket-add]', f => f.innerText)).includes('rétractation'));
  check('Louise : avis de la cliente repris, rien sur Rosa', (await page.$eval('[data-product-reviews] a', a => a.getAttribute('href'))) === '/avis/#eliette-l');
  check('Louise : galerie de trois photos', (await count(page, '[data-gallery-thumb]')) === 3);

  await page.click('[name="opt:ergots"]');
  await page.click('form[data-basket-add] button[type="submit"]');
  await new Promise(done => setTimeout(done, 300));
  check('Louise : pas de commande sans avoir choisi le bac', page.url().endsWith('/tours-de-potier/louise/'));
  await page.click('input[name="opt:bac"][value="plastique"]');
  await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.click('form[data-basket-add] button[type="submit"]')]);
  const line = clean(await page.$eval('[data-order-lines]', n => n.innerText));
  check('commande : tour, bac et option repris', page.url().endsWith('/commande/') && line.includes('Tour de potier Louise') && line.includes('Bac : Plastique (type RK3E)') && line.includes('Girelle à ergots'), line);
  check('commande d’un tour : téléphone et reconnaissance obligatoires', await page.evaluate(() => document.querySelector('input[name="telephone"]').required && document.querySelector('input[name="sans_retractation"]').required && !document.querySelector('[data-no-withdrawal]').hidden));
  await page.type('input[name="nom"]', 'Client Essai');
  await page.type('input[name="email"]', 'client@example.org');
  await page.type('input[name="adresse"]', '1 rue du Test');
  await page.type('input[name="code_postal"]', '31000');
  await page.type('input[name="ville"]', 'Toulouse');
  await page.click('input[name="cgv"]');
  await page.type('input[name="telephone"]', '06 00 00 00 00');
  await page.click('[data-order-form] button[type="submit"]');
  await new Promise(done => setTimeout(done, 300));
  check('commande d’un tour : rien ne part sans la case de reconnaissance', posted === null);
  await page.click('input[name="sans_retractation"]');
  await page.click('[data-order-form] button[type="submit"]');
  await page.waitForSelector('[data-order-done]:not([hidden])', { timeout: 5000 });
  const recap = clean(await page.$eval('[data-order-recap]', n => n.textContent));
  check('commande : confirmation avec référence et récapitulatif', /^CMD-\d{6}-[A-Z0-9]{4}$/.test(await page.$eval('[data-order-reference]', n => n.textContent)) && recap.includes('1 × Tour de potier Louise'), recap);
  check('commande : accord, téléphone et pays transmis ; aucun lien dans l’e-mail', /name="sans_retractation"\r\n\r\noui/.test(posted) && posted.includes('06 00 00 00 00') && /name="pays"\r\n\r\nFrance/.test(posted) && !posted.includes('contrat_garantie'));
  check('commande : panier vidé', (await page.evaluate(() => localStorage.getItem('comua.commande.v1'))) === '[]');
  await page.close();
}

// ---------- Pièces détachées
{
  const page = await open('/pieces-detachees/');
  const body = await text(page);
  check('pièces : douze pièces en sept catégories, sans filtres', (await count(page, '[data-part]')) === 12 && (await all(page, '[data-part-group] > h2')).join('|') === 'Girelles|Rondeaux|Bacs|Pédales|Moto-réducteurs|Variateurs|Boutonnerie' && (await count(page, 'form[data-finder]')) === 0);
  check('pièces : catégories sur demande, pas de marque concurrente dans la liste', (await page.$eval('[data-on-request]', n => n.textContent)).includes('axes et paliers, visserie') && !/shimpo/i.test(body));
  check('pièces : boutonnerie à 2,50 €', (body.match(/2,50 €/g) ?? []).length === 6);
  posted = null;
  await page.click('#pedales form[data-basket-add] button[type="submit"]');
  await page.goto(`${BASE}/commande/`, { waitUntil: 'networkidle0' });
  check('commande de pièces : téléphone facultatif, pas de case de reconnaissance', await page.evaluate(() => !document.querySelector('input[name="telephone"]').required && document.querySelector('[data-no-withdrawal]').hidden));
  await page.evaluate(() => localStorage.setItem('comua.commande.v1', JSON.stringify([{ id: 'constructor', qty: 1, options: {} }, { id: 'parts/girelle', qty: 1, options: { striage: true, couleur: 'rouge', dimensions: 'A'.repeat(300) } }])));
  await page.reload({ waitUntil: 'networkidle0' });
  const stale = clean(await page.$eval('[data-order-lines]', n => n.innerText));
  check('panier ancien ou falsifié : lignes inconnues et options retirées ignorées', stale.includes('Girelle aluminium') && !/NaN|constructor|rouge/.test(stale) && !stale.includes('A'.repeat(81)), stale);
  await page.evaluate(() => localStorage.clear());
  await page.close();

  const noJs = await open('/pieces-detachees/', { js: false });
  check('pièces sans JavaScript : liste complète', (await count(noJs, '[data-part]')) === 12);
  await noJs.close();

  const girelle = await open('/pieces-detachees/girelle/');
  const g = await text(girelle);
  check('girelle : 120 €, compatibilités, titre de recherche distinct', g.includes('120 €') && (await all(girelle, '.tag')).join('|') === 'Louise|Rosa|Shimpo' && (await girelle.title()).startsWith('Girelle pour tour de potier'));
  check('girelle : perçage par défaut annoncé sous l’option et dans la description', clean(await girelle.$eval('[data-free-options] [data-option-help]', n => n.textContent)).includes('entraxe 250 mm, pour têtes de vis de 10 mm') && g.includes('Autres configurations possibles sur demande'));
  check('girelle : avis du client repris avec un lien vers l’avis complet', (await girelle.$eval('[data-product-reviews] a', a => a.getAttribute('href'))) === '/avis/#pauline-p');
  await girelle.close();
  const pedale = await open('/pieces-detachees/pedale-pour-tour/');
  check('pédale : avis du client repris', (await pedale.$eval('[data-product-reviews]', n => n.textContent)).includes('Jean-Luc B.'));
  check('pédale : Vevor parmi les marques compatibles, lien vers l’avis du client', (await all(pedale, '.tag')).join('|') === 'Louise|Rosa|Shimpo|Vevor' && (await count(pedale, 'main a[href="/avis/#jean-luc-b"]')) >= 1, (await all(pedale, '.tag')).join('|'));
  await pedale.close();
  const bac = await open('/pieces-detachees/bac-tour-de-potier/');
  check('bac de dépannage : annoncé non compatible avec Louise et Rosa', (await text(bac)).includes('Ne se monte pas sur nos tours Louise et Rosa') && (await count(bac, '[data-product-reviews]')) === 0);
  await bac.close();
  const moteur = await open('/pieces-detachees/moto-reducteur-550w/');
  check('moto-réducteur : 390 €, importation annoncée', (await text(moteur)).includes('390 €') && (await text(moteur)).includes('Importation, certification CE industrielle (BER-MAR)'));
  await moteur.close();
  const variateur = await open('/pieces-detachees/variateur-imo-sd1/');
  check('variateur : 140 €, notice chez IMO', (await text(variateur)).includes('140 €') && (await variateur.$eval('[data-manual]', a => a.getAttribute('href'))) === 'https://downloads.imopc.com/sd1_instruction_manual_fr.pdf');
  await variateur.close();
}

// ---------- Pages de texte
{
  const atelier = await open('/a-propos/');
  check('atelier : devise en exergue, photos par rubrique', curly(await atelier.$eval('main blockquote[data-motto]', n => n.textContent)) === MOTTO && (await atelier.$$eval('main section', s => s.slice(0, 4).map(x => x.querySelectorAll('img').length).join(','))) === '2,6,6,6' && (await imagesLoad(atelier)));
  check('atelier : légendes corrigées par le propriétaire', (await text(atelier)).includes('Pièce mécanique de précision, usinée pour une autre application') && (await text(atelier)).includes('Banc de métrologie'));
  await atelier.close();
  const cgv = await open('/cgv/');
  const c = await text(cgv);
  check('CGV : capital, garantie, encadré légal, pas de rétractation sur les tours, pas de médiateur', c.includes('SARL au capital de 10 000 €') && c.includes('garantie commerciale de cinq ans') && (await count(cgv, '[data-legal-notice] li')) === 4 && c.includes('ne s’applique pas aux tours de potier') && !/médiateur|médiation|À COMPLÉTER/i.test(c));
  await cgv.close();
  const garantie = await open('/garantie/');
  check('contrat de garantie : champs masqués au public', await garantie.evaluate(() => document.querySelector('[data-warranty-fields]').hidden));
  await garantie.close();
  const atelierGarantie = await open('/garantie/#remplir');
  check('contrat de garantie : #remplir affiche les champs', await atelierGarantie.evaluate(() => !document.querySelector('[data-warranty-fields]').hidden));
  await atelierGarantie.close();
  const faq = await open('/faq/');
  check('FAQ : questions d’acheteur et une seule mention de la marque concurrente', (await faq.evaluate(() => ['Vos tours de potier sont-ils électriques', 'Livrez-vous hors de France', 'Peut-on retourner un tour ou une pièce'].every(q => document.querySelector('main').textContent.includes(q)))) && ((await mainText(faq)).match(/shimpo/gi) ?? []).length === 1);
  await faq.close();
  const contact = await open('/contact/', { js: false });
  check('contact : coordonnées lisibles sans JavaScript', (await count(contact, 'a[href="tel:+33645872339"]')) >= 1 && (await count(contact, 'a[href="mailto:contact@comua.fr"]')) >= 1);
  await contact.close();
}

// ---------- Anglais, mobile, sécurité
{
  const en = await open('/en/');
  check('anglais : devise et avis traduits', (await en.$eval('section[data-motto] blockquote', n => n.textContent.trim())) === '“The two sources from which all wealth springs are the land and the worker”' && (await count(en, '[data-home-reviews] [data-review-highlight]')) === 3);
  await en.close();
  const enLouise = await open('/en/pottery-wheels/louise/');
  check('anglais : fiche tour', (await text(enLouise)).includes('by phone when you order') && (await enLouise.$eval('[data-warranty]', a => a.textContent.trim())) === '5-year warranty (France)');
  await enLouise.close();
  for (const path of ['/', '/pieces-detachees/', '/tours-de-potier/louise/', '/commande/', '/a-propos/']) {
    const mobile = await open(path, { mobile: true });
    check(`mobile ${path} : pas de débordement horizontal`, await fits(mobile));
    await mobile.close();
  }
  const home = await open('/');
  const csp = await home.$eval('meta[http-equiv="Content-Security-Policy"]', n => n.content);
  check('sécurité : aucun script tiers, envois limités à l’audience et au formulaire', (await home.$$eval('script[src]', s => s.every(x => x.getAttribute('src').startsWith('/')))) && csp.includes("connect-src 'self' https://gateway.umami.is https://formspree.io/f/"), csp);
  await home.close();
}

// ---------- Tour livré sans girelle (option qui réduit le prix)
{
  const page = await open('/tours-de-potier/louise/');
  const label = clean(await page.$eval('[data-discount-option] label', node => node.textContent.replace(/\s+/g, ' ')));
  check('Louise : option « sans girelle » avec sa remise et la girelle de 350 mm', label.includes('Tour livré sans girelle (− 100 €)') && label.includes('girelle de 350 mm'), label);
  await page.click('[name="opt:striage"]');
  await page.click('[name="opt:sansGirelle"]');
  check('Louise : sans girelle, les options de girelle sont écartées', await page.evaluate(() => {
    const scored = document.querySelector('[name="opt:striage"]');
    const pins = document.querySelector('[name="opt:ergots"]');
    return scored.disabled && !scored.checked && pins.disabled;
  }));
  await page.click('input[name="opt:bac"][value="acier"]');
  await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.click('form[data-basket-add] button[type="submit"]')]);
  const line = clean(await page.$eval('[data-order-lines]', node => node.innerText));
  const total = clean(await page.$eval('[data-order-total]', node => node.textContent));
  check('commande : tour sans girelle à 100 € de moins, sans option de girelle', line.includes('Sans girelle (− 100 €)') && !line.includes('Girelle striée') && line.includes('1 349 €') && total.includes('1 349 €'), `${line} | ${total}`);
  await page.evaluate(() => localStorage.setItem('comua.commande.v1', JSON.stringify([{ id: 'parts/girelle', qty: 1, options: { sansGirelle: true } }])));
  await page.reload({ waitUntil: 'networkidle0' });
  const tampered = clean(await page.$eval('[data-order-total]', node => node.textContent));
  check('commande : la remise ne s’applique pas à une pièce', tampered.includes('120 €') && !clean(await page.$eval('[data-order-lines]', node => node.innerText)).includes('Sans girelle'), tampered);
  await page.evaluate(() => localStorage.clear());
  await page.close();
}

// ---------- Guides
{
  const index = await open('/guides/');
  const links = await index.$$eval('[data-guides] a', nodes => nodes.map(node => node.getAttribute('href')));
  const pedalGuide = links.find(href => href.includes('pedale'));
  check('guides : page d’index, sans nom d’autre marque ni autre langue annoncée', links.length >= 3 && Boolean(pedalGuide) && !/shimpo|vevor|rohde|brent/i.test(await text(index)) && (await count(index, 'link[hreflang]')) === 0, links.join('|'));
  const menu = await index.evaluate(() => {
    const links = [...document.querySelectorAll('header nav[aria-label] ul')][0].querySelectorAll('a');
    const lines = new Set([...links].map(link => Math.round(link.getBoundingClientRect().top)));
    const gap = document.querySelector('header .ml-auto').getBoundingClientRect().left - links[links.length - 1].getBoundingClientRect().right;
    return { count: links.length, lines: lines.size, gap };
  });
  check('menu (1280 px) : sept entrées sur une ligne, sans toucher les boutons de droite', menu.count === 7 && menu.lines === 1 && menu.gap > 8, JSON.stringify(menu));
  check('guides : entrée dans le menu français, repérée comme page courante', (await index.$eval('header nav a[href="/guides/"]', link => link.getAttribute('aria-current'))) === 'page');
  check('guides : le lien de langue mène à l’accueil anglais', (await index.$eval('header a[hreflang="en"]', link => link.getAttribute('href'))) === '/en/');
  await index.close();

  const guide = await open(pedalGuide);
  const data = await guide.$$eval('script[type="application/ld+json"]', nodes => nodes.map(node => JSON.parse(node.textContent)));
  const article = data.find(item => item['@type'] === 'Article');
  check('guide : titre, dates, article daté dans les données', (await count(guide, 'article h1')) === 1 && clean(await guide.$eval('[data-guide-dates]', node => node.textContent)).includes('Publié le') && Boolean(article?.datePublished && article?.dateModified) && article.author['@id'] === 'https://comua.fr/#organization', JSON.stringify(article));
  check('guide : fil d’Ariane à trois niveaux, adresse canonique seule', data.find(item => item['@type'] === 'BreadcrumbList').itemListElement.length === 3 && (await count(guide, 'link[hreflang]')) === 0 && (await guide.$eval('link[rel="canonical"]', link => link.getAttribute('href'))) === `https://comua.fr${pedalGuide}`);
  check('guide : produits liés avec le prix du catalogue, questions en fin d’article', clean(await guide.$eval('[data-guide-products]', node => node.textContent)).includes('79 €') && (await count(guide, '[data-faq] details')) >= 2 && data.some(item => item['@type'] === 'FAQPage'));
  check('guide : tableaux et photo d’en-tête', (await count(guide, 'article .prose table')) >= 1 && (await imagesLoad(guide)));
  if (shotsDir) await guide.screenshot({ path: join(shotsDir, 'guide.png'), fullPage: true });
  await guide.close();
  const mobile = await open(pedalGuide, { mobile: true });
  check('guide mobile : pas de débordement horizontal', await fits(mobile));
  await mobile.close();

  const pedale = await open('/pieces-detachees/pedale-pour-tour/');
  check('fiche pédale : guide lié et grille des frais d’envoi', (await pedale.$eval('[data-product-guides] a', link => link.getAttribute('href'))) === pedalGuide && (await count(pedale, '[data-shipping-rates] tbody tr')) === 11 && clean(await pedale.$eval('[data-shipping-rates]', node => node.textContent)).includes('4,15 €'));
  if (shotsDir) { await pedale.$eval('[data-shipping-rates]', node => { node.open = true; }); await pedale.screenshot({ path: join(shotsDir, 'pedale.png'), fullPage: true }); }
  await pedale.close();
  const comparison = await open(links.find(href => href.includes('professionnel')));
  const comparisonText = await mainText(comparison);
  check('comparatif : prix lus dans le catalogue, aucun repère non remplacé', comparisonText.includes('1 449 €') && comparisonText.includes('1 559 €') && comparisonText.includes('390 €') && !comparisonText.includes('{prix:'), comparisonText.slice(0, 200));
  check('comparatif : onze tableaux, sources en fin d’article, vidéo de la mesure', (await count(comparison, 'article .prose table')) === 11 && (await count(comparison, 'article .prose a[href^="https://"]')) >= 20 && (await count(comparison, 'article .prose a[href*="youtube.com/watch"]')) === 1);
  await comparison.close();
  const comparisonMobile = await open(links.find(href => href.includes('professionnel')), { mobile: true });
  check('comparatif sur mobile : pas de débordement horizontal', await fits(comparisonMobile));
  await comparisonMobile.close();
  const girelleGuide = links.find(href => href.includes('girelle'));
  const girellePart = await open('/pieces-detachees/girelle/');
  check('fiche girelle : guide lié, trous taraudés M6', (await girellePart.$eval('[data-product-guides] a', link => link.getAttribute('href'))) === girelleGuide && (await mainText(girellePart)).includes('deux trous taraudés M6'));
  await girellePart.close();
  const louise = await open('/tours-de-potier/louise/');
  check('fiche tour : pas de grille d’envoi de colis', (await count(louise, '[data-shipping-rates]')) === 0);
  await louise.close();
  const enPedal = await open('/en/spare-parts/pedale-pour-tour/');
  check('fiche pédale en anglais : grille d’envoi, pas de guide en français', (await count(enPedal, '[data-product-guides]')) === 0 && (await count(enPedal, '[data-shipping-rates] tbody tr')) === 11);
  await enPedal.close();
}

// ---------- Données lues par les moteurs de recherche et les assistants
{
  const jsonLd = page => page.$$eval('script[type="application/ld+json"]', nodes => nodes.map(node => JSON.parse(node.textContent)));
  const product = async path => {
    const page = await open(path);
    const result = { data: (await jsonLd(page)).find(item => item['@type'] === 'Product'), text: await mainText(page), shipping: await page.$eval('[data-shipping]', node => node.textContent) };
    await page.close();
    return result;
  };

  const louise = await product('/tours-de-potier/louise/');
  check('données Louise : marque COMUA, France, pas de reprise, trois photos allégées', louise.data.brand?.name === 'COMUA' && louise.data.countryOfOrigin?.name === 'France' && louise.data.offers.hasMerchantReturnPolicy.returnPolicyCategory.endsWith('MerchantReturnNotPermitted') && louise.data.image.length === 3 && louise.data.image.every(url => /\.jpe?g$/.test(url)), JSON.stringify(louise.data).slice(0, 400));
  const variateur = await product('/pieces-detachees/variateur-imo-sd1/');
  check('données variateur : marque IMO, ni fabricant ni origine COMUA', variateur.data.brand?.name === 'IMO' && !variateur.data.manufacturer && !variateur.data.countryOfOrigin && (variateur.text.match(/Marque ?IMO/g) ?? []).length === 1, variateur.text.slice(0, 300));
  const moteur = await product('/pieces-detachees/moto-reducteur-550w/');
  check('données moto-réducteur : aucune marque ni origine affirmée', !moteur.data.brand && !moteur.data.manufacturer && !moteur.data.countryOfOrigin);
  const girelle = await product('/pieces-detachees/girelle/');
  check('données girelle : fabriquée par COMUA, retour sous 14 jours', girelle.data.brand?.name === 'COMUA' && girelle.data.countryOfOrigin?.name === 'France' && girelle.data.offers.hasMerchantReturnPolicy.merchantReturnDays === 14 && /Fabrication ?COMUA, à Aucamville \(France\)/.test(girelle.text));

  const parts = await open('/pieces-detachees/');
  const crumbs = (await jsonLd(parts)).filter(item => item['@type'] === 'BreadcrumbList');
  const shown = (await all(parts, 'main nav ol li')).map(label => label.replace(/^\/ ?/, ''));
  check('fil d’Ariane : mêmes niveaux à l’écran et dans les données', crumbs.length === 1 && crumbs[0].itemListElement.map(item => item.name).join('|') === shown.join('|') && crumbs[0].itemListElement[0].item === 'https://comua.fr/', JSON.stringify(crumbs));
  await parts.close();

  const home = await open('/');
  const graph = (await jsonLd(home)).flatMap(item => item['@graph'] ?? [item]);
  const profiles = await home.$$eval('footer a[data-profile]', links => links.map(link => link.getAttribute('href')));
  check('accueil : pas de fil d’Ariane ; profils du pied de page signalés aux moteurs', !graph.some(item => item['@type'] === 'BreadcrumbList') && profiles.length >= 2 && graph.find(item => item['@type'] === 'Organization').sameAs.join('|') === profiles.join('|'));
  await home.close();

  check('livraison : part prise en charge sur la fiche tour, Mondial Relay sur la fiche pièce', clean(louise.shipping).includes('dont nous prenons en charge la moitié') && clean(louise.shipping).includes('offerte à partir de deux tours') && girelle.shipping.includes('Mondial Relay'), `${louise.shipping} | ${girelle.shipping}`);

  const faq = await open('/faq/');
  check('FAQ : coût de la livraison', (await mainText(faq)).includes('la totalité à partir de deux tours'));
  check('FAQ : garantie de 10 ans des tours de la campagne Kickstarter', (await mainText(faq)).includes('campagne Kickstarter de 2022 conservent la garantie de 10 ans'));
  await faq.close();

  // Arrivée depuis un assistant IA : l'outil d'audience est remplacé par un témoin qui note les événements.
  const visit = async (path, referer) => {
    const page = await browser.newPage();
    await page.setRequestInterception(true);
    page.on('request', request =>
      request.url().includes('/js/umami.js')
        ? request.respond({ status: 200, contentType: 'text/javascript', body: 'window.umami = { track: (...args) => (window.__events ??= []).push(args) };' })
        : request.continue(),
    );
    // Le site d'essai est servi en http : sans cette règle, Chrome ne transmet pas l'adresse d'un site d'origine en https.
    await page.goto(BASE + path, { waitUntil: 'networkidle0', ...(referer && { referer, referrerPolicy: 'unsafe-url' }) });
    const events = JSON.stringify(await page.evaluate(() => window.__events ?? []));
    await page.close();
    return events;
  };
  const fromChatgpt = await visit('/', 'https://chatgpt.com/');
  const marked = await visit('/pieces-detachees/?utm_source=chatgpt.com');
  check('mesure : visite venue d’un assistant comptée par son nom seul', fromChatgpt === '[["visite-assistant",{"source":"chatgpt"}]]' && marked === fromChatgpt, `${fromChatgpt} ${marked}`);
  const fromGoogle = await visit('/', 'https://www.google.com/');
  const unknown = await visit('/?utm_source=client@example.org');
  const prototype = await visit('/?utm_source=constructor');
  check('mesure : rien pour un moteur classique ou un marqueur inconnu', fromGoogle === '[]' && unknown === '[]' && prototype === '[]', `${fromGoogle} ${unknown} ${prototype}`);
}

check('aucune erreur dans la console', consoleErrors.length === 0, consoleErrors.join(' | '));
await browser.close();
server.close();
const passed = results.filter(Boolean).length;
console.log(`\n${passed}/${results.length} contrôles réussis.`);
process.exit(passed === results.length ? 0 : 1);
