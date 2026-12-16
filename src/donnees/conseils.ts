import type { NomIcone } from '../app/icones';

// Conseils généraux (spec 010). Aucun placement à acheter ; les fourchettes par profil sont dans profils.ts.
// Pages lues le 16 décembre 2026 ; relevé dans docs/SOURCES.md.
export interface Conseil {
  /** Unique dans sa liste : sert aussi d’identifiant aux points cochés. */
  icone: NomIcone;
  titre: string;
  texte: string[];
  source?: { nom: string; url: string };
  lecon?: string;
}

const AMF = 'https://www.amf-france.org/fr/espace-epargnants/';
const LFPT = 'https://www.lafinancepourtous.com/pratique/placements/les-questions-clefs-avant-d-investir/';

export const DIVERSIFIER: Conseil[] = [
  {
    icone: 'couches', titre: 'Plusieurs sortes de placements',
    texte: ['Actions, obligations, épargne : elles ne bougent pas toutes en même temps.', 'Quand l’une baisse, les autres peuvent tenir.'],
    source: { nom: 'AMF : bien diversifier', url: `${AMF}savoir-bien-investir/conseils-pratiques/diversifier-ses-placements` },
    lecon: 'diversifier',
  },
  {
    icone: 'globe', titre: 'Plusieurs pays et plusieurs métiers',
    texte: ['Vous achetez des actions une par une ? L’AMF conseille au moins une dizaine d’actions, de secteurs différents.', 'Un fonds en contient en général au moins une trentaine.'],
    source: { nom: 'AMF : bien diversifier', url: `${AMF}savoir-bien-investir/conseils-pratiques/diversifier-ses-placements` },
  },
  {
    icone: 'copie', titre: 'Pas deux fois la même chose',
    texte: ['Deux fonds peuvent contenir les mêmes entreprises.', 'Le S&P 500 et le Nasdaq 100 partagent leurs plus grandes valeurs, comme Apple ou Microsoft.', 'Ouvrez la liste de ce que contient chaque fonds.'],
  },
  {
    icone: 'calendrier', titre: 'Plusieurs dates d’achat',
    texte: ['Verser une petite somme chaque mois évite de tout placer juste avant une baisse.', 'Attention aux frais prélevés sur chaque versement.'],
    source: { nom: 'La finance pour tous : investir régulièrement', url: `${LFPT}les-plans-dinvestissement-programme/` },
    lecon: 'versements',
  },
  {
    icone: 'banque', titre: 'Plusieurs établissements',
    texte: ['En France, les dépôts sont garantis jusqu’à 100 000 € par client et par banque.', 'Les titres le sont jusqu’à 70 000 €, si l’établissement ne peut plus les rendre.', 'Cette garantie ne couvre ni une baisse des cours, ni les cryptos.'],
    source: { nom: 'Fonds de garantie des dépôts (FGDR)', url: 'https://www.garantiedesdepots.fr/' },
  },
];

export const A_NE_PAS_MANQUER: Conseil[] = [
  { icone: 'carte', titre: 'Regardez vos dettes', texte: ['Un crédit cher coûte souvent plus que ce qu’un placement rapporte.'], lecon: 'dettes' },
  {
    icone: 'sablier', titre: 'Choisissez la durée avant le placement',
    texte: ['Pour des actions, l’AMF recommande au moins 10 ans.', 'Pour un besoin très proche, elle recommande un placement sans risque et disponible.'],
    source: { nom: 'AMF : horizon de placement', url: `${AMF}savoir-bien-investir/cadrer-son-projet/fixer-son-horizon-de-placement` },
    lecon: 'duree',
  },
  {
    icone: 'cible', titre: 'Fixez un montant à ne pas dépasser',
    texte: ['Décidez-le avant d’acheter, au calme.'],
    source: { nom: 'AMF : conseils pour bien investir', url: `${AMF}savoir-bien-investir/conseils-pratiques/les-regles-dor-de-linvestisseur` },
  },
  {
    icone: 'recu', titre: 'Additionnez tous les frais',
    texte: ['À l’entrée, chaque année, puis à la sortie. Avec le temps, ils réduisent nettement le gain.'],
    source: { nom: 'AMF : les frais', url: `${AMF}les-frais-des-placements-financiers-0` },
    lecon: 'frais',
  },
  {
    icone: 'calme', titre: 'Ne vendez pas sous la panique',
    texte: ['Vendre pendant une crise, c’est risquer de vendre au plus bas.'],
    source: { nom: 'AMF : suivre ses placements', url: `${AMF}savoir-bien-investir/conseils-pratiques/bien-suivre-ses-placements` },
  },
  {
    icone: 'bitcoin', titre: 'Cryptos : seulement ce que vous pouvez perdre',
    texte: ['L’argent investi peut disparaître en quelques jours.', 'L’AMF réserve le bitcoin aux investisseurs avertis.'],
    source: { nom: 'AMF : investir dans le bitcoin', url: `${AMF}proteger-son-epargne/crypto-actifs-bitcoin-etc/investir-dans-le-bitoin-prudence` },
    lecon: 'crypto',
  },
  {
    icone: 'eclair', titre: 'Évitez l’effet de levier',
    texte: ['Les CFD multiplient les gains et les pertes.', 'Ils peuvent faire perdre tout le dépôt en quelques secondes.'],
    source: { nom: 'AMF : les CFD', url: `${AMF}comprendre-les-produits-financiers/produits-complexes/cfd` },
  },
  { icone: 'alerte', titre: 'Vérifiez l’autorisation du vendeur', texte: ['Faites-le avant le premier virement, même si un proche vous l’a conseillé.'], lecon: 'arnaque' },
  { icone: 'document', titre: 'Demandez quels impôts vous paierez', texte: ['Un compte ouvert à l’étranger se déclare souvent à part. Posez la question avant d’ouvrir.'], lecon: 'caledonie' },
  { icone: 'actualiser', titre: 'Revoyez votre partage de temps en temps', texte: ['Un placement qui monte prend plus de place.', 'Votre partage change alors tout seul, et votre risque aussi.'] },
];
