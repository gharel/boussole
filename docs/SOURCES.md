# Sources des cours

Testées le 16 décembre 2026 par de vraies requêtes. Période de référence : novembre 2006 à novembre 2026, 241 mois, sans trou.

## Retenues

| Donnée | Source | Profondeur, pas | Réutilisation |
|---|---|---|---|
| Actions États-Unis (S&P 500), dividendes, prix | Robert Shiller, par `datasets/s-and-p-500` | 1871, mensuel (moyenne) | PDDL posée par le mainteneur ; pas de licence explicite à l’origine. Dividendes connus jusqu’à septembre 2026 |
| Actions France, Allemagne, Royaume-Uni, Japon | OCDE, indices de cours | 2006 au moins, mensuel | **Non confirmée : série retenue, ni téléchargée ni publiée.** Vérifié le 16 décembre 2026 : l’OCDE permet la réutilisation, sauf droits de tiers que l’utilisateur doit vérifier. Or la fiche de la série ne nomme pas l’indice d’origine, sans doute celui d’une bourse. À garder masquée. Sans dividendes ; ce n’est ni le CAC 40 ni le DAX |
| Or | Banque mondiale, Pink Sheet (`datasets/gold-prices`) | mensuel depuis 1960 | CC BY 4.0 sauf mention contraire, d’après des résultats de recherche (page des conditions non ouverte) |
| Taux d’État français à 10 ans | BCE, série IRS | 1986, mensuel | libre avec citation, d’après des résultats de recherche (page des conditions non ouverte) |
| Taux américain à 10 ans | FRED, DGS10 | 1962, quotidien | domaine public, citation demandée. Sert à l’obligation américaine reconstituée |
| Taux de dépôt de la BCE | BCE, série FM | 1999, quotidien | comme ci-dessus |
| Euro / dollar | BCE, série EXR | quotidien, testé depuis 2005 | comme ci-dessus |
| Inflation France | BCE, jeu `HICP` (l’ancien `ICP` s’arrête en décembre 2025) | 2006 au moins, mensuel | comme ci-dessus |
| Argent (métal) | Banque mondiale, Pink Sheet, classeur lu directement (`outils/cours/classeur.ts`) ; le jeu GitHub `silver-prices` est figé | mensuel depuis 1960 | CC BY 4.0 par défaut, sans licence propre à l’argent |
| Bitcoin, ether, polkadot | Coin Metrics, API communautaire | 18 juillet 2010, 8 août 2015, 20 août 2020, quotidien | CC BY-NC 4.0 : appli gratuite, sans publicité |

Le CSV GitHub de Coin Metrics s’arrête en mai 2026 : utiliser l’API.

## Cours du jour, demandés par l’appareil (spec 009)

