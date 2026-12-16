/** Placements montrés à l’écran ; « me » est le fichier de cours importé. L’ordre fixe celui des listes et des légendes. */
export const PLACEMENTS = ['us', 'fr', 'ob', 'or', 'btc', 'ep', 'me'] as const;
export type ClePlacement = (typeof PLACEMENTS)[number];

/** Placements, plus : usp (États-Unis sans dividendes), prix (inflation France), fx (dollars pour 1 €). */
export type CleSerie = ClePlacement | 'usp' | 'prix' | 'fx';
export type Valeurs = readonly (number | null)[];

/** public/donnees/mensuel.json : moyennes mensuelles, en euros, sans trou entre le premier et le dernier cours. */
export interface CoursMensuels {
  /** Premier mois, AAAA-MM. */
  debut: string;
  series: Record<Exclude<CleSerie, 'me'>, (number | null)[]> & { me?: (number | null)[] };
}

/** public/donnees/bitcoin-jours.json : un cours par jour depuis `debut`. */
export interface JoursBitcoin {
  debut: string;
  usd: number[];
  eur: number[];
}

export type Devise = 'usd' | 'eur' | 'xpf';
export const DEVISES = ['usd', 'eur', 'xpf'] as const;
export const PERIODES = [1, 5, 10, 20] as const;
export type Periode = (typeof PERIODES)[number];
