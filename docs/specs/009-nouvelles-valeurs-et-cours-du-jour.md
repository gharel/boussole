# 009 : nouvelles valeurs et cours du jour

Statut : parties A et B codées en 0.4.0 le 16 décembre 2026, à la demande de l’utilisateur. Partie C codée en 0.6.0 le même jour.

## A. Nouvelles valeurs, avec leur passé
- Ether (2015), polkadot (2020), argent (métal), obligation d’État américaine à 10 ans, dollar, euro.
- Une série courte ouvre sur la plus longue période qu’elle remplit. « Depuis 2015 » ou « Depuis 2020 » reste au choix.
- Le dollar se lit en euros ou en XPF, l’euro en dollars : dans sa propre monnaie, sa courbe serait plate. Comparer garde la même monnaie pour tous.
- Rejouer : les nouvelles valeurs sont repliées dans « Autres placements ».
- Argent : classeur de la Banque mondiale lu directement, car le jeu de données GitHub est figé.

## B. Cours du jour
- Marchés s’ouvre sur « Aujourd’hui » : bitcoin, ether, polkadot, or, argent, euro et dollar, puis le dernier taux des deux obligations.
- Rafraîchi à l’ouverture, au rechargement, toutes les 5 minutes et au retour sur l’appli. Rien n’est demandé quand l’appli est cachée. Bouton « Actualiser ».
- Chaque prix porte son heure. Variation sur 24 heures pour les cryptos et les devises ; aucune pour l’or et l’argent, la source n’en donne pas.
- Sans réponse : dernier prix quotidien ou moyenne du mois, avec sa date.
- L’appareil appelle Coin Metrics et gold-api.com, sans identifiant. Réglage pour couper : « Cours du jour en direct ».
- Les taux d’État sont publiés une fois par jour (États-Unis) ou par mois (France) : aucun direct possible.

## C. Actions et ETF (Alphabet, Apple, Meta, Amazon, Microsoft, Nvidia, S&P 500, Nasdaq 100, CAC 40)
- Aucune source gratuite n’autorise à rediffuser ces cours (Finnhub l’interdit, Yahoo et Nasdaq aussi). Voie retenue : le widget officiel TradingView, avec son attribution.
- Limites : cours différés, pas de calcul possible (ni Comparer, ni Rejouer), adresse IP et page vues par TradingView.
- Essai du 16 décembre 2026 : les six actions, SPY, QQQ et l’ETF Amundi CAC 40 (`EURONEXT:CAC`) s’affichent à 320 px. L’indice `TVC:CAC40` est refusé hors de TradingView.
- Un seul cadre, `market-overview`, avec courbe et périodes (`src/app/ActionsEtf.tsx`). Le réglage « Cours du jour en direct » le coupe aussi. Les tests le simulent.
- Pyth écarté : clé obligatoire depuis le 26 août 2026, à ne pas mettre dans une page web.
