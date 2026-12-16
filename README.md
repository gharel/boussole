# Boussole

Comprendre les placements (actions, obligations, or, bitcoin, épargne) avec 20 ans de vrais cours. Application web gratuite, en français, installable, sans compte.

**https://gharel.github.io/boussole/**

- **Apprendre** : 18 leçons courtes, en trois niveaux, écrites pour être faciles à lire et à comprendre.
- **Marchés** : courbes et chandeliers, prix en dollar, en euro et en franc Pacifique.
- **Comparer** : de 2 à 4 placements au même départ, avec leurs baisses.
- **Rejouer** : une somme et des versements placés dans le passé, ou une période à l’aveugle.
- **Votre fichier** : un placement de votre choix, importé d’un CSV et gardé sur l’appareil.
- **Lexique** : 60 mots, en deux phrases au plus.

Boussole explique les placements et n’en conseille aucun. Les performances passées ne préjugent pas des performances futures.

## Développer

Node 24.

| Commande | Effet |
|---|---|
| `npm install` | installe les dépendances |
| `npm run dev` | lance l’application |
| `npm run check` | types, règles de code, tests unitaires |
| `npm run test:e2e` | construit puis teste dans Chromium et WebKit |
| `npm run cours` | télécharge et contrôle les cours |

## Licences

Le code est sous licence MIT. **Les données gardent la licence de leur source** : voir [docs/SOURCES.md](docs/SOURCES.md). Celles du bitcoin (Coin Metrics, CC BY-NC 4.0) interdisent l’usage commercial.
