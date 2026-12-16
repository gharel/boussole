// Réglages et progression : un seul objet, gardé sur l’appareil et exportable (spec 006).
import { DEVISES, PERIODES, PLACEMENTS, type ClePlacement, type Devise, type Periode } from './types.ts';

export interface Etat {
  devise: Devise;
  reel: boolean;
  log: boolean;
  periode: Periode;
  graphique: 'courbe' | 'chandeliers';
  niveau: 'debutant' | 'intermediaire';
  comparaison: ClePlacement[];
  /** Leçons dont toutes les questions ont reçu une bonne réponse. */
  faites: string[];
  accueilVu: boolean;
}

export const ETAT_INITIAL: Etat = {
  devise: 'eur',
  reel: false,
  log: false,
  periode: 20,
  graphique: 'courbe',
  niveau: 'debutant',
  comparaison: ['us', 'ob', 'or'],
  faites: [],
  accueilVu: false,
};

const parmi = <T>(liste: readonly T[], v: unknown, defaut: T): T => (liste.includes(v as T) ? (v as T) : defaut);

/** Relit un état enregistré ou importé : toute valeur inconnue reprend sa valeur de départ. */
export function lireEtat(brut: unknown): Etat {
  const b = (typeof brut === 'object' && brut !== null ? brut : {}) as Record<string, unknown>;
  const d = ETAT_INITIAL;
  const comparaison = Array.isArray(b['comparaison']) ? PLACEMENTS.filter((k) => (b['comparaison'] as unknown[]).includes(k)).slice(0, 4) : [];
  return {
    devise: parmi(DEVISES, b['devise'], d.devise),
    reel: b['reel'] === true,
    log: b['log'] === true,
    periode: parmi(PERIODES, b['periode'], d.periode),
    graphique: parmi(['courbe', 'chandeliers'] as const, b['graphique'], d.graphique),
    niveau: parmi(['debutant', 'intermediaire'] as const, b['niveau'], d.niveau),
    comparaison: comparaison.length >= 2 ? comparaison : d.comparaison,
    faites: Array.isArray(b['faites']) ? [...new Set(b['faites'].filter((x): x is string => typeof x === 'string' && x.length < 40))].slice(0, 100) : [],
    accueilVu: b['accueilVu'] === true,
  };
}

export const exporterEtat = (e: Etat, date: string): string => JSON.stringify({ appli: 'boussole', version: 1, date, etat: e }, null, 2);

/** Lit un fichier d’export ; null si ce n’en est pas un. */
export function importerEtat(texte: string): Etat | null {
  try {
    const f = JSON.parse(texte) as { appli?: unknown; etat?: unknown } | null;
    return f?.appli === 'boussole' && typeof f.etat === 'object' && f.etat !== null ? lireEtat(f.etat) : null;
  } catch {
    return null;
  }
}
