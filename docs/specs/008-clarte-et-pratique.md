# 008 : chiffres clairs, lecture rapide, leçons à pratiquer

Statut : codée en 0.3.0 le 16 décembre 2026. Les 16 points viennent de l’analyse UI, UX et contenu du même jour, validés par l’utilisateur (« oui pour tout »).

## A. Des chiffres qui ne trompent pas
- Bitcoin : dernier prix quotidien connu, avec son jour. La courbe garde les moyennes mensuelles.
- Bitcoin : « 20 ans » en montre 10. « Depuis 2010 » reste au choix, avec un avertissement. L’ajouter dans Comparer sur 20 ans passe la période à 10 ans, et l’écran le dit.
- Comparer : si un sommet dépasse 10 fois le suivant, un bouton propose l’échelle logarithmique.
- Marchés : la petite courbe, dont l’échelle changeait à chaque ligne, est remplacée par une barre commune, « ce qui restait au pire moment ».
- « Épargne sans risque » devient « Épargne au taux de la BCE ».
- Une seule monnaie par phrase, puis « soit … ou … » pour les deux autres.

## B. Voir et comprendre plus vite
- Fiche, Comparer, Rejouer : une phrase de bilan, le graphique, la période dessous. Devise, inflation et échelle sont dans « Affichage », dont le résumé dit les choix.
- « Et si je le garde 1, 5 ou 10 ans ? » : départs perdants, pire résultat et résultat du milieu, pour tous les mois de départ. Toujours avec « une seule période de l’histoire, pas une promesse ».
- Couleurs claires des placements : contraste d’au moins 3 sur blanc, écart suffisant pour les daltoniens. Les légendes ont les mêmes tirets que les courbes.
- « À l’aveugle » a son écran (`#aveugle`), ouvert depuis Apprendre et Rejouer.
- Rejouer sur téléphone : la valeur finale reste visible pendant les réglages. Virgule acceptée.

## C. Des leçons à pratiquer
- Avant la leçon : une devinette, sans effet sur la progression. Le graphique répond quand il le peut.
- Trois réponses par question, dans un ordre tiré au hasard ; la bonne n’est pas la plus longue plus souvent que par hasard (test).
- Quatre leçons font chercher un mois sur la courbe.
- Mots du lexique à toucher dans les leçons et les fiches, une fois par écran.
- Chaque leçon finit par « À vous d’essayer ».
- Niveau « Se lancer » : argent de secours, dettes, durée, frais, questions à poser, Nouvelle-Calédonie. Chaque leçon cite ses sources (`docs/SOURCES.md`).

## Limites
- Vérifié en 0.3.1 : intérêts taxés à 12 % (et non 8 %), Livret A, gains sur titres, dividendes français, PEA. Le PEA est une déduction de deux textes, d’où « sans doute ».
- Non trouvé dans une source officielle : l’ordre entre rembourser et placer, la taxe calédonienne sur un dividende étranger.
- Les règles d’impôt calédoniennes sont datées ; à relire une fois par an, et au 1er février et au 1er août pour le taux du Livret A.

## Retiré
- L’import d’un fichier de cours (spec 007), jugé sans intérêt par l’utilisateur.
