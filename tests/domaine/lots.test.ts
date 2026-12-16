import { describe, expect, it } from 'vitest';
import { decider, finie, sansRienFaire, tirer, valeur } from '../../src/domaine/aveugle.ts';
import { Cours, dernierJour } from '../../src/domaine/cours.ts';
import { dateJour, lireNombre } from '../../src/domaine/format.ts';
import { melanger, reperer } from '../../src/domaine/mots.ts';
import { ETAT_INITIAL, exporterEtat, importerEtat, lireEtat } from '../../src/domaine/sauvegarde.ts';
import { adapter, deuxMethodes, rejouer, SCENARIO_INITIAL, type Resultat, type Scenario } from '../../src/domaine/scenario.ts';
import type { CoursMensuels } from '../../src/domaine/types.ts';

// Deux placements inventés, de novembre 2019 à janvier 2020 : calculs refaits à la main.
const vide = { obus: [], ag: [], eth: [], dot: [], dol: [], eu: [], fr: [], usp: [], ep: [], ob: [], btc: [null, 5, 6] };
const petit: CoursMensuels = { debut: '2019-11', series: { ...vide, us: [100, 110, 99], or: [50, 50, 60], prix: [100, 101, 102], fx: [1, 1.25, 1.25] } };
const p = new Cours(petit);
const S: Scenario = { devise: 'eur', somme: 1000, mensuel: 100, annee: 2019, mois: 10, frais: 0, parts: { us: 50, or: 50 }, equilibre: false };
const ok = (c: Cours, s: Scenario): Resultat => {
  const r = rejouer(c, s);
  if ('refus' in r) throw new Error(r.refus);
  return r;
};

describe('scénario, vérifié à la main sur 3 mois', () => {
  it('versements sans rééquilibrage', () => {
    // Mois 1 : 500 + 500. Mois 2 : 550 + 500, puis 100 : 600 + 550. Mois 3 : 540 + 660, puis 100 : 1 300.
    const r = ok(p, S);
    expect(r.valeurs.map((v) => Math.round(v * 100) / 100)).toEqual([1000, 1150, 1300]);
    expect(r.verses).toEqual([1000, 1100, 1200]);
    expect([r.creux, r.sous, r.frais]).toEqual([0, 0, 0]);
    expect(r.reel).toBeCloseTo((1300 * 100) / 102, 6);
  });
  it('rééquilibrage en janvier : sans effet sur le mois même, visible ensuite', () => {
    const long: CoursMensuels = { debut: '2019-12', series: { ...vide, us: [100, 200, 100], or: [100, 100, 100], prix: [1, 1, 1], fx: [1, 1, 1] } };
    const s = { ...S, mensuel: 0, mois: 11 };
    // Sans : 500 → 1000 → 500. Avec : 1 500 partagés en 750 et 750, puis 375 + 750.
    expect(ok(new Cours(long), s).valeurs.at(-1)).toBeCloseTo(1000, 6);
    expect(ok(new Cours(long), { ...s, equilibre: true }).valeurs.at(-1)).toBeCloseTo(1125, 6);
  });
  it('frais : 1,2 % par an sur deux mois', () => {
    const plat: CoursMensuels = { debut: '2019-11', series: { ...vide, us: [100, 100, 100], or: [], prix: [1, 1, 1], fx: [1, 1, 1] } };
    const r = ok(new Cours(plat), { ...S, mensuel: 0, frais: 1.2, parts: { us: 100 } });
    expect(r.valeurs.at(-1)).toBeCloseTo(1000 * 0.988 ** (2 / 12), 8);
    expect(r.frais).toBeCloseTo(1000 - 1000 * 0.988 ** (2 / 12), 8);
    expect(r.sous).toBe(2);
  });
  it('creux et mois sous le total versé', () => {
    const r = ok(p, { ...S, somme: 1000, mensuel: 0, parts: { us: 100 } });
    expect(r.creux).toBeCloseTo(110, 6);
    expect(r.sous).toBe(1);
  });
  it('refuse : total différent de 100 %, somme nulle, série pas commencée, départ trop tardif', () => {
    expect(rejouer(p, { ...S, parts: { us: 50 } })).toEqual({ refus: 'total' });
    expect(rejouer(p, { ...S, somme: 0, mensuel: 0 })).toEqual({ refus: 'somme' });
    expect(rejouer(p, { ...S, parts: { btc: 100 } })).toEqual({ refus: 'debut', cle: 'btc' });
    expect(rejouer(p, { ...S, annee: 2020, mois: 0 })).toEqual({ refus: 'fin' });
    expect(rejouer(p, { ...S, annee: 2019, mois: 0 })).toEqual({ refus: 'debut', cle: 'us' });
  });
  it('une fois ou chaque mois : même total', () => {
    const r = deuxMethodes(p, S);
    expect(r?.total).toBe(1200);
    expect(r?.unique.verses.at(-1)).toBeCloseTo(1200, 8);
    expect(r?.mensuel.verses).toEqual([400, 800, 1200]);
    // Or et actions : 400, puis 420 + 400, puis (220+200→198+…) recalculé sans les fonctions de l’appli.
    expect(r?.mensuel.valeurs.at(-1)).toBeCloseTo((200 / 100 + 200 / 110 + 200 / 99) * 99 + (200 / 50 + 200 / 50 + 200 / 60) * 60, 6);
  });
  it('en dollars, aucune inflation ; la devise change l’échelle', () => {
    expect(ok(p, { ...S, devise: 'usd' }).reel).toBeNull();
    expect(adapter(SCENARIO_INITIAL, 'xpf')).toMatchObject({ somme: 100000, mensuel: 10000, devise: 'xpf' });
  });
});

