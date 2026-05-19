import sharp from 'sharp';
import { readdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve, parse } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIR = resolve(__dirname, '..', 'public/images/products');

const SOURCE_EXTS = new Set(['.jpg', '.jpeg', '.png']);
const files = await readdir(DIR);
const sources = files.filter(f => SOURCE_EXTS.has(parse(f).ext.toLowerCase()));

const fmt = (bytes) => `${(bytes / 1024).toFixed(0)} KB`;

let totalIn = 0, totalAvif = 0, totalWebp = 0;

for (const file of sources) {
  const { name } = parse(file);
  const src = join(DIR, file);
  const avifPath = join(DIR, `${name}.avif`);
  const webpPath = join(DIR, `${name}.webp`);

  const srcStat = await stat(src);
  totalIn += srcStat.size;

  const needsAvif = !existsSync(avifPath) || (await stat(avifPath)).mtimeMs < srcStat.mtimeMs;
  const needsWebp = !existsSync(webpPath) || (await stat(webpPath)).mtimeMs < srcStat.mtimeMs;

  if (needsAvif) {
    await sharp(src).avif({ quality: 65, effort: 6 }).toFile(avifPath);
  }
  if (needsWebp) {
    await sharp(src).webp({ quality: 80, effort: 6 }).toFile(webpPath);
  }

  const avifSize = (await stat(avifPath)).size;
  const webpSize = (await stat(webpPath)).size;
  totalAvif += avifSize;
  totalWebp += webpSize;

  const avifPct = ((1 - avifSize / srcStat.size) * 100).toFixed(0);
  const webpPct = ((1 - webpSize / srcStat.size) * 100).toFixed(0);
  console.log(`${file.padEnd(22)} ${fmt(srcStat.size).padStart(8)}  →  avif ${fmt(avifSize).padStart(8)} (-${avifPct}%)  webp ${fmt(webpSize).padStart(8)} (-${webpPct}%)`);
}

console.log('─'.repeat(80));
console.log(`Total                  ${fmt(totalIn).padStart(8)}  →  avif ${fmt(totalAvif).padStart(8)}             webp ${fmt(totalWebp).padStart(8)}`);
