# SEO Quality Audit — Executive Summary

**Date:** 2026-05-18
**Author:** Claude (SEO senior consultant role)
**Status:** Committed locally on `main`, **not pushed**. Awaiting validation.

## TL;DR

Audited the site's technical SEO health after Phase 7. Found 8 concrete gaps. Closed 7 in this session (1 commit, ~14 files), 1 deferred with a recommendation (proper 1200×630 OG image — needs design input). Build still green (82 pages, 0 errors). All 24 sampled routes return 200 through the preview server.

The single highest-impact fix: **the sitemap's `hreflang` entries were broken for every page with translated slugs** (so /a-propos/, /faq/, /contact/ and every slug-translated locale variant had incomplete or zero hreflang in the sitemap). Search engines were treating each language as a competing page rather than a variant. Now fixed via a custom `@astrojs/sitemap` serialize callback that uses the project's i18n routeMap.

## What was missing (audit findings)

| # | Gap | Severity | What it cost us |
|---|-----|----------|-----------------|
| 1 | No `<link rel="canonical">` on any page | P0 | Crawlers had to guess the canonical URL; weakens link consolidation. |
| 2 | No `og:image`, `og:url`, `og:site_name`, no `twitter:card` family | P0 | Blank previews on every Facebook / LinkedIn / WhatsApp / X share. Lower CTR from social. |
| 3 | 404 page emitted no `noindex` meta | P0 | Accidental indexing of the error page is possible. |
| 4 | HTML `hreflang` href values had **no trailing slash** (e.g. `https://comua.fr/en/about` instead of `…/en/about/`) while actual URLs do | P1 | Every alternate link redirects in production → wasted crawl budget; weakens hreflang signal. |
| 5 | Sitemap `hreflang` was incomplete or missing on slug-translated pages | P1 | `/a-propos/` had 0 alternates in sitemap. `/faq/` was missing Spanish (`preguntas-frecuentes`). `/contact/` was missing DE/ES/IT. Search engines treat each as a separate page. |
| 6 | Sitemap had no `<lastmod>` | P1 | Search engines couldn't prioritize fresh content; missed by Google for fresh-page detection. |
| 7 | No `WebSite` + `publisher` schema in @graph | P2 | Brand search-box SERPs harder for Google to render. |
| 8 | No HSTS or Permissions-Policy header on Netlify | P2 | Security score signals are weaker; minor HTTPS-enforcement gap. |

## What I shipped (commit on `main`, not pushed)

| File | Change |
|---|---|
| `src/i18n/index.ts` | New `withTrailingSlash()` helper. `getAlternateUrls()` now always emits URLs with trailing slash, matching what Astro's static export produces. |
| `src/layouts/BaseLayout.astro` | Added canonical, og:url, og:image, og:image:alt, og:site_name, twitter:card/title/description/image, optional `noindex` and `ogImage` props, plus `WebSite` node in the JSON-LD @graph. |
| `src/pages/404.astro` | `noindex` flag set. |
| `src/pages/poterie/[slug].astro` + `src/pages/[locale]/[shop]/[slug].astro` | Pass each product's own image as `ogImage` so social shares show the product, not the logo. |
| `astro.config.mjs` | Replaced @astrojs/sitemap's `i18n` config with a `serialize` callback that uses an inlined copy of the project's routeMap to emit complete 5-locale `<xhtml:link hreflang>` blocks per page (or none for non-translated pages like `/merci/`), plus a sitewide `<lastmod>` at build time. |
| `src/components/ProductCard.astro`, `Hero.astro`, `QuoteSection.astro`, `Footer.astro` | Added `width`/`height`/`loading`/`decoding` attributes to every `<img>` to prevent layout shift (CLS). Hero logo gets `fetchpriority="high"` (LCP hint). |
| `netlify.toml` | Added `Strict-Transport-Security` (HSTS preload-ready) and `Permissions-Policy: interest-cohort=()` (opt-out of FLoC/Topics). |

## Verification (what I actually tested)

- **Build:** `npm run build` → 82 pages, 0 errors, 14.7 s.
- **Routes:** `curl` smoke-tested 24 routes through `astro preview` (running on :4321) — all 200.
- **Canonical:** every locale & product page emits a self-referential canonical with trailing slash. Spot-checked 9 pages.
- **HTML hreflang:** `https://comua.fr/a-propos/` etc. — all 5 alternates now end with `/`, all 5 locales linked, `x-default` set. Spot-checked /a-propos/, /faq/, /poterie/, product page, /es/preguntas-frecuentes/.
- **Sitemap hreflang:** the four pages that were broken (`/a-propos/`, `/faq/`, `/contact/`, `/es/preguntas-frecuentes/`) now have all 5 alternates. `/merci/` correctly has none (locale-only page). All 81 sitemap URLs now have `<lastmod>`.
- **JSON-LD:** ran `JSON.parse` over every `application/ld+json` block on home + product page — all parse, @graph now contains `["Organization","Person","LocalBusiness","WebSite"]` site-wide; product page adds `Product` + `BreadcrumbList`.
- **OG image:** product pages emit product-specific og:image (`tour-louise.png`, `girelle.jpg`, etc.); other pages emit the COMUA logo.
- **404:** emits `<meta name="robots" content="noindex, follow">`.
- **Lighthouse:** wanted to run but the npx package isn't cached locally and the runtime had no network in this session. **Recommend** running `npx lighthouse https://comua.fr/ --view` after deploy and saving the report as a baseline.

