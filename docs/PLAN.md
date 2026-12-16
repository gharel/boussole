# Boussole : plan (validé le 16 décembre 2026)

Application web installable, en français et gratuite, pour comprendre les placements (actions, ETF, obligations, or, crypto, épargne sans risque) en rejouant ce qu’ils ont fait depuis 20 ans.

## 1. Pour qui, pour quoi

- **Qui** : une personne qui débute, qui a peut-être un livret, et qui entend parler d’ETF, d’or ou de bitcoin sans savoir les comparer.
- **Le besoin** : comprendre une notion, la voir sur de vrais cours, puis mesurer ce qu’elle aurait vécu, baisses comprises.
- **L’angle** : le rendement n’est jamais montré sans la pire baisse et la durée pour s’en remettre. Aucun outil trouvé ne réunit leçons, vrais cours de toutes les familles et scénarios rejoués, en français et sans rien vendre (`BENCHMARK.md`).

## 2. Identité

| Élément | Proposition |
|---|---|
| Nom | **Boussole**, choisi par l’utilisateur le 16 décembre 2026 : s’orienter parmi les placements, sans qu’on décide à sa place |
| Noms écartés | Recul, Corbeille, Pécule ; Palier et Magot (applis du même nom) |
| Icône | **3b, « Nord et sud »**, validée le 16 décembre 2026 : une pile de pièces dont celle du dessus est une boussole, aiguille à pointe nord pleine et pointe sud évidée (`identite/boussole.svg`). Pistes écartées dans `identite/pistes-*` |
| Marque | moutarde, teinte 92 : `oklch(0.5 0.102 92)` (#786101), sombre `oklch(0.8 0.14 92)` (#deba42). Écart à la règle des 25° : 17° de Verdict, 28° de Clean |
| Dossier, dépôt, adresse | `www/boussole`, `gharel/boussole`, gharel.github.io/boussole |

Recherche de nom : App Store français seulement. Des applis de navigation s’appellent « Boussole » et une appli d’éducation « Boussole Politique » ; aucune trouvée en finance. Pas de recherche de marque déposée.

## 3. Principes

1. **Apprendre, pas conseiller.** Aucune recommandation d’achat, aucun classement de placements, aucun lien affilié, aucune prévision.
2. **Le risque à côté du gain**, toujours, à taille égale.
3. **Tout chiffre a une source et une date.** Une série reconstituée ou sans dividendes le dit à côté de son nom.
4. **En euros et après inflation**, au choix, avec le taux de change du mois.
5. **Facile à lire et à comprendre** (FALC) : phrases courtes, mots courants, chaque graphique expliqué.
6. **Local d’abord** : aucun compte, progression sur l’appareil, cours lisibles hors ligne.

## 4. Écrans

Cinq onglets : **Apprendre** (leçons), **Marchés** (courbes et fiches), **Comparer**, **Rejouer** (simulateur), **Lexique**. Réglages dans l’en-tête, avec le lien « gh. ».

## 5. Lots

| Lot | Contenu | Specs |
|---|---|---|
| 1 | Données, Marchés, Comparer (courbes et baisses), chandeliers, dollar, euro et XPF, 12 leçons, Lexique, PWA | 001, 002, 003, 004 (débutant et intermédiaire), 006 |
| 2 | Rejouer, « À l’aveugle », 6 leçons | 005, 004 (avancé) |
| 3 | Import d’un fichier de cours (retiré), puis clarté et leçons pratiques | 007, 008 |

## 6. Technique

Même pile que Fonte : Preact, TypeScript, Vite, PWA, Vitest, Playwright. Socle `perso/socle/socle-shadcn.css`, module `maj.ts`, Inter. Pas de Dexie : réglages et leçons faites tiennent dans `localStorage`. Courbes en SVG écrites dans le projet. Une action GitHub quotidienne récupère les cours et publie des fichiers JSON : pas de serveur ni de clé.

## 7. Décisions

Les trois lots sont codés (0.2.0), à la demande de l’utilisateur.

Maquette et specs validées le 16 décembre 2026. Pas d’actions individuelles (Apple, LVMH…), faute de source libre et redistribuable. Reste ouvert : la licence de l’OCDE, pour afficher les actions françaises.
