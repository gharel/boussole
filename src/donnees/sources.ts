import type { CleSerie } from '../domaine/types.ts';

/** Écran « Sources et méthode ». Détails et licences : docs/SOURCES.md. */
export const SOURCES: { cle: CleSerie; donnee: string; source: string; url: string; licence: string }[] = [
  { cle: 'us', donnee: 'Actions États-Unis et dividendes', source: 'Robert Shiller, par le jeu de données s-and-p-500', url: 'https://github.com/datasets/s-and-p-500', licence: 'Domaine public (PDDL), posé par le mainteneur du jeu de données.' },
  { cle: 'fr', donnee: 'Actions France', source: 'OCDE, indice des cours', url: 'https://data-explorer.oecd.org', licence: 'Réutilisation avec citation de l’OCDE.' },
  { cle: 'ob', donnee: 'Taux de l’État français à 10 ans', source: 'Banque centrale européenne', url: 'https://data.ecb.europa.eu', licence: 'Source : statistiques de la BCE. Réutilisation libre avec citation.' },
  { cle: 'or', donnee: 'Prix de l’or', source: 'Banque mondiale, Pink Sheet, par le jeu de données gold-prices', url: 'https://github.com/datasets/gold-prices', licence: 'CC BY 4.0.' },
  { cle: 'btc', donnee: 'Prix du bitcoin', source: 'Coin Metrics, données communautaires', url: 'https://coinmetrics.io/community-network-data/', licence: 'CC BY-NC 4.0 : usage non commercial.' },
  { cle: 'ep', donnee: 'Taux de dépôt', source: 'Banque centrale européenne', url: 'https://data.ecb.europa.eu', licence: 'Source : statistiques de la BCE. Réutilisation libre avec citation.' },
  { cle: 'prix', donnee: 'Prix en France (inflation)', source: 'Banque centrale européenne, indice harmonisé', url: 'https://data.ecb.europa.eu', licence: 'Source : statistiques de la BCE. Réutilisation libre avec citation.' },
  { cle: 'fx', donnee: 'Dollars pour 1 euro', source: 'Banque centrale européenne', url: 'https://data.ecb.europa.eu', licence: 'Source : statistiques de la BCE. Réutilisation libre avec citation.' },
];
