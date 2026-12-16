import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Cours } from '../../src/domaine/cours.ts';
import { completer, passe, repartir } from '../../src/domaine/repartition.ts';
import { ETAT_INITIAL, lireEtat } from '../../src/domaine/sauvegarde.ts';
import { LU, tarifsAnciens } from '../../src/donnees/offres.ts';

const c = new Cours(JSON.parse(readFileSync('public/donnees/mensuel.json', 'utf8')));

it('montants entiers, dont la somme fait toujours le total', () => {
  expect(repartir(10000, [50, 35, 10, 5, 0, 0])).toEqual([5000, 3500, 1000, 500, 0, 0]);
  expect(repartir(33, [50, 35, 10, 5, 0])).toEqual([16, 12, 3, 2, 0]);
  for (const n of [1, 7, 99, 1234567]) expect(repartir(n, [70, 20, 5, 5]).reduce((t, v) => t + v, 0)).toBe(n);
});
describe('compléter sans vendre', () => {
  const P = [50, 35, 10, 5, 0];
  it('sans rien posséder : le partage simple', () => {
    expect(completer(10000, [0, 0, 0, 0, 0], P).ajouts).toEqual([5000, 3500, 1000, 500, 0]);
  });
  it('rétablit le partage quand l’ajout suffit', () => {
    const r = completer(5000, [2000, 3000, 0, 0, 0], P);
    expect(r.ajouts).toEqual([3000, 500, 1000, 500, 0]);
    expect(r.trop).not.toContain(true);
  });
  it('ligne en trop : rien à y ajouter, et l’ajout nécessaire suffit vraiment', () => {
    const avant = [8000, 0, 2000, 0, 0];
    const r = completer(1000, avant, P);
    expect(r.trop).toEqual([true, false, true, false, false]);
    expect([r.ajouts[0], r.ajouts[2]]).toEqual([0, 0]);
    expect(r.ajouts.reduce((t, v) => t + v, 0)).toBe(1000);
    expect(r.requis).toBe(10000);
    expect(completer(10000, avant, P)).toMatchObject({ ajouts: [2000, 7000, 0, 1000, 0], trop: [false, false, false, false, false] });
  });
  it('placement sans part prévue : aucun ajout ne suffit', () => {
    expect(completer(1000, [0, 0, 0, 0, 500], P)).toMatchObject({ requis: null, trop: [false, false, false, false, true] });
  });
  it('l’ajout est toujours partagé en entier, jamais en négatif', () => {
    for (const n of [0, 1, 7, 999, 123457])
      for (const a of [[0, 0, 0, 0, 0], [333, 1, 77, 9, 0], [1, 99999, 0, 0, 13]]) {
        const { ajouts } = completer(n, a, P);
        expect(ajouts.reduce((t, v) => t + v, 0)).toBe(n);
        expect(Math.min(...ajouts)).toBeGreaterThanOrEqual(0);
      }
  });
});
it('un seul placement : mêmes mesures que sa fiche', () => {
  const r = passe(c, { us: 100 }, 'eur');
  const m = c.mesurer(c.fenetre('us', 20));
  expect(r?.mesures.total).toBeCloseTo(m.total, 8);
  expect(r?.mesures.pireBaisse).toBeCloseTo(m.pireBaisse, 8);
  expect(r?.recent).toBeNull();
});
it('partage : même période pour chaque placement, période raccourcie par une série courte', () => {
  const r = passe(c, { us: 60, ob: 30, or: 10 }, 'eur');
  expect(r?.seuls.map((x) => x.k)).toEqual(['us', 'ob', 'or']);
  const seuls = r?.seuls.map((x) => x.mesures.total) ?? [];
  expect(r?.mesures.total).toBeGreaterThan(Math.min(...seuls));
  expect(r?.mesures.total).toBeLessThan(Math.max(...seuls));
  const d = passe(c, { us: 95, dot: 5 }, 'eur');
  expect(d).toMatchObject({ recent: 'dot', ans: 5 });
  // Jamais un départ à quelques centimes pour le bitcoin.
  expect(passe(c, { us: 90, btc: 10 }, 'eur')).toMatchObject({ recent: 'btc', ans: 10 });
  expect(passe(c, { us: 60 }, 'eur')).toBeNull();
});
it('favoris et répartition relus, valeurs abîmées écartées', () => {
  expect(lireEtat({ favoris: ['btc', 'zz', 'or'], repartition: { us: 50, or: 900, zz: 3 } })).toEqual({ ...ETAT_INITIAL, favoris: ['or', 'btc'], repartition: { us: 50 } });
  expect(lireEtat({})).toEqual(ETAT_INITIAL);
});
it('tarifs : anciens après trois mois', () => {
  expect(tarifsAnciens(Date.parse(LU) + 90 * 864e5)).toBe(false);
  expect(tarifsAnciens(Date.parse(LU) + 93 * 864e5)).toBe(true);
});
