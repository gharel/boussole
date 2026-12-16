// Conseils généraux et comparatif des offres gratuites (spec 010).
import { Pied, Retour } from '../app/composants';
import { changer, cours, etat } from '../app/etat';
import { Icone, Pastille } from '../app/icones';
import { Variation } from '../app/Sens';
import type { Cours } from '../domaine/cours.ts';
import { somme } from '../domaine/format.ts';
import type { ClePlacement } from '../domaine/types.ts';
import { A_NE_PAS_MANQUER, DIVERSIFIER, type Conseil } from '../donnees/conseils.ts';
import { LECON } from '../donnees/lecons';
import { allerRetour, COUTS, CRITERES, LU_LE, OFFRES, ORIGINE, SOURCES_OFFRES, tarifsAnciens } from '../donnees/offres.ts';
import { ICONE_FAMILLE, PLACEMENT } from '../donnees/placements.ts';
import { Recommandee, Secours } from './Recommandations';
import { LienRepartition } from './Repartition';

export function LienConseils() {
  return (
    <a class="carte-lien" href="#conseils">
      <Pastille nom="idee" />
      <span>
        <b>Comment répartir son argent</b>
        <span class="att pt">Argent de secours, répartition recommandée, points à vérifier.</span>
      </span>
      <Icone nom="droite" />
    </a>
  );
}

export function LienOffres() {
  return (
    <a class="carte-lien" href="#offres">
      <Pastille nom="portefeuille" />
      <span>
        <b>Comparer quatre offres gratuites</b>
        <span class="att pt">Bitstack, Deblock, N26 et Revolut : frais d’entrée, de sortie, de gestion et robo-advisor.{tarifsAnciens() && ` Tarifs lus le ${LU_LE}, à vérifier.`}</span>
      </span>
      <Icone nom="droite" />
    </a>
  );
}

function Detail({ x }: { x: Conseil }) {
  return (
    <details class="plus conseil">
      <summary>
        <Pastille nom={x.icone} />
        <span>{x.titre}</span>
        <Icone nom="droite" />
      </summary>
      <div class="dedans">
        <p>{x.texte.join(' ')}</p>
        {(x.source || x.lecon) && (
          <p class="pt liens">
            {x.lecon && <a href={`#lecon/${x.lecon}`}>Leçon : {LECON.get(x.lecon)?.titre}</a>}
            {x.source && (
              <a href={x.source.url} rel="noopener">
                {x.source.nom}
              </a>
            )}
          </p>
        )}
      </div>
    </details>
  );
}

