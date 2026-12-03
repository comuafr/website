import type { APIRoute } from 'astro';
import { getWheels, getParts, type Product } from '../lib/catalog';
import { settings, siteUrl } from '../lib/site';
import { shareImageSrc } from '../lib/images';
import { localePath } from '../i18n';

// Flux produit pour Google Merchant Center (RSS 2.0, attributs g:). Une seule langue, le
// français : les fiches anglaises ne sont pas envoyées, donc pas de doublon. Les données
// viennent du même catalogue que les fiches, prix et disponibilité suivent l'admin.
// À indiquer dans Merchant Center comme source programmée : ${siteUrl}/flux-produits.xml

const escapeXml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

// Date de disponibilité : aujourd'hui + délai de fabrication, au fuseau de la France.
const availableOn = (weeks: number) => {
  const date = new Date(Date.now() + weeks * 7 * 24 * 3600 * 1000);
  const day = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(date)
    .reduce<Record<string, string>>((parts, part) => ({ ...parts, [part.type]: part.value }), {});
  return `${day.year}-${day.month}-${day.day}T00:00:00+0100`;
};

const availability = {
  'en-stock': 'in_stock',
  'sur-commande': 'backorder',
  indisponible: 'out_of_stock',
} as const;

// Même règle que la fiche : marque et origine seulement pour les tours et les pièces COMUA.
const brandOf = (product: Product): string | undefined => {
  const ownMake = product.kind === 'wheel' || product.madeInFrance;
  if (ownMake) return settings.company.name;
  return product.kind === 'part' ? product.brand : undefined;
};

export const GET: APIRoute = async () => {
  const products = [...(await getWheels('fr')), ...(await getParts('fr'))];

  const items = await Promise.all(
    products.map(async product => {
      const brand = brandOf(product);
      const images = await Promise.all(product.images.map(image => shareImageSrc(image)));
      const [mainImage, ...extraImages] = images;
      const lines = [
        `<g:id>${escapeXml(product.slug)}</g:id>`,
        `<title>${escapeXml(product.seoTitle ?? product.name)}</title>`,
        `<description>${escapeXml(product.summary)}</description>`,
        `<link>${escapeXml(`${siteUrl}${localePath(product.frPath, 'fr')}`)}</link>`,
        `<g:image_link>${escapeXml(`${siteUrl}${mainImage}`)}</g:image_link>`,
        ...extraImages.map(image => `<g:additional_image_link>${escapeXml(`${siteUrl}${image}`)}</g:additional_image_link>`),
        `<g:availability>${availability[product.availability]}</g:availability>`,
        // Fabriqué sur commande : Google demande la date de disponibilité, calculée au moment du build.
        ...(product.availability === 'sur-commande' && product.leadTimeWeeks
          ? [`<g:availability_date>${availableOn(product.leadTimeWeeks)}</g:availability_date>`]
          : []),
        `<g:price>${product.price.toFixed(2)} EUR</g:price>`,
        '<g:condition>new</g:condition>',
        `<g:product_type>${escapeXml(product.kind === 'wheel' ? 'Tours de potier' : 'Pièces détachées')}</g:product_type>`,
        // Pas de GTIN ni de MPN pour ces produits fabriqués à l'atelier : Google l'accepte ainsi.
        '<g:identifier_exists>no</g:identifier_exists>',
        ...(brand ? [`<g:brand>${escapeXml(brand)}</g:brand>`] : []),
        ...(product.weightKg ? [`<g:shipping_weight>${product.weightKg} kg</g:shipping_weight>`] : []),
        ...(product.kind === 'part' && product.reference ? [`<g:mpn>${escapeXml(product.reference)}</g:mpn>`] : []),
      ];
      return `  <item>\n    ${lines.join('\n    ')}\n  </item>`;
    }),
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${escapeXml(settings.company.name)}</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>Tours et pièces détachées pour le tournage (français)</description>
${items.join('\n')}
  </channel>
</rss>
`;

  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
