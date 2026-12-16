import { describe, expect, it } from 'vitest';
import { decider, finie, sansRienFaire, tirer, valeur } from '../../src/domaine/aveugle.ts';
import { Cours } from '../../src/domaine/cours.ts';
import { avecFichier, lireCours, lireNombre, lireTableau, validerFichier, type Fichier } from '../../src/domaine/fichier.ts';
import { ETAT_INITIAL, exporterEtat, importerEtat, lireEtat } from '../../src/domaine/sauvegarde.ts';
import { adapter, deuxMethodes, rejouer, SCENARIO_INITIAL, type Resultat, type Scenario } from '../../src/domaine/scenario.ts';
import type { CoursMensuels } from '../../src/domaine/types.ts';

// Deux placements inventés, de novembre 2019 à janvier 2020 : calculs refaits à la main.
const vide = { fr: [], usp: [], ep: [], ob: [], btc: [null, 5, 6] };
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

const mois = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('\n');
const am = (i: number) => [2020 + Math.floor(i / 12), String((i % 12) + 1).padStart(2, '0')] as const;
const AUJ = '2026-12-16';
const lu = (texte: string, colonne?: number) => {
  const t = lireTableau(texte);
  return t && lireCours(t, colonne ?? t.proposee, AUJ);
};

describe('fichier de cours', () => {
  it('nombres français et anglais', () => {
    expect(['1 234,56', '1,234.56', '1.234,56', '1234.5', '12,5', '1 234', '98 €', '', 'abc', 'N/A'].map(lireNombre)).toEqual([1234.56, 1234.56, 1234.56, 1234.5, 12.5, 1234, 98, null, null, null]);
  });
  it('CSV français : point-virgule, jour d’abord, virgule décimale, moyenne du mois', () => {
    const t = `Date;Valeur\n` + mois(14, (i) => `05/${am(i)[1]}/${am(i)[0]};100,5\n25/${am(i)[1]}/${am(i)[0]};101,5`);
    expect(lu(t)).toEqual({ debut: '2020-01', fin: '2021-02', valeurs: Array<number>(14).fill(101) });
  });
  it('CSV anglais : clôture proposée, guillemets, mois d’abord, ordre inversé', () => {
    const l = mois(14, (i) => `"${am(i)[1]}/28/${am(i)[0]}","9","1,${100 + i}.50"`).split('\n').reverse().join('\n');
    const t = lireTableau(`"Date","Open","Close"\n${l}`);
    expect(t?.colonnes.map((x) => x.nom)).toEqual(['Open', 'Close']);
    expect([t?.proposee, t?.ambigu]).toEqual([2, false]);
    const r = lu(`"Date","Open","Close"\n${l}`);
    expect(r && 'valeurs' in r && [r.debut, r.valeurs[0], r.valeurs[13]]).toEqual(['2020-01', 1100.5, 1113.5]);
  });
  it('sans en-tête, dates AAAA-MM, ordre ambigu signalé', () => {
    expect(lu(mois(13, (i) => `${am(i)[0]}-${am(i)[1]},${i + 1}`))).toMatchObject({ debut: '2020-01', fin: '2021-01' });
    expect(lireTableau(`d;v\n` + mois(13, (i) => `01/${am(i)[1]}/${am(i)[0]};1`))?.ambigu).toBe(true);
  });
  it('refuse : mois manquant, prix nul, trop court, pas de dates ; ignore le mois en cours et l’avant 2006', () => {
    expect(lu(`d;v\n` + mois(14, (i) => (i === 5 ? '' : `${am(i)[0]}-${am(i)[1]}-01;1`)))).toEqual({ erreur: 'Il manque un mois : 06/2020.' });
    expect(lu(`d;v\n` + mois(14, (i) => `${am(i)[0]}-${am(i)[1]}-01;${i === 5 ? 0 : 1}`))).toHaveProperty('erreur');
    expect(lu(`d;v\n2020-01-01;1`)).toHaveProperty('erreur');
    expect(lireTableau('bonjour\ntout le monde')).toBeNull();
    expect(lireTableau('')).toBeNull();
    const t = `d;v\n2005-12-01;9\n` + Array.from({ length: 252 }, (_, i) => `${2006 + Math.floor(i / 12)}-${am(i)[1]}-01;1`).join('\n');
    expect(lu(t)).toMatchObject({ debut: '2006-01', fin: '2026-11' });
  });
  it('placé sur l’axe des cours et converti', () => {
    const f: Fichier = { nom: 'Test', devise: 'usd', debut: '2019-12', valeurs: [10, 20, 30] };
    const c = new Cours(avecFichier(petit, f));
    expect(c.brut('me')).toEqual([null, 8, 16]);
    expect(c.placements).toContain('me');
    expect(p.placements).not.toContain('me');
    expect(new Cours(avecFichier(petit, { ...f, devise: 'xpf', debut: '2019-10' })).brut('me')[0]).toBeCloseTo(20 * 0.00838, 8);
  });
});

it('sauvegarde : scénarios et fichier gardés, valeurs abîmées écartées', () => {
  const fichier: Fichier = { nom: 'Fonds', devise: 'eur', debut: '2020-01', valeurs: Array<number>(13).fill(2) };
  const e = { ...ETAT_INITIAL, niveau: 'avance' as const, fichier, scenario: S, scenarios: [{ ...S, nom: 'Essai' }] };
  expect(importerEtat(exporterEtat(e, AUJ))).toEqual(e);
  const r = lireEtat({ scenario: { ...S, frais: 99 }, scenarios: [{ ...S }, null, 3], fichier: { ...fichier, valeurs: [1, -2] } });
  expect([r.scenario, r.scenarios, r.fichier]).toEqual([SCENARIO_INITIAL, [], null]);
  expect(validerFichier({ ...fichier, debut: '2020-13' })).toBeNull();
});
