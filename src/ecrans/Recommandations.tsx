// Les deux premières étapes de Conseils (spec 013) : argent de secours, puis répartition recommandée.
import { useMemo, useState } from 'preact/hooks';
import { changer, etat } from '../app/etat';
import { Icone, Pastille } from '../app/icones';
import { Variation } from '../app/Sens';
import { calculer, DejaLa, montant, reporterPossede, SommeAPlacer, type LigneAPlacer } from '../app/SommeAPlacer';
import type { Cours } from '../domaine/cours.ts';
import { DEVISE, lireNombre, somme } from '../domaine/format.ts';
import type { IdProfil } from '../domaine/quiz-profil.ts';
import { passe } from '../domaine/repartition.ts';
import { CLES_LIGNES, LIGNES, partsDe, PROFILS, SOURCES_PROFILS, type Profil } from '../donnees/profils.ts';
import { QuizProfil } from './QuizProfil';

export function Secours() {
  const { devise } = etat.value;
  const [texte, setTexte] = useState('');
  const n = texte.trim() ? lireNombre(texte, 1e9) : null;
  return (
    <section class="pile etape">
      <h2>
        <span class="rond">1</span>Gardez un argent de secours
      </h2>
      <p>De quoi vivre 3 à 6 mois, sur un livret. Il ne compte pas dans le partage qui suit.</p>
      <div class="rep secours">
        <div class="ui-field">
          <label class="ui-label" for="depenses">
            Vos dépenses par mois ({DEVISE[devise].signe})
          </label>
          <input class="ui-input" id="depenses" inputMode="decimal" autocomplete="off" placeholder={devise === 'xpf' ? '180 000' : '1 500'} value={texte} onInput={(e) => setTexte(e.currentTarget.value)} />
        </div>
        <p role="status">
          {n !== null && n > 0 ? (
            <>
              À garder de côté : <b>{somme(n * 3, devise)}</b> à <b>{somme(n * 6, devise)}</b>.
            </>
          ) : texte.trim() ? (
            'Écrivez un nombre, par exemple 1500.'
          ) : (
            <span class="att pt">Cette somme reste à l’écran : elle n’est ni gardée ni envoyée.</span>
          )}
        </p>
      </div>
      <a class="lien" href="#lecon/secours">
        Leçon : L’argent de secours
      </a>
    </section>
  );
}

const fourchette = (x: { de: number; a: number }) => (x.a === 0 ? '0 %' : x.de === 0 ? `0 à ${x.a} %` : `${x.de} à ${x.a} %`);

const aPlacer = (x: Profil): LigneAPlacer[] => CLES_LIGNES.map((k) => ({ cle: k, nom: LIGNES[k].nom, part: x.parts[k].exemple }));

function Lignes({ x }: { x: Profil }) {
  const r = calculer(aPlacer(x));
  const total = r ? r.avant + (r.n ?? 0) : 0;
  return (
    <ul class="reco">
      {CLES_LIGNES.map((k, i) => {
        const l = LIGNES[k];
        const v = x.parts[k];
        return (
          <li key={k} class={v.a === 0 ? 'nul' : ''}>
            <Pastille nom={l.icone} />
            <span class="corps">
              <span class="rang entre">
                <b>{l.nom}</b>
                <b class="num">{r && r.n !== null ? montant(r.ajouts[i] ?? 0) : fourchette(v)}</b>
              </span>
              <span class="plage" aria-hidden="true">
                <i style={{ left: `${v.de}%`, width: `${v.a - v.de}%` }} />
              </span>
              {r && (v.a > 0 || (r.possede[i] ?? 0) > 0) && <DejaLa x={r} i={i} />}
              {r && v.a > 0 && (
                <span class="pt">
                  {v.exemple} % {r.avant ? 'prévus' : 'de la somme'}. Repère : {fourchette(v)}, soit {montant((total * v.de) / 100)} à {montant((total * v.a) / 100)}.
                </span>
              )}
              {!r?.avant && <span class="att pt">{l.role}</span>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function Recommandee({ c }: { c: Cours }) {
  const { devise, profil: id } = etat.value;
  const base = DEVISE[devise].base;
  const passes = useMemo(() => new Map(PROFILS.map((y) => [y.id, passe(c, partsDe(y), devise, base)])), [c, devise, base]);
  const x = PROFILS.find((y) => y.id === id) ?? PROFILS[0];
  if (!x) return null;
  const r = passes.get(x.id);
  const reste = (k: IdProfil) => somme(base * (1 + (passes.get(k)?.mesures.pireBaisse ?? 0)), devise);
  const exemple = CLES_LIGNES.filter((k) => x.parts[k].exemple > 0);
  return (
    <section class="pile etape">
      <h2>
        <span class="rond">2</span>Répartissez le reste
      </h2>
      <p>Choisissez le profil qui vous ressemble, ou laissez quatre questions vous guider.</p>
      <QuizProfil base={somme(base, devise)} reste={{ prudent: reste('prudent'), equilibre: reste('equilibre'), dynamique: reste('dynamique') }} onProfil={(profil) => changer({ profil })} />
      <div class="profils" role="group" aria-label="Profil">
        {PROFILS.map((y) => (
          <button key={y.id} type="button" class="profil" aria-pressed={y.id === id} onClick={() => changer({ profil: y.id })}>
            <Pastille nom={y.icone} />
            <b>{y.nom}</b>
          </button>
        ))}
      </div>
      <p role="status">{x.pour}</p>
      <h3>Répartition recommandée</h3>
      <SommeAPlacer lignes={aPlacer(x)} />
      <Lignes x={x} />
      <div class="rep">
        <h3>Un exemple à 100 %</h3>
        <ul class="puces-texte">
          {exemple.map((k) => (
            <li key={k}>
              <b>{x.parts[k].exemple} %</b> {LIGNES[k].nom}
            </li>
          ))}
        </ul>
        {r && (
          <p>
            Pire baisse en {r.ans} ans :{' '}
            <b>
              <Variation x={r.mesures.pireBaisse} d={0} />
            </b>
            . Gain moyen :{' '}
            <b>
              <Variation x={r.mesures.parAn} d={1} />
            </b>{' '}
            par an, avant frais et impôts.
          </p>
        )}
        <a
          class="ui-btn auto"
          href="#repartition"
          onClick={() => {
            reporterPossede({ actions: 'us', obligations: 'ob', epargne: 'ep', matieres: 'or' });
            changer({ repartition: partsDe(x) });
          }}
        >
          Essayer ce partage
          <Icone nom="droite" />
        </a>
      </div>
      <p class="pt">
        <b>Argent utile avant 3 ans ?</b> Laissez-le sur un livret, quel que soit le profil.
      </p>
      <details class="plus">
        <summary>D’où viennent ces chiffres</summary>
        <div class="pile pt">
          <p>Boussole a croisé plusieurs guides publiés. Ils ne sont pas d’accord entre eux, et aucune norme officielle n’existe. Certains de ces sites vendent des placements.</p>
          <p>La loi encadre seulement la gestion pilotée en assurance vie. Pour un profil {x.nom.toLowerCase()}, au moins {x.sur} % doivent rester peu risqués. Ce seuil baisse au-delà de 10 ans. L’exemple le respecte.</p>
          <p>Certains guides ajoutent de l’immobilier, que Boussole ne suit pas. Ces repères ne tiennent pas compte de votre situation.</p>
          <ul class="sources-lecon">
            {SOURCES_PROFILS.map((s) => (
              <li key={s.url}>
                <a href={s.url} rel="noopener">
                  {s.nom}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </details>
    </section>
  );
}
