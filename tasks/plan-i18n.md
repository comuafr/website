# Plan : Internationalisation du site COMUA

## Contexte
Le site comua.fr (15 pages, Astro 6 + Tailwind + Snipcart) est entièrement en français. L'objectif est d'ajouter l'anglais, l'allemand, l'espagnol et l'italien. ~200 chaînes de texte à traduire réparties dans 13 composants, 10 pages et 10 fichiers de contenu Markdown.

## Décisions utilisateur
- **Traductions** : générées par IA, à relire par l'utilisateur
- **URLs** : traduites (/en/machining, /de/zerspanung, etc.)
- **Pages légales** : traduites dans les 4 langues

## Architecture choisie

**3 couches :**
1. **Routing** — Config i18n native d'Astro (`astro.config.mjs`)
2. **UI strings** — Fonction `t()` + fichiers JSON par locale (`src/i18n/`)
3. **Contenu** — Fichiers Markdown par locale dans les content collections

**URLs :**
- Français (défaut, sans préfixe) : `comua.fr/usinage`, `comua.fr/poterie/tour-de-potier-louise`
- Autres locales avec préfixe : `comua.fr/en/machining`, `comua.fr/de/zerspanung`, etc.

## Phases d'implémentation

### Phase 1 : Fondation i18n
- Configurer `i18n` dans `astro.config.mjs` (defaultLocale: fr, prefixDefaultLocale: false)
- Créer `src/i18n/index.ts` avec helpers `t()`, `getLocale()`, `localePath()`
- Créer `src/i18n/routes.ts` (mapping des slugs d'URL par locale)
- Extraire toutes les chaînes françaises dans `src/i18n/translations/fr.json`

**Fichiers :** `astro.config.mjs`, `src/i18n/index.ts`, `src/i18n/routes.ts`, `src/i18n/translations/fr.json`

### Phase 2 : Composants + Layouts
- Mettre à jour `BaseLayout.astro` : lang dynamique, hreflang, og:locale
- Mettre à jour tous les composants avec `t()` au lieu du texte en dur
- Créer `LanguageSwitcher.astro` dans le Header

**Fichiers à modifier :** BaseLayout, ActivityLayout, Header, Footer, Hero, ContactCTA, ActivityGrid, ActivityCard, ProductCard, QuoteSection + nouveau LanguageSwitcher

### Phase 3 : Content Collections
- Restructurer : `src/content/activities/fr/usinage.md`, `src/content/activities/en/machining.md`, etc.
- Ajouter champ `locale` dans `content.config.ts`
- Déplacer les fichiers existants dans `fr/`

**Fichiers :** `content.config.ts`, 10 fichiers .md existants à déplacer

### Phase 4 : Pages
- Mettre à jour les pages françaises pour utiliser `t()`
- Créer `src/pages/[locale]/` avec pages dynamiques (`getStaticPaths()`)
- Pages légales : traduites dans toutes les langues

**Fichiers :** Toutes les pages + nouveau dossier `[locale]/`

### Phase 5 : Traductions
- Créer `en.json`, `de.json`, `es.json`, `it.json`
- Traduire les 10 fichiers Markdown × 4 locales = 40 fichiers
- Traduire les spec keys des produits

### Phase 6 : SEO + Vérification
- Configurer sitemap i18n
- Vérifier hreflang tags
- Snipcart : garder `data-item-url` sur l'URL française canonique
- Tester build + navigation

## Points techniques

- **Snipcart** : `data-item-url` reste toujours l'URL française (validation de prix)
- **Fallback** : `t()` retourne le français si traduction manquante
- **Prix** : `Intl.NumberFormat` adapté à la locale (devise reste EUR)
- **Sitemap** : configurer i18n dans @astrojs/sitemap

## Mapping des URLs par locale

| Français | Anglais | Allemand | Espagnol | Italien |
|----------|---------|----------|----------|---------|
| /usinage | /en/machining | /de/zerspanung | /es/mecanizado | /it/lavorazione |
| /soudure | /en/welding | /de/schweissen | /es/soldadura | /it/saldatura |
| /poterie | /en/pottery | /de/toepferei | /es/alfareria | /it/ceramica |
| /ingenierie | /en/engineering | /de/ingenieurwesen | /es/ingenieria | /it/ingegneria |
| /contact | /en/contact | /de/kontakt | /es/contacto | /it/contatto |
| /mentions-legales | /en/legal-notice | /de/impressum | /es/aviso-legal | /it/note-legali |
| /politique-retours | /en/return-policy | /de/rueckgaberichtlinie | /es/politica-devoluciones | /it/politica-resi |

## Composants avec texte en dur à convertir

| Composant | Nb strings |
|-----------|-----------|
| Header.astro | ~15 |
| Footer.astro | ~20 |
| Hero.astro | ~6 |
| ContactCTA.astro | ~5 |
| ActivityGrid.astro | ~26 |
| ActivityCard.astro | ~1 |
| ProductCard.astro | ~2 |
| QuoteSection.astro | ~4 |
| BaseLayout.astro | ~11 |
| ActivityLayout.astro | ~3 |

## Pages avec texte en dur

| Page | Nb strings |
|------|-----------|
| contact.astro | ~31 |
| 404.astro | ~4 |
| mentions-legales.astro | ~12+ |
| politique-retours.astro | ~14+ |
| poterie/index.astro | ~8 |
| poterie/[slug].astro | ~9 |
| index.astro | ~1 |
