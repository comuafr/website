import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

const W = 1200;
const H = 630;
const BG = '#1a1a1a';
const ACCENT = '#e0544d';
const TEXT = '#f5f5f5';
const MUTED = '#b3b3b3';

const photoSrc = resolve(root, 'public/images/products/tour-louise.png');
const logoSrc = resolve(root, 'public/images/logo.png');
const out = resolve(root, 'public/images/og-default.jpg');

const photo = await sharp(photoSrc)
  .resize(600, 600, { fit: 'cover' })
  .toBuffer();

const logo = await sharp(logoSrc)
  .resize(140, 140, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .toBuffer();

const gradient = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="630">
    <defs>
      <linearGradient id="g" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stop-color="#1a1a1a" stop-opacity="0"/>
        <stop offset="1" stop-color="#1a1a1a" stop-opacity="1"/>
      </linearGradient>
    </defs>
    <rect width="200" height="630" fill="url(#g)"/>
  </svg>`
);

const textSvg = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="430">
    <style>
      .title { font-family: 'DejaVu Sans', sans-serif; font-weight: bold; font-size: 46px; fill: ${TEXT}; }
      .accent { font-family: 'DejaVu Sans', sans-serif; font-weight: bold; font-size: 22px; fill: ${ACCENT}; letter-spacing: 0.5px; }
      .muted { font-family: 'DejaVu Sans', sans-serif; font-weight: normal; font-size: 20px; fill: ${MUTED}; }
    </style>
    <text x="0" y="56" class="title">Tour de potier</text>
    <text x="0" y="114" class="title">fabriqué en France</text>
    <text x="0" y="186" class="accent">Usinage · Soudure · Ingénierie</text>
    <text x="0" y="270" class="muted">comua.fr</text>
  </svg>`
);

await sharp({
  create: { width: W, height: H, channels: 4, background: BG },
})
  .composite([
    { input: photo, left: 0, top: 15 },
    { input: gradient, left: 400, top: 0 },
    { input: logo, left: 1030, top: 50 },
    { input: textSvg, left: 620, top: 210 },
  ])
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile(out);

console.log(`Wrote ${out}`);
