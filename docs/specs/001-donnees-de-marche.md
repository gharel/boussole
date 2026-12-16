# 001 : données de marché

Statut : validée et codée le 16 décembre 2026 (0.1.0).

## Besoin
Disposer de 20 ans de cours fiables, gratuits et à jour, sans serveur.

## Comportement
- Une action GitHub récupère chaque jour les sources de `../SOURCES.md`, les contrôle, puis publie `mensuel.json` (toutes les séries, en euros) et `bitcoin-jours.json`. Noms, sources et licences sont dans le code (`src/donnees/`).
- Les séries mensuelles sont des moyennes du mois. Les séries quotidiennes gardent le jour pour leur fiche et sont ramenées au mois pour toute comparaison.
- Contrôles : dates croissantes, aucun trou, aucune valeur nulle ou négative pour un prix (un taux peut être négatif), variation anormale signalée. Une série en échec garde sa dernière version valide, avec sa date.
- Conversion en euros : cours en dollars divisé par le taux euro / dollar moyen du mois.
- Après inflation : valeur divisée par l’indice des prix français, en euros du dernier mois connu.
- Obligations : la BCE publie un taux, pas un cours. Boussole reconstitue la valeur d’une obligation à 10 ans renouvelée chaque mois (coupon et variation de prix) et affiche « reconstitué à partir du taux ».
- Épargne sans risque : approchée par le taux de dépôt de la BCE, nommé ainsi ; ce n’est pas le Livret A.
- ETF : calculé comme « indice moins frais annuels », affiché « ETF théorique ». Aucun fonds réel n’est nommé.

## Hors périmètre
- Cours en temps réel, actions individuelles, indice mondial : pas de source libre retenue.

## Tests
- Les chiffres de contrôle de `../SOURCES.md`, à 0,1 % près, sur des fichiers figés.
- Taux nul ou négatif, mois manquant, source en panne, dividende pas encore publié.
