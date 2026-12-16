// « Ma répartition » : ce qu’un partage aurait vécu, à côté de chaque placement seul (spec 012).
import type { Cours } from './cours.ts';
import type { Mesures } from './mesures.ts';
import { rejouer, SCENARIO_INITIAL, totalParts, type Parts } from './scenario.ts';
import { PLACEMENTS, type ClePlacement, type Devise, type Periode } from './types.ts';

export interface Passe {
  x0: number;
  valeurs: number[];
  mesures: Mesures;
  seuls: { k: ClePlacement; mesures: Mesures }[];
  ans: Periode;
  /** Placement trop récent pour 20 ans : il raccourcit la période. */
  recent: ClePlacement | null;
}

export const choisis = (parts: Parts): ClePlacement[] => PLACEMENTS.filter((k) => (parts[k] ?? 0) > 0);

/** Partage un total entier selon des parts en % : montants entiers, dont la somme fait exactement le total. */
export function repartir(total: number, parts: readonly number[]): number[] {
  const exacts = parts.map((p) => (total * p) / 100);
  const entiers = exacts.map(Math.floor);
  const reste = total - entiers.reduce((t, v) => t + v, 0);
  // Les unités restantes vont aux plus grosses fractions perdues.
  const ordre = exacts.map((v, i) => ({ i, perdu: v - Math.floor(v) })).sort((a, b) => b.perdu - a.perdu || a.i - b.i);
  for (const { i } of ordre.slice(0, reste)) entiers[i] = (entiers[i] ?? 0) + 1;
  return entiers;
}

export interface Complement {
  /** À ajouter sur chaque ligne ; la somme fait exactement l’ajout. */
  ajouts: number[];
  /** Lignes qui dépassent déjà leur part, même après l’ajout. */
  trop: boolean[];
  /** Ajout total qui rétablit le partage sans rien vendre ; null si une ligne possédée n’a aucune part. */
  requis: number | null;
}

/** Où ajouter une somme pour se rapprocher du partage, sans jamais vendre (spec 016). */
export function completer(ajout: number, possede: readonly number[], parts: readonly number[]): Complement {
  const avant = possede.reduce((t, v) => t + v, 0);
  const cibles = repartir(avant + ajout, parts);
  const manques = cibles.map((c, i) => Math.max(0, c - (possede[i] ?? 0)));
  const manque = manques.reduce((t, v) => t + v, 0);
  // Une ligne en trop garde son excédent : les autres reçoivent l’ajout à proportion de ce qui leur manque.
  const ajouts = manque === ajout ? manques : repartir(ajout, manques.map((m) => (100 * m) / manque));
  const besoins = possede.map((v, i) => (v === 0 ? 0 : (v * 100) / (parts[i] ?? 0)));
  const besoin = Math.max(0, ...besoins);
  return {
    ajouts,
    // Une unité d’écart vient de l’arrondi.
    trop: possede.map((v, i) => v > (cibles[i] ?? 0) + 1),
    requis: Number.isFinite(besoin) ? Math.max(0, Math.ceil(besoin - avant - 1e-6)) : null,
  };
}

/** Null si le total ne fait pas 100 % ou si la période commune est trop courte. */
export function passe(c: Cours, parts: Parts, devise: Devise, base = 100): Passe | null {
  const cles = choisis(parts);
  if (totalParts(parts) !== 100 || !cles.length || cles.some((k) => c.premier(k) < 0)) return null;
  const fin = Math.min(...cles.map((k) => c.dernier(k)));
  // Une crypto part de quelques centimes : on garde la plus longue période que toutes remplissent (spec 008).
  const recent = cles.reduce((a, k) => (c.periodePour(k, 20) < c.periodePour(a, 20) ? k : a));
  const ans = c.periodePour(recent, 20);
  const x0 = Math.max(0, fin - ans * 12, ...cles.map((k) => c.premier(k)));
  const suivre = (p: Parts) => rejouer(c, { ...SCENARIO_INITIAL, devise, somme: base, mensuel: 0, frais: 0, annee: c.annee(x0), mois: c.mois(x0), parts: p, equilibre: true });
  const r = suivre(parts);
  if ('refus' in r) return null;
  const mesurer = (valeurs: number[]) => c.mesurer({ x0, valeurs });
  return {
    x0,
    valeurs: r.valeurs,
    mesures: mesurer(r.valeurs),
    // Tous les placements s’arrêtent au même mois que le partage.
    seuls: cles.flatMap((k) => {
      const s = suivre({ [k]: 100 });
      return 'refus' in s ? [] : [{ k, mesures: mesurer(s.valeurs.slice(0, r.valeurs.length)) }];
    }),
    ans,
    recent: ans < 20 ? recent : null,
  };
}
