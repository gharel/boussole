import { describe, expect, it } from 'vitest';
import { mesures } from '../../src/domaine/mesures.ts';
import { A_NE_PAS_MANQUER, DIVERSIFIER } from '../../src/donnees/conseils.ts';
import { LECON } from '../../src/donnees/lecons';
import { allerRetour, COUTS, CRITERES, OFFRES, SOURCES_OFFRES } from '../../src/donnees/offres.ts';

const mots = (p: string) => p.split(/\s+/).filter((m) => /[\p{L}\d]/u.test(m)).length;

describe('meilleur moment', () => {
  it('plus grande hausse depuis un creux, avec ses deux mois', () => {
    expect(mesures([100, 50, 80, 150, 120], 0, 2020)).toMatchObject({ meilleureHausse: 2, hausseDe: 1, hausseA: 3 });
    // Le plus bas de toute la période vient après la plus grande hausse : il ne compte pas.
    expect(mesures([100, 300, 40, 60], 0, 2020)).toMatchObject({ meilleureHausse: 2, hausseDe: 0, hausseA: 1 });
    expect(mesures([3, 2, 1], 0, 2020)).toMatchObject({ meilleureHausse: 0, hausseDe: 0, hausseA: 0 });
  });
  it('meilleure année civile', () => {
    const v = [...Array<number>(12).fill(100), ...Array<number>(12).fill(150), 120];
    expect(mesures(v, 11, 2019).meilleureAnnee).toEqual({ valeur: expect.closeTo(0.5) as number, annee: 2020 });
  });
});

describe('conseils et offres', () => {
  it.each([...DIVERSIFIER, ...A_NE_PAS_MANQUER].map((x) => [x.titre, x] as const))('%s : phrases courtes, leçon existante', (_, x) => {
    for (const t of x.texte) for (const p of t.split(/(?<=[.!?:])\s+/)) expect(mots(p), p).toBeLessThanOrEqual(20);
    if (x.lecon) expect(LECON.has(x.lecon), x.lecon).toBe(true);
  });
  it('une case par offre, ordre alphabétique, aucun lien de parrainage', () => {
    for (const x of CRITERES) expect(Object.keys(x.cases).sort()).toEqual(OFFRES.map((o) => o.id));
    expect(COUTS.map((o) => o.nom)).toEqual(OFFRES.map((o) => o.nom));
    for (const s of SOURCES_OFFRES) expect(s.url).not.toMatch(/[?&]|parrain|referral/);
  });
  it('aller-retour : commission deux fois, ou deux frais fixes', () => {
    expect(100 - allerRetour(100, { taux: 0.015 })).toBeCloseTo(2.9775);
    expect(100 - allerRetour(100, { fixe: 0.9 })).toBeCloseTo(1.8);
  });
});
