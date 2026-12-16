// Nombres, sommes et durées à la française, avec espaces insécables.
import type { Devise } from './types.ts';

const NBSP = '\u00a0';
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export const MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
export const nomMois = (m: number): string => MOIS[m] ?? '';

export const nombre = (x: number, d = 0): string => x.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });

/** Le franc Pacifique a une parité fixe : 1 000 XPF = 8,38 €. */
export const XPF_POUR_UN_EURO = 1000 / 8.38;
export const DEVISE: Record<Devise, { nom: string; signe: string; base: number; enToutesLettres: string }> = {
  usd: { nom: 'Dollar', signe: '$', base: 100, enToutesLettres: 'En dollars' },
  eur: { nom: 'Euro', signe: '€', base: 100, enToutesLettres: 'En euros' },
  xpf: { nom: 'XPF', signe: 'XPF', base: 10000, enToutesLettres: 'En francs Pacifique' },
};

/** Somme : deux décimales sous 10, jamais en XPF. */
export const somme = (v: number, d: Devise = 'eur'): string => nombre(v, d !== 'xpf' && Math.abs(v) < 10 && v !== 0 ? 2 : 0) + NBSP + DEVISE[d].signe;

/** Somme courte pour l’axe d’un graphique. Les XPF n’ont pas de signe : le titre le dit. */
export function sommeAxe(v: number, d: Devise = 'eur'): string {
  const u = d === 'xpf' ? '' : DEVISE[d].signe;
  if (v >= 1e6) return nombre(v / 1e6, v % 1e6 ? 1 : 0) + NBSP + 'M' + u;
  if (v >= 1e4) return nombre(v / 1e3, v % 1e3 ? 1 : 0) + NBSP + 'k' + u;
  return nombre(v, v > 0 && v < 1 ? 2 : v < 10 && v % 1 ? 1 : 0) + (u && NBSP + u);
}

/** Variation avec son signe : +12,3 %, −4,0 %. */
export function pourcent(x: number | null, d = 1): string {
  if (x === null) return '–';
  const v = nombre(Math.abs(x * 100), Math.abs(x) >= 10 ? 0 : d);
  const nul = /^0(,0+)?$/.test(v);
  return (nul ? '' : x > 0 ? '+' : '−') + v + NBSP + '%';
}

/** Durée en mois : « 7 mois », « 4 ans et 10 mois », « Pas encore ». */
export function duree(mois: number | null): string {
  if (mois === null) return 'Pas encore';
  if (mois < 24) return `${mois}${NBSP}mois`;
  const reste = mois % 12;
  return `${Math.floor(mois / 12)}${NBSP}ans${reste ? ` et ${reste}${NBSP}mois` : ''}`;
}

/** « 15 décembre 2026 », « 1er mai 2026 ». */
export const dateJour = (d: Date): string => `${d.getUTCDate() === 1 ? '1er' : d.getUTCDate()} ${nomMois(d.getUTCMonth())} ${d.getUTCFullYear()}`;

/** Heure de l’appareil : « 23 h 04 », avec la date si ce n’est pas aujourd’hui. */
export function heure(t: number, maintenant = Date.now()): string {
  const d = new Date(t);
  const h = `${d.getHours()}${NBSP}h${NBSP}${String(d.getMinutes()).padStart(2, '0')}`;
  return d.toDateString() === new Date(maintenant).toDateString() ? h : `${h}, le ${d.getDate() === 1 ? '1er' : d.getDate()} ${nomMois(d.getMonth())}`;
}

/** Nombre saisi avec une virgule ou un point ; null s’il est illisible ou hors bornes. */
export function lireNombre(t: string, max: number): number | null {
  const s = t.replace(/\s/g, '').replace(',', '.');
  const v = /^(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : NaN;
  return v >= 0 && v <= max ? v : null;
}

/** Minuscules sans accents, pour la recherche. */
export const normaliser = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[’']/g, ' ')
    .trim();
