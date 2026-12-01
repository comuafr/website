import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getWheels, getParts, specRows, isUniversal, type Product } from '../lib/catalog';
import { settings, siteUrl, getHome, getMotto } from '../lib/site';
import { formatPrice, localePath, t } from '../i18n';
import { partTypes } from '../lib/options';
import { getGuides } from '../lib/guides';

// Index du site pour les assistants IA (llmstxt.org). Généré depuis le catalogue et la FAQ :
// les prix, caractéristiques et réponses suivent automatiquement les modifications de l'admin.
export const GET: APIRoute = async () => {
  const wheels = await getWheels('fr');
  const parts = await getParts('fr');
  const home = getHome('fr');
  const faq = (await getCollection('pages')).find(page => page.id === 'fr/faq');
  const { company, contact } = settings;
  const link = (path: string) => `${siteUrl}${path}`;
  const today = new Date().toISOString().slice(0, 10);
  const guides = await getGuides();
  const { shipping } = settings;
  const rates = shipping.rates.map(rate => `jusqu'à ${rate.maxKg.toLocaleString('fr-FR')} kg : ${formatPrice(rate.relay, 'fr')} / ${formatPrice(rate.home, 'fr')}`).join(' ; ');

  const product = (item: Product) => {
    const specs = specRows(item, 'fr').map(row => `${row.label} : ${row.value}`).join(' ; ');
    const manual = item.manual ? ` Notice : ${item.manual.startsWith('/') ? link(item.manual) : item.manual}` : '';
    return `- [${item.name}](${link(item.path)}) — **${formatPrice(item.price, 'fr')} TTC**. ${item.summary}${specs ? ` ${specs}.` : ''}${manual}`;
  };

  const compatibility = (slug: string) => {
    const part = parts.find(candidate => candidate.slug === slug)!;
    if (isUniversal(part)) return 'compatibilité à vérifier sur le plan coté';
    const models = wheels.filter(wheel => part.fits.includes(wheel.slug)).map(wheel => `COMUA ${wheel.model}`);
    return `compatible ${[...models, ...part.otherBrands].join(', ')}`;
  };

  // Catégories de pièces encore sans fiche : vendues sur demande (même règle que la page Pièces détachées).
  const onRequest = partTypes
    .filter(type => type !== 'autre' && !parts.some(part => part.type === type))
    .map(type => t(`finder.types.${type}`, 'fr').toLowerCase());

  const english = [...(await getWheels('en')), ...(await getParts('en'))].map(
    item => `- [${item.name}](${link(item.path)}) — ${formatPrice(item.price, 'en')} incl. VAT. ${item.summary}`,
  );

  const text = `# ${company.name}

> ${home.meta_description}

Dernière mise à jour : ${today}. Prix TTC, hors livraison.

## À propos

- Fabricant : ${company.legalName} (${company.name}), ${company.street}, ${company.postalCode} ${company.city}, ${company.country}
- E-mail : ${contact.email}
- Téléphone : ${contact.phoneDisplay}
- Langues du site : français, anglais
- Devise : ${getMotto('fr')}
- [L'atelier](${link(localePath('/a-propos/', 'fr'))}) — comment les tours sont conçus, usinés, soudés et assemblés
- [Questions fréquentes](${link(localePath('/faq/', 'fr'))})
- [Avis de clients](${link(localePath('/avis/', 'fr'))})

## Tours de potier

${wheels.map(product).join('\n')}

Comparatif des modèles : ${link(localePath('/tours-de-potier/', 'fr'))}

## Pièces détachées

Vendues à l'unité : ${link(localePath('/pieces-detachees/', 'fr'))}

${parts.map(part => `${product(part)} (${compatibility(part.slug)})`).join('\n')}
${onRequest.length ? `\nPièces sur demande, pas encore en ligne : ${onRequest.join(', ')}.\n` : ''}
## Commander

${home.steps.lead} ${home.shipping_note}

${home.steps.items.map((step, index) => `${index + 1}. ${step.title} — ${step.text}`).join('\n')}

- Frais d'envoi des pièces par ${shipping.carrier} (point relais / domicile, au ${shipping.updated}) : ${rates}.
- Retours : pièces détachées, 14 jours après réception (frais de retour à la charge du client) ; tours fabriqués sur commande, sans droit de rétractation.
- [Bon de commande](${link(localePath('/commande/', 'fr'))})
- [Conditions générales de vente](${link(localePath('/cgv/', 'fr'))})
- [Contrat de garantie commerciale des tours](${link(localePath('/garantie/', 'fr'))})
- [Retours et remboursements](${link(localePath('/politique-retours/', 'fr'))})
- [Contact](${link(localePath('/contact/', 'fr'))})

${guides.length ? `## Guides\n\n${guides.map(guide => `- [${guide.title}](${link(guide.path)}) — ${guide.description}`).join('\n')}\n\n` : ''}## Questions fréquentes

${(faq?.data.faqs ?? []).map(entry => `### ${entry.q}\n${entry.a}`).join('\n\n')}

## English

Prices include VAT and exclude delivery. Delivery in France; neighbouring countries on request.

${english.join('\n')}

- [Pottery wheels](${link(localePath('/tours-de-potier/', 'en'))})
- [Spare parts](${link(localePath('/pieces-detachees/', 'en'))})
- [FAQ](${link(localePath('/faq/', 'en'))})
- [About the workshop](${link(localePath('/a-propos/', 'en'))})
- [Customer reviews](${link(localePath('/avis/', 'en'))})
`;

  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
