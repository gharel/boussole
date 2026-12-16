// La somme à partager et ce que l’on possède déjà, dans Conseils et « Ma répartition » (specs 015 et 016).
// En mémoire seulement : jamais enregistré.
import { signal } from '@preact/signals';
import { useState } from 'preact/hooks';
import { DEVISE, lireNombre, nombre } from '../domaine/format.ts';
import { completer, type Complement } from '../domaine/repartition.ts';
import type { Devise } from '../domaine/types.ts';
import { etat } from './etat';

const MAX = 1e11;
interface Saisie {
  devise: Devise;
  texte: string;
  /** Montants possédés, par ligne. */
  possede: Record<string, string>;
}
const saisie = signal<Saisie>({ devise: 'eur', texte: '', possede: {} });

/** Des sommes tapées dans une autre devise ne valent plus rien. */
const lire = (): Saisie => (saisie.value.devise === etat.value.devise ? saisie.value : { devise: etat.value.devise, texte: '', possede: {} });
const entier = (t: string) => Math.round(lireNombre(t, MAX) ?? 0);
const illisible = (t: string) => t.trim() !== '' && lireNombre(t, MAX) === null;

export interface LigneAPlacer {
  cle: string;
  nom: string;
  part: number;
}
export interface Calcul extends Complement {
  /** Somme à placer ; null si elle n’est pas saisie. */
  n: number | null;
  possede: number[];
  /** Total possédé avant l’ajout. */
  avant: number;
}

/** Null si rien n’est saisi. */
export function calculer(lignes: readonly LigneAPlacer[]): Calcul | null {
  const s = lire();
  const n = entier(s.texte) || null;
  const possede = lignes.map((l) => entier(s.possede[l.cle] ?? ''));
  const avant = possede.reduce((t, v) => t + v, 0);
  return n === null && !avant ? null : { n, possede, avant, ...completer(n ?? 0, possede, lignes.map((l) => l.part)) };
}

/** Reporte les montants possédés d’un écran à l’autre, vers le nom de ligne équivalent. */
export function reporterPossede(vers: Record<string, string>) {
  const s = lire();
  const possede = { ...s.possede };
  for (const [de, a] of Object.entries(vers)) possede[a] = s.possede[de] ?? '';
  saisie.value = { ...s, possede };
}

/** Montant entier : les lignes doivent s’additionner à l’œil. */
export const montant = (v: number): string => `${nombre(v)}\u00a0${DEVISE[etat.value.devise].signe}`;

/** « Vous avez 2 000 €. Après l’ajout : 5 000 €, soit 50 % du total. » */
export function DejaLa({ x, i }: { x: Calcul; i: number }) {
  const a = x.possede[i] ?? 0;
  const apres = a + (x.ajouts[i] ?? 0);
  if (!x.avant || !apres) return null;
  const part = (v: number, t: number) => `${nombre((100 * v) / t)}\u00a0%`;
  return (
    <span class="pt">
      Vous avez {montant(a)}
      {x.n === null ? `, soit ${part(a, x.avant)} du total.` : `. Après l’ajout : ${montant(apres)}, soit ${part(apres, x.avant + x.n)} du total.`}
    </span>
  );
}

function Bilan({ x, lignes }: { x: Calcul; lignes: readonly LigneAPlacer[] }) {
  const trop = lignes.filter((_, i) => x.trop[i]);
  const noms = (l: readonly LigneAPlacer[]) => l.map((y) => y.nom).join(', ');
  const sansPart = trop.filter((l) => l.part === 0);
  return (
    <>
      <p>
        {x.n !== null ? (
          <>
            <b>{montant(x.n)}</b> à {x.avant ? 'ajouter' : 'partager'}, sans compter l’argent de secours.
          </>
        ) : (
          <>
            Vous avez <b>{montant(x.avant)}</b>. Écrivez la somme à placer pour savoir où l’ajouter.
          </>
        )}
      </p>
      {x.avant > 0 && !trop.length && x.n !== null && <p>Avec cet ajout, vous retrouvez le partage prévu.</p>}
      {trop.length > 0 && (
        <p>
          Déjà au-dessus de la part prévue : <b>{noms(trop)}</b>.{x.n !== null && ' Rien à y ajouter : la somme va aux autres.'}
        </p>
      )}
      {sansPart.length > 0 ? (
        <p>Aucune part n’est prévue ici pour : {noms(sansPart)}. Un ajout ailleurs réduit son poids, sans l’effacer.</p>
      ) : (
        trop.length > 0 &&
        x.requis !== null && (
          <p>
            Pour retrouver le partage prévu sans rien vendre, il faut ajouter <b>{montant(x.requis)}</b>{x.n !== null && ` au lieu de ${montant(x.n)}`}. Vous pouvez le faire en plusieurs fois.
          </p>
        )
      )}
    </>
  );
}

export function SommeAPlacer({ lignes }: { lignes: readonly LigneAPlacer[] }) {
  const { devise } = etat.value;
  const s = lire();
  const x = calculer(lignes);
  const [ouvert] = useState(() => lignes.some((l) => s.possede[l.cle]));
  const erreur = illisible(s.texte) || lignes.some((l) => illisible(s.possede[l.cle] ?? ''));
  const { signe } = DEVISE[devise];
  return (
    <div class="rep secours">
      <div class="ui-field">
        <label class="ui-label" for="a-placer">
          Somme à placer ({signe})
        </label>
        <input class="ui-input" id="a-placer" inputMode="decimal" autocomplete="off" placeholder={devise === 'xpf' ? '1 000 000' : '10 000'} value={s.texte} onInput={(e) => (saisie.value = { ...s, texte: e.currentTarget.value })} />
      </div>
      <details class="plus" open={ouvert}>
        <summary>J’ai déjà des placements</summary>
        <div class="pile">
          <p class="pt">Écrivez ce que vaut chacun aujourd’hui, sans l’argent de secours. Laissez vide si vous n’en avez pas.</p>
          <div class="champs possede">
            {lignes.map((l) => (
              <div class="ui-field" key={l.cle}>
                <label class="ui-label" for={`a-${l.cle}`}>
                  {l.nom} ({signe})
                </label>
                <input class="ui-input" id={`a-${l.cle}`} inputMode="decimal" autocomplete="off" placeholder="0" value={s.possede[l.cle] ?? ''} onInput={(e) => (saisie.value = { ...s, possede: { ...s.possede, [l.cle]: e.currentTarget.value } })} />
              </div>
            ))}
          </div>
        </div>
      </details>
      <div class="bilan" role="status">
        {erreur ? <p>Écrivez un nombre, par exemple 10000.</p> : x ? <Bilan x={x} lignes={lignes} /> : <p class="att pt">Boussole calcule combien mettre dans chaque placement. Vos sommes ne sont ni gardées ni envoyées.</p>}
      </div>
    </div>
  );
}