## Deferred (and why)

| Item | Why deferred |
|---|---|
| **Proper 1200×630 OG image** | Site uses the existing 240×240 logo as og:image fallback. Twitter card is `summary` (small thumbnail), not `summary_large_image`. A real branded social card would lift CTR significantly. **Needs:** a designer brief (atelier photo + tagline + logo + URL) or a Canva-style template. Once delivered as `public/images/og-default.png` at 1200×630, change `BaseLayout.astro` line ~22 to use it and switch `twitter:card` to `summary_large_image`. |
| **Content Security Policy (CSP) header** | Would need to allowlist Snipcart CDN (`cdn.snipcart.com`, multiple endpoints), Umami (`cloud.umami.is`), Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`), GitHub avatars if used, and form action targets. Easy to ship a broken CSP that silently kills the cart. Should be done as its own change with browser-side testing on every page. |
| **Astro `<Image>` component (automatic WebP/AVIF)** | The 7 product photos are 500 KB–2 MB each. Converting to Astro's `<Image>` would auto-emit WebP/AVIF and responsive `srcset`. **But:** touching ProductCard's image flow could collide with Snipcart's image expectations and the existing build pipeline. Worth ~30 min of focused work; defer to a session where someone can browser-test purchase flow. |
| **Activity → product internal linking** | Auditor flagged that `/usinage`, `/soudure`, `/ingenierie` don't link to the shop. Worth doing, but it's a UX choice (does adding a "Boutique" sidebar on service pages confuse the B2B audience?). Owner should decide. |
| **"Frequently bought together" cross-category related products** | UX experiment, not a pure-SEO win. |

## Expected impact

- **Sitemap hreflang fix (#5)**: this is the structural one. Once Google re-crawls (1–2 weeks), it will consolidate the 5 locale variants as the same content. Today, half the slug-translated pages are misclassified. Realistic outcome: **clearer locale targeting in SERPs**, fewer wrong-locale results for users.
- **Canonical + og:image (#1, #2)**: lifts social CTR (especially LinkedIn for the B2B services). Canonical alone won't change rankings; it prevents *future* dilution.
- **CLS image attrs (#6 + Hero/ProductCard fixes)**: lifts Core Web Vitals score, which Google does use as a tiebreaker for mobile. Concretely: hero logo no longer reflows when it loads.
- **HSTS (#8)**: trust signal. No ranking impact directly.
- **404 noindex (#3)**: defensive. Shouldn't ever matter, but cheap insurance.

## Recommended follow-ups (manual, owner)

1. **Commission a 1200×630 OG image** — single biggest open gap. Brand-aligned, file as `public/images/og-default.png`.
2. **Submit `https://comua.fr/sitemap-index.xml` to Google Search Console + Bing Webmaster Tools** after deploy.
3. **Run Lighthouse** on key pages after deploy (`/`, `/poterie/`, `/poterie/tour-de-potier-louise/`, `/en/about/`). Track the baseline. Aim for ≥90 on all four pillars.
4. **Validate JSON-LD** at `https://search.google.com/test/rich-results` for: home, /a-propos/, /faq/, a product page. Expect: Organization, Person, LocalBusiness, WebSite, FAQPage, Product, BreadcrumbList all to detect.
5. **Try the original failing query** in ChatGPT/Claude/Perplexity in ~1 week: "où acheter une pédale de rechange pour un tour de potier ?" — should now find comua.fr given last commit's spare-parts copy + sitemap hreflang fix.
6. **Schedule** a quarterly check: rebuild → confirm sitemap lastmod increments, no new orphan pages, hreflang remains complete.

## Validation checklist for push

- [ ] `git log -1 --stat` shows the expected files
- [ ] Spot-check `dist/index.html` head for canonical/og:image/twitter (or open http://localhost:4321/ in browser)
- [ ] Open `dist/sitemap-0.xml` and confirm `/a-propos/` block now has 5 `xhtml:link` entries
- [ ] Open `dist/404.html` and confirm `noindex, follow` present
- [ ] If happy: `git push origin main`
- [ ] After Netlify deploys: paste home URL into `search.google.com/test/rich-results`
- [ ] Submit sitemap to Search Console + Bing Webmaster

## What was NOT touched (in case you're wondering)

Snipcart configuration, Umami, contact form (Formspree), product prices, product slugs, footer structure, header structure, robots.txt (already optimal), llms.txt (already complete after this morning's spare-parts pass), product descriptions/translations (already optimized in the last commit). Heading hierarchy is correct on every audited page (one H1, logical H2/H3). Image alt text was already correct (decoratives `alt=""`, content images named).
