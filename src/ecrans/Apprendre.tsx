import { useState } from 'preact/hooks';
import { Choix, Lire, Pied, Retour } from '../app/composants';
import { changer, cours, etat } from '../app/etat';
import { Icone } from '../app/icones';
import { bougiesMois } from '../domaine/bougies.ts';
import { normaliser, nombre, somme } from '../domaine/format.ts';
import { LECON, LECONS, NIVEAUX, type Lecon, type Question } from '../donnees/lecons';
import { LEXIQUE } from '../donnees/lexique.ts';
import { Chandeliers, SchemaBougie } from '../graphiques/Chandeliers';
import { Trait } from '../graphiques/commun';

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
      <Choix nom="Niveau" options={NIVEAUX} valeur={n.id} onChange={(v) => changer({ niveau: v })} />
      <section class="pile">
        <h2>{n.nom}</h2>
        <p>{n.pour}</p>
        <div class="avance">
          <progress max={liste.length} value={ok} aria-label="Leçons faites" />
          <span class="pt">
            {ok} sur {liste.length} {ok > 1 ? 'faites' : 'faite'}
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
      <Pied />
    </>
  );
}

const ETAPES = [
  'Le gros rectangle va du prix du début au prix de la fin. Ici : de 100 € à 120 €.',
  'La fin est plus haute que le début. Le prix a monté : la bougie est verte.',
  'Ici, le prix commence à 120 € et finit à 100 €. Le prix a baissé : la bougie est rouge.',
  'On ajoute un trait fin. En haut, le prix le plus haut : 130 €. En bas, le prix le plus bas : 90 €.',
  'Voici de vraies bougies : le prix d’une once d’or. Il y a une bougie par an.',
];

/** La bougie se construit, puis viennent les vraies bougies de l’or. */
function ConstruireBougie() {
  const c = cours.value;
  const [etape, setEtape] = useState(1);
  if (!c) return null;
  const or = c.fenetre('or', 20);
  return (
    <>
      <div class="rang" role="group" aria-label="Étapes">
        {ETAPES.map((_, i) => (
          <button key={i} type="button" class="puce" aria-pressed={etape === i + 1} onClick={() => setEtape(i + 1)}>
            Étape {i + 1}
          </button>
        ))}
      </div>
      <p role="status">{ETAPES[etape - 1]}</p>
      {etape < 5 ? <SchemaBougie etape={etape} /> : <Chandeliers titre="Prix d’une once d’or" bougies={bougiesMois(or.valeurs, or.x0, 'an', c)} />}
    </>
  );
}

/** Prix d’un prêt de 100 € à 3 % sur 10 ans quand les nouveaux prêts rapportent `taux`. */
export function prixDuPret(taux: number): number {
  return taux ? (3 * (1 - (1 + taux) ** -10)) / taux + 100 * (1 + taux) ** -10 : 130;
}

function ChangerLeTaux() {
  const [taux, setTaux] = useState(5);
  const prix = prixDuPret(taux / 100);
  return (
    <section class="pile">
      <h2>Changez le taux</h2>
      <div class="ui-field">
        <label class="ui-label" for="taux">
          <span>
            Un nouveau prêt de 100 € rapporte <b class="num">{taux ? somme(taux) : '0 €'}</b> par an
          </span>
        </label>
        <input type="range" id="taux" min="0" max="8" step="0.5" value={taux} onInput={(e) => setTaux(Number(e.currentTarget.value))} />
      </div>
      <div class="bal">
        <div>
          <span>Nouveau prêt</span>
          <span>
            <span class="barre" style={{ width: '72%' }} />
            100 €
          </span>
        </div>
        <div>
          <span>Votre prêt</span>
          <span>
            <span class="barre" style={{ width: `${prix * 0.72}%` }} />
            <span role="status">
              {nombre(prix)} €, {prix > 100.5 ? 'vous le vendez plus cher' : prix < 99.5 ? 'vous le vendez moins cher' : 'le prix ne change pas'}
            </span>
          </span>
        </div>
      </div>
    </section>
  );
}

