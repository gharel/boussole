// Navigation par ancre : #marches, #fiche/or, #lecon/inflation, #comparer/us-or/20/xpf/baisses/reel.
import { DEVISES, PERIODES, PLACEMENTS, type ClePlacement, type Devise, type Periode } from '../domaine/types.ts';

export interface Comparaison {
  cles: ClePlacement[];
  periode: Periode;
  devise: Devise;
  vue: 'valeur' | 'baisses';
  reel: boolean;
}
export type Route =
  | { ecran: 'apprendre' | 'marches' | 'rejouer' | 'aveugle' | 'lexique' | 'reglages' | 'sources' | 'conseils' | 'offres' | 'repartition' }
  | { ecran: 'lecon' | 'fiche'; id: string }
  | { ecran: 'comparer'; adresse: Comparaison | null };

export const ONGLETS = [
  { id: 'apprendre', nom: 'Apprendre', icone: 'livre' },
  { id: 'marches', nom: 'Marchés', icone: 'courbe' },
  { id: 'comparer', nom: 'Comparer', icone: 'barres' },
  { id: 'rejouer', nom: 'Rejouer', icone: 'rejouer' },
  { id: 'lexique', nom: 'Lexique', icone: 'lexique' },
] as const;

export const ongletDe = (r: Route): string => ({ lecon: 'apprendre', conseils: 'apprendre', offres: 'apprendre', repartition: 'apprendre', fiche: 'marches', sources: 'reglages', aveugle: 'rejouer' })[r.ecran as string] ?? r.ecran;

export const ancreComparaison = (c: Comparaison): string => `#comparer/${c.cles.join('-')}/${c.periode}/${c.devise}/${c.vue}${c.reel ? '/reel' : ''}`;

/** Une adresse incomplète ou abîmée est ignorée : l’écran reprend les réglages de l’appareil. */
function lireComparaison(p: string[]): Comparaison | null {
  const cles = PLACEMENTS.filter((k) => (p[0] ?? '').split('-').includes(k));
  const periode = PERIODES.find((x) => String(x) === p[1]);
  const devise = DEVISES.find((x) => x === p[2]);
  const vue = p[3] === 'valeur' || p[3] === 'baisses' ? p[3] : null;
  return cles.length >= 2 && cles.length <= 4 && periode && devise && vue ? { cles, periode, devise, vue, reel: p[4] === 'reel' } : null;
}

export function lireAncre(hash: string): Route {
  const [ecran = '', ...p] = hash.replace(/^#/, '').split('/');
  switch (ecran) {
    case 'marches':
    case 'rejouer':
    case 'aveugle':
    case 'lexique':
    case 'reglages':
    case 'sources':
    case 'conseils':
    case 'offres':
    case 'repartition':
      return { ecran };
    case 'lecon':
    case 'fiche':
      return p[0] ? { ecran, id: p[0] } : { ecran: ecran === 'lecon' ? 'apprendre' : 'marches' };
    case 'comparer':
      return { ecran, adresse: lireComparaison(p) };
    default:
      return { ecran: 'apprendre' };
  }
}
