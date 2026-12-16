# Sources des cours

Testées le 16 décembre 2026 par de vraies requêtes. Période de référence : novembre 2006 à novembre 2026, 241 mois, sans trou.

## Retenues

| Donnée | Source | Profondeur, pas | Réutilisation |
|---|---|---|---|
| Actions États-Unis (S&P 500), dividendes, prix | Robert Shiller, par `datasets/s-and-p-500` | 1871, mensuel (moyenne) | PDDL posée par le mainteneur ; pas de licence explicite à l’origine. Dividendes connus jusqu’à septembre 2026 |
| Actions France, Allemagne, Royaume-Uni, Japon | OCDE, indices de cours | 2006 au moins, mensuel | **Non confirmée : série retenue, ni téléchargée ni publiée.** Conditions illisibles (erreur 403), FRED indique « citation required ». Sans dividendes ; ce n’est ni le CAC 40 ni le DAX |
| Or | Banque mondiale, Pink Sheet (`datasets/gold-prices`) | mensuel depuis 1960 | CC BY 4.0 sauf mention contraire, d’après des résultats de recherche (page des conditions non ouverte) |
| Taux d’État français à 10 ans | BCE, série IRS | 1986, mensuel | libre avec citation, d’après des résultats de recherche (page des conditions non ouverte) |
| Taux américain à 10 ans | FRED, DGS10 | 1962, quotidien | domaine public |
| Taux de dépôt de la BCE | BCE, série FM | 1999, quotidien | comme ci-dessus |
| Euro / dollar | BCE, série EXR | quotidien, testé depuis 2005 | comme ci-dessus |
| Inflation France | BCE, jeu `HICP` (l’ancien `ICP` s’arrête en décembre 2025) | 2006 au moins, mensuel | comme ci-dessus |
| Bitcoin, ether | Coin Metrics, API communautaire | bitcoin : 18 juillet 2010, quotidien | CC BY-NC 4.0 : appli gratuite, sans publicité |

Le CSV GitHub de Coin Metrics s’arrête en mai 2026 : utiliser l’API.

## Écartées

| Source | Raison |
|---|---|
| Yahoo Finance | requête refusée (429) |
| Stooq | contrôle anti-robot |
| S&P 500 sur FRED | 10 ans seulement |
| Nasdaq Composite, Nikkei 225 | accord préalable exigé pour rediffuser |

## Chiffres de contrôle

10 000 € placés en novembre 2006, valeur en novembre 2026. Moyennes mensuelles, avant frais et impôts. Reproduits à 0,1 % près par `tests/domaine/cours.test.ts`, sauf la série France, retenue.

| Série | Valeur | Par an | Pire baisse |
|---|---|---|---|
| Actions États-Unis, dividendes réinvestis | 89 633 € | 11,59 % | −46,4 % (juin 2007 à mars 2009) |
| Actions États-Unis, sans dividendes | 61 964 € | 9,55 % | −48,6 % |
| Actions France, sans dividendes | 15 767 € | 2,30 % | −55,4 % (mai 2007 à mars 2009) |
| Or | 70 841 € | 10,28 % | −34,3 % (septembre 2012 à décembre 2013) |
| Obligation d’État française à 10 ans, reconstituée | 13 921 € | 1,67 % | −28,1 % (août 2019 à octobre 2026) |
| Inflation France (somme pour garder le même pouvoir d’achat) | 14 529 € | 1,89 % | |

Les deux derniers dividendes américains manquants reprennent la dernière valeur connue.
