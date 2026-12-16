// Composants communs aux écrans.
import type { ComponentChildren } from 'preact';
import type { Cours } from '../domaine/cours.ts';
import { DEVISE, duree, somme } from '../domaine/format.ts';
import { departs, type Mesures as TMesures } from '../domaine/mesures.ts';
import type { Etat } from '../domaine/sauvegarde.ts';
import { DEVISES, PERIODES, type ClePlacement } from '../domaine/types.ts';
import { LIRE, type Lecture } from '../donnees/lire.ts';
import { changer, etat, route } from './etat';
import { Icone } from './icones';
import { Sens, Variation } from './Sens';

export const Choisir = changer;

/** Choix exclusif de 2 à 4 options, en onglets du socle. */
export function Choix<T extends string | number>({ nom, options, valeur, onChange }: { nom: string; options: readonly { id: T; nom: string }[]; valeur: T; onChange: (v: T) => void }) {
  return (
    <div class="ui-tabs" role="group" aria-label={nom}>
      {options.map((o) => (
        <button key={o.id} type="button" class="ui-tabs__trigger" aria-pressed={o.id === valeur} onClick={() => onChange(o.id)}>
          {o.nom}
        </button>
      ))}
    </div>
  );
}

type Reglage = 'periode' | 'devise' | 'reel' | 'log';
type Valeurs = Pick<Etat, Reglage>;

/** Réglages d’un graphique. Par défaut, ceux de l’appareil ; Comparer fournit les siens (adresse partagée). */
export function Reglages({ reglages, valeurs = etat.value, onChange = changer, nu = false }: { reglages: Reglage[]; valeurs?: Valeurs; onChange?: (p: Partial<Valeurs>) => void; nu?: boolean }) {
  const contenu = reglages.map((r) => {
    if (r === 'periode') return <Choix key={r} nom="Période" options={PERIODES.map((p) => ({ id: p, nom: `${p} ${p > 1 ? 'ans' : 'an'}` }))} valeur={valeurs.periode} onChange={(periode) => onChange({ periode })} />;
    if (r === 'devise') return <Choix key={r} nom="Devise" options={DEVISES.map((d) => ({ id: d, nom: DEVISE[d].nom }))} valeur={valeurs.devise} onChange={(devise) => onChange({ devise })} />;
    if (r === 'log')
      return (
        <Choix
          key={r}
          nom="Échelle"
          options={[
            { id: 'normale', nom: 'Normale' },
            { id: 'log', nom: 'Logarithmique' },
          ]}
          valeur={valeurs.log ? 'log' : 'normale'}
          onChange={(v) => onChange({ log: v === 'log' })}
        />
      );
    // L’inflation suivie est celle de la France : elle n’a pas de sens en dollars.
    if (valeurs.devise === 'usd') return null;
    return (
      <Choix
        key={r}
        nom="Inflation en France"
        options={[
          { id: 'avant', nom: 'Avant inflation' },
          { id: 'apres', nom: 'Après inflation' },
        ]}
        valeur={valeurs.reel ? 'apres' : 'avant'}
        onChange={(v) => onChange({ reel: v === 'apres' })}
      />
    );
  });
  return nu ? <>{contenu}</> : <div class="rang">{contenu}</div>;
}

/** Réglages moins courants, repliés sous le graphique. Le résumé dit ce qui est choisi. */
export function Affichage({ reglages, valeurs = etat.value, onChange = changer }: { reglages: Reglage[]; valeurs?: Valeurs; onChange?: (p: Partial<Valeurs>) => void }) {
  const choisi = [
    ...(reglages.includes('devise') ? [DEVISE[valeurs.devise].nom === 'XPF' ? 'XPF' : DEVISE[valeurs.devise].nom.toLowerCase()] : []),
    ...(reglages.includes('reel') && valeurs.devise !== 'usd' ? [valeurs.reel ? 'après inflation' : 'avant inflation'] : []),
    ...(reglages.includes('log') ? [valeurs.log ? 'échelle logarithmique' : 'échelle normale'] : []),
  ];
  return (
    <details class="plus">
      <summary>
        Affichage <span class="att">: {choisi.join(', ')}</span>
      </summary>
      <Reglages reglages={reglages} valeurs={valeurs} onChange={onChange} />
    </details>
  );
}

const DUREES = [1, 5, 10] as const;

