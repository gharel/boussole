// Lecture des sources, contrôles et séries mensuelles (spec 001). Aucune entrée ni sortie ici : tout se teste.
import type { CleSerie, CoursMensuels, Derniers, Jours } from '../../src/domaine/types.ts';

/** Une source nettoyée : [date, valeur…], la date en AAAA-MM ou AAAA-MM-JJ. */
export type Lignes = [date: string, ...valeurs: (number | null)[]][];

export const DEPUIS = '2006-01';

/** CSV simple de nos sources (aucune valeur entre guillemets avec virgule dans les colonnes lues). */
export function lireCsv(texte: string): Record<string, string>[] {
  const [entete = '', ...lignes] = texte.replace(/^\uFEFF/, '').trim().split(/\r?\n/);
  const noms = entete.split(',');
  return lignes.map((l) => {
    const v = l.split(',');
    return Object.fromEntries(noms.map((n, i) => [n, v[i] ?? '']));
  });
}

const nombre = (s: string | undefined): number | null => (s === undefined || s.trim() === '' || Number.isNaN(Number(s)) ? null : Number(s));

/** Colonnes d’un CSV vers des lignes datées, triées, depuis 2006. */
export function extraire(texte: string, date: string, valeurs: string[], garder: (l: Record<string, string>) => boolean = () => true, longueur = 10): Lignes {
  return lireCsv(texte)
    .filter(garder)
    .map((l): Lignes[number] => [(l[date] ?? '').slice(0, longueur), ...valeurs.map((v) => nombre(l[v]))])
    .filter((l) => l[0] >= DEPUIS && l[1] !== null && l[1] !== undefined)
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
}

export const moisSuivant = (m: string): string => {
  const [a = 0, n = 0] = m.split('-').map(Number);
  return n === 12 ? `${a + 1}-01` : `${a}-${String(n + 1).padStart(2, '0')}`;
};
const jourSuivant = (j: string): string => new Date(Date.parse(j) + 86_400_000).toISOString().slice(0, 10);

export interface Regles {
  pas: 'mois' | 'jour' | 'jour-ouvre';
  /** Un prix est toujours positif ; un taux peut être nul ou négatif. */
  prix: boolean;
  /** Variation d’une valeur à la suivante au-delà de laquelle on prévient. */
  anormal?: number;
}

/** Erreurs (la source est refusée) et alertes (la source est gardée, à relire). */
export function controler(nouvelles: Lignes, anciennes: Lignes, r: Regles): { erreurs: string[]; alertes: string[] } {
  const erreurs: string[] = [];
  const alertes: string[] = [];
  if (nouvelles.length === 0) return { erreurs: ['aucune valeur'], alertes };
  nouvelles.forEach(([date, v], i) => {
    if (r.prix && (v ?? 0) <= 0) erreurs.push(`${date} : prix nul ou négatif`);
    const avant = nouvelles[i - 1];
    if (!avant) return;
    if (date <= avant[0]) erreurs.push(`${date} : date en double ou en désordre`);
    else if (r.pas === 'mois' && moisSuivant(avant[0]) !== date) erreurs.push(`${date} : trou après ${avant[0]}`);
    else if (r.pas === 'jour' && jourSuivant(avant[0]) !== date) erreurs.push(`${date} : trou après ${avant[0]}`);
    else if (r.pas === 'jour-ouvre' && Date.parse(date) - Date.parse(avant[0]) > 10 * 86_400_000) erreurs.push(`${date} : trou après ${avant[0]}`);
    if (r.anormal && avant[1] && v && Math.abs(v / avant[1] - 1) > r.anormal) alertes.push(`${date} : variation de ${Math.round((v / avant[1] - 1) * 100)} %`);
  });
  const fin = nouvelles.at(-1)?.[0] ?? '';
  const ancienneFin = anciennes.at(-1)?.[0] ?? '';
  if (fin < ancienneFin) erreurs.push(`s’arrête en ${fin}, avant la version gardée (${ancienneFin})`);
  if (anciennes[0] && (nouvelles[0]?.[0] ?? '') > anciennes[0][0]) erreurs.push('le début de la série a disparu');
  return { erreurs, alertes };
}

/** Moyenne par mois d’une série quotidienne. */
export function moyennes(lignes: Lignes): Map<string, number> {
  const sommes = new Map<string, [number, number]>();
  for (const [date, v] of lignes) {
    if (v === null || v === undefined) continue;
    const m = date.slice(0, 7);
    const s = sommes.get(m) ?? [0, 0];
    sommes.set(m, [s[0] + v, s[1] + 1]);
  }
  return new Map([...sommes].map(([m, [s, n]]) => [m, s / n]));
}

/**
 * Valeur, un mois plus tard, de 1 placé dans une obligation à 10 ans émise au pair au taux `avant`,
 * quand le taux du marché est devenu `apres` (taux en fraction). Coupon d’un mois compris.
 */
export function moisObligation(avant: number, apres: number): number {
  const n = 119 / 12;
  const prix = Math.abs(apres) < 1e-9 ? 1 + avant * n : (avant * (1 - (1 + apres) ** -n)) / apres + (1 + apres) ** -n;
  return prix + avant / 12;
}

