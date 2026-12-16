// Composants communs aux écrans.
import type { ComponentChildren } from 'preact';
import type { Cours } from '../domaine/cours.ts';
import { DEVISE, duree, pourcent } from '../domaine/format.ts';
import type { Mesures as TMesures } from '../domaine/mesures.ts';
import type { Etat } from '../domaine/sauvegarde.ts';
import { DEVISES, PERIODES } from '../domaine/types.ts';
import { LIRE, type Lecture } from '../donnees/lire.ts';
import { changer, etat, route } from './etat';
import { Icone } from './icones';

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

/** « Comment lire ce graphique », ouvert dans les leçons. */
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
        <dd>{pourcent(m.parAn)}</dd>
      </div>
      <div>
        <dt>Pire baisse</dt>
        <dd>
          {pourcent(m.pireBaisse)}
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
          {m.pireAnnee ? pourcent(m.pireAnnee.valeur) : '–'}
          <small>{m.pireAnnee ? m.pireAnnee.annee : 'période trop courte'}</small>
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
