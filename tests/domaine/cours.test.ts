import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { calculer, controler, derniers, jours, moisObligation, type Lignes, type Sources } from '../../outils/cours/calcul.ts';
import { avecVeille, lireMetal, lireReferences, prixDirect } from '../../src/domaine/direct.ts';
import { bougiesJour, bougiesMois } from '../../src/domaine/bougies.ts';
import { Cours, rebaser } from '../../src/domaine/cours.ts';
import { graduations } from '../../src/domaine/echelle.ts';
import { duree, pourcent, somme, sommeAxe } from '../../src/domaine/format.ts';
import { baisses, departs, mesures } from '../../src/domaine/mesures.ts';
import { ETAT_INITIAL, exporterEtat, importerEtat, lireEtat } from '../../src/domaine/sauvegarde.ts';
import { ancreComparaison, lireAncre } from '../../src/app/routage.ts';

// Copie des sources au 16 décembre 2026 : les chiffres de contrôle de docs/SOURCES.md ne bougent pas.
const source = (cle: string): Lignes =>
  readFileSync(new URL(`../figes/${cle}.csv`, import.meta.url), 'utf8')
    .trim()
    .split('\n')
    .map((l) => {
      const [d = '', ...v] = l.split(',');
      return [d, ...v.map((x) => (x === '' ? null : Number(x)))];
    });
const S: Sources = {
  sp500: source('sp500'),
  or: source('or'),
  change: source('change'),
  actionsFrance: [],
  tauxFrance: source('tauxFrance'),
  depot: source('depot'),
  prixFrance: source('prixFrance'),
  bitcoin: source('bitcoin'),
  ether: source('ether'),
  polkadot: source('polkadot'),
  argent: source('argent'),
  tauxUS: source('tauxUS'),
};
const donnees = calculer(S, '2026-12-16');
const c = new Cours(donnees);
const txt = (s: string) => s.replace(/\s/g, ' ');

describe('chiffres de contrôle (docs/SOURCES.md), 10 000 € de novembre 2006 à novembre 2026', () => {
  it.each([
    ['us', 89633, 0.1159, -0.464],
    ['usp', 61964, 0.0955, -0.486],
    ['or', 70841, 0.1028, -0.343],
    ['ob', 13921, 0.0167, -0.281],
    ['prix', 14529, 0.0189, null],
  ] as const)('%s', (k, valeur, parAn, pire) => {
    const f = c.fenetre(k, 20);
    expect(c.date(f.x0)).toBe('novembre 2006');
    expect(f.valeurs).toHaveLength(241);
    const m = c.mesurer(f);
    expect(Math.abs((10000 * (1 + m.total)) / valeur - 1)).toBeLessThan(0.001);
    expect(m.parAn).toBeCloseTo(parAn, 3);
    if (pire) expect(m.pireBaisse).toBeCloseTo(pire, 3);
  });
  it('dates de la pire baisse des actions', () => {
    const f = c.fenetre('us', 20);
    const m = c.mesurer(f);
    expect([c.date(f.x0 + m.de), c.date(f.x0 + m.a)]).toEqual(['juin 2007', 'mars 2009']);
  });
});

describe('calcul des séries', () => {
  it('ne garde que les mois terminés', () => {
    expect(c.date(c.fin)).toBe('novembre 2026');
    expect(calculer(S, '2027-01-02').series.us.at(-1)).toBeNull();
  });
  it('une source en retard finit par des valeurs nulles, sans trou ailleurs', () => {
    const r = new Cours(calculer({ ...S, or: S.or.slice(0, -2) }, '2026-12-16'));
    expect(r.date(r.dernier('or'))).toBe('septembre 2026');
    expect(r.date(r.dernier('us'))).toBe('novembre 2026');
    expect(r.fenetre('or', 1).valeurs).toHaveLength(13);
  });
  it('reprend le dernier dividende connu', () => {
    expect(S.sp500.at(-1)?.[2]).toBeNull();
    expect(donnees.series.us.at(-1)).toBeGreaterThan(0);
  });
  it('série sans licence confirmée : vide, et absente des placements', () => {
    expect(c.placements).toEqual(['us', 'ob', 'obus', 'or', 'ag', 'btc', 'eth', 'dot', 'dol', 'eu', 'ep']);
  });
  it('obligation : taux stable, en hausse, nul, négatif', () => {
    expect(moisObligation(0.03, 0.03)).toBeCloseTo(1.0025, 4);
    expect(moisObligation(0.03, 0.04)).toBeLessThan(0.93);
    expect(moisObligation(0.01, 0)).toBeCloseTo(1 + 0.01 * (119 / 12) + 0.01 / 12, 8);
    expect(moisObligation(-0.002, -0.002)).toBeCloseTo(1 - 0.002 / 12, 4);
  });
  it('bitcoin : un cours par jour dans les deux monnaies', () => {
    const j = jours(S.bitcoin, S.change);
    expect(j.usd).toHaveLength(S.bitcoin.length);
    expect(j.eur).toHaveLength(S.bitcoin.length);
    expect((j.usd.at(-1) ?? 0) / (j.eur.at(-1) ?? 1)).toBeCloseTo(S.change.at(-1)?.[1] ?? 0, 2);
  });
});

