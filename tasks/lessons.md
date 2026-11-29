# Leçons

Règles tirées des corrections et des surprises rencontrées sur ce projet. À relire en début de session.

## Avant de planifier
- **Comparer la copie locale au dépôt distant** (`git ls-remote origin` vs `git rev-parse HEAD`).
  Le 29/11/2026 la copie locale avait 14 commits de retard : l'exploration décrivait un site qui
  n'était plus celui en ligne (en-tête CSP « introuvable », pages À propos et FAQ absentes).
- **Vérifier ce qui tourne vraiment** (`curl -I https://comua.fr`) plutôt que croire le README :
  il annonçait un VPS OVH alors que le site est sur Netlify.

## Avec le propriétaire
- **Chercher les informations publiques avant de les demander.** Correction reçue le 29/11/2026 :
  les informations légales se trouvent en cherchant « comua » sur pappers.fr. Pappers renvoie 403 aux
  robots ; l'API officielle `recherche-entreprises.api.gouv.fr/search?q=…` donne les mêmes données
  (SIREN, SIRET, forme juridique, dirigeant) — mais ni le capital ni le greffe.
- Ne jamais pousser sans accord explicite (CLAUDE.md).

## Technique
- **Astro hisse `getStaticPaths` hors du composant** : l'écrire en `export function`, et n'y
  référencer aucune constante du frontmatter (ni `Astro.props`).
- **`<Picture>` garde le format source en repli** : une photo enregistrée en PNG donne un repli de
  1 Mo. Forcer `fallbackFormat="jpg"` pour les photos.
- **Sveltia CMS 5 exige un navigateur récent** (conversion Base64 de `Uint8Array`, Chrome 140+).
  Tester l'admin avec le navigateur réellement installé avant de l'annoncer comme utilisable.
- **Recherche côté client** : normaliser accents ET tirets (« 0–10 » doit se trouver avec « 0-10 »).
- **Un test qui échoue n'est pas forcément un défaut du site** : distinguer l'artefact du test
  (requêtes bloquées, fins de ligne CRLF) du vrai problème avant de corriger.
