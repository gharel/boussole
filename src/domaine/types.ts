/** Placements montrés à l’écran. L’ordre fixe celui des listes et des légendes. */
export const PLACEMENTS = ['us', 'fr', 'ob', 'obus', 'or', 'ag', 'btc', 'eth', 'dot', 'dol', 'eu', 'ep'] as const;
export type ClePlacement = (typeof PLACEMENTS)[number];

/** Placements, plus : usp (États-Unis sans dividendes), prix (inflation France), fx (dollars pour 1 €). */
export type CleSerie = ClePlacement | 'usp' | 'prix' | 'fx';
export type Valeurs = readonly (number | null)[];

/** public/donnees/mensuel.json : moyennes mensuelles, en euros, sans trou entre le premier et le dernier cours. */
export interface CoursMensuels {
  /** Premier mois, AAAA-MM. */
  debut: string;
  series: Record<CleSerie, (number | null)[]>;
}

/** public/donnees/*-jours.json (cryptos) : un cours par jour depuis `debut`. */
export interface Jours {
  debut: string;
  usd: number[];
  eur: number[];
}

/** public/donnees/derniers.json : dollars pour 1 €, puis taux d’État en % par an. Date en AAAA-MM-JJ ou AAAA-MM. */
export type Derniers = Record<'change' | 'ob' | 'obus', { date: string; valeur: number }>;

export type Devise = 'usd' | 'eur' | 'xpf';
export const DEVISES = ['usd', 'eur', 'xpf'] as const;
export const PERIODES = [1, 5, 10, 20] as const;
export type Periode = (typeof PERIODES)[number];
