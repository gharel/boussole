import type { ClePlacement } from '../domaine/types.ts';

export interface Placement {
  nom: string;
  /** Ce que la série compte, et ce qu’elle ne compte pas. */
  serie: string;
  famille: 'Actions' | 'Obligations' | 'Or' | 'Crypto' | 'Épargne' | 'Votre fichier';
  tirets?: string;
  lecon: string;
  /** Unité vendue, pour les placements qui ont un vrai prix. */
  unite?: string;
  quoi: string;
  gain: string;
  risque: string;
  frais: string;
}

export const PLACEMENT: Record<ClePlacement, Placement> = {
  us: {
    nom: 'Actions États-Unis',
    serie: 'S&P 500, dividendes réinvestis',
    famille: 'Actions',
    lecon: 'action',
    quoi: 'Une part des 500 plus grandes entreprises cotées aux États-Unis.',
    gain: 'Des bénéfices des entreprises : hausse du cours et dividendes.',
    risque: 'Une baisse de près de moitié est arrivée entre 2007 et 2009. Le dollar ajoute son propre mouvement.',
    frais: 'Un fonds prend des frais chaque année. Le courtier peut aussi prendre des frais à l’achat. Aucun n’est compté ici.',
  },
  fr: {
    nom: 'Actions France',
    serie: 'Indice OCDE, sans dividendes',
    famille: 'Actions',
    tirets: '7 3',
    lecon: 'action',
    quoi: 'Les actions françaises, suivies par un indice de l’OCDE. Ce n’est pas le CAC 40.',
    gain: 'De la hausse des cours. Les dividendes ne sont pas comptés ici : le gain réel est plus élevé.',
    risque: 'Un seul pays, donc peu de diversification.',
    frais: 'Un fonds prend des frais chaque année. Le courtier peut aussi prendre des frais à l’achat. Aucun n’est compté ici.',
  },
  ob: {
    nom: 'Obligation d’État France',
    serie: '10 ans, reconstituée à partir du taux',
    famille: 'Obligations',
    tirets: '10 4',
    lecon: 'obligation',
    quoi: 'Un prêt à l’État français sur 10 ans, renouvelé chaque mois. Boussole calcule sa valeur à partir du taux publié.',
    gain: 'Des intérêts versés et de la variation de prix.',
    risque: 'Son prix baisse quand les taux montent.',
    frais: 'Les frais du fonds ou du courtier ne sont pas comptés ici.',
  },
  or: {
    nom: 'Or',
    serie: 'Prix d’une once, soit 31,1 grammes',
    famille: 'Or',
    tirets: '2 3',
    lecon: 'or',
    unite: '1 once d’or',
    quoi: 'Un métal rare, coté en dollars dans le monde entier.',
    gain: 'Seulement de la hausse du prix : l’or ne verse ni intérêt ni dividende.',
    risque: 'Il peut baisser longtemps, comme entre 2012 et 2013.',
    frais: 'Les pièces et les lingots coûtent plus cher que le cours. Il faut aussi les garder en sécurité.',
  },
  btc: {
    nom: 'Bitcoin',
    serie: 'Cours depuis juillet 2010',
    famille: 'Crypto',
    lecon: 'crypto',
    unite: '1 bitcoin',
    quoi: 'Une monnaie numérique sans État ni entreprise derrière elle.',
    gain: 'Seulement de la hausse du prix : aucun revenu.',
    risque: 'En 2011, il a perdu plus de 80 % en cinq mois. Une perte totale reste possible.',
    frais: 'Les plateformes prennent des frais à l’achat et à la vente.',
  },
  ep: {
    nom: 'Épargne sans risque',
    serie: 'Taux de dépôt de la BCE',
    famille: 'Épargne',
    tirets: '4 3',
    lecon: 'inflation',
    quoi: 'Un repère : l’argent placé au taux de dépôt de la BCE. Ce n’est pas le Livret A.',
    gain: 'Des intérêts.',
    risque: 'L’inflation peut dépasser les intérêts : on perd alors du pouvoir d’achat. Entre 2014 et 2022, ce taux était même négatif.',
    frais: 'Aucun frais compté.',
  },
  // Le nom est remplacé par celui du fichier (src/app/etat.ts).
  me: {
    nom: 'Mon fichier',
    serie: 'Cours importés par vous, non vérifiés',
    famille: 'Votre fichier',
    tirets: '12 3 3 3',
    lecon: 'etf',
    unite: '1 part',
    quoi: 'Les prix viennent de votre fichier. Boussole ne les a pas vérifiés.',
    gain: 'De la hausse du prix. Les dividendes comptent seulement si votre fichier les contient.',
    risque: 'Cela dépend du placement. Regardez sa pire baisse.',
    frais: 'Les frais comptent seulement si votre fichier les a déjà retirés.',
  },
};
export const FAMILLES = ['Actions', 'Obligations', 'Or', 'Crypto', 'Épargne', 'Votre fichier'] as const;
export const couleur = (k: ClePlacement): string => `var(--${k})`;
