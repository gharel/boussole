import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { Pied, Retour } from '../app/composants';
import { changer, etat } from '../app/etat';
import { Icone, Pastille, type NomIcone } from '../app/icones';
import { normaliser } from '../domaine/format.ts';
import { ICONE_LECON, ICONE_NIVEAU } from '../donnees/icones-lecons.ts';
import { LECONS, NIVEAUX } from '../donnees/lecons';
import { LEXIQUE } from '../donnees/lexique.ts';
import { LienConseils } from './Conseils';
import { UneQuestion } from './Lecon';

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

const Carte = ({ href, icone, nom, children }: { href: string; icone: NomIcone; nom: string; children: ComponentChildren }) => (
  <a class="carte-lien" href={href}>
    <Pastille nom={icone} />
    <span>
      <b>{nom}</b>
      <span class="att pt">{children}</span>
    </span>
    <Icone nom="droite" />
  </a>
);

/** La même question toute la journée, parmi les leçons débutant et les leçons déjà faites. */
function QuestionDuJour() {
  const { faites } = etat.value;
  const [tirage] = useState(() => {
    const choix = LECONS.filter((l) => l.niveau === 'debutant' || faites.includes(l.id)).flatMap((l) => l.questions.map((q) => ({ q, l })));
    const d = new Date();
    const jour = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
    return choix[(jour * 7) % choix.length];
  });
  if (!tirage) return null;
  return (
    <section class="rep" aria-labelledby="jour">
      <h2 id="jour" class="avec-icone">
        <Icone nom="question" />
        La question du jour
      </h2>
      <UneQuestion q={tirage.q} nom="jour" onReponse={() => undefined} />
      <a class="lien" href={`#lecon/${tirage.l.id}`}>
        Leçon : {tirage.l.titre}
      </a>
    </section>
  );
}

export function Apprendre() {
  const { niveau, faites, accueilVu } = etat.value;
  const n = NIVEAUX.find((x) => x.id === niveau) ?? NIVEAUX[0];
  const liste = LECONS.filter((l) => l.niveau === n.id);
  const ok = liste.filter((l) => faites.includes(l.id)).length;
  const suivante = liste.find((l) => !faites.includes(l.id)) ?? LECONS.find((l) => !faites.includes(l.id));
  const fini = (id: string) => LECONS.every((l) => l.niveau !== id || faites.includes(l.id));
  return (
    <>
      <div class="tete">
        <h1 tabIndex={-1}>Apprendre</h1>
        <p class="att">{LECONS.length} leçons courtes, écrites pour être faciles à lire et à comprendre.</p>
      </div>
      {!accueilVu ? (
        <Accueil />
      ) : suivante ? (
        <a class="rep suite" href={`#lecon/${suivante.id}`}>
          <Pastille nom={ICONE_LECON[suivante.id] ?? 'livre'} />
          <span class="corps">
            <span class="pt">À suivre</span>
            <b>{suivante.titre}</b>
          </span>
          <Icone nom="droite" />
        </a>
      ) : (
        <p class="rep fete">
          <Pastille nom="trophee" />
          <b>Vous avez fait toutes les leçons.</b>
        </p>
      )}
      <div class="niveaux" role="group" aria-label="Niveau">
        {NIVEAUX.map((x) => (
          <button key={x.id} type="button" class="profil" aria-pressed={x.id === n.id} onClick={() => changer({ niveau: x.id })}>
            <Pastille nom={fini(x.id) ? 'trophee' : ICONE_NIVEAU[x.id]} />
            <b>{x.nom}</b>
            {fini(x.id) && <span class="cache">, terminé</span>}
          </button>
        ))}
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
                  <Pastille nom={faite ? 'coche' : (ICONE_LECON[l.id] ?? 'livre')} classe={faite ? 'ok' : ''} />
                  <span class="corps">
                    <b>{l.titre}</b>
                    <span class="att pt">{faite ? 'Faite' : `Leçon ${i + 1}`}</span>
                  </span>
                  <Icone nom="droite" />
                </a>
              </li>
            );
          })}
        </ol>
      </section>
      {accueilVu && <QuestionDuJour />}
      <LienConseils />
      <Carte href="#aveugle" icone="masque" nom="Jouer à l’aveugle">
        Une vraie période de 5 ans, sans nom ni date. Garder, ajouter ou vendre ?
      </Carte>
      <Carte href="#lexique" icone="lexique" nom="Lexique">
        {LEXIQUE.length} mots expliqués simplement.
      </Carte>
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
      <Retour href="#apprendre">Apprendre</Retour>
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
