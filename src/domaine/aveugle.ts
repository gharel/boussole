// « À l’aveugle » : une vraie période de 5 ans, sans nom ni date (spec 005).
import { rebaser, type Cours } from './cours.ts';
import type { ClePlacement } from './types.ts';

export const DUREE = 60;
/** Mois déjà visibles au départ, et mois entre deux décisions. */
export const VUS = 12;
export const PAS = 3;
export const DEPART = 1000;
export const AJOUT = 100;

export interface Partie {
  cle: ClePlacement;
  x0: number;
  /** Valeur de 1 000 € placés au premier mois, 61 points. */
  valeurs: number[];
  mois: number;
  /** Part de placement détenue, en nombre de « 1 000 € du départ ». */
  parts: number;
  /** Argent sorti par une vente. */
  attente: number;
  /** Argent ajouté en renforçant. */
  ajoute: number;
  decisions: number;
}
export type Decision = 'garder' | 'renforcer' | 'vendre' | 'racheter';

/** L’épargne sans risque est exclue : sa ligne plate se reconnaît. Le fichier personnel aussi. */
export function tirer(c: Cours, alea: () => number = Math.random): Partie {
  const choix = c.placements.filter((k) => k !== 'ep' && k !== 'me');
  const cle = choix[Math.floor(alea() * choix.length)] ?? 'us';
  const debut = c.premier(cle);
  const x0 = debut + Math.floor(alea() * (c.dernier(cle) - debut - DUREE + 1));
  const valeurs = rebaser(
    c
      .brut(cle)
      .slice(x0, x0 + DUREE + 1)
      .filter((v) => v !== null),
    DEPART,
  );
  return { cle, x0, valeurs, mois: VUS, parts: 1, attente: 0, ajoute: 0, decisions: 0 };
}

export const finie = (p: Partie): boolean => p.mois >= DUREE;
const cours = (p: Partie) => p.valeurs[p.mois] ?? 0;
export const valeur = (p: Partie): number => p.parts * cours(p) + p.attente;

/** Applique la décision au cours du jour, puis avance de 3 mois. */
export function decider(p: Partie, d: Decision): Partie {
  if (finie(p)) return p;
  const n = { ...p, mois: Math.min(DUREE, p.mois + PAS) };
  if (d === 'renforcer') return { ...n, parts: p.parts + AJOUT / cours(p), ajoute: p.ajoute + AJOUT, decisions: p.decisions + 1 };
  if (d === 'vendre') return { ...n, parts: 0, attente: valeur(p), decisions: p.decisions + 1 };
  if (d === 'racheter') return { ...n, parts: p.parts + p.attente / cours(p), attente: 0, decisions: p.decisions + 1 };
  return n;
}

/** « Ne rien faire » : la mise du départ, plus l’argent qui n’aurait pas été ajouté. */
export const sansRienFaire = (p: Partie): number => cours(p) + p.ajoute;
