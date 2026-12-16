import type { ComponentChildren } from 'preact';
import { useRef, useState } from 'preact/hooks';
import { Lire, Pied, Retour } from '../app/composants';
import { changer, cours, etat } from '../app/etat';
import { Icone, Pastille } from '../app/icones';
import { MOTS, Phrase } from '../app/Mots';
import { bougiesMois } from '../domaine/bougies.ts';
import { rebaser, type Cours } from '../domaine/cours.ts';
import { nombre, pourcent, somme } from '../domaine/format.ts';
import { melanger, reperer } from '../domaine/mots.ts';
import { ACTIVITES, cibleDuDefi, type Defi, type Devinette } from '../donnees/activites.ts';
import { LECON, LECONS, NIVEAUX, type Lecon, type Question } from '../donnees/lecons';
import type { Lecture } from '../donnees/lire.ts';
import { couleur, PLACEMENT } from '../donnees/placements.ts';
import { Chandeliers, SchemaBougie } from '../graphiques/Chandeliers';
import { Trait } from '../graphiques/commun';
import { Courbe } from '../graphiques/Courbe';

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

export function UneQuestion({ q, nom, onReponse }: { q: Question; nom: string; onReponse: (juste: boolean) => void }) {
  const [rep, setRep] = useState<number | null>(null);
  // Ordre tiré à l’ouverture : la place d’une réponse ne dit rien.
  const [ordre] = useState(() => melanger(q.reponses.map((t, i) => ({ t, i }))));
  const juste = rep === q.bonne;
  return (
    <div class="pile">
      <fieldset>
        <legend>{q.texte}</legend>
        {ordre.map(({ t, i }) => (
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

/** Une question avant de lire : se tromper n’a aucun effet. */
function Deviner({ d, rep, onRep }: { d: Devinette; rep: number | null; onRep: (i: number) => void }) {
  return (
    <section class="phrases rep" aria-labelledby="deviner">
      <h2 id="deviner" class="avec-icone">
        <Icone nom="question" />À votre avis ?
      </h2>
      <p>{d.texte}</p>
      <div class="rang">
        {d.reponses.map((t, i) => (
          <button key={t} type="button" class="puce" aria-pressed={rep === i} onClick={() => onRep(i)}>
            {t}
          </button>
        ))}
      </div>
      <p role="status">
        {rep !== null && (
          <>
            <b>{rep === d.bonne ? 'Bien vu.' : 'Surprise.'}</b> {d.suite}
          </>
        )}
      </p>
    </section>
  );
}

/** Trouver un mois sur la courbe, au doigt ou au clavier. */
function ADefier({ c, d, titre = 'Trouvez sur le graphique', lecture, ouvert = false }: { c: Cours; d: Defi; titre?: string; lecture?: Lecture; ouvert?: boolean }) {
  const [lu, setLu] = useState<number | null>(null);
  const [essai, setEssai] = useState<number | null>(null);
  const f = c.fenetre(d.cle, 20);
  const { suite, rang } = cibleDuDefi(d, d.vue === 'baisses' ? f.valeurs : rebaser(f.valeurs));
  const juste = essai !== null && Math.abs(essai - rang) <= d.ecart;
  const enBaisses = d.vue === 'baisses';
  return (
    <section class="pile">
      <h2>{titre}</h2>
      <p>{d.consigne} Touchez la courbe, puis validez.</p>
      <Courbe
        titre={titre}
        hauteur={220}
        baisses={enBaisses}
        dates={{ cours: c, x0: f.x0 }}
        lignes={[{ nom: PLACEMENT[d.cle].nom, valeurs: suite, couleur: couleur(d.cle) }]}
        onLu={setLu}
        {...(enBaisses ? { format: (v: number) => pourcent(v), formatAxe: (v: number) => pourcent(v, 0) } : {})}
      />
      <div class="rang">
        <button type="button" class="ui-btn ui-btn--outline" disabled={lu === null} onClick={() => setEssai(lu)}>
          {lu === null ? 'Touchez la courbe' : `Valider ${c.date(f.x0 + lu)}`}
        </button>
      </div>
      <p role="status">
        {essai !== null && (
          <>
            <b>{juste ? 'Oui.' : 'Pas encore.'}</b> {juste ? `C’était ${c.date(f.x0 + rang)}.` : `Cherchez ${essai < rang ? 'plus tard' : 'plus tôt'}, vers la ${essai < rang ? 'droite' : 'gauche'}.`}
          </>
        )}
      </p>
      {lecture && <Lire quoi={lecture} ouvert={ouvert} />}
    </section>
  );
}

/** Une question à la fois ; les trois bonnes réponses font la leçon. */
function Questions({ lecon }: { lecon: Lecon }) {
  const [vue, setVue] = useState(0);
  const bloc = useRef<HTMLElement>(null);
  const [justes, setJustes] = useState([false, false, false]);
  const faite = etat.value.faites.includes(lecon.id);
  const repondre = (i: number, juste: boolean) => {
    const n = justes.map((x, j) => (j === i ? juste : x));
    setJustes(n);
    if (n.every(Boolean) && !faite) changer({ faites: [...etat.value.faites, lecon.id] });
  };
  const bonnes = justes.filter(Boolean).length;
  return (
    <section class="pile questions" ref={bloc} tabIndex={-1}>
      <div class="rang entre">
        <h2>Question {vue + 1} sur 3</h2>
        <span class="points" aria-hidden="true">
          {justes.map((j, i) => (
            <i key={i} class={j ? 'ok' : i === vue ? 'ici' : ''} />
          ))}
        </span>
      </div>
      {lecon.questions.map((q, i) => (
        <div key={q.texte} hidden={i !== vue}>
          <UneQuestion q={q} nom={`q${i}`} onReponse={(j) => repondre(i, j)} />
        </div>
      ))}
      {justes[vue] && vue < 2 && (
        <button
          type="button"
          class="ui-btn auto"
          onClick={() => {
            setVue(vue + 1);
            bloc.current?.focus();
          }}
        >
          Question suivante
        </button>
      )}
      <div role="status">
        {bonnes === 3 ? (
          <p class="rep fete">
            <Pastille nom="trophee" />
            <b>Bravo, la leçon est faite.</b>
          </p>
        ) : faite && bonnes === 0 ? (
          <p class="att pt">Vous avez déjà fait cette leçon.</p>
        ) : null}
      </div>
    </section>
  );
}

export function EcranLecon({ id }: { id: string }) {
  const c = cours.value;
  const l = LECON.get(id);
  const [rep, setRep] = useState<number | null>(null);
  const [numero, setNumero] = useState(0);
  const haut = useRef<HTMLDivElement>(null);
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
  const a = ACTIVITES[id];
  const [savoir, exemple, retenir] = [l.savoir, l.exemple(c), l.retenir];
  const mots = reperer([...savoir, ...exemple, ...retenir], MOTS);
  const phrases = (debut: number, n: number) => mots.slice(debut, debut + n).map((m, i) => <Phrase key={i} morceaux={m} />);
  // Le mode d’emploi s’ouvre dans la première leçon qui montre ce genre de graphique.
  const premiere = LECONS.find((x) => x.graphique?.lecture === g?.lecture && x.id !== 'inflation') === l || id === 'inflation';
  const defi = a?.defi && <ADefier c={c} d={a.defi} {...(a.defi.remplace && g ? { titre: g.titre, lecture: g.lecture, ouvert: premiere } : {})} />;
  const graphique = a?.defi?.remplace ? defi : g && (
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
              <Trait couleur={x.couleur} tirets={x.tirets} />
              {x.nom}
            </span>
          ))}
        </div>
      )}
      {g.dessin ? g.dessin(c) : <ConstruireBougie />}
      <Lire quoi={g.lecture} ouvert={premiere} />
    </section>
  );
  const pages: { cle: string; contenu: ComponentChildren }[] = [];
  const page = (cle: string, contenu: ComponentChildren) => contenu && pages.push({ cle, contenu });
  page('deviner', a && <Deviner d={a.deviner(c)} rep={rep} onRep={setRep} />);
  if (a?.montrer) page('graphique', graphique);
  page(
    'savoir',
    <section class="phrases">
      {phrases(0, savoir.length).map((x, i) => (
        <p key={i}>{x}</p>
      ))}
    </section>,
  );
  page(
    'exemple',
    <section class="phrases rep">
      <h2>{l.titreExemple ?? 'Un exemple'}</h2>
      {phrases(savoir.length, exemple.length).map((x, i) => (
        <p key={i}>{x}</p>
      ))}
      {l.lien && (
        <a class="ui-btn ui-btn--outline auto" href={l.lien.url} rel="noopener">
          {l.lien.nom}
        </a>
      )}
    </section>,
  );
  page('reglage', l.reglage && <ChangerLeTaux />);
  if (!a?.montrer) page('graphique', graphique);
  if (!a?.defi?.remplace) page('defi', defi);
  page(
    'retenir',
    <section class="phrases">
      <h2 class="avec-icone">
        <Icone nom="idee" />À retenir
      </h2>
      <ul>
        {phrases(savoir.length + exemple.length, retenir.length).map((x, i) => (
          <li key={i}>{x}</li>
        ))}
      </ul>
    </section>,
  );
  page('questions', <Questions lecon={l} />);
  page(
    'essai',
    <>
      <section class="phrases">
        <h2>À vous d’essayer</h2>
        {a && <p>{a.essai.texte}</p>}
        <div class="rang">
          {a && (
            <a class="ui-btn ui-btn--outline" href={a.essai.href}>
              Essayer
            </a>
          )}
          <a class="ui-btn" href={suivante ? `#lecon/${suivante.id}` : '#apprendre'}>
            {suivante ? 'Leçon suivante' : 'Revoir les leçons'}
          </a>
        </div>
      </section>
      {l.sources && (
        <section class="phrases">
          <h2>Sources</h2>
          <ul class="sources-lecon">
            {l.sources.map((x) => (
              <li key={x.url}>
                <a href={x.url} rel="noopener">
                  {x.nom}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>,
  );
  const { entiere, faites } = etat.value;
  const n = pages.length;
  const aller = (k: number) => {
    setNumero(k);
    requestAnimationFrame(() => {
      haut.current?.focus({ preventScroll: true });
      scrollTo(0, 0);
    });
  };
  const attendReponses = pages[numero]?.cle === 'questions' && !faites.includes(id);
  return (
    <>
      <Retour href="#apprendre">Apprendre</Retour>
      <article class="falc">
        <div class="tete">
          <h1 tabIndex={-1}>{l.titre}</h1>
          <p class="att">
            {niveau?.nom}, leçon {memes.indexOf(l) + 1} sur {memes.length}
          </p>
          {!entiere && (
            <div class="avance-lecon" ref={haut} tabIndex={-1} role="group" aria-label={`Page ${numero + 1} sur ${n}`}>
              <span class="segments" aria-hidden="true">
                {pages.map((x, i) => (
                  <i key={x.cle} class={i <= numero ? 'ok' : ''} />
                ))}
              </span>
              <span class="att pt" aria-hidden="true">
                Page {numero + 1} sur {n}
              </span>
            </div>
          )}
        </div>
        {pages.map((x, i) => {
          const visible = entiere || i === numero;
          // Les questions restent montées pour garder les réponses ; un graphique caché n’aurait pas de largeur.
          return visible || x.cle === 'questions' ? (
            <div key={x.cle} class="page-lecon" hidden={!visible}>
              {x.contenu}
            </div>
          ) : null;
        })}
        {!entiere && (
          <div class="rang entre tourner">
            {numero > 0 ? (
              <button key="avant" type="button" class="ui-btn ui-btn--outline" onClick={() => aller(numero - 1)}>
                <Icone nom="gauche" />
                Précédent
              </button>
            ) : (
              <span key="vide" />
            )}
            {numero < n - 1 && (
              <button key={attendReponses ? 'passer' : 'apres'} type="button" class={`ui-btn${attendReponses ? ' ui-btn--outline' : ''}`} onClick={() => aller(numero + 1)}>
                {attendReponses ? 'Passer' : 'Suivant'}
                <Icone nom="droite" />
              </button>
            )}
          </div>
        )}
        <button type="button" class="ui-btn ui-btn--ghost ui-btn--sm auto" onClick={() => changer({ entiere: !entiere })}>
          {entiere ? 'Lire une page à la fois' : 'Tout voir sur une page'}
        </button>
      </article>
      <Pied />
    </>
  );
}
