// Repère les mots du lexique dans un texte (spec 008).
import { normaliser } from './format.ts';

export interface MotRepere {
  /** Mot du lexique. */
  mot: string;
  /** Mot tel qu’il est écrit dans la phrase. */
  ecrit: string;
}
export type Morceau = string | MotRepere;

const echapper = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const nu = (m: string) => m.replace(/ \(.*/, '');

/** Coupe chaque texte autour des mots du lexique. Un mot n’est repéré qu’une fois, au premier passage. */
export function reperer(textes: readonly string[], mots: readonly string[]): Morceau[][] {
  const parNom = new Map(mots.map((m) => [normaliser(nu(m)), m]));
  // Les plus longs d’abord : « intérêts composés » avant « intérêts ».
  const liste = [...mots].sort((a, b) => nu(b).length - nu(a).length).map((m) => echapper(nu(m)));
  const motif = new RegExp(`(?<![\\p{L}\\d])(${liste.join('|')})[sx]?(?![\\p{L}\\d])`, 'giu');
  const vus = new Set<string>();
  return textes.map((t) => {
    const r: Morceau[] = [];
    let debut = 0;
    for (const x of t.matchAll(motif)) {
      const mot = parNom.get(normaliser(x[1] ?? ''));
      if (!mot || vus.has(mot)) continue;
      vus.add(mot);
      if (x.index > debut) r.push(t.slice(debut, x.index));
      r.push({ mot, ecrit: x[0] });
      debut = x.index + x[0].length;
    }
    if (debut < t.length) r.push(t.slice(debut));
    return r;
  });
}

/** Mélange une copie de la liste (Fisher et Yates). */
export function melanger<T>(liste: readonly T[], alea: () => number = Math.random): T[] {
  const r = [...liste];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(alea() * (i + 1));
    [r[i], r[j]] = [r[j] as T, r[i] as T];
  }
  return r;
}
