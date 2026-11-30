import type { APIRoute } from 'astro';
import { getWheels, getParts, specRows, isUniversal, type Product } from '../lib/catalog';
import { settings, siteUrl, getHome } from '../lib/site';
import { formatPrice, localePath } from '../i18n';

// Index du site pour les assistants IA (llmstxt.org). Généré depuis le catalogue :
// les prix et caractéristiques suivent automatiquement les modifications de l'admin.
export const GET: APIRoute = async () => {
  const wheels = await getWheels('fr');
  const parts = await getParts('fr');
  const home = getHome('fr');
  const { company, contact } = settings;
  const link = (path: string) => `${siteUrl}${path}`;

  const product = (item: Product) => {
    const specs = specRows(item, 'fr').map(row => `${row.label} : ${row.value}`).join(' ; ');
    return `- [${item.name}](${link(item.path)}) — **${formatPrice(item.price, 'fr')} TTC**. ${item.summary} ${specs}.`;
  };

  const compatibility = (slug: string) => {
    const part = parts.find(candidate => candidate.slug === slug)!;
    if (isUniversal(part)) return 'compatibilité à vérifier sur le plan coté';
    const models = wheels.filter(wheel => part.fits.includes(wheel.slug)).map(wheel => `COMUA ${wheel.model}`);
    return `compatible ${[...models, ...part.otherBrands].join(', ')}`;
  };

  const text = `# ${company.name}

> ${home.meta_description}

## À propos

- Fabricant : ${company.legalName} (${company.name}), ${company.street}, ${company.postalCode} ${company.city}, ${company.country}
- E-mail : ${contact.email}
- Téléphone : ${contact.phoneDisplay}
- Langues du site : français, anglais
- [L'atelier](${link(localePath('/a-propos/', 'fr'))}) — comment les tours sont conçus, usinés, soudés et assemblés
- [Questions fréquentes](${link(localePath('/faq/', 'fr'))})

## Tours de potier

${wheels.map(product).join('\n')}

Comparatif des modèles : ${link(localePath('/tours-de-potier/', 'fr'))}

## Pièces détachées

Vendues à l'unité : ${link(localePath('/pieces-detachees/', 'fr'))}

${parts.map(part => `${product(part)} (${compatibility(part.slug)})`).join('\n')}

## Commander

${home.steps.lead} ${home.shipping_note}

${home.steps.items.map((step, index) => `${index + 1}. ${step.title} — ${step.text}`).join('\n')}

- [Bon de commande](${link(localePath('/commande/', 'fr'))})
- [Conditions générales de vente](${link(localePath('/cgv/', 'fr'))})
- [Contrat de garantie commerciale des tours](${link(localePath('/garantie/', 'fr'))})
- [Retours et remboursements](${link(localePath('/politique-retours/', 'fr'))})
- [Contact](${link(localePath('/contact/', 'fr'))})

## English

- [Pottery wheels](${link(localePath('/tours-de-potier/', 'en'))})
- [Spare parts](${link(localePath('/pieces-detachees/', 'en'))})
- [FAQ](${link(localePath('/faq/', 'en'))})
`;

  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
