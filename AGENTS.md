# AGENTS.md : Boussole (comprendre les placements)

Consignes pour les agents de code et les humains qui travaillent sur ce projet. Produit : `docs/PLAN.md`. Fonctionnalités : `docs/specs/`. Données et licences : `docs/SOURCES.md`. Applis existantes : `docs/BENCHMARK.md`.

Les demandes explicites de l’utilisateur priment sur ce document.

## État

17 décembre 2026 : plan, specs et maquette validés ; 0.12.0 codée (specs 001 à 006, 008, 009, 010 à 017 ; 007 retirée), dépôt public `gharel/boussole`, publié sur gharel.github.io/boussole. 20 décembre 2026 : 0.12.1, listes retrouvées à leur position au retour d’une fiche.

## Le produit

Application web installable, en français, gratuite, sans compte : leçons courtes, vrais cours sur 20 ans (actions, obligations, or et argent, cryptos, devises, épargne), cours du jour, comparaison et scénarios rejoués dans le passé.

## Règles

- **Conseils généraux seulement** (spec 010, demande de l’utilisateur) : diversifier et précautions, avec une source officielle quand la règle en vient. Jamais un placement précis à acheter, un classement, une prévision ni un lien affilié.
- **Répartition recommandée** (spec 013, demande de l’utilisateur) : `src/donnees/profils.ts`. Des fourchettes par profil, croisées entre sources nommées ; ne pas en changer une sans source lue. Pire baisse toujours affichée ; seuils peu risqués et crypto à 2 % au plus testés ; l’argent de secours reste hors des 100 %.
- **Somme à placer** (specs 015 et 016) : `src/app/SommeAPlacer.tsx`. Montants entiers dont la somme fait le total (`repartir`) ; avec des placements déjà là, `completer` dit où ajouter, sans jamais proposer de vendre. Ces sommes restent en mémoire, jamais enregistrées.
- **Icônes** : `src/app/icones.tsx` (Lucide), jamais sans leur nom ; une seule par sorte de placement (`ICONE_FAMILLE`).
- **Quiz de profil** (spec 014) : `src/domaine/quiz-profil.ts`. La réponse la plus prudente décide, ni points ni moyenne ; moins de 3 ans = livret. Ne garder que le profil, jamais les réponses.
- **Jeu** : ni série de jours, ni points, ni rappel.
- **Ma répartition** (spec 012) : des faits et le passé du partage, jamais une note ni un « bon » partage.
- **Offres comparées** : `src/donnees/offres.ts`. Chaque case porte son origine (site officiel, autre site, non trouvé). Revolut refuse la lecture automatique et le site de Deblock ne livre aucun tarif : ne pas les marquer « officiel » sans lecture réelle. À relire tous les trois mois, avec la date `LU` (l’appli prévient au-delà) et `docs/SOURCES.md`.
- **Le risque à côté du gain** : un rendement s’affiche toujours avec la pire baisse.
- **Chiffres** : chaque série a une source, une licence et une date. « Reconstitué », « sans dividendes » et « théorique » restent visibles. Aucun chiffre inventé, y compris dans les leçons.
- **Devises** : dollar, euro et XPF pour chaque placement. Parité fixe : 1 000 XPF = 8,38 €. La devise se choisit dans l’en-tête de chaque écran (`src/app/DeviseEntete.tsx`, spec 017). Un indice n’a pas de prix : montrer ce que valent 100 € placés. Inflation française seulement en euros et en XPF.
- **Comparaisons** : même devise, même départ, dividendes traités de la même façon.
- **Licences** : pas de Yahoo Finance, Stooq, Nasdaq ni Nikkei. La série OCDE (Actions France) est `retenue: true` dans `outils/cours/collecter.ts` : ni téléchargée, ni publiée, masquée par l’appli. Ne lever cette retenue qu’après lecture de la licence. Coin Metrics est en CC BY-NC : ni publicité ni vente. La licence du code ne couvre pas les données.
- **Design** : `perso/design.md`, socle copié sans modification, Inter, marque moutarde (teinte 92). Une couleur fixe par placement, toujours avec son nom ; gain en vert et perte en rouge, toujours avec un signe ou un mot (`src/app/Sens.tsx`, spec 011). Toute nouvelle couleur de placement : contraste d’au moins 3 et écart vérifié pour les daltoniens.
- **Icône** : `docs/identite/boussole.svg` (3b, « Nord et sud »), une seule source.
- **Textes** : vouvoiement, phrases courtes, typographie française, espaces insécables avant `: ; ! ? %` et `€`, ni emoji ni tiret cadratin.
- **Série plus courte que la période** : `Cours.periodePour` ouvre sur la plus longue période remplie. Jamais « 20 ans » par défaut pour le bitcoin, son départ à quelques centimes trompe (spec 008).
- **Cours du jour** (spec 009) : `src/app/direct.ts`. Toujours avec son heure ou sa date. Actions et ETF : seulement par le cadre TradingView (`src/app/ActionsEtf.tsx`), avec son attribution et son retard, sans calcul ; aucune source gratuite n’autorise la rediffusion (Finnhub, Kraken, Coinbase et Pyth écartés, voir `docs/SOURCES.md`).
- **Leçons pratiques** (« Se lancer ») : une règle de droit ou d’impôt a une source officielle lue et une date ; sinon, l’écrire comme une question à poser.
- **Leçons** : règles FALC de la spec 004 ; une page à la fois (`pages` dans `src/ecrans/Lecon.tsx`), les tests d’écran utilisent `entiere: true`. Ne jamais écrire « certifié FALC » sans relecture par des personnes concernées.
- **Graphiques** : courbe pour suivre, chandeliers (bougies) pour le début, la fin, le plus haut et le plus bas. Pas de graphique empilé (refusé). Une bougie calculée sur des moyennes mensuelles le dit ; ne jamais inventer un plus haut ou un plus bas. Chaque graphique a son « Comment lire ce graphique ».
- **Données personnelles** : sur l’appareil seulement. Seuls services appelés depuis l’appareil, à la demande de l’utilisateur : Coin Metrics, gold-api.com et TradingView, sans identifiant, avec un réglage pour couper. Les tests e2e les simulent (`tests/e2e/outils.ts`).
- **Specs** : une fonctionnalité nouvelle = un fichier validé avant le code.
- **Tests muets** : navigateur lancé avec `--mute-audio`.

