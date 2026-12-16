import type { NomIcone } from '../app/icones';
import type { ClePlacement } from '../domaine/types.ts';

export const FAMILLES = ['Actions', 'Obligations', 'Matières premières', 'Crypto', 'Devises', 'Épargne'] as const;

/** Une icône fixe par sorte de placement, la même sur tous les écrans (spec 013). */
export const ICONE_FAMILLE: Record<(typeof FAMILLES)[number], NomIcone> = { Actions: 'immeuble', Obligations: 'banque', 'Matières premières': 'gemme', Crypto: 'bitcoin', Devises: 'billet', Épargne: 'tirelire' };

export interface Placement {
  nom: string;
  /** Nom court des boutons de Comparer. */
  court?: string;
  /** Ce que la série compte, et ce qu’elle ne compte pas. */
  serie: string;
  famille: (typeof FAMILLES)[number];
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
    court: 'Obligation France',
    serie: '10 ans, reconstituée à partir du taux',
    famille: 'Obligations',
    tirets: '10 4',
    lecon: 'obligation',
    quoi: 'Un prêt à l’État français sur 10 ans, renouvelé chaque mois. Boussole calcule sa valeur à partir du taux publié.',
    gain: 'Des intérêts versés et de la variation de prix.',
    risque: 'Son prix baisse quand les taux montent.',
    frais: 'Les frais du fonds ou du courtier ne sont pas comptés ici.',
  },
  obus: {
    nom: 'Obligation d’État États-Unis',
    court: 'Obligation US',
    serie: '10 ans, reconstituée à partir du taux',
    famille: 'Obligations',
    tirets: '14 3 3 3',
    lecon: 'obligation',
    quoi: 'Un prêt à l’État américain sur 10 ans, renouvelé chaque mois. Boussole calcule sa valeur à partir du taux publié.',
    gain: 'Des intérêts versés et de la variation de prix.',
    risque: 'Son prix baisse quand les taux montent. Pour un épargnant en euros, le dollar ajoute son propre mouvement.',
    frais: 'Les frais du fonds ou du courtier ne sont pas comptés ici.',
  },
  or: {
    nom: 'Or',
    serie: 'Prix d’une once, soit 31,1 grammes',
    famille: 'Matières premières',
    tirets: '2 3',
    lecon: 'or',
    unite: '1 once d’or',
    quoi: 'Un métal rare, coté en dollars dans le monde entier.',
    gain: 'Seulement de la hausse du prix : l’or ne verse ni intérêt ni dividende.',
    risque: 'Il peut baisser longtemps, comme entre 2012 et 2013.',
    frais: 'Les pièces et les lingots coûtent plus cher que le cours. Il faut aussi les garder en sécurité.',
  },
  ag: {
    nom: 'Argent (métal)',
    court: 'Argent',
    serie: 'Prix d’une once, soit 31,1 grammes',
    famille: 'Matières premières',
    tirets: '8 3 2 3',
    lecon: 'or',
    unite: '1 once d’argent',
    quoi: 'Un métal utilisé par l’industrie et les bijoutiers. Il est coté en dollars dans le monde entier.',
    gain: 'Seulement de la hausse du prix : le métal ne verse ni intérêt ni dividende.',
    risque: 'Depuis 2006, son prix a bougé plus fort que celui de l’or, à la hausse comme à la baisse.',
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
  eth: {
    nom: 'Ether',
    serie: 'Monnaie d’Ethereum, depuis août 2015',
    famille: 'Crypto',
    tirets: '5 2',
    lecon: 'crypto',
    unite: '1 ether',
    quoi: 'La monnaie numérique du réseau Ethereum. Elle sert à payer les opérations sur ce réseau.',
    gain: 'Surtout de la hausse du prix. Bloquer ses ethers peut rapporter un revenu : il n’est pas compté ici.',
    risque: 'Son prix a déjà perdu plus de la moitié en quelques mois. Une perte totale reste possible.',
    frais: 'Les plateformes prennent des frais à l’achat et à la vente. Le réseau prend aussi des frais à chaque envoi.',
  },
  dot: {
    nom: 'Polkadot',
    serie: 'Cours depuis août 2020',
    famille: 'Crypto',
    tirets: '2 4',
    lecon: 'crypto',
    unite: '1 polkadot',
    quoi: 'La monnaie numérique d’un réseau qui relie plusieurs blockchains. Son code est DOT.',
    gain: 'Surtout de la hausse du prix. Bloquer ses DOT peut rapporter un revenu : il n’est pas compté ici.',
    risque: 'Une crypto plus petite et plus récente que le bitcoin. Fin 2026, elle avait perdu plus de 95 % depuis son plus haut.',
    frais: 'Les plateformes prennent des frais à l’achat et à la vente.',
  },
  dol: {
    nom: 'Dollar',
    serie: 'Dollar américain, gardé sans intérêt',
    famille: 'Devises',
    tirets: '12 3 2 3 2 3',
    lecon: 'change',
    unite: '1 dollar',
    quoi: 'La monnaie des États-Unis. L’or, le pétrole et beaucoup d’actions ont leur prix en dollars.',
    gain: 'Seulement de la hausse du dollar face à l’euro. Gardé sans intérêt, il ne rapporte rien.',
    risque: 'Le dollar peut baisser face à l’euro. La hausse des prix réduit aussi ce qu’il permet d’acheter.',
    frais: 'Le bureau de change ou la banque peut prendre des frais à chaque échange.',
  },
  eu: {
    nom: 'Euro',
    serie: 'Euro, gardé sans intérêt',
    famille: 'Devises',
    tirets: '6 6',
    lecon: 'change',
    unite: '1 euro',
    quoi: 'La monnaie de la zone euro. Le franc Pacifique la suit toujours : 1 000 XPF valent 8,38 €.',
    gain: 'Seulement de la hausse de l’euro face au dollar. Gardé sans intérêt, il ne rapporte rien.',
    risque: 'L’euro peut baisser face au dollar : les achats en dollars coûtent alors plus cher.',
    frais: 'Le bureau de change ou la banque peut prendre des frais à chaque échange.',
  },
  ep: {
    nom: 'Épargne au taux de la BCE',
    court: 'Épargne',
    serie: 'Taux de dépôt, un repère',
    famille: 'Épargne',
    tirets: '4 3',
    lecon: 'inflation',
    quoi: 'Un repère : l’argent placé au taux de dépôt de la BCE. Ce n’est pas le Livret A.',
    gain: 'Des intérêts.',
    risque: 'L’inflation peut dépasser les intérêts : on perd alors du pouvoir d’achat. Entre 2014 et 2022, ce taux était même négatif.',
    frais: 'Aucun frais compté.',
  },
};
export const couleur = (k: ClePlacement): string => `var(--${k})`;
