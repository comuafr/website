// Génère le visuel de partage par défaut (public/images/og-default.jpg, 1200×630).
// À relancer si la photo du tour Louise ou le logo changent : node scripts/generate-og-image.mjs
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const W = 1200;
const H = 630;
const INK = '#14171a';
const INK_2 = '#4b5563';
const BRAND = '#e0544d';
const RULE = '#d9dde3';

const photo = await sharp(resolve(root, 'src/assets/uploads/tour-louise.png')).resize(520, 520, { fit: 'cover' }).toBuffer();
const logo = await sharp(resolve(root, 'public/images/logo.png')).resize(72, 72).toBuffer();

const background = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M40 0H0V40" fill="none" stroke="#eceff3" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="${W}" height="${H}" fill="#ffffff"/>
    <rect width="${W}" height="${H}" fill="url(#grid)"/>
    <rect x="623" y="54" width="522" height="522" fill="none" stroke="${RULE}" stroke-width="2"/>
    <style>
      .brand { font-family: 'DejaVu Sans', sans-serif; font-weight: bold; font-size: 34px; fill: ${INK}; }
      .eyebrow { font-family: 'DejaVu Sans Mono', monospace; font-size: 19px; fill: ${INK_2}; letter-spacing: 1.5px; }
      .title { font-family: 'DejaVu Sans', sans-serif; font-weight: bold; font-size: 54px; fill: ${INK}; }
      .lead { font-family: 'DejaVu Sans', sans-serif; font-size: 24px; fill: ${INK_2}; }
    </style>
    <text x="160" y="118" class="brand">COMUA</text>
    <rect x="72" y="222" width="12" height="12" fill="${BRAND}"/>
    <text x="96" y="235" class="eyebrow">FABRICANT · FRANCE</text>
    <text x="72" y="318" class="title">Tours de potier</text>
    <text x="72" y="384" class="title">fabriqués en France</text>
    <text x="72" y="452" class="lead">Réparables · sur commande · pièces à l'unité</text>
    <text x="72" y="556" class="eyebrow">comua.fr</text>
  </svg>`,
);

await sharp(background)
  .composite([
    { input: logo, left: 72, top: 70 },
    { input: photo, left: 624, top: 55 },
  ])
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile(resolve(root, 'public/images/og-default.jpg'));

console.log('public/images/og-default.jpg');