## Code

- Preact, signaux, TypeScript strict, Vite. Pas de base locale : `localStorage` (`boussole:etat`, `src/domaine/sauvegarde.ts`).
- `src/domaine/` : calculs purs, testés. `src/graphiques/` : SVG écrit ici. `src/donnees/` : textes et leçons. `src/ecrans/` : écrans.
- `npm run cours` écrit `donnees-sources/*.csv` (copie contrôlée de chaque source), puis `public/donnees/*.json`. Une source en panne garde sa dernière copie. Le flux `pages.yml` le fait chaque jour.
- `src/donnees/activites.ts` : devinette, défi et essai de chaque leçon. Une leçon ajoutée sans activité fait échouer les tests.
- Pas d’import de fichier de cours : fait puis retiré à la demande de l’utilisateur (spec 007).
- Les cours sont hors du précache : `src/app/etat.ts` les garde et les rafraîchit sans demander de mise à jour.
- `tests/figes/` : sources figées au 16 décembre 2026 pour les chiffres de contrôle. Ne pas les rafraîchir.
- Avant de pousser : `npm run check` et `npm run test:e2e`. Un push sur `main` publie.

## Maquette

Ouvrir `maquette/index.html`. `cours.js` (vrais cours figés) reste hors du dépôt, car il contient la série OCDE : sans lui, la maquette ne s’affiche pas. Vérifier avec `node maquette/verifier.mjs` (320, 390, 820, 1440 px, clair et sombre, axe-core) ; le script emprunte Playwright à `../fonte`.

La maquette sert de référence visuelle, pas de base de code.
