// La somme à partager, saisie dans Conseils ou dans « Ma répartition » (spec 015). En mémoire seulement : jamais enregistrée.
import { signal } from '@preact/signals';
import { DEVISE, lireNombre, nombre } from '../domaine/format.ts';
import type { Devise } from '../domaine/types.ts';
import { etat } from './etat';

const saisie = signal<{ texte: string; devise: Devise }>({ texte: '', devise: 'eur' });

/** Une somme tapée dans une autre devise ne vaut plus rien. */
const texteSaisi = () => (saisie.value.devise === etat.value.devise ? saisie.value.texte : '');

/** Somme entière à partager ; null si rien de lisible n’est saisi. */
export function sommeSaisie(): number | null {
  const n = Math.round(lireNombre(texteSaisi(), 1e11) ?? 0);
  return n >= 1 ? n : null;
}

/** Montant entier : les lignes doivent s’additionner à l’œil. */
export const montant = (v: number): string => `${nombre(v)}\u00a0${DEVISE[etat.value.devise].signe}`;

export function SommeAPlacer() {
  const { devise } = etat.value;
  const texte = texteSaisi();
  const n = sommeSaisie();
  return (
    <div class="rep secours">
      <div class="ui-field">
        <label class="ui-label" for="a-placer">
          Somme à placer ({DEVISE[devise].signe})
        </label>
        <input class="ui-input" id="a-placer" inputMode="decimal" autocomplete="off" placeholder={devise === 'xpf' ? '1 000 000' : '10 000'} value={texte} onInput={(e) => (saisie.value = { texte: e.currentTarget.value, devise })} />
      </div>
      <p role="status">
        {n !== null ? (
          <>
            <b>{montant(n)}</b> à partager, sans compter l’argent de secours.
          </>
        ) : texte.trim() ? (
          'Écrivez un nombre, par exemple 10000.'
        ) : (
          <span class="att pt">Boussole calcule combien mettre dans chaque placement. La somme n’est ni gardée ni envoyée.</span>
        )}
      </p>
    </div>
  );
}
