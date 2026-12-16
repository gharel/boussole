# 002 : marchés et fiches

Statut : validée et codée le 16 décembre 2026 (0.1.0).

## Besoin
Suivre chaque placement sur 20 ans et comprendre ce qu’on regarde.

## Comportement
- **Liste** par famille : actions, obligations, or, crypto, épargne sans risque. Chaque ligne : nom, petite courbe, variation sur la période, pire baisse, date du dernier cours.
- **Périodes** : 1, 5, 10 ou 20 ans. Une série plus courte (bitcoin) le dit et ne prolonge pas sa courbe.
- **Fiche** : courbe, lecture au doigt, à la souris et au clavier, puis quatre mesures : rendement par an, pire baisse, temps pour retrouver le sommet, pire année civile.
- **Réglages** : dollar, euro ou XPF ; avant ou après inflation, échelle normale ou logarithmique (expliquée en une phrase).
- **Repères** datés et sourcés : 2008, 2020, 2022. Un repère situe l’époque ; il n’affirme pas de cause sans source.
- **Comprendre** : ce que c’est, d’où vient le gain, ce qui peut mal tourner, les frais, la leçon liée.
- **Prix en dollars, en euros et en XPF**, affichés ensemble pour chaque placement, dans la liste et en tête de fiche. Or et bitcoin : prix d’une once (et du gramme) et d’un bitcoin. Indices, obligations et épargne n’ont pas de prix : la fiche montre ce que valent 100 € placés au début de la période.
- Le choix de la devise change aussi le graphique, le rendement et la pire baisse. XPF : parité fixe, 1 000 XPF = 8,38 €. Dollar : taux de la BCE. « Après inflation » disparaît en dollars, car l’inflation suivie est celle de la France.
- **Courbe ou Chandeliers** sur chaque fiche. Une bougie par an sur 20 ans, par trimestre sur 10 ans et 5 ans. Sur 1 an : par semaine pour le bitcoin, par trimestre pour les autres.
- Vert : hausse. Rouge : baisse. Les mots « Hausse » et « Baisse » figurent dans la bulle, avec le début, la fin, le plus haut et le plus bas.
- Le début d’une bougie est la fin de la précédente. Bitcoin : cours quotidiens. Autres placements : moyennes mensuelles, donc sans les pics d’une seule journée ; l’écran le dit. Des bougies par jour demandent une source quotidienne dont la licence permet la publication : aucune trouvée pour les indices boursiers.
- Sous chaque graphique : « Comment lire ce graphique » et le tableau des valeurs.

## Hors périmètre
- Alertes de prix, portefeuille réel, analyse technique.

## Tests
- Mesures sur séries construites à la main ; sommet jamais retrouvé (« pas encore »).
- Courbe à 320 px et au clavier ; axe-core en clair et en sombre.