describe('nouvelles valeurs (spec 009)', () => {
  it('argent : en dollars, le cours d’origine', () => {
    expect(c.serie('ag', 'usd').at(-1)).toBeCloseTo(47.4, 2);
    expect(c.serie('ag', 'usd')[c.rang(2006, 10)]).toBeCloseTo(S.argent.find((l) => l[0] === '2006-11')?.[1] ?? 0, 2);
  });
  it('une monnaie ne bouge pas dans elle-même', () => {
    expect(new Set(c.serie('eu'))).toEqual(new Set([1]));
    expect(c.serie('dol', 'usd').every((v) => Math.abs((v ?? 0) - 1) < 1e-4)).toBe(true);
    expect(c.serie('eu', 'usd').at(-1)).toBeCloseTo(c.brut('fx').at(-1) ?? 0, 6);
  });
  it('obligation américaine : calculée en dollars, mois par mois', () => {
    const s = c.serie('obus', 'usd');
    const mois = (m: string) => {
      const v = S.tauxUS.filter((l) => l[0].startsWith(m)).map((l) => l[1] ?? 0);
      return v.reduce((a, b) => a + b, 0) / v.length / 100;
    };
    expect((s.at(-1) ?? 0) / (s.at(-2) ?? 1)).toBeCloseTo(moisObligation(mois('2026-10'), mois('2026-11')), 4);
  });
  it('période la plus longue que la série remplit', () => {
    expect(([['us', 20], ['btc', 20], ['eth', 20], ['dot', 20], ['dot', 1], ['us', 5]] as const).map(([k, p]) => c.periodePour(k, p))).toEqual([20, 10, 10, 5, 1, 5]);
  });
  it('dernières valeurs publiées', () => {
    expect(derniers(S)).toEqual({ change: { date: '2026-12-15', valeur: 1.0733 }, obus: { date: '2026-12-14', valeur: 4.86 }, ob: { date: '2026-11', valeur: 4.81 } });
  });
});

describe('cours du jour', () => {
  const ligne = (asset: string, v: string, time = '2026-12-16T12:00:00.000000000Z') => ({ asset, time, ReferenceRateUSD: v });
  const jour = avecVeille(lireReferences({ data: [ligne('btc', '44000'), ligne('eur', '1.1'), ligne('dot', 'abc'), ligne('doge', '1')] }), lireReferences({ data: [ligne('btc', '40000'), ligne('eur', '1.0')] }));
  it('lit les réponses et ignore ce qui est illisible', () => {
    expect(Object.keys(jour)).toEqual(['btc', 'eu']);
    expect(lireReferences(null)).toEqual({});
    expect(lireReferences({ error: {} })).toEqual({});
    expect(lireMetal({ price: 3657.28, currency: 'USD', updatedAt: '2026-12-16T12:00:00Z' })?.usd).toBe(3657.28);
    expect([lireMetal({ price: 0, currency: 'USD', updatedAt: '2026-12-16' }), lireMetal({ price: 5, currency: 'EUR', updatedAt: '2026-12-16' }), lireMetal({ error: 'x' }), lireMetal(null)]).toEqual([null, null, null, null]);
  });
  it('trois devises, et variation dans la devise choisie', () => {
    const usd = prixDirect(jour, 'btc', 'usd', 1);
    expect(usd?.trois.eur).toBeCloseTo(40000, 6);
    expect(usd?.trois.xpf).toBeCloseTo(40000000 / 8.38, 3);
    expect(usd?.variation).toBeCloseTo(0.1, 8);
    expect(prixDirect(jour, 'btc', 'eur', 1)?.variation).toBeCloseTo(0, 8);
    expect(prixDirect(jour, 'dol', 'eur', 1)?.trois.eur).toBeCloseTo(1 / 1.1, 8);
    expect(prixDirect(jour, 'dol', 'eur', 1)?.variation).toBeCloseTo(1 / 1.1 - 1, 8);
    expect(prixDirect(jour, 'eu', 'usd', 1)?.variation).toBeCloseTo(0.1, 8);
  });
  it('sans euro du jour, le dernier taux publié sert ; sans prix, rien', () => {
    expect(prixDirect({ or: { usd: 2000, quand: 0 } }, 'or', 'eur', 1.25)?.trois.eur).toBe(1600);
    expect(prixDirect({}, 'dol', 'eur', 1.25)).toBeNull();
    expect(prixDirect(jour, 'us', 'eur', 1.25)).toBeNull();
  });
});

