import { useState } from 'preact/hooks';
import { Choix, Pied } from '../app/composants';
import { changer, etat } from '../app/etat';
import { Icone } from '../app/icones';
import { normaliser } from '../domaine/format.ts';
import { LECONS, NIVEAUX } from '../donnees/lecons';
import { LEXIQUE } from '../donnees/lexique.ts';
import { LienConseils, LienOffres } from './Conseils';

function Accueil() {
  const fini = () => changer({ accueilVu: true });
  return (
    <section class="rep" aria-labelledby="bienvenue">
      <h2 id="bienvenue">Bienvenue dans Boussole</h2>
      <p>Boussole explique les placements avec de vrais cours, sur 20 ans. Elle ne vous conseille aucun achat.</p>
      <div class="rang">
        <a class="ui-btn" href="#lecon/inflation" onClick={fini}>
          Commencer la première leçon
        </a>
        <a class="ui-btn ui-btn--ghost" href="#marches" onClick={fini}>
          Voir les marchés
        </a>
      </div>
    </section>
  );
}

export function Apprendre() {
  const { niveau, faites, accueilVu } = etat.value;
  const n = NIVEAUX.find((x) => x.id === niveau) ?? NIVEAUX[0];
  const liste = LECONS.filter((l) => l.niveau === n.id);
  const ok = liste.filter((l) => faites.includes(l.id)).length;
  const suivante = liste.find((l) => !faites.includes(l.id));
  return (
    <>
      <div class="tete">
        <h1 tabIndex={-1}>Apprendre</h1>
        <p class="att">{LECONS.length} leçons courtes, écrites pour être faciles à lire et à comprendre.</p>
      </div>
      {!accueilVu && <Accueil />}
      <div class="niveaux">
        <Choix nom="Niveau" options={NIVEAUX} valeur={n.id} onChange={(v) => changer({ niveau: v })} />
      </div>
      <section class="pile">
        <h2>{n.nom}</h2>
        <p>{n.pour}</p>
        <div class="avance">
          <progress max={liste.length} value={ok} aria-label="Leçons faites" />
          <span class="pt">
            {ok} sur {liste.length} faites
          </span>
        </div>
        <ol class="liste">
          {liste.map((l, i) => {
            const faite = faites.includes(l.id);
            return (
              <li key={l.id}>
                <a href={`#lecon/${l.id}`}>
                  <span class={`no${faite ? ' ok' : ''}`}>{faite ? <Icone nom="coche" /> : i + 1}</span>
                  <span class="corps">
                    <b>{l.titre}</b>
                    {faite && <span class="att pt">Faite</span>}
                  </span>
                  <Icone nom="droite" />
                </a>
              </li>
            );
          })}
        </ol>
        {suivante ? (
          accueilVu && (
            <a class="ui-btn auto" href={`#lecon/${suivante.id}`}>
              {ok ? 'Continuer' : 'Commencer'} le niveau
            </a>
          )
        ) : (
          <p>Vous avez fini ce niveau.</p>
        )}
      </section>
      <LienConseils />
      <LienOffres />
      <a class="carte-lien" href="#aveugle">
        <span>
          <b>Jouer à l’aveugle</b>
          <span class="att pt">Une vraie période de 5 ans, sans nom ni date. Garder, ajouter ou vendre ?</span>
        </span>
        <Icone nom="droite" />
      </a>
      <Pied />
    </>
  );
}

export function Lexique() {
  const [cherche, setCherche] = useState('');
  const mot = normaliser(cherche);
  const trouves = LEXIQUE.filter((l) => normaliser(l.join(' ')).includes(mot));
  return (
    <>
      <div class="tete">
        <h1 tabIndex={-1}>Lexique</h1>
        <p class="att">{LEXIQUE.length} mots, chacun en deux phrases au plus.</p>
      </div>
      <div class="ui-field">
        <label class="ui-label" for="cherche">
          Chercher un mot
        </label>
        <input class="ui-input recherche" id="cherche" type="search" autocomplete="off" value={cherche} onInput={(e) => setCherche(e.currentTarget.value)} />
      </div>
      <p class="cache" role="status">
        {mot ? `${trouves.length} ${trouves.length > 1 ? 'mots trouvés' : 'mot trouvé'}` : ''}
      </p>
      {trouves.length ? (
        <dl class="lex">
          {trouves.map(([m, sens]) => (
            <div key={m}>
              <dt>{m}</dt>
              <dd>{sens}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p>Aucun mot trouvé. Essayez un mot plus court.</p>
      )}
      <Pied />
    </>
  );
}
