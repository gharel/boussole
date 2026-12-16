# 005 : rejouer

Statut : validée avec la maquette le 16 décembre 2026, codée en 0.2.0.

## Besoin
Ressentir ce qu’un placement aurait fait vivre, pas seulement son résultat.

## Comportement
- **Simulateur** : somme de départ, versement mensuel, date, répartition entre placements (total 100 %), frais annuels, rééquilibrage annuel ou non.
- Résultat : total versé, valeur finale, part des frais, plus gros écart sous le sommet en euros, nombre de mois passés sous le total versé, valeur après inflation.
- Un graphique : la valeur et le total versé, avec « Comment lire ce graphique ». Montants en dollars, en euros ou en XPF ; changer de devise adapte les sommes saisies (100 € ou 10 000 XPF).
- Réglage « Revenir à cette répartition chaque janvier », actif par défaut.
- **En une fois ou chaque mois** : les deux méthodes côte à côte, sur la même somme totale.
- **À l’aveugle** : une période réelle dont le nom et les dates sont cachés. Le cours avance de 3 mois en 3 mois, comme dans la maquette ; on garde, on ajoute 100 € ou on vend, puis on peut racheter. À la fin, Boussole révèle la période et compare avec « ne rien faire », argent non ajouté compris. L’épargne sans risque et le fichier importé ne sont jamais tirés. Ni points ni classement.
- Mention fixe : « Les performances passées ne préjugent pas des performances futures. Calcul avant impôts. »
- Les simulations s’enregistrent sur l’appareil, 20 au plus.
- Ordre du calcul, chaque mois : cours, frais, répartition (en janvier), versement.

## Hors périmètre
- Projection dans le futur, argent réel, ordres de bourse.

## Tests
- Versements, frais et rééquilibrage vérifiés à la main sur 3 mois ; répartition différente de 100 % refusée.
- « À l’aveugle » ne montre aucun indice, même au lecteur d’écran.
