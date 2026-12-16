// Mesures d’une série mensuelle sans trou (spec 002).
export interface Mesures {
  /** Gain total, en fraction. */
  total: number;
  /** Gain par an ; null sous un an. */
  parAn: number | null;
  /** Plus grande baisse depuis un sommet (négative ou nulle), du mois `de` au mois `a`. */
  pireBaisse: number;
  de: number;
  a: number;
  /** Mois entre le sommet et le retour à ce sommet ; null s’il n’est pas retrouvé. */
  retour: number | null;
  pireAnnee: { valeur: number; annee: number } | null;
  /** Plus grande hausse depuis un creux (positive ou nulle), du mois `hausseDe` au mois `hausseA`. */
  meilleureHausse: number;
  hausseDe: number;
  hausseA: number;
  meilleureAnnee: { valeur: number; annee: number } | null;
}

/** `moisDebut` (0 à 11) et `anDebut` : date de la première valeur. */
export function mesures(v: readonly number[], moisDebut: number, anDebut: number): Mesures {
  const fin = v.length - 1;
  const en = (i: number) => v[i] ?? 0;
  let sommet = 0;
  let pireBaisse = 0;
  let de = 0;
  let a = 0;
  let creux = 0;
  let meilleureHausse = 0;
  let hausseDe = 0;
  let hausseA = 0;
  for (let i = 0; i <= fin; i++) {
    if (en(i) > en(sommet)) sommet = i;
    const baisse = en(i) / en(sommet) - 1;
    if (baisse < pireBaisse) {
      pireBaisse = baisse;
      de = sommet;
      a = i;
    }
    if (en(i) < en(creux)) creux = i;
    const hausse = en(i) / en(creux) - 1;
    if (hausse > meilleureHausse) {
      meilleureHausse = hausse;
      hausseDe = creux;
      hausseA = i;
    }
  }
  let retour: number | null = pireBaisse < 0 ? null : 0;
  for (let i = a; retour === null && i <= fin; i++) if (en(i) >= en(de)) retour = i - de;

  // Année civile : de décembre à décembre.
  let pireAnnee: Mesures['pireAnnee'] = null;
  let meilleureAnnee: Mesures['meilleureAnnee'] = null;
  for (let i = (11 - moisDebut + 12) % 12; i + 12 <= fin; i += 12) {
    const valeur = en(i + 12) / en(i) - 1;
    const annee = anDebut + Math.floor((moisDebut + i + 12) / 12);
    if (!pireAnnee || valeur < pireAnnee.valeur) pireAnnee = { valeur, annee };
    if (!meilleureAnnee || valeur > meilleureAnnee.valeur) meilleureAnnee = { valeur, annee };
  }
  const total = en(fin) / en(0) - 1;
  return { total, parAn: fin >= 12 ? (1 + total) ** (12 / fin) - 1 : null, pireBaisse, de, a, retour, pireAnnee, meilleureHausse, hausseDe, hausseA, meilleureAnnee };
}

/** Distance au dernier sommet, mois par mois. */
export function baisses(v: readonly number[]): number[] {
  let sommet = 0;
  return v.map((x) => x / (sommet = Math.max(sommet, x)) - 1);
}

export interface Departs {
  nombre: number;
  /** Départs qui finissent sous la somme placée. */
  perdants: number;
  /** Gain total, et non par an. */
  pire: number;
  median: number;
  meilleur: number;
}

/** Résultat d’un placement gardé `mois` mois, pour tous les départs possibles. */
export function departs(v: readonly number[], mois = 60): Departs | null {
  const r = v
    .slice(0, -mois)
    .map((x, i) => (v[i + mois] ?? 0) / x - 1)
    .sort((p, q) => p - q);
  const [pire, median, meilleur] = [r[0], r[r.length >> 1], r.at(-1)];
  return pire === undefined || median === undefined || meilleur === undefined ? null : { nombre: r.length, perdants: r.filter((x) => x < 0).length, pire, median, meilleur };
}
