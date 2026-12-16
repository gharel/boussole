import { useRef, useState } from 'preact/hooks';
import { Lire, Pied, Reglages } from '../app/composants';
import { changer, cours, etat } from '../app/etat';
import { AJOUT, decider, DEPART, DUREE, finie, PAS, sansRienFaire, tirer, valeur, type Decision, type Partie } from '../domaine/aveugle.ts';
import type { Cours } from '../domaine/cours.ts';
import { DEVISE, nomMois, nombre, somme, sommeAxe } from '../domaine/format.ts';
import { adapter, deuxMethodes, rejouer, totalParts, type Refus, type Resultat, type Scenario } from '../domaine/scenario.ts';
import { PLACEMENT } from '../donnees/placements.ts';
import { Trait } from '../graphiques/commun';
import { Courbe } from '../graphiques/Courbe';

export function Rejouer() {
  const c = cours.value;
  if (!c) return null;
  const { devise } = etat.value;
  const s = adapter(etat.value.scenario, devise);
  const r = rejouer(c, s);
  return (
    <>
      <div class="tete">
        <h1 tabIndex={-1}>Rejouer</h1>
        <p class="att">Placez une somme fictive dans le passé et regardez ce qu’elle aurait vécu.</p>
      </div>
      <Reglages reglages={['devise']} />
      <div class="duo">
        <Formulaire c={c} s={s} />
        <div class="pile">{'refus' in r ? <Explication c={c} r={r} /> : <Bilan c={c} r={r} s={s} />}</div>
      </div>
      {!('refus' in r) && <DeuxMethodes c={c} s={s} />}
      <Enregistres s={s} />
      <Aveugle c={c} />
      <Pied />
    </>
  );
}

