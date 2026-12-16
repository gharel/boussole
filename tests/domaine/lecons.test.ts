import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Cours } from '../../src/domaine/cours.ts';
import { PLACEMENTS } from '../../src/domaine/types.ts';
import { LECON, LECONS, NIVEAUX } from '../../src/donnees/lecons';
import { LEXIQUE } from '../../src/donnees/lexique.ts';
import { LIRE } from '../../src/donnees/lire.ts';
import { PLACEMENT } from '../../src/donnees/placements.ts';

const c = new Cours(JSON.parse(readFileSync('public/donnees/mensuel.json', 'utf8')));
const mots = (phrase: string) => phrase.split(/\s+/).filter((m) => /[\p{L}\d]/u.test(m)).length;
const phrases = (t: string) => t.split(/(?<=[.!?:])\s+/);

describe('leçons', () => {
  it('18 leçons, 6 par niveau, chacune avec 3 questions dont la bonne réponse existe', () => {
    expect(LECONS).toHaveLength(18);
    for (const n of NIVEAUX) expect(LECONS.filter((l) => l.niveau === n.id)).toHaveLength(6);
    expect(LECON.size).toBe(18);
    for (const l of LECONS) {
      expect(l.questions, l.id).toHaveLength(3);
      for (const q of l.questions) expect(q.reponses[q.bonne], q.texte).toBeDefined();
    }
  });
  it.each(LECONS.map((l) => [l.id, l] as const))('%s : phrases courtes, sommes calculées', (_, l) => {
    const textes = [...l.savoir, ...l.exemple(c), ...l.retenir, ...l.questions.flatMap((q) => [q.texte, q.explication])];
    for (const t of textes) {
      expect(t).not.toMatch(/NaN|undefined|Infinity|—/);
      for (const p of phrases(t)) expect(mots(p), p).toBeLessThanOrEqual(20);
    }
  });
  it('chaque placement mène à une leçon qui existe', () => {
    for (const k of PLACEMENTS) expect(LECON.has(PLACEMENT[k].lecon), k).toBe(true);
  });
  it('« Comment lire » : phrases courtes', () => {
    for (const t of Object.values(LIRE).flat()) for (const p of phrases(t)) expect(mots(p), p).toBeLessThanOrEqual(20);
  });
});

describe('lexique', () => {
  it('60 mots sans doublon, en deux phrases au plus, dans l’ordre', () => {
    expect(LEXIQUE).toHaveLength(60);
    const noms = LEXIQUE.map((l) => l[0]);
    expect(new Set(noms).size).toBe(60);
    for (const [m, s] of LEXIQUE) expect(s.split(/(?<=[.!?])\s+(?=\p{Lu})/u).length, m).toBeLessThanOrEqual(2);
    expect([...noms].sort((a, b) => a.localeCompare(b, 'fr'))).toEqual(noms);
  });
});
