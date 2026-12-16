// Scénarios rejoués dans le passé (spec 005). Calcul au mois, avant impôts.
import type { Cours } from './cours.ts';
import { DEVISE } from './format.ts';
import { PLACEMENTS, type ClePlacement, type Devise } from './types.ts';

export type Parts = Partial<Record<ClePlacement, number>>;
export interface Scenario {
  /** Devise des deux sommes saisies. */
  devise: Devise;
  somme: number;
  mensuel: number;
  annee: number;
  /** 0 à 11. */
  mois: number;
  /** Frais par an, en %. */
  frais: number;
  /** Répartition en %, total 100. */
  parts: Parts;
  /** Revenir à la répartition chaque janvier. */
  equilibre: boolean;
}
export const SCENARIO_INITIAL: Scenario = { devise: 'eur', somme: 1000, mensuel: 100, annee: 2007, mois: 0, frais: 0.3, parts: { us: 60, ob: 30, or: 10 }, equilibre: true };

export interface Resultat {
  x0: number;
  valeurs: number[];
  /** Total versé, mois par mois. */
  verses: number[];
  frais: number;
  /** Plus gros écart sous un sommet, dans la devise. */
  creux: number;
  /** Mois passés sous le total versé. */
  sous: number;
  /** Valeur finale aux prix du départ ; null en dollars. */
  reel: number | null;
}
export type Refus = { refus: 'total' | 'somme' | 'fin' } | { refus: 'debut'; cle: ClePlacement };

export const totalParts = (p: Parts): number => PLACEMENTS.reduce((t, k) => t + (p[k] ?? 0), 0);

/** Une autre devise change l’échelle des sommes saisies : 100 € deviennent 10 000 XPF. */
export function adapter(s: Scenario, devise: Devise): Scenario {
  const r = DEVISE[devise].base / DEVISE[s.devise].base;
  return { ...s, devise, somme: s.somme * r, mensuel: s.mensuel * r };
}

/**
 * Chaque mois, dans cet ordre : le cours change, les frais sont retirés, la répartition est rétablie en janvier,
 * puis le versement est placé selon la répartition. La somme de départ est placée le premier mois.
 */
export function rejouer(c: Cours, s: Scenario): Resultat | Refus {
  if (totalParts(s.parts) !== 100) return { refus: 'total' };
  if (s.somme + s.mensuel <= 0) return { refus: 'somme' };
  const x0 = c.rang(s.annee, s.mois);
  const lignes = PLACEMENTS.filter((k) => (s.parts[k] ?? 0) > 0).map((k) => ({ k, part: (s.parts[k] ?? 0) / 100, cours: c.serie(k, s.devise), valeur: 0 }));
  for (const l of lignes) if (c.premier(l.k) < 0 || c.premier(l.k) > x0) return { refus: 'debut', cle: l.k };
  const fin = Math.min(...lignes.map((l) => l.cours.findLastIndex((v) => v !== null)));
  if (x0 < 0 || fin - x0 < 1) return { refus: 'fin' };

  const garde = (1 - s.frais / 100) ** (1 / 12);
  const somme = () => lignes.reduce((t, l) => t + l.valeur, 0);
  const valeurs: number[] = [];
  const verses: number[] = [];
  let frais = 0;
  let verse = 0;
  let sommet = 0;
  let creux = 0;
  let sous = 0;
  for (let i = x0; i <= fin; i++) {
    if (i > x0) {
      for (const l of lignes) l.valeur *= (l.cours[i] ?? 0) / (l.cours[i - 1] ?? 1);
      const avant = somme();
      for (const l of lignes) l.valeur *= garde;
      const apres = somme();
      frais += avant - apres;
      if (s.equilibre && c.mois(i) === 0) for (const l of lignes) l.valeur = apres * l.part;
    }
    const versement = i === x0 ? s.somme : s.mensuel;
    for (const l of lignes) l.valeur += versement * l.part;
    verse += versement;
    const v = somme();
    valeurs.push(v);
    verses.push(verse);
    sommet = Math.max(sommet, v);
    creux = Math.max(creux, sommet - v);
    if (v < verse * (1 - 1e-9)) sous++;
  }
  const prix = c.brut('prix');
  const [p0, p1] = [prix[x0] ?? null, prix[Math.min(fin, c.dernier('prix'))] ?? null];
  return { x0, valeurs, verses, frais, creux, sous, reel: s.devise === 'usd' || p0 === null || p1 === null ? null : ((valeurs.at(-1) ?? 0) * p0) / p1 };
}

/** La même somme totale, placée le premier mois, ou en parts égales chaque mois jusqu’à la fin. */
export function deuxMethodes(c: Cours, s: Scenario): { total: number; unique: Resultat; mensuel: Resultat } | null {
  const r = rejouer(c, s);
  if ('refus' in r) return null;
  const total = r.verses.at(-1) ?? 0;
  const part = total / r.valeurs.length;
  const unique = rejouer(c, { ...s, somme: total, mensuel: 0 });
  const mensuel = rejouer(c, { ...s, somme: part, mensuel: part });
  return 'refus' in unique || 'refus' in mensuel ? null : { total, unique, mensuel };
}
