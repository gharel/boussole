import { describe, expect, it } from 'vitest';
import { A_NE_PAS_MANQUER, DIVERSIFIER } from '../../src/donnees/conseils.ts';
import { ICONE_LECON } from '../../src/donnees/icones-lecons.ts';
import { LECONS } from '../../src/donnees/lecons';
import { CLES_LIGNES, partsDe, PROFILS } from '../../src/donnees/profils.ts';
import { totalParts } from '../../src/domaine/scenario.ts';

describe('répartition recommandée', () => {
  it.each(PROFILS.map((x) => [x.nom, x] as const))('%s : exemple à 100 %, dans les fourchettes, seuil peu risqué respecté', (_, x) => {
    expect(totalParts(partsDe(x))).toBe(100);
    for (const k of CLES_LIGNES) {
      const { de, a, exemple } = x.parts[k];
      expect(exemple, k).toBeGreaterThanOrEqual(de);
      expect(exemple, k).toBeLessThanOrEqual(a);
    }
    expect(x.parts.obligations.exemple + x.parts.epargne.exemple).toBeGreaterThanOrEqual(x.sur);
    expect(x.parts.crypto.a).toBeLessThanOrEqual(2);
    // Les fourchettes peuvent réellement faire 100 %.
    expect(CLES_LIGNES.reduce((t, k) => t + x.parts[k].de, 0)).toBeLessThanOrEqual(100);
    expect(CLES_LIGNES.reduce((t, k) => t + x.parts[k].a, 0)).toBeGreaterThanOrEqual(100);
  });
  it('une icône par leçon, un identifiant par conseil', () => {
    expect(Object.keys(ICONE_LECON).sort()).toEqual(LECONS.map((l) => l.id).sort());
    for (const l of [DIVERSIFIER, A_NE_PAS_MANQUER]) expect(new Set(l.map((x) => x.icone)).size).toBe(l.length);
  });
});