function Formulaire({ c, s }: { c: Cours; s: Scenario }) {
  const poser = (p: Partial<Scenario>) => changer({ scenario: { ...s, ...p } });
  const annees: number[] = [];
  for (let a = c.annee(0); a <= c.annee(c.fin - 1); a++) annees.push(a);
  const signe = DEVISE[s.devise].signe;
  const total = totalParts(s.parts);
  const champ = (id: string, nom: string, v: number, max: number, recevoir: (v: number) => void, pas = 'any') => (
    <div class="ui-field">
      <label class="ui-label" for={id}>
        {nom}
      </label>
      <input
        class="ui-input"
        id={id}
        type="number"
        inputMode="decimal"
        min="0"
        max={max}
        step={pas}
        value={Number(v.toFixed(2))}
        onInput={(e) => {
          const i = e.currentTarget;
          if (i.value !== '' && i.checkValidity()) recevoir(i.valueAsNumber);
        }}
      />
    </div>
  );
  return (
    <form class="pile" onSubmit={(e) => e.preventDefault()}>
      <h2>Votre scénario</h2>
      <div class="champs">
        {champ('s-somme', `Somme de départ (${signe})`, s.somme, 1e9, (somme) => poser({ somme }))}
        {champ('s-mensuel', `Versement par mois (${signe})`, s.mensuel, 1e8, (mensuel) => poser({ mensuel }))}
        <div class="ui-field">
          <label class="ui-label" for="s-mois">
            Mois de départ
          </label>
          <select class="ui-select" id="s-mois" value={s.mois} onChange={(e) => poser({ mois: Number(e.currentTarget.value) })}>
            {Array.from({ length: 12 }, (_, m) => (
              <option key={m} value={m}>
                {nomMois(m)}
              </option>
            ))}
          </select>
        </div>
        <div class="ui-field">
          <label class="ui-label" for="s-annee">
            Année de départ
          </label>
          <select class="ui-select" id="s-annee" value={s.annee} onChange={(e) => poser({ annee: Number(e.currentTarget.value) })}>
            {annees.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
        {champ('s-frais', 'Frais par an (%)', s.frais, 10, (frais) => poser({ frais }))}
      </div>
      <h3>Répartition</h3>
      {c.placements.map((k) => (
        <div class="part" key={k}>
          <label for={`r-${k}`}>{PLACEMENT[k].nom}</label>
          <input type="range" id={`r-${k}`} min="0" max="100" step="5" value={s.parts[k] ?? 0} onInput={(e) => poser({ parts: { ...s.parts, [k]: e.currentTarget.valueAsNumber } })} />
          <output class="num" for={`r-${k}`}>
            {s.parts[k] ?? 0} %
          </output>
        </div>
      ))}
      <p class="pt" role="status">
        {total === 100 ? 'Total : 100 %' : <b>{`Total : ${total} %. Il faut 100 % pour calculer.`}</b>}
      </p>
      <label class="inter">
        <input class="ui-switch" type="checkbox" role="switch" checked={s.equilibre} onChange={(e) => poser({ equilibre: e.currentTarget.checked })} />
        <span>Revenir à cette répartition chaque janvier</span>
      </label>
    </form>
  );
}

function Explication({ c, r }: { c: Cours; r: Refus }) {
  return (
    <>
      <h2>Pas encore de résultat</h2>
      <p>
        {r.refus === 'total' && 'Réglez la répartition : le total doit faire 100 %.'}
        {r.refus === 'somme' && 'Indiquez une somme de départ ou un versement par mois.'}
        {r.refus === 'fin' && 'Les cours s’arrêtent trop tôt après ce départ. Choisissez une date plus ancienne.'}
        {r.refus === 'debut' && `${PLACEMENT[r.cle].nom} : les cours commencent en ${c.date(c.premier(r.cle))}. Choisissez un départ plus tard.`}
      </p>
    </>
  );
}

const moisSous = (r: Resultat) => `${r.sous} mois`;

function Bilan({ c, r, s }: { c: Cours; r: Resultat; s: Scenario }) {
  const d = s.devise;
  const f = (v: number) => somme(v, d);
  return (
    <>
      <h2>
        De {c.date(r.x0)} à {c.date(r.x0 + r.valeurs.length - 1)}
      </h2>
      <dl class="mes deux">
        <div>
          <dt>Valeur finale</dt>
          <dd>
            {f(r.valeurs.at(-1) ?? 0)}
            {r.reel !== null && (
              <small>
                soit {f(r.reel)} aux prix de {c.date(r.x0)}
              </small>
            )}
          </dd>
        </div>
        <div>
          <dt>Total versé</dt>
          <dd>
            {f(r.verses.at(-1) ?? 0)}
            <small>frais payés : {f(r.frais)}</small>
          </dd>
        </div>
        <div>
          <dt>Plus gros creux</dt>
          <dd>
            {r.creux > 0 ? '−' : ''}
            {f(r.creux)}
            <small>depuis le sommet précédent</small>
          </dd>
        </div>
        <div>
          <dt>Sous le total versé</dt>
          <dd>
            {moisSous(r)}
            <small>sur {r.valeurs.length}</small>
          </dd>
        </div>
      </dl>
      <div class="leg">
        <span>
          <Trait couleur="var(--primary)" />
          Valeur
        </span>
        <span>
          <Trait couleur="var(--muted-foreground)" tirets />
          Total versé
        </span>
      </div>
      <Courbe
        titre="Valeur du scénario"
        dates={{ cours: c, x0: r.x0 }}
        hauteur={280}
        format={f}
        formatAxe={(v) => sommeAxe(v, d)}
        lignes={[
          { nom: 'Valeur', valeurs: r.valeurs, couleur: 'var(--primary)' },
          { nom: 'Total versé', valeurs: r.verses, couleur: 'var(--muted-foreground)', tirets: '5 4' },
        ]}
      />
      <Lire quoi="courbe" />
      <p class="att pt">Les performances passées ne préjugent pas des performances futures. Calcul avant impôts.</p>
    </>
  );
}

function DeuxMethodes({ c, s }: { c: Cours; s: Scenario }) {
  const r = deuxMethodes(c, s);
  if (!r) return null;
  const f = (v: number) => somme(v, s.devise);
  const L = [
    { nom: 'En une fois', r: r.unique, couleur: 'var(--us)' },
    { nom: 'Chaque mois', r: r.mensuel, couleur: 'var(--btc)', tirets: '6 4' },
  ];
  return (
    <section class="pile">
      <h2>En une fois ou chaque mois ?</h2>
      <p>
        La même somme, {f(r.total)} : toute placée en {c.date(r.unique.x0)}, ou en {nombre(r.unique.valeurs.length)} versements égaux de {f(r.total / r.unique.valeurs.length)}.
      </p>
      <div class="leg">
        {L.map((l) => (
          <span key={l.nom}>
            <Trait couleur={l.couleur} tirets={l.tirets !== undefined} />
            {l.nom}
          </span>
        ))}
      </div>
      <Courbe titre="En une fois ou chaque mois" dates={{ cours: c, x0: r.unique.x0 }} hauteur={260} format={f} formatAxe={(v) => sommeAxe(v, s.devise)} lignes={L.map((l) => ({ nom: l.nom, valeurs: l.r.valeurs, couleur: l.couleur, tirets: l.tirets }))} />
      <Lire quoi="courbe" />
      <div class="tab" tabIndex={0} role="region" aria-label="En une fois ou chaque mois, en tableau">
        <table>
          <thead>
            <tr>
              <th scope="col">Méthode</th>
              <th scope="col">Valeur finale</th>
              <th scope="col">Plus gros creux</th>
              <th scope="col">Sous le total versé</th>
            </tr>
          </thead>
          <tbody>
            {L.map((l) => (
              <tr key={l.nom}>
                <th scope="row">{l.nom}</th>
                <td>{f(l.r.valeurs.at(-1) ?? 0)}</td>
                <td>
                  {l.r.creux > 0 ? '−' : ''}
                  {f(l.r.creux)}
                </td>
                <td>{moisSous(l.r)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p class="att pt">Avec un autre départ, le résultat change.</p>
    </section>
  );
}

const MAX_SCENARIOS = 20;
const resume = (s: Scenario) =>
  Object.entries(s.parts)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => `${PLACEMENT[k as keyof typeof PLACEMENT].nom} ${v} %`)
    .join(', ');

function Enregistres({ s }: { s: Scenario }) {
  const liste = etat.value.scenarios;
  const [nom, setNom] = useState('');
  const [message, setMessage] = useState('');
  const plein = liste.length >= MAX_SCENARIOS;
  return (
    <section class="pile">
      <h2>Vos scénarios</h2>
      <form
        class="rang"
        onSubmit={(e) => {
          e.preventDefault();
          if (plein) return;
          const n = nom.trim() || `Départ en ${nomMois(s.mois)} ${s.annee}`;
          changer({ scenarios: [...liste, { ...s, nom: n }] });
          setNom('');
          setMessage(`« ${n} » est enregistré sur cet appareil.`);
        }}
      >
        <div class="ui-field">
          <label class="ui-label" for="nom-scenario">
            Nom du scénario
          </label>
          <input class="ui-input" id="nom-scenario" maxLength={40} autocomplete="off" value={nom} onInput={(e) => setNom(e.currentTarget.value)} />
        </div>
        <button class="ui-btn ui-btn--outline bas" type="submit" disabled={plein}>
          Enregistrer
        </button>
      </form>
      <p class="att pt" role="status">
        {plein ? `Vous avez déjà ${MAX_SCENARIOS} scénarios. Supprimez-en un pour en ajouter.` : message}
      </p>
      {liste.length > 0 && (
        <ul class="liste">
          {liste.map((x, i) => (
            <li key={`${i}-${x.nom}`} class="enregistre">
              <span class="corps">
                <b>{x.nom}</b>
                <span class="att pt">
                  {somme(x.somme, x.devise)}, puis {somme(x.mensuel, x.devise)} par mois dès {nomMois(x.mois)} {x.annee}. {resume(x)}.
                </span>
              </span>
              <span class="rang">
                <button
                  type="button"
                  class="ui-btn ui-btn--outline ui-btn--sm"
                  aria-label={`Ouvrir ${x.nom}`}
                  onClick={() => {
                    const { nom: n, ...scenario } = x;
                    changer({ scenario, devise: x.devise });
                    setMessage(`« ${n} » est ouvert.`);
                    document.querySelector('main h1')?.scrollIntoView();
                  }}
                >
                  Ouvrir
                </button>
                <button
                  type="button"
                  class="ui-btn ui-btn--ghost ui-btn--sm"
                  aria-label={`Supprimer ${x.nom}`}
                  onClick={() => {
                    changer({ scenarios: liste.filter((_, j) => j !== i) });
                    setMessage(`« ${x.nom} » est supprimé.`);
                    document.getElementById('nom-scenario')?.focus({ preventScroll: true });
                  }}
                >
                  Supprimer
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Aveugle({ c }: { c: Cours }) {
  const [p, setP] = useState<Partie | null>(null);
  const bloc = useRef<HTMLDivElement>(null);
  const focus = () => requestAnimationFrame(() => bloc.current?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true }));
  const lancer = () => {
    setP(tirer(c));
    focus();
  };
  const jouer = (d: Decision) => {
    if (p) setP(decider(p, d));
    focus();
  };
  const bouton = (d: Decision, nom: string, principal = false) => (
    <button key={d} type="button" class={`ui-btn${principal ? '' : ' ui-btn--outline'}`} onClick={() => jouer(d)}>
      {nom}
    </button>
  );
  const fin = p !== null && finie(p);
  return (
    <section class="pile">
      <h2>À l’aveugle</h2>
      <p>
        Une vraie période de 5 ans, sans nom ni date. Tous les {PAS} mois, vous décidez. La période se révèle à la fin.
      </p>
      <div class="pile" ref={bloc}>
        {!p ? (
          <button class="ui-btn auto" type="button" onClick={lancer}>
            Lancer une période
          </button>
        ) : (
          <>
            <p role="status">
              {fin ? 'À la fin, vous avez' : p.parts > 0 ? `Vos ${somme(DEPART + p.ajoute)} valent` : 'Vous avez vendu. Vous gardez'} <b class="num">{somme(valeur(p))}</b>.{!fin && ` Mois ${p.mois} sur ${DUREE}.`}
            </p>
            <Courbe
              titre={fin ? `${PLACEMENT[p.cle].nom}, période révélée` : 'Période cachée'}
              hauteur={220}
              {...(fin ? { dates: { cours: c, x0: p.x0 } } : { enMois: true })}
              lignes={[{ nom: `${somme(DEPART)} placés au départ`, valeurs: p.valeurs.slice(0, p.mois + 1), couleur: 'var(--primary)' }]}
            />
            <p class="att pt">La courbe montre {somme(DEPART)} placés au premier mois, sans aucune décision.</p>
            {fin ? (
              <>
                <p>
                  C’était <b>{PLACEMENT[p.cle].nom}</b>, de {c.date(p.x0)} à {c.date(p.x0 + DUREE)}.
                </p>
                <p>
                  Sans rien faire, vous auriez <b class="num">{somme(sansRienFaire(p))}</b>
                  {p.ajoute > 0 && `, dont ${somme(p.ajoute)} gardés de côté`}.{p.decisions === 0 && ' C’est votre choix : vous avez tout gardé.'}
                </p>
                <p>Une seule période ne dit pas quelle décision est bonne en général.</p>
                <button class="ui-btn auto" type="button" onClick={lancer}>
                  Lancer une autre période
                </button>
              </>
            ) : (
              <div class="rang">{p.parts > 0 ? [bouton('garder', `Garder ${PAS} mois`, true), bouton('renforcer', `Ajouter ${somme(AJOUT)}`), bouton('vendre', 'Tout vendre')] : [bouton('garder', `Attendre ${PAS} mois`, true), bouton('racheter', 'Tout racheter')]}</div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
