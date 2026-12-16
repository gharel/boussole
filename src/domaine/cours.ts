// Accès aux cours mensuels : dates, devises, inflation, périodes.
import { nomMois, XPF_POUR_UN_EURO } from './format.ts';
import { mesures, type Mesures } from './mesures.ts';
import { DEVISES, PLACEMENTS, type ClePlacement, type CleSerie, type CoursMensuels, type Devise, type Periode } from './types.ts';

/** Morceau de série sans trou : `x0` est le rang de son premier mois. */
export interface Fenetre {
  x0: number;
  valeurs: number[];
  /** La série commence après le début demandé. */
  partielle: boolean;
}

export class Cours {
  private readonly donnees: CoursMensuels;
  private readonly an0: number;
  private readonly mois0: number;

  constructor(donnees: CoursMensuels) {
    this.donnees = donnees;
    const [a = 2006, m = 1] = donnees.debut.split('-').map(Number);
    this.an0 = a;
    this.mois0 = m - 1;
  }

  brut(k: CleSerie): readonly (number | null)[] {
    return this.donnees.series[k] ?? [];
  }
  /** Rang du premier et du dernier cours ; −1 si la série est vide. */
  premier(k: CleSerie): number {
    return this.brut(k).findIndex((v) => v !== null);
  }
  dernier(k: CleSerie): number {
    return this.brut(k).findLastIndex((v) => v !== null);
  }
  /** Placements dont la série est publiée (une licence non confirmée laisse une série vide). */
  get placements(): ClePlacement[] {
    return PLACEMENTS.filter((k) => this.premier(k) >= 0);
  }
  /** Dernier mois connu, toutes séries confondues. */
  get fin(): number {
    return Math.max(...this.placements.map((k) => this.dernier(k)));
  }

  annee(i: number): number {
    return this.an0 + Math.floor((this.mois0 + i) / 12);
  }
  mois(i: number): number {
    return (this.mois0 + i) % 12;
  }
  date(i: number): string {
    return `${nomMois(this.mois(i))} ${this.annee(i)}`;
  }
  rang(annee: number, mois: number): number {
    return (annee - this.an0) * 12 + mois - this.mois0;
  }

  /** Unités de la devise pour 1 € au mois i. */
  taux(d: Devise, i: number): number {
    return d === 'usd' ? (this.brut('fx')[i] ?? 0) : d === 'xpf' ? XPF_POUR_UN_EURO : 1;
  }

  /** Série dans une devise, ou aux prix français du dernier mois connu (jamais en dollars). */
  serie(k: CleSerie, d: Devise = 'eur', reel = false): (number | null)[] {
    const prix = this.brut('prix');
    const prixFin = prix[this.dernier('prix')] ?? null;
    return this.brut(k).map((v, i) => {
      if (v === null) return null;
      if (!reel || d === 'usd') return v * this.taux(d, i);
      const p = prix[i] ?? null;
      return p === null || prixFin === null ? null : (v * this.taux(d, i) * prixFin) / p;
    });
  }

  /** Les `ans` dernières années d’une série, jusqu’au mois `fin` (par défaut, son dernier). */
  fenetre(k: CleSerie, ans: Periode, d: Devise = 'eur', reel = false, fin?: number): Fenetre {
    const s = this.serie(k, d, reel);
    const f = Math.min(
      fin ?? Infinity,
      s.findLastIndex((v) => v !== null),
    );
    const voulu = Math.max(0, f - ans * 12);
    const x0 = Math.max(
      voulu,
      s.findIndex((v) => v !== null),
    );
    return { x0, valeurs: s.slice(x0, f + 1).filter((v) => v !== null), partielle: x0 > voulu };
  }

  mesurer(f: Pick<Fenetre, 'x0' | 'valeurs'>): Mesures {
    return mesures(f.valeurs, this.mois(f.x0), this.annee(f.x0));
  }

  /**
   * Dernière valeur dans les trois devises : prix si le placement en a un,
   * sinon ce que valent 100 € placés au mois `x0`.
   */
  troisDevises(k: ClePlacement, aUnPrix: boolean, x0: number): { devise: Devise; valeur: number }[] {
    const fin = this.dernier(k);
    const v = this.brut(k)[fin] ?? 0;
    const euros = aUnPrix ? v : (v / (this.brut(k)[x0] ?? v)) * 100;
    return DEVISES.map((devise) => ({ devise, valeur: euros * this.taux(devise, fin) }));
  }
}

/** Ramène une série à `base` à son premier mois. */
export const rebaser = (v: readonly number[], base = 100): number[] => v.map((x) => (x / (v[0] ?? x)) * base);
