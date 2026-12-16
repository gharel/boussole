# 005 : rejouer

Statut : validée avec la maquette le 16 décembre 2026, lot 2, pas commencée.

## Besoin
Ressentir ce qu’un placement aurait fait vivre, pas seulement son résultat.

## Comportement
- **Simulateur** : somme de départ, versement mensuel, date, répartition entre placements (total 100 %), frais annuels, rééquilibrage annuel ou non.
- Résultat : total versé, valeur finale, part des frais, plus gros écart sous le sommet en euros, nombre de mois passés sous le total versé, valeur après inflation.
- Un graphique : la valeur et le total versé, avec « Comment lire ce graphique ». Montants en dollars, en euros ou en XPF ; changer de devise adapte les sommes saisies (100 € ou 10 000 XPF).
- Réglage « Revenir à cette répartition chaque janvier », actif par défaut.
- **En une fois ou chaque mois** : les deux méthodes côte à côte, sur la même somme totale.
- **À l’aveugle** : une période réelle dont le nom et les dates sont cachés. Le cours avance mois par mois ; on garde, on renforce ou on vend. À la fin, Boussole révèle la période et compare avec « ne rien faire ». Ni points ni classement.
- Mention fixe : « Les performances passées ne préjugent pas des performances futures. Calcul avant impôts. »
- Les simulations s’enregistrent sur l’appareil.

## Hors périmètre
- Projection dans le futur, argent réel, ordres de bourse.

## Tests
- Versements, frais et rééquilibrage vérifiés à la main sur 3 mois ; répartition différente de 100 % refusée.
- « À l’aveugle » ne montre aucun indice, même au lecteur d’écran.
