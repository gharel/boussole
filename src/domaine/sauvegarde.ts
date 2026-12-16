// Réglages et progression : un seul objet, gardé sur l’appareil et exportable (spec 006).
import { ID_PROFILS, type IdProfil } from './quiz-profil.ts';
import { SCENARIO_INITIAL, type Parts, type Scenario } from './scenario.ts';
import { DEVISES, PERIODES, PLACEMENTS, type ClePlacement, type Devise, type Periode } from './types.ts';

export const NIVEAUX_LECONS = ['debutant', 'intermediaire', 'avance', 'pratique'] as const;
export type Niveau = (typeof NIVEAUX_LECONS)[number];
export type ScenarioNomme = Scenario & { nom: string };

export interface Etat {
  devise: Devise;
  reel: boolean;
  log: boolean;
  periode: Periode;
  graphique: 'courbe' | 'chandeliers';
  niveau: Niveau;
  comparaison: ClePlacement[];
  /** Leçons dont toutes les questions ont reçu une bonne réponse. */
  faites: string[];
  accueilVu: boolean;
  /** Cours du jour demandés à Coin Metrics et gold-api.com. */
  direct: boolean;
  /** Scénario affiché dans Rejouer, et scénarios enregistrés. */
  scenario: Scenario;
  scenarios: ScenarioNomme[];
  /** Valeurs affichées en premier dans « Aujourd’hui » (spec 012). */
  favoris: ClePlacement[];
  /** Partage fictif de « Ma répartition ». */
  repartition: Parts;
  /** Points cochés dans Conseils (spec 013). */
  verifies: string[];
  /** Profil choisi ou trouvé par le quiz (spec 014) ; jamais les réponses. */
  profil: IdProfil;
  /** Leçons sur une seule page au lieu d’une page à la fois. */
  entiere: boolean;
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
  direct: true,
  scenario: SCENARIO_INITIAL,
  scenarios: [],
  favoris: [],
  repartition: SCENARIO_INITIAL.parts,
  verifies: [],
  profil: 'equilibre',
  entiere: false,
};

const parmi = <T>(liste: readonly T[], v: unknown, defaut: T): T => (liste.includes(v as T) ? (v as T) : defaut);

const lireNoms = (v: unknown): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && x.length < 40))].slice(0, 100) : []);

function lireParts(brut: unknown): Parts {
  const p = (typeof brut === 'object' && brut !== null ? brut : {}) as Record<string, unknown>;
  const parts: Parts = {};
  for (const k of PLACEMENTS) {
    const v = p[k];
    if (typeof v === 'number' && v > 0 && v <= 100) parts[k] = v;
  }
  return parts;
}

/** Null si une valeur manque ou sort des bornes. */
function lireScenario(brut: unknown): Scenario | null {
  const b = (typeof brut === 'object' && brut !== null ? brut : {}) as Record<string, unknown>;
  const devise = DEVISES.find((d) => d === b['devise']);
  const borne = (cle: string, max: number, min = 0) => {
    const v = b[cle];
    return typeof v === 'number' && v >= min && v <= max ? v : null;
  };
  const [somme, mensuel, annee, mois, frais] = [borne('somme', 1e11), borne('mensuel', 1e10), borne('annee', 2100, 2006), borne('mois', 11), borne('frais', 10)];
  if (!devise || somme === null || mensuel === null || annee === null || mois === null || frais === null || !Number.isInteger(annee) || !Number.isInteger(mois)) return null;
  return { devise, somme, mensuel, annee, mois, frais, parts: lireParts(b['parts']), equilibre: b['equilibre'] !== false };
}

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
    niveau: parmi(NIVEAUX_LECONS, b['niveau'], d.niveau),
    comparaison: comparaison.length >= 2 ? comparaison : d.comparaison,
    faites: lireNoms(b['faites']),
    accueilVu: b['accueilVu'] === true,
    direct: b['direct'] !== false,
    scenario: lireScenario(b['scenario']) ?? d.scenario,
    scenarios: Array.isArray(b['scenarios'])
      ? b['scenarios'].slice(0, 20).flatMap((x: unknown) => {
          const s = lireScenario(x);
          const nom = (x as { nom?: unknown } | null)?.nom;
          return s && typeof nom === 'string' ? [{ ...s, nom: nom.slice(0, 40) }] : [];
        })
      : [],
    favoris: Array.isArray(b['favoris']) ? PLACEMENTS.filter((k) => (b['favoris'] as unknown[]).includes(k)) : [],
    repartition: typeof b['repartition'] === 'object' && b['repartition'] !== null ? lireParts(b['repartition']) : d.repartition,
    verifies: lireNoms(b['verifies']),
    profil: parmi(ID_PROFILS, b['profil'], d.profil),
    entiere: b['entiere'] === true,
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