| Donnée | Source | Pas | Conditions lues le 16 décembre 2026 |
|---|---|---|---|
| Bitcoin, ether, polkadot, euro en dollars | Coin Metrics, `ReferenceRateUSD` | minute | CC BY-NC 4.0, comme ci-dessus |
| Or, argent | [gold-api.com](https://gold-api.com/terms) | environ 30 secondes | usage sur un site permis, même commercial ; appel depuis le navigateur permis ; sans clé ; 6 requêtes par seconde |

## Écartées

| Source | Raison |
|---|---|
| Yahoo Finance | requête refusée (429) |
| Finnhub (actions américaines) | partage des données interdit sans accord écrit |
| Kraken | aucune autorisation d’affichage trouvée, conditions générales restrictives |
| Coinbase | conditions illisibles par nos outils (403) |
| Pyth (actions, ETF) | [clé obligatoire depuis le 26 août 2026](https://docs.pyth.network/pro/pyth-core-upgrade), interdite dans une page web |
| Indice CAC 40 dans un widget TradingView | refusé hors de TradingView : ETF Amundi CAC 40 à la place |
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

## Leçons « Se lancer » (pages lues le 16 décembre 2026)

| Fait | Source |
|---|---|
| 3 à 6 mois de dépenses courantes, « repère souvent cité » | [Les clés de la banque](https://www.lesclesdelabanque.com/particulier/comment-mettre-argent-de-cote/) |
| Actions : « au moins 10 ans » | [AMF, horizon de placement](https://www.amf-france.org/fr/espace-epargnants/savoir-bien-investir/cadrer-son-projet/fixer-son-horizon-de-placement) |
| Frais d’entrée, de gestion, de sortie ; DIC, absent pour une action seule | [AMF, frais](https://www.amf-france.org/fr/espace-epargnants/les-frais-des-placements-financiers-0), [AMF, DIC](https://www.amf-france.org/fr/espace-epargnants/actualites-mises-en-garde/le-document-dinformations-cles-dic-est-desormais-generalise-tous-les-placements-collectifs) |
| Autorisation à vérifier, liste noire incomplète, usurpations | [AMF, vérifications](https://www.amf-france.org/fr/espace-epargnants/proteger-son-epargne/faire-les-verifications) |
| La DSF gère la plupart des impôts calédoniens | [DSF, missions](https://dsf.gouv.nc/la-dsf-propos/missions-et-services) |
| Dividendes de sociétés calédoniennes : 20 % au total (IRVM 11,5 %, centimes et CCS) | [DSF, IRVM](https://dsf.gouv.nc/impots/limpot-sur-le-revenu-des-valeurs-mobilieres-irvm) |
| Intérêts des dépôts : 12 % au total (IRCDC 8 % et CCS 4 %). La page de la DSF ne cite que les 8 % | [DSF, IRCDC](https://dsf.gouv.nc/impots/impot-sur-le-revenu-des-creances-depots-et-cautionnements-ircdc), [IGF, rapport de septembre 2026](https://www.igf.gouv.fr/files/igf/files/contributed/Rapports%20de%20mission/2026/2026-E-047_Rapport-Caledonie.pdf), tableau 4 |
| Exonérés : Livret A, foyers aux revenus inférieurs à 1 200 000 F par an (article 555) | Même rapport, annexe, tableau 7 |
| Livret A : 1,70 % du 1er août 2026 au 31 janvier 2027 | [Société Générale Calédonienne](https://societegenerale.nc/fr/particuliers/epargner/livrets-depargne/livret/), arrêté du 28 juillet 2026 (NOR ECOT2619969A) |
| Gains sur la vente de titres par un particulier : non imposés ; la mission propose de les taxer | Même rapport de l’IGF |
| Dividende français versé à un Calédonien : retenue en France de 15 % au plus | [BOFiP, convention France et Nouvelle-Calédonie](https://bofip.impots.gouv.fr/bofip/1771-PGP.html), § 150 |
| PEA : domicile fiscal en France, sous réserve des conventions. La convention sépare les résidents de France et de Nouvelle-Calédonie : « sans doute » pas de PEA, **déduction de ces deux textes**, aucun ne l’écrit tel quel | [BOFiP, PEA](https://bofip.impots.gouv.fr/bofip/1415-PGP.html), même convention |

## Conseils (pages lues le 16 décembre 2026)

Les liens sont dans `src/donnees/conseils.ts`. Faits relevés : « au moins une dizaine d’actions de différents secteurs », « une trentaine de titres au moins » pour un fonds (AMF, page de 2016) ; actions « au moins 10 ans » (AMF) ; garantie de 100 000 € par client et par banque pour les dépôts, 70 000 € pour les titres (FGDR) ; cryptos non couvertes par le FGDR (AMF).

Non trouvé, donc non écrit : part de crypto conseillée, rythme de rééquilibrage, fiche publique sur les robo-advisors. Sans source officielle, texte explicatif de Boussole : doublons entre fonds, évolution du partage dans le temps.

## Offres gratuites (pages lues le 16 décembre 2026)

Les liens sont dans `src/donnees/offres.ts`.

| Offre | Lecture | Contradictions relevées |
|---|---|---|
| Bitstack | site et aide officiels | Carte : 9,99 € et livraison, ou 14,97 € livrée. Envoi gratuit dès 10 000 ou 50 000 satoshis : le seuil le plus prudent est affiché. Paliers par achat ou par volume sur 30 jours |
| Deblock | site officiel sans tarif lisible ; deux fiches rémunérées | Change gratuit jusqu’à 500 ou 1 000 € par mois, rendement du compte gratuit : non affichés |
| N26 | site officiel | Ordre à 0,90 €, mais « aucun frais de transaction » sur la page du PEA |
| Revolut | site officiel refusé (403) ; quatre sites indépendants | Ordre gratuit mensuel : 1 selon MoneyVox, 0 selon cinq autres. Robo-advisor : minimum de 10 ou 100 €. Cryptos : 1,49 %, ou 1,5 et 2,5 % |

## Répartition recommandée (pages lues le 17 décembre 2026)

Aucune norme officielle. Les guides ne s’accordent pas ; plusieurs vendent des placements. Boussole en tire des fourchettes arrondies (`src/donnees/profils.ts`).

| Source | Prudent | Équilibré | Dynamique |
|---|---|---|---|
| Arrêté du 1er juillet 2024, part peu risquée minimale (horizon de plus de 10 ans) | 50 % (30) | 30 % (20) | 20 % (10) |
| finref.fr, actions | 0 à 20 % | 30 à 60 % | 60 à 100 % |
| finref.fr, obligations et fonds euros | 60 à 80 % | 30 à 50 % | 0 à 20 % |
| finref.fr, liquidités | 10 à 30 % | 5 à 10 % | 0 à 5 % |
| signal-alpha.fr, actions (tableau lu par résumé) | 10 % | 35 % | 60 % |
| l-investisseur-long-terme.fr, actions | 10 % | 30 % | 50 % |
| conseilinvestissement.fr, actions | 20 % | 45 % | 65 % |

- Or : 5 à 10 % chez signal-alpha.fr et conseilinvestissement.fr. Devises : aucune part dans les sources lues.
- Bitcoin : BlackRock, 1 à 2 %, plafond de 2 % (texte destiné aux professionnels, gérant d’un fonds bitcoin). D’autres maisons vont jusqu’à 4 ou 5 % ; Boussole garde la limite la plus basse.
- Arrêté : Légifrance refuse la lecture automatique. Texte lu sur veilleenvers.marielavie.com, seuils identiques dans la lettre de Hogan Lovells du 20 septembre 2024.
- Icônes : Lucide 0.460, licence ISC.