describe('à l’aveugle', () => {
  const n = 80;
  const c = new Cours({ debut: '2010-01', series: { ...vide, btc: [], us: Array.from({ length: n }, (_, i) => 100 + i), or: [], prix: Array<number>(n).fill(1), fx: Array<number>(n).fill(1) } });
  it('tire une période complète de 5 ans, même aux limites du hasard', () => {
    for (const a of [0, 0.5, 0.999999]) expect(tirer(c, () => a).valeurs).toHaveLength(61);
  });
  it('garder jusqu’au bout équivaut à ne rien faire', () => {
    let q = tirer(c, () => 0);
    while (!finie(q)) q = decider(q, 'garder');
    expect(valeur(q)).toBeCloseTo(sansRienFaire(q), 8);
    expect(valeur(q)).toBeCloseTo(1600, 8);
    expect(decider(q, 'vendre')).toBe(q);
  });
  it('ajouter, vendre, racheter', () => {
    const q0 = tirer(c, () => 0); // mois 12 : 1 120 €
    const q1 = decider(q0, 'renforcer'); // 1 220 € au cours de 1 120, puis cours de 1 150
    expect(valeur(q1)).toBeCloseTo((1220 * 1150) / 1120, 8);
    const q2 = decider(q1, 'vendre');
    expect(q2.parts).toBe(0);
    expect(valeur(q2)).toBeCloseTo(valeur(q1), 8);
    const q3 = decider(q2, 'racheter'); // racheté à 1 180, puis 1 210
    expect(valeur(q3)).toBeCloseTo((valeur(q2) * 1210) / 1180, 8);
    expect(sansRienFaire(q3)).toBeCloseTo(1210 + 100, 8);
  });
});

it('sauvegarde : scénarios gardés, valeurs abîmées et ancien fichier importé écartés', () => {
  const e = { ...ETAT_INITIAL, niveau: 'pratique' as const, scenario: S, scenarios: [{ ...S, nom: 'Essai' }] };
  expect(importerEtat(exporterEtat(e, '2026-12-16'))).toEqual(e);
  const r = lireEtat({ scenario: { ...S, frais: 99 }, scenarios: [{ ...S }, null, 3], comparaison: ['us', 'me', 'or'], fichier: { nom: 'Ancien' } });
  expect([r.scenario, r.scenarios, r.comparaison]).toEqual([SCENARIO_INITIAL, [], ['us', 'or']]);
  expect(r).not.toHaveProperty('fichier');
});

it('nombre saisi : virgule ou point, bornes', () => {
  expect(['0,3', '0.3', '1 000', '', 'abc', '-1', '11', '1,2,3', '5,'].map((t) => lireNombre(t, 1000))).toEqual([0.3, 0.3, 1000, null, null, null, 11, null, 5]);
  expect(lireNombre('11', 10)).toBeNull();
});

it('dernier jour du bitcoin : prix et date', () => {
  const d = dernierJour({ debut: '2026-11-30', usd: [10, 11], eur: [9, 10] });
  expect(d && [dateJour(d.date), d.prix.usd, d.prix.eur, Math.round(d.prix.xpf)]).toEqual(['1er décembre 2026', 11, 10, 1193]);
  expect(dernierJour({ debut: '2026-11-30', usd: [], eur: [] })).toBeNull();
});

describe('mots du lexique', () => {
  it('le plus long d’abord, au pluriel, une seule fois, sans couper un mot', () => {
    const r = reperer(['Les intérêts composés et les intérêts.', 'Des actions, une action, une réaction.'], ['Action', 'Intérêts', 'Intérêts composés']);
    expect(r[0]).toEqual(['Les ', { mot: 'Intérêts composés', ecrit: 'intérêts composés' }, ' et les ', { mot: 'Intérêts', ecrit: 'intérêts' }, '.']);
    expect(r[1]).toEqual(['Des ', { mot: 'Action', ecrit: 'actions' }, ', une action, une réaction.']);
  });
  it('mélanger garde toutes les réponses', () => {
    expect(melanger([1, 2, 3], () => 0)).toEqual([2, 3, 1]);
    expect([...melanger([1, 2, 3, 4])].sort()).toEqual([1, 2, 3, 4]);
  });
});
