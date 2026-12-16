# 013 : parcours plus simple, répartition recommandée et icônes

Statut : codée en 0.8.0 le 17 décembre 2026, à la demande de l’utilisateur (« Analyse UX… ajoute une zone recommandée pour la répartition… ajouter des icônes… plus simple et plus ludique »).

## Analyse du parcours (téléphone, 375 px, premier usage)

| Constat mesuré ou observé | Gravité | Réponse |
|---|---|---|
| Conseils : ouverts par une carte au bas d’Apprendre, absents de la barre | forte | Onglet Conseils ; le Lexique passe dans Apprendre, ses mots s’ouvrent déjà dans les leçons |
| Conseils : « partagez » sans jamais dire entre quoi ni combien | forte | Étape 2 : fourchettes par profil et par sorte de placement |
| Conseils : 16 blocs de texte de même poids, 5 écrans de haut | forte | Trois étapes numérotées ; détails repliés ; points à cocher |
| Marchés : 6,4 écrans, trois sujets à la suite | forte | Trois vues : Aujourd’hui, Actions et ETF, Sur plusieurs années |
| Rien ne distingue une action d’une obligation avant d’avoir lu | moyenne | Une icône fixe par sorte de placement, la même partout |
| Leçon : trois questions empilées après 3 écrans de lecture | moyenne | Une question à la fois, puis une fin de leçon visible |
| Apprendre : le bouton « Continuer » est sous la liste | moyenne | Carte « À suivre » en haut |
| Aucune raison de revenir une fois la leçon finie | moyenne | Question du jour, niveaux terminés marqués d’un trophée |

## A. Répartition recommandée (`src/donnees/profils.ts`)
- Trois profils : prudent, équilibré, dynamique. Six lignes : actions ou ETF, obligations et fonds euros, épargne disponible, or et matières premières, crypto, devises.
- Chaque ligne : une fourchette et un exemple. Les exemples font 100 % et restent dans les fourchettes (testé).
- Épargne de secours : étape 1, hors des 100 %. Calcul de 3 à 6 mois de dépenses ; la somme saisie n’est pas enregistrée.
- Crypto : 0 à 2 % au plus, absente des exemples. Devises : 0 %, aucune source lue n’en prévoit.
- Actifs peu risqués : au moins 50, 30 et 20 % selon le profil, seuils de l’arrêté du 1er juillet 2024 (testé).
- Pire baisse passée de chaque exemple, sur la même période de 20 ans. « Essayer ce partage » l’ouvre dans Ma répartition.
- Ce sont des repères de plusieurs sites, sans norme officielle. L’écran le dit et nomme les sources.

## B. Icônes
- Dessins Lucide (ISC), décoratifs, toujours avec leur nom. Une par famille, leçon, niveau, profil et conseil.

## C. Jeu
- Points à cocher dans Conseils, gardés sur l’appareil. Question du jour tirée des leçons débutant et des leçons faites. Trophée par niveau.
- Pas de série de jours à ne pas casser, pas de points, pas de rappel : apprendre à placer ne doit pas devenir un pari.