describe('contrôles d’une source', () => {
  const mois = { pas: 'mois', prix: true, anormal: 0.3 } as const;
  const bon: Lignes = [['2026-01', 1], ['2026-02', 1.1], ['2026-03', 1.2]];
  it('accepte une série saine et signale un saut', () => {
    expect(controler(bon, [], mois)).toEqual({ erreurs: [], alertes: [] });
    expect(controler([...bon, ['2026-04', 2]], bon, mois).alertes).toHaveLength(1);
  });
  it.each<[string, Lignes, Lignes]>([
    ['vide', [], bon],
    ['mois manquant', [['2026-01', 1], ['2026-03', 1]], []],
    ['date en double', [['2026-01', 1], ['2026-01', 1]], []],
    ['prix nul', [['2026-01', 0]], []],
    ['série raccourcie', bon.slice(0, 2), bon],
    ['début perdu', bon.slice(1), bon],
  ])('refuse : %s', (_, n, a) => {
    expect(controler(n, a, mois).erreurs.length).toBeGreaterThan(0);
  });
  it('un taux peut être négatif', () => {
    expect(controler([['2026-01', -0.5], ['2026-02', 0]], [], { pas: 'mois', prix: false }).erreurs).toEqual([]);
  });
});

describe('mesures', () => {
  it('sommet jamais retrouvé', () => {
    const m = mesures([100, 50, 80], 0, 2020);
    expect(m).toMatchObject({ de: 0, a: 1, retour: null, parAn: null, pireAnnee: null });
    expect(m.pireBaisse).toBeCloseTo(-0.5);
    expect(duree(m.retour)).toBe('Pas encore');
  });
  it('retour compté depuis le sommet, et série qui ne baisse jamais', () => {
    expect(mesures([100, 50, 80, 100], 0, 2020).retour).toBe(3);
    expect(mesures([1, 2, 3], 0, 2020)).toMatchObject({ pireBaisse: 0, retour: 0 });
  });
  it('pire année civile, de décembre à décembre', () => {
    const v = [100, ...Array<number>(12).fill(100), ...Array<number>(12).fill(80)];
    expect(mesures(v, 11, 2019).pireAnnee).toEqual({ valeur: expect.closeTo(-0.2) as number, annee: 2021 });
    expect(mesures(v, 10, 2019).pireAnnee?.annee).toBe(2020);
  });
  it('baisses et départs glissants', () => {
    expect(baisses([1, 2, 1])).toEqual([0, 0, -0.5]);
    expect(departs([1, 1, 2, 4], 1)).toEqual({ nombre: 3, perdants: 0, pire: 0, median: 1, meilleur: 1 });
    expect(departs([4, 2, 4], 1)).toMatchObject({ nombre: 2, perdants: 1, pire: -0.5 });
    expect(departs([1, 2], 60)).toBeNull();
  });
});

