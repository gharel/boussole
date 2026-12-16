# 007 : importer un fichier de cours

Statut : **retirée en 0.3.0**, jugée sans intérêt par l’utilisateur. Codée en 0.2.0 le 16 décembre 2026. Écrite en même temps que le code, l’utilisateur ayant demandé de faire tous les lots.

## Besoin
Suivre et comparer un placement absent de Boussole, par exemple un ETF précis ou une action, faute de source libre à publier.

## Comportement
- Réglages, « Votre fichier de cours » : un fichier CSV, une date et un prix par ligne, 5 Mo au plus.
- Séparateur virgule, point-virgule ou tabulation. Dates AAAA-MM-JJ, AAAA-MM, JJ/MM/AAAA, MM/JJ/AAAA ou MM/AAAA ; un ordre impossible à deviner est lu jour, mois, année, et l’écran le dit. Nombres français ou anglais.
- Avant l’ajout : nom, colonne du prix, monnaie, puis période et premiers et derniers prix lus, pour vérifier.
- Moyenne de chaque mois terminé, depuis janvier 2006. Refus expliqué : mois manquant, prix nul ou négatif, moins de 13 mois.
- Le placement apparaît dans Marchés, sa fiche, Comparer et Rejouer, avec « non vérifié ». Un seul fichier à la fois.
- Le fichier reste sur l’appareil. Il est compris dans l’export et l’effacement. Un lien de comparaison ne le partage pas.

## Hors périmètre
- Plusieurs fichiers, récupération automatique, portefeuille réel.

## Tests
- Formats français et anglais, sans en-tête, ordre inversé, dates ambiguës, chaque refus, conversion ; ajout, fiche, comparaison et retrait dans le navigateur.