/** Les points à cocher avant de placer : gardés sur l’appareil. */
function AVerifier() {
  const { verifies } = etat.value;
  const n = A_NE_PAS_MANQUER.filter((x) => verifies.includes(x.icone)).length;
  const total = A_NE_PAS_MANQUER.length;
  return (
    <section class="pile etape">
      <h2>
        <span class="rond">3</span>Vérifiez avant de placer
      </h2>
      <div class="avance">
        <progress max={total} value={n} aria-label="Points vérifiés" />
        <span class="pt" role="status">
          {n === total ? 'Tout est vérifié.' : `${n} sur ${total} vérifiés`}
        </span>
      </div>
      <ul class="liste conseils-liste">
        {A_NE_PAS_MANQUER.map((x) => (
          <li key={x.icone} class="cochable">
            <label>
              <input type="checkbox" checked={verifies.includes(x.icone)} onChange={(e) => changer({ verifies: e.currentTarget.checked ? [...verifies, x.icone] : verifies.filter((v) => v !== x.icone) })} />
              <span class="cache">Vérifié : {x.titre}</span>
            </label>
            <Detail x={x} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Variation en euros entre deux mois ; null si la série ne couvre pas les deux. */
const variation = (c: Cours, k: ClePlacement, de: number, a: number): number | null => {
  const s = c.serie(k);
  const [x, y] = [s[de], s[a]];
  return x && y ? y / x - 1 : null;
};

/** Ce que les autres placements ont fait pendant deux périodes difficiles : le partage aide souvent, pas toujours. */
function PendantLaBaisse({ c }: { c: Cours }) {
  const f = c.fenetre('us', 20);
  const m = c.mesurer(f);
  const [de, a] = [f.x0 + m.de, f.x0 + m.a];
  const [d22, f22] = [c.rang(2021, 11), c.rang(2022, 11)];
  // L’euro ne bouge pas dans un tableau en euros.
  const lignes = c.placements.filter((k) => k !== 'eu').map((k) => ({ k, crise: variation(c, k, de, a), an22: variation(c, k, d22, f22) })).filter((l) => l.crise !== null);
  return (
    <details class="plus">
      <summary>Quand les actions baissent, que font les autres ?</summary>
      <p>Deux périodes difficiles, en euros. La première est la pire baisse des actions américaines sur 20 ans.</p>
      <div class="tab" tabIndex={0} role="region" aria-label="Les placements pendant deux périodes difficiles">
        <table>
          <thead>
            <tr>
              <th scope="col">Placement</th>
              <th scope="col">
                {c.date(de)} à {c.date(a)}
              </th>
              <th scope="col">Année 2022</th>
            </tr>
          </thead>
          <tbody>
            {lignes.map((l) => (
              <tr key={l.k}>
                <th scope="row">
                  <span class="avec-icone">
                    <Icone nom={ICONE_FAMILLE[PLACEMENT[l.k].famille]} />
                    {PLACEMENT[l.k].nom}
                  </span>
                </th>
                <td>
                  <Variation x={l.crise} d={0} />
                </td>
                <td>
                  <Variation x={l.an22} d={0} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p class="att pt">En 2022, des actions et des obligations ont baissé ensemble. Partager réduit le risque, sans le supprimer. Moyennes mensuelles, avant frais et impôts.</p>
    </details>
  );
}

export function Conseils() {
  const c = cours.value;
  if (!c) return null;
  return (
    <>
      <div class="tete">
        <h1 tabIndex={-1}>Conseils</h1>
        <p class="att">Trois étapes avant de placer. Ce sont des repères généraux, pas un avis sur votre situation.</p>
      </div>
      <Secours />
      <Recommandee c={c} />
      <AVerifier />
      <section class="pile">
        <h2>Bien diversifier</h2>
        <p>Cinq façons de ne pas tout mettre au même endroit.</p>
        <ul class="liste conseils-liste">
          {DIVERSIFIER.map((x) => (
            <li key={x.icone}>
              <Detail x={x} />
            </li>
          ))}
        </ul>
        <PendantLaBaisse c={c} />
      </section>
      <LienRepartition />
      <LienOffres />
      <Pied />
    </>
  );
}

const SOMME = 100;

export function Offres() {
  return (
    <>
      <Retour href="#conseils">Conseils</Retour>
      <div class="tete">
        <h1 tabIndex={-1}>Quatre offres gratuites</h1>
        <p>Tarifs lus le {LU_LE}, par ordre alphabétique. Ils changent souvent : vérifiez-les dans l’application avant de payer.</p>
        <p class="att">
          Bitstack et N26 : chiffres de leurs sites officiels. Deblock et Revolut : chiffres d’autres sites, car nous n’avons pas pu lire leurs tarifs officiels. Boussole ne touche rien de ces entreprises.
        </p>
      </div>
      {tarifsAnciens() && (
        <div class="ui-alert">
          <p class="ui-alert__title">Ces tarifs ont plus de trois mois</p>
          <p class="ui-alert__description">Ils ont pu changer. Lisez la grille de l’offre avant d’ouvrir un compte.</p>
        </div>
      )}
      <dl class="offres">
        {OFFRES.map((o) => (
          <div key={o.id}>
            <dt>
              {o.nom} <span class="att">{o.offre}</span>
            </dt>
            <dd class="pt">{o.quoi}</dd>
          </div>
        ))}
      </dl>
      {CRITERES.map((x) => (
        <section class="pile" key={x.titre}>
          <h2>{x.titre}</h2>
          <dl class="offres cases">
            {OFFRES.map((o) => {
              const v = x.cases[o.id];
              return (
                <div key={o.id}>
                  <dt>{o.nom}</dt>
                  <dd>
                    <b>{v.texte}</b>
                    {v.detail && <span class="pt">{v.detail}</span>}
                    <span class={`att pt origine ${v.origine}`}>{ORIGINE[v.origine]}</span>
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>
      ))}
      <section class="pile">
        <h2>Ce que coûte un aller-retour de {somme(SOMME)}</h2>
        <p>Vous achetez pour {somme(SOMME)}, puis vous revendez au même prix. Voici les frais perdus.</p>
        <div class="tab" tabIndex={0} role="region" aria-label="Frais d’un aller-retour">
          <table>
            <thead>
              <tr>
                <th scope="col">Offre</th>
                <th scope="col">En bitcoin</th>
                <th scope="col">En ETF</th>
              </tr>
            </thead>
            <tbody>
              {COUTS.map((o) => (
                <tr key={o.nom}>
                  <th scope="row">{o.nom}</th>
                  <td>{somme(SOMME - allerRetour(SOMME, { taux: o.bitcoin }))}</td>
                  <td>{o.etf === null ? 'pas proposé' : somme(SOMME - allerRetour(SOMME, { fixe: o.etf }))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p class="att pt">
          Sans l’écart de prix, le change, ni les frais propres à l’ETF. Bitstack : achat payé depuis le compte en euros. Un frais fixe pèse plus sur une petite somme : 1 € représente 1 % de 100 €, mais 10 % de 10 €.
        </p>
      </section>
      <section class="pile">
        <h2>Un robo-advisor, c’est quoi ?</h2>
        <p>Un programme choisit et ajuste vos fonds à votre place, selon vos réponses à un questionnaire. Il ne garantit aucun gain.</p>
        <p>À 0,75 % par an, {somme(1000)} coûtent {somme(7.5)} la première année. Les frais des fonds s’ajoutent.</p>
        <a class="ui-btn ui-btn--outline auto" href="#lecon/demander-frais">
          Quels frais demander ?
        </a>
      </section>
      <section>
        <h2>Sources</h2>
        <ul class="sources-lecon">
          {SOURCES_OFFRES.map((s) => (
            <li key={s.url}>
              <a href={s.url} rel="noopener">
                {s.nom}
              </a>
            </li>
          ))}
        </ul>
      </section>
      <Pied />
    </>
  );
}