describe('devises et inflation', () => {
  it('parité fixe du franc Pacifique', () => {
    expect(txt(somme(8.38 * c.taux('xpf', 0), 'xpf'))).toBe('1 000 XPF');
  });
  it('en dollars, l’or retrouve son cours d’origine, avec ou sans inflation', () => {
    expect(c.serie('or', 'usd').at(-1)).toBeCloseTo(S.or.at(-1)?.[1] ?? 0, -1);
    expect(c.serie('or', 'usd', true)).toEqual(c.serie('or', 'usd'));
  });
  it('après inflation, le dernier mois ne change pas', () => {
    expect(c.serie('or', 'eur', true).at(-1)).toBeCloseTo(c.serie('or').at(-1) ?? 0, 6);
    expect(c.serie('or', 'eur', true)[0]).toBeGreaterThan(c.serie('or')[0] ?? Infinity);
  });
  it('une série plus courte le dit', () => {
    const f = c.fenetre('btc', 20);
    expect([f.partielle, c.date(f.x0)]).toEqual([true, 'juillet 2010']);
    expect(rebaser(f.valeurs)[0]).toBe(100);
  });
  it('formats', () => {
    expect(txt(somme(4.5))).toBe('4,50 €');
    expect(txt(sommeAxe(25000))).toBe('25 k€');
    expect(txt(sommeAxe(7500000, 'xpf'))).toBe('7,5 M');
    expect([pourcent(0.123), pourcent(-0.04), pourcent(0.00001), pourcent(null)].map(txt)).toEqual(['+12,3 %', '−4,0 %', '0,0 %', '–']);
    expect(txt(duree(58))).toBe('4 ans et 10 mois');
  });
});

describe('chandeliers', () => {
  it('une bougie par an, le début est la fin de la précédente', () => {
    const b = bougiesMois([10, 12, 8, 11, 15], 0, 'an', { annee: (i) => 2020 + Math.floor((11 + i) / 12), mois: (i) => (11 + i) % 12 });
    expect(b).toEqual([{ titre: '2021', etiquette: '2021', debut: 10, fin: 15, haut: 15, bas: 8 }]);
  });
  it('semaines à partir de cours quotidiens', () => {
    const b = bougiesJour([1, 2, 3, 4, 5, 6, 7, 8, 9], '2026-01-01', '2026-01-02', 'semaine');
    expect(b.map((x) => [x.debut, x.fin])).toEqual([[1, 8], [8, 9]]);
    expect(b[0]?.titre).toBe('semaine du 2 janvier 2026');
  });
  it('sur les vrais cours, le plus haut et le plus bas encadrent toujours le corps', () => {
    const f = c.fenetre('or', 20);
    const b = bougiesMois(f.valeurs, f.x0, 'trimestre', c);
    expect(b.every((x) => x.bas <= Math.min(x.debut, x.fin) && x.haut >= Math.max(x.debut, x.fin))).toBe(true);
    expect(b.slice(1).every((x, i) => x.debut === b[i]?.fin)).toBe(true);
  });
});

it('graduations rondes, en normal et en logarithmique', () => {
  expect(graduations(0, 900)).toEqual([0, 250, 500, 750]);
  expect(graduations(-0.5, 0)).toEqual([-0.4, -0.2, 0]);
  expect(graduations(50, 900, true)).toEqual([50, 100, 200, 500]);
});

describe('sauvegarde et adresses', () => {
  it('aller et retour, fichier étranger, valeurs abîmées', () => {
    const e = { ...ETAT_INITIAL, devise: 'xpf' as const, faites: ['or'] };
    expect(importerEtat(exporterEtat(e, '2026-12-16'))).toEqual(e);
    expect(importerEtat('{"appli":"fonte","etat":{}}')).toBeNull();
    expect(importerEtat('pas du json')).toBeNull();
    expect(lireEtat({ devise: 'yen', periode: 7, comparaison: ['us'], faites: [1, 'or', 'or'] })).toEqual({ ...ETAT_INITIAL, faites: ['or'] });
  });
  it('comparaison partagée', () => {
    const a = { cles: ['us' as const, 'or' as const], periode: 10 as const, devise: 'xpf' as const, vue: 'baisses' as const, reel: true };
    expect(lireAncre(ancreComparaison(a))).toEqual({ ecran: 'comparer', adresse: a });
    expect(lireAncre('#comparer/us/10/xpf/valeur')).toEqual({ ecran: 'comparer', adresse: null });
    expect(lireAncre('#comparer/us-or/11/xpf/valeur')).toEqual({ ecran: 'comparer', adresse: null });
    expect(lireAncre('#nimporte')).toEqual({ ecran: 'apprendre' });
  });
});