/** « Et si je le garde… » : part des départs perdants, sur toute la période suivie. */
export function SiJeGarde({ c, k }: { c: Cours; k: ClePlacement }) {
  const { devise, reel } = etat.value;
  const f = c.fenetre(k, 20, devise, reel);
  const base = DEVISE[devise].base;
  const lignes = DUREES.flatMap((n) => {
    const d = departs(f.valeurs, n * 12);
    return d ? [{ n, d }] : [];
  });
  if (!lignes.length) return null;
  return (
    <section class="pile">
      <h2>Et si je le garde 1, 5 ou 10 ans ?</h2>
      <p>
        Boussole essaie tous les mois de départ depuis {c.date(f.x0)}. Combien finissent avec une perte{reel && devise !== 'usd' ? ', après inflation' : ''} ?
      </p>
      <div class="tab" tabIndex={0} role="region" aria-label="Résultats selon la durée">
        <table>
          <thead>
            <tr>
              <th scope="col">Gardé</th>
              <th scope="col">Départs perdants</th>
              <th scope="col">{somme(base, devise)}, au pire</th>
              <th scope="col">Au milieu</th>
            </tr>
          </thead>
          <tbody>
            {lignes.map(({ n, d }) => (
              <tr key={n}>
                <th scope="row" class="duree">
                  {n} {n > 1 ? 'ans' : 'an'}
                </th>
                <td>
                  {d.perdants} sur {d.nombre}
                </td>
                <td>
                  <Sens x={d.pire}>{somme(base * (1 + d.pire), devise)}</Sens>
                </td>
                <td>
                  <Sens x={d.median}>{somme(base * (1 + d.median), devise)}</Sens>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p class="att pt">« Au milieu » : la moitié des départs finit au-dessus. C’est une seule période de l’histoire, pas une promesse.</p>
    </section>
  );
}

/** « Comment lire ce graphique ». Ouvert dans la première leçon qui l’utilise. */
export function Lire({ quoi, ouvert = false }: { quoi: Lecture; ouvert?: boolean }) {
  return (
    <details class="lire" open={ouvert}>
      <summary>Comment lire ce graphique</summary>
      <ol>
        {LIRE[quoi].map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ol>
      {quoi === 'chandeliers' && route.value.ecran !== 'lecon' && (
        <a class="lien" href="#lecon/bougies">
          Voir la leçon pas à pas
        </a>
      )}
    </details>
  );
}

/** Le rendement ne s’affiche jamais sans la pire baisse. */
export function Mesures({ m, c, x0 }: { m: TMesures; c: Cours; x0: number }) {
  return (
    <dl class="mes">
      <div>
        <dt>Rendement par an</dt>
        <dd><Variation x={m.parAn} /></dd>
      </div>
      <div>
        <dt>Pire baisse</dt>
        <dd>
          <Variation x={m.pireBaisse} />
          <small>{m.pireBaisse ? `${c.date(x0 + m.de)} à ${c.date(x0 + m.a)}` : 'aucune'}</small>
        </dd>
      </div>
      <div>
        <dt>Retour au sommet</dt>
        <dd>
          {m.pireBaisse ? duree(m.retour) : '–'}
          <small>après la pire baisse</small>
        </dd>
      </div>
      <div>
        <dt>Pire année</dt>
        <dd>
          <Variation x={m.pireAnnee?.valeur ?? null} />
          <small>{m.pireAnnee ? m.pireAnnee.annee : 'période trop courte'}</small>
        </dd>
      </div>
      <div>
        <dt>Plus forte hausse</dt>
        <dd>
          <Variation x={m.meilleureHausse} />
          <small>{m.meilleureHausse ? `${c.date(x0 + m.hausseDe)} à ${c.date(x0 + m.hausseA)}` : 'aucune'}</small>
        </dd>
      </div>
      <div>
        <dt>Meilleure année</dt>
        <dd>
          <Variation x={m.meilleureAnnee?.valeur ?? null} />
          <small>{m.meilleureAnnee ? m.meilleureAnnee.annee : 'période trop courte'}</small>
        </dd>
      </div>
    </dl>
  );
}

export function Retour({ href, children }: { href: string; children: ComponentChildren }) {
  return (
    <a class="retour" href={href}>
      <Icone nom="gauche" />
      {children}
    </a>
  );
}

export function Pied() {
  return (
    <footer>
      <p>
        Les performances passées ne préjugent pas des performances futures. Boussole explique les placements et n’en conseille aucun. <a href="#sources">Sources et méthode</a>
      </p>
    </footer>
  );
}
