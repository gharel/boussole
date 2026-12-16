import { describe, expect, it } from 'vitest';
import { verdict } from '../../src/domaine/quiz-profil.ts';
import { lireEtat } from '../../src/domaine/sauvegarde.ts';

describe('quiz de profil', () => {
  it('la réponse la plus prudente décide, et la première en cause est nommée', () => {
    expect(verdict(['dynamique', 'dynamique', 'dynamique', 'dynamique'])).toEqual({ verdict: 'dynamique', cause: 0 });
    expect(verdict(['equilibre', 'dynamique', 'dynamique', 'dynamique'])).toEqual({ verdict: 'equilibre', cause: 0 });
    expect(verdict(['dynamique', 'equilibre', 'prudent', 'prudent'])).toEqual({ verdict: 'prudent', cause: 2 });
    expect(verdict(['livret', 'prudent', 'dynamique', 'dynamique'])).toEqual({ verdict: 'livret', cause: 0 });
  });
  it('un profil inconnu reprend la valeur de départ', () => {
    expect(lireEtat({ profil: 'livret' }).profil).toBe('equilibre');
    expect(lireEtat({ profil: 'prudent', entiere: true })).toMatchObject({ profil: 'prudent', entiere: true });
  });
});
