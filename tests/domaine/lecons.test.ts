import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Cours } from '../../src/domaine/cours.ts';
import { PLACEMENTS } from '../../src/domaine/types.ts';
import { lireAncre } from '../../src/app/routage';
import { ACTIVITES, cibleDuDefi } from '../../src/donnees/activites.ts';
import { LECON, LECONS, NIVEAUX } from '../../src/donnees/lecons';
import { LEXIQUE } from '../../src/donnees/lexique.ts';
import { LIRE } from '../../src/donnees/lire.ts';
import { PLACEMENT } from '../../src/donnees/placements.ts';

const c = new Cours(JSON.parse(readFileSync('public/donnees/mensuel.json', 'utf8')));
const mots = (phrase: string) => phrase.split(/\s+/).filter((m) => /[\p{L}\d]/u.test(m)).length;
const phrases = (t: string) => t.split(/(?<=[.!?:])\s+/);

describe('leçons', () => {
  it('24 leçons, 6 par niveau, 3 questions à 3 réponses', () => {
    expect(LECONS).toHaveLength(24);
    for (const n of NIVEAUX) expect(LECONS.filter((l) => l.niveau === n.id)).toHaveLength(6);
    expect(LECON.size).toBe(24);
    for (const l of LECONS) {
      expect(l.questions, l.id).toHaveLength(3);
      for (const q of l.questions) {
        expect(new Set(q.reponses).size, q.texte).toBe(3);
        expect(q.reponses[q.bonne], q.texte).toBeDefined();
      }
    }
  });
  it.each(LECONS.map((l) => [l.id, l] as const))('%s : phrases courtes, sommes calculées', (_, l) => {
    const textes = [...l.savoir, ...l.exemple(c), ...l.retenir, ...l.questions.flatMap((q) => [q.texte, q.explication])];
    for (const t of textes) {
      expect(t).not.toMatch(/NaN|undefined|Infinity|—/);
      for (const p of phrases(t)) expect(mots(p), p).toBeLessThanOrEqual(20);
    }
  });
  it('la bonne réponse n’est pas la plus longue plus souvent que par hasard', () => {
    const Q = LECONS.flatMap((l) => l.questions);
    const longues = Q.filter((q) => q.reponses.every((x, i) => i === q.bonne || x.length < (q.reponses[q.bonne]?.length ?? 0)));
    expect(longues.length / Q.length).toBeLessThanOrEqual(0.36);
  });
  it.each(LECONS.map((l) => l.id))('%s : devinette et essai valables', (id) => {
    const a = ACTIVITES[id];
    if (!a) throw new Error('activité absente');
    const d = a.deviner(c);
    expect(d.reponses[d.bonne]).toBeDefined();
    expect(new Set(d.reponses).size).toBe(d.reponses.length);
    for (const t of [d.texte, d.suite, a.essai.texte, a.defi?.consigne ?? '']) {
      expect(t).not.toMatch(/NaN|undefined|Infinity|—/);
      for (const p of phrases(t)) expect(mots(p), p).toBeLessThanOrEqual(20);
    }
    const r = lireAncre(a.essai.href);
    expect(a.essai.href).toContain(r.ecran);
    if (r.ecran === 'lecon') expect(LECON.has(r.id)).toBe(true);
    if (r.ecran === 'comparer') expect(r.adresse).not.toBeNull();
  });
  it('défi : le mois à trouver', () => {
    expect(cibleDuDefi({ consigne: '', cle: 'or', vue: 'valeur', cible: 'haut', ecart: 1 }, [1, 5, 2]).rang).toBe(1);
    expect(cibleDuDefi({ consigne: '', cle: 'or', vue: 'baisses', cible: 'bas', ecart: 1 }, [1, 5, 2, 9]).rang).toBe(2);
  });
  it('chaque placement mène à une leçon qui existe', () => {
    for (const k of PLACEMENTS) expect(LECON.has(PLACEMENT[k].lecon), k).toBe(true);
  });
  it('« Comment lire » : phrases courtes', () => {
    for (const t of Object.values(LIRE).flat()) for (const p of phrases(t)) expect(mots(p), p).toBeLessThanOrEqual(20);
  });
});

describe('lexique', () => {
  it('64 mots sans doublon, en deux phrases au plus, dans l’ordre', () => {
    expect(LEXIQUE).toHaveLength(64);
    const noms = LEXIQUE.map((l) => l[0]);
    expect(new Set(noms).size).toBe(64);
    for (const [m, s] of LEXIQUE) expect(s.split(/(?<=[.!?])\s+(?=\p{Lu})/u).length, m).toBeLessThanOrEqual(2);
    expect([...noms].sort((a, b) => a.localeCompare(b, 'fr'))).toEqual(noms);
  });
});
