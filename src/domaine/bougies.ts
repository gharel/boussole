// Chandeliers : le début d’une bougie est la fin de la précédente (spec 002).
import type { Cours } from './cours.ts';
import { MOIS_COURTS, nomMois } from './format.ts';

export interface Bougie {
  titre: string;
  /** Repère sur l’axe du temps : une étiquette par valeur nouvelle. */
  etiquette: string;
  debut: number;
  fin: number;
  haut: number;
  bas: number;
}
export type PasBougie = 'an' | 'trimestre' | 'semaine';
const TRIMESTRES = ['janvier à mars', 'avril à juin', 'juillet à septembre', 'octobre à décembre'];
const JOUR = 86_400_000;

interface Point {
  cle: string | number;
  titre: string;
  etiquette: string;
  valeur: number;
}

function regrouper(depart: number, points: Point[]): Bougie[] {
  const r: Bougie[] = [];
  let cle: string | number | null = null;
  let avant = depart;
  for (const p of points) {
    let b = r.at(-1);
    if (!b || p.cle !== cle) {
      b = { titre: p.titre, etiquette: p.etiquette, debut: avant, fin: avant, haut: avant, bas: avant };
      r.push(b);
      cle = p.cle;
    }
    b.haut = Math.max(b.haut, p.valeur);
    b.bas = Math.min(b.bas, p.valeur);
    b.fin = p.valeur;
    avant = p.valeur;
  }
  return r;
}

const periode = (annee: number, mois: number, pas: 'an' | 'trimestre') => {
  const t = Math.floor(mois / 3);
  return pas === 'an' ? { cle: annee, titre: String(annee) } : { cle: `${annee}-${t}`, titre: `${TRIMESTRES[t] ?? ''} ${annee}` };
};

/** `x0` : rang du premier cours, qui sert de début à la première bougie. */
export function bougiesMois(v: readonly number[], x0: number, pas: 'an' | 'trimestre', cours: Pick<Cours, 'annee' | 'mois'>): Bougie[] {
  return regrouper(
    v[0] ?? 0,
    v.slice(1).map((valeur, i) => {
      const annee = cours.annee(x0 + i + 1);
      return { ...periode(annee, cours.mois(x0 + i + 1), pas), etiquette: String(annee), valeur };
    }),
  );
}

/** Cours quotidiens à partir du jour `depuis` (AAAA-MM-JJ) : vrais plus hauts et plus bas des jours. */
export function bougiesJour(v: readonly number[], premierJour: string, depuis: string, pas: PasBougie): Bougie[] {
  const t0 = Date.parse(premierJour);
  const i0 = Math.max(0, Math.round((Date.parse(depuis) - t0) / JOUR) - 1);
  return regrouper(
    v[i0] ?? 0,
    v.slice(i0 + 1).map((valeur, i) => {
      const d = new Date(t0 + (i0 + 1 + i) * JOUR);
      const [a, m] = [d.getUTCFullYear(), d.getUTCMonth()];
      if (pas !== 'semaine') return { ...periode(a, m, pas), etiquette: String(a), valeur };
      return {
        cle: Math.floor(i / 7),
        titre: `semaine du ${d.getUTCDate() === 1 ? '1er' : d.getUTCDate()} ${nomMois(m)} ${a}`,
        etiquette: `${MOIS_COURTS[m] ?? ''}${m === 0 ? ` ${a}` : ''}`,
        valeur,
      };
    }),
  );
}
