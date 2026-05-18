# COMUA.fr Website Redesign — Task Tracker

## Phase 1: Foundation
- [x] Initialize Astro 6 project with Tailwind CSS v4 + TypeScript
- [x] Create global.css with design system (CSS custom properties, colors, typography)
- [x] Create BaseLayout.astro (HTML shell, head, fonts, Snipcart script)
- [x] Create Header.astro (logo, navigation, mobile hamburger)
- [x] Create Footer.astro (contact info, social links, legal links)
- [x] Create UI primitives: Button, Container, SectionHeading

## Phase 2: Home Page
- [x] Create Hero.astro (background, logo, tagline, CTA)
- [x] Create ActivityCard.astro + ActivityGrid.astro (4 activities)
- [x] Create QuoteSection.astro
- [x] Create ContactCTA.astro
- [x] Assemble index.astro

## Phase 3: Activity Pages
- [x] Define content collection schemas (content.config.ts)
- [x] Write Markdown content for 4 activities
- [x] Create ActivityLayout.astro (shared layout)
- [x] Create CapabilitiesList.astro
- [x] Build /usinage, /soudure, /ingenierie pages

## Phase 4: Product Catalog + E-commerce
- [x] Write Markdown for 6 products
- [x] Create ProductCard, ProductGrid, ProductDetail
- [x] Build /poterie catalog + /poterie/[slug] pages
- [x] Integrate Snipcart (cart button, cart widget in header/footer, buy buttons on product pages)
- [x] Product JSON-LD structured data on each product page

## Phase 5: Contact + Legal
- [x] Build /contact page (Netlify Forms + contact info sidebar)
- [x] Build /mentions-legales page
- [x] Build /politique-retours page
- [x] 404 error page

## Phase 6: Polish
- [x] Mobile navigation (hamburger + Escape key + focus management)
- [x] Scroll animations (CSS + IntersectionObserver)
- [x] SEO (meta tags, OG tags, theme-color)
- [x] JSON-LD structured data (Organization + Product schemas)
- [x] Sitemap + robots.txt
- [x] Accessibility: skip-to-content, aria-labels, nav landmarks, breadcrumbs, contrast fix, prefers-reduced-motion
- [x] Performance: deferred Snipcart CSS/JS, font preloading, image dimensions
- [x] Netlify config (netlify.toml: headers, cache, Node version)

## Completed (owner input)
- [x] Snipcart API key configured in BaseLayout.astro
- [x] Physical address added (2 route du Burgaud, 82600 Aucamville)
- [x] Real product images fetched from comua.fr
- [x] Real logo fetched from comua.fr
- [x] Usinage page updated with real equipment (Ernault-Somua HN350, Somua Z1C)
- [x] Soudure page updated (no aluminium, rouleuse Bombled 1000x3mm)
- [x] Ingénierie page updated with CV profile + AI agents
- [x] Tour Louise enriched with full specs, plans GitHub, Roanne Fonderie
- [x] Tour Rosa enriched with full specs + integrated seat
- [x] Product weights added for Snipcart shipping
- [x] Email/phone obfuscated against bots
- [x] Favicon replaced with real COMUA logo

## Remaining
- [ ] Deploy to production VPS (comua.fr)
- [ ] Switch Snipcart from test to live mode
- [ ] Contact form backend on VPS

## Build Status
- 15 pages + sitemap built in 1.90s
- Zero build errors
- All accessibility audit items addressed

## Phase 7 — SEO for LLMs / GEO

Plan file: `~/.claude/plans/federated-swinging-ripple.md`

### Phase 1 — Foundations (done)
- [x] `public/robots.txt`: explicit allowlist for GPTBot, ChatGPT-User, OAI-SearchBot, ClaudeBot, Claude-Web, anthropic-ai, PerplexityBot, Perplexity-User, Google-Extended, Applebot-Extended, CCBot, Bytespider, Meta-ExternalAgent, cohere-ai, DuckAssistBot, MistralAI-User
- [x] `public/llms.txt` — llmstxt.org curated site index with activities, products with prices/specs, partners, open-source links
- [x] `src/layouts/BaseLayout.astro` — JSON-LD expanded to `@graph` with Organization (description, knowsAbout, areaServed, sameAs GitHub+LinkedIn) + LocalBusiness (address, geo, priceRange)

### Phase 2 — Per-page structured data (done)
- [x] `BreadcrumbList` JSON-LD on activity pages (ActivityLayout) + product pages (both FR and i18n variants)
- [x] `Service` JSON-LD on `/usinage`, `/soudure`, `/ingenierie` (via ActivityLayout — auto-applies to locale variants too)
- [x] Expanded `Product` JSON-LD: added sku, category, countryOfOrigin (FR), weight (QuantitativeValue grams), manufacturer (Organization @id ref), offer seller, trailing-slash canonical URL

### Phase 3 — Content density (done)
- [x] `/a-propos` page (FR) — métier, fondateur (Régis Portalez, Polytechnique X2006, Microsoft / Altimesh / Qwant), atelier (Ernault-Somua HN350, Somua Z1C, rouleuse Bombled), partenaires (Fonderie de Roanne, IMO Jeambrun), engagements. Emits Person + BreadcrumbList JSON-LD; Person also wired into BaseLayout @graph as Organization.founder.
- [x] `/faq` page (FR) — 12 question-style H2s with FAQPage JSON-LD (4877 chars serialized).
- [x] Louise vs Rosa comparison table inserted into `/poterie/index.astro` — 13-row factual matrix (FR).
- [x] Comparison table ported to `[locale]/[shop]/index.astro` with `shop.compare.*` translations in en/de/es/it (FR also available via locale fallback).
- [x] Footer updated: nav links to /a-propos and /faq for all 5 locales via `localePath`.
- [x] llms.txt updated to surface the three new entry points.
- [x] Translated /a-propos and /faq to EN / DE / ES / IT via a new `pages` content collection with `type: 'about' | 'faq'` schema. Routes served by `src/pages/[locale]/[about].astro` and `src/pages/[locale]/[faq].astro`. Slugs: about/ueber-uns/sobre-nosotros/chi-siamo and faq/faq/preguntas-frecuentes/faq.

### Phase 4 — Verify & monitor (manual, owner)
- [ ] Validate JSON-LD: paste home + /a-propos + /faq + /poterie/tour-de-potier-louise into `https://search.google.com/test/rich-results` and `https://validator.schema.org/` after deploy.
- [ ] Submit `https://comua.fr/sitemap-index.xml` to Google Search Console + Bing Webmaster Tools (Bing feeds ChatGPT/Copilot).
- [ ] Test queries in ChatGPT/Claude/Perplexity ("tour de potier fabriqué en France", "atelier usinage Tarn-et-Garonne", "potter's wheel made in France open source plans") about a week post-deploy.
