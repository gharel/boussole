# 003 : comparer

Statut : validée et codée le 16 décembre 2026 (0.1.0).

## Besoin
Voir plusieurs placements ensemble, à armes égales.

## Comportement
- De 2 à 4 séries, ramenées à 100 € à la même date. Le départ ne peut pas précéder la plus récente des séries.
- Deux vues : **Valeur** (courbes) et **Baisses** (distance au dernier sommet), en dollars, en euros ou en XPF. Pas de chandeliers ici : plusieurs placements se cacheraient.
- Sous chaque graphique, « Comment lire ce graphique » : 3 à 5 phrases simples, propres à la vue affichée.
- Tableau : valeur finale, rendement par an, pire baisse, durée de retour. Ordre de sélection, jamais un classement.
- Avertissement si l’on compare une série avec dividendes à une série sans. Les actions américaines basculent alors d’elles-mêmes sans dividendes, et l’écran le dit.
- **Et si j’étais parti plus tard ?** : le même calcul pour tous les départs possibles, avec le meilleur, le médian et le pire.
- Chaque série a une couleur, un nom au bout de sa courbe et un trait distinct.
- La comparaison tient dans l’adresse, donc se partage.

## Hors périmètre
- Corrélations et optimisation de portefeuille.

## Tests
- Alignement des dates, départs glissants, mélange avec et sans dividendes, adresse invalide.
