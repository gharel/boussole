// Cours du jour (spec 009) : lecture des réponses et prix dans les trois devises. Aucun appel réseau ici.
import type { Trois } from './cours.ts';
import { XPF_POUR_UN_EURO } from './format.ts';
import type { ClePlacement, Devise } from './types.ts';

/** Prix en dollars, heure du prix, et prix 24 heures plus tôt quand la source le donne. */
export interface Cote {
  usd: number;
  quand: number;
  hier?: number;
}
/** `eu` : dollars pour 1 €. */
export type CleDirect = 'btc' | 'eth' | 'dot' | 'eu' | 'or' | 'ag';
export type Cotes = Partial<Record<CleDirect, Cote>>;

const ACTIFS: Record<string, CleDirect> = { btc: 'btc', eth: 'eth', dot: 'dot', eur: 'eu' };
export const METAUX = { or: 'XAU', ag: 'XAG' } as const;

const valide = (usd: number, quand: number) => Number.isFinite(usd) && usd > 0 && Number.isFinite(quand);

/** Réponse de Coin Metrics : une ligne par actif. */
export function lireReferences(brut: unknown): Cotes {
  const lignes = (brut as { data?: unknown } | null)?.data;
  const r: Cotes = {};
  if (!Array.isArray(lignes)) return r;
  for (const l of lignes as { asset?: string; time?: string; ReferenceRateUSD?: string }[]) {
    const cle = ACTIFS[l.asset ?? ''];
    const [usd, quand] = [Number(l.ReferenceRateUSD), Date.parse(l.time ?? '')];
    if (cle && valide(usd, quand)) r[cle] = { usd, quand };
  }
  return r;
}

/** Réponse de gold-api.com pour un métal, en dollars l’once. */
export function lireMetal(brut: unknown): Cote | null {
  const b = brut as { price?: unknown; currency?: unknown; updatedAt?: unknown } | null;
  const [usd, quand] = [Number(b?.price), Date.parse(String(b?.updatedAt))];
  return b?.currency === 'USD' && valide(usd, quand) ? { usd, quand } : null;
}

/** Ajoute le prix de la veille aux cotes du moment. */
export function avecVeille(cotes: Cotes, veille: Cotes): Cotes {
  const r: Cotes = { ...cotes };
  for (const k of Object.keys(cotes) as CleDirect[]) {
    const [c, v] = [cotes[k], veille[k]];
    if (c && v) r[k] = { ...c, hier: v.usd };
  }
  return r;
}

export interface PrixDirect {
  trois: Trois;
  quand: number;
  /** Variation sur 24 heures, dans la devise demandée. */
  variation: number | null;
}

/** Prix d’une unité du placement. `secours` : dernier taux euro/dollar publié, si celui du jour manque. */
export function prixDirect(cotes: Cotes, k: ClePlacement, d: Devise, secours: number): PrixDirect | null {
  const change = cotes.eu;
  // Un dollar se lit avec le cours de l’euro.
  const c = k === 'dol' ? change && { ...change, usd: 1, hier: 1 } : cotes[k as CleDirect];
  const taux = change?.usd ?? secours;
  if (!c || !taux) return null;
  const eur = c.usd / taux;
  const hier = d === 'usd' ? c.hier : c.hier && change?.hier ? c.hier / change.hier : undefined;
  return { trois: { usd: c.usd, eur, xpf: eur * XPF_POUR_UN_EURO }, quand: c.quand, variation: hier ? (d === 'usd' ? c.usd : eur) / hier - 1 : null };
}