function UneQuestion({ q, nom, onReponse }: { q: Question; nom: string; onReponse: (juste: boolean) => void }) {
  const [rep, setRep] = useState<number | null>(null);
  const juste = rep === q.bonne;
  return (
    <div class="pile">
      <fieldset>
        <legend>{q.texte}</legend>
        {q.reponses.map((t, i) => (
          <label key={t} class="choix">
            <input
              type="radio"
              name={nom}
              checked={rep === i}
              onChange={() => {
                setRep(i);
                onReponse(i === q.bonne);
              }}
            />
            {t}
          </label>
        ))}
      </fieldset>
      <p role="status">
        {rep !== null && (
          <>
            <b>{juste ? 'Oui.' : 'Non, pas tout à fait.'}</b> {q.explication}
            {!juste && ' Vous pouvez réessayer.'}
          </>
        )}
      </p>
    </div>
  );
}

function Questions({ lecon }: { lecon: Lecon }) {
  const [justes, setJustes] = useState([false, false, false]);
  const faite = etat.value.faites.includes(lecon.id);
  const repondre = (i: number, juste: boolean) => {
    const n = justes.map((x, j) => (j === i ? juste : x));
    setJustes(n);
    if (n.every(Boolean) && !faite) changer({ faites: [...etat.value.faites, lecon.id] });
  };
  const bonnes = justes.filter(Boolean).length;
  return (
    <section class="pile questions">
      <h2>Questions</h2>
      {lecon.questions.map((q, i) => (
        <UneQuestion key={q.texte} q={q} nom={`q${i}`} onReponse={(j) => repondre(i, j)} />
      ))}
      <p role="status">{bonnes === 3 ? <b>Bravo, la leçon est faite.</b> : bonnes > 0 ? `${bonnes} sur 3.` : faite ? 'Vous avez déjà fait cette leçon.' : ''}</p>
    </section>
  );
}

export function EcranLecon({ id }: { id: string }) {
  const c = cours.value;
  const l = LECON.get(id);
  if (!c) return null;
  if (!l)
    return (
      <>
        <Retour href="#apprendre">Apprendre</Retour>
        <h1 tabIndex={-1}>Leçon introuvable</h1>
      </>
    );
  const niveau = NIVEAUX.find((n) => n.id === l.niveau);
  const memes = LECONS.filter((x) => x.niveau === l.niveau);
  const suivante = LECONS[LECONS.indexOf(l) + 1];
  const g = l.graphique;
  return (
    <>
      <Retour href="#apprendre">Apprendre</Retour>
      <article class="falc" key={id}>
        <div class="tete">
          <h1 tabIndex={-1}>{l.titre}</h1>
          <p class="att">
            Niveau {niveau?.nom.toLowerCase()}, leçon {memes.indexOf(l) + 1} sur {memes.length}
          </p>
        </div>
        <section class="phrases">
          {l.savoir.map((x) => (
            <p key={x}>{x}</p>
          ))}
        </section>
        <section class="phrases rep">
          <h2>Un exemple</h2>
          {l.exemple(c).map((x) => (
            <p key={x}>{x}</p>
          ))}
          {l.lien && (
            <a class="ui-btn ui-btn--outline auto" href={l.lien.url} rel="noopener">
              {l.lien.nom}
            </a>
          )}
        </section>
        {l.reglage && <ChangerLeTaux />}
        {g && (
          <section class="pile">
            {g.avant && (
              <>
                <h2>{g.avant.titre}</h2>
                {g.avant.dessin(c)}
              </>
            )}
            <h2>{g.titre}</h2>
            {g.legende && (
              <div class="leg">
                {g.legende.map((x) => (
                  <span key={x.nom}>
                    <Trait couleur={x.couleur} tirets={x.tirets ?? false} />
                    {x.nom}
                  </span>
                ))}
              </div>
            )}
            {g.dessin ? g.dessin(c) : <ConstruireBougie />}
            <Lire quoi={g.lecture} ouvert />
          </section>
        )}
        <section class="phrases">
          <h2>À retenir</h2>
          <ul>
            {l.retenir.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
        <Questions lecon={l} />
        <a class="ui-btn auto" href={suivante ? `#lecon/${suivante.id}` : '#rejouer'}>
          {suivante ? 'Leçon suivante' : 'Rejouer le passé'}
        </a>
      </article>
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