export interface Sources {
  sp500: Lignes; // mois, prix, dividende annuel
  or: Lignes;
  change: Lignes; // jours ouvrés, dollars pour 1 €
  actionsFrance: Lignes;
  tauxFrance: Lignes; // % par an
  depot: Lignes; // jours, % par an
  prixFrance: Lignes;
  bitcoin: Lignes; // jours, dollars
  ether: Lignes;
  polkadot: Lignes;
  argent: Lignes; // mois, dollars
  tauxUS: Lignes; // jours ouvrés, % par an
}

const arrondi = (x: number | null, chiffres = 6): number | null => (x === null || !Number.isFinite(x) ? null : Number(x.toPrecision(chiffres)));

/** Séries mensuelles en euros. Seuls les mois terminés comptent ; une série en retard finit par des valeurs nulles. */
export function calculer(s: Sources, aujourdhui: string): CoursMensuels {
  const moisCourant = aujourdhui.slice(0, 7);
  const change = moyennes(s.change);
  const depot = moyennes(s.depot);
  const btc = moyennes(s.bitcoin);
  const eth = moyennes(s.ether);
  const dot = moyennes(s.polkadot);
  const tauxUS = moyennes(s.tauxUS);
  const simple = (l: Lignes) => new Map(l.map(([m, v]) => [m, v ?? null]));
  const or = simple(s.or);
  const ag = simple(s.argent);
  const fr = simple(s.actionsFrance);
  const taux = simple(s.tauxFrance);
  const prix = simple(s.prixFrance);
  const sp = new Map(s.sp500.map(([m, p, d]) => [m, { p: p ?? null, d: d ?? null }]));
  // La moyenne du dernier mois du S&P 500 peut être partielle : un mois compte quand le suivant est paru.
  const finSp = s.sp500.at(-2)?.[0] ?? '';

  const mois: string[] = [];
  for (let m = DEPUIS; m < moisCourant; m = moisSuivant(m)) mois.push(m);

  const o: Record<Exclude<CleSerie, 'me'>, (number | null)[]> = { us: [], usp: [], fr: [], or: [], ag: [], ob: [], obus: [], btc: [], eth: [], dot: [], dol: [], eu: [], ep: [], prix: [], fx: [] };
  let us: number | null = 1;
  let ob: number | null = 1;
  let obus: number | null = 1;
  let ep: number | null = 1;
  let dividende = 0;
  let avant: { p: number | null; t: number | null; tus: number | null; d: number | null } | null = null;
  for (const m of mois) {
    const fx = change.get(m) ?? null;
    const a = sp.get(m);
    const p = a && m <= finSp ? a.p : null;
    // Dividende pas encore publié : la dernière valeur connue est reprise.
    dividende = a?.d || dividende;
    const t = taux.get(m) ?? null;
    const tus = tauxUS.get(m) ?? null;
    if (avant) {
      us = us !== null && p !== null && avant.p ? us * ((p + dividende / 12) / avant.p) : null;
      ob = ob !== null && t !== null && avant.t !== null ? ob * moisObligation(avant.t / 100, t / 100) : null;
      obus = obus !== null && tus !== null && avant.tus !== null ? obus * moisObligation(avant.tus / 100, tus / 100) : null;
      ep = ep !== null && avant.d !== null ? ep * (1 + avant.d / 1200) : null;
    }
    avant = { p, t, tus, d: depot.get(m) ?? null };
    const enEuros = (v: number | null | undefined) => (v === null || v === undefined || fx === null ? null : v / fx);
    o.us.push(enEuros(us));
    o.usp.push(enEuros(p));
    o.fr.push(fr.get(m) ?? null);
    o.or.push(enEuros(or.get(m)));
    o.ob.push(ob);
    o.ag.push(enEuros(ag.get(m)));
    o.obus.push(enEuros(obus));
    o.btc.push(enEuros(btc.get(m)));
    o.eth.push(enEuros(eth.get(m)));
    o.dot.push(enEuros(dot.get(m)));
    o.dol.push(enEuros(1));
    o.eu.push(fx === null ? null : 1);
    o.ep.push(ep);
    o.prix.push(prix.get(m) ?? null);
    o.fx.push(fx);
  }
  const series = Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.map((x) => arrondi(x))])) as CoursMensuels['series'];
  return { debut: DEPUIS, series };
}

/** Cours quotidiens d’une crypto, en dollars et en euros (le week-end garde le taux du vendredi). */
export function jours(cours: Lignes, change: Lignes): Jours {
  const debut = cours[0]?.[0] ?? '';
  const usd: number[] = [];
  const eur: number[] = [];
  let i = 0;
  let fx = 1;
  for (const [jour, v] of cours) {
    for (let c = change[i]; c && c[0] <= jour; c = change[i]) {
      fx = c[1] ?? fx;
      i++;
    }
    usd.push(arrondi(v ?? null, 5) ?? 0);
    eur.push(arrondi((v ?? 0) / fx, 5) ?? 0);
  }
  return { debut, usd, eur };
}

/** Dernières valeurs publiées : changes et taux d’État. */
export function derniers(s: Pick<Sources, 'change' | 'tauxUS' | 'tauxFrance'>): Derniers {
  const fin = (l: Lignes) => {
    const d = l.findLast((x) => x[1] !== null);
    return { date: d?.[0] ?? '', valeur: d?.[1] ?? 0 };
  };
  return { change: fin(s.change), obus: fin(s.tauxUS), ob: fin(s.tauxFrance) };
}
