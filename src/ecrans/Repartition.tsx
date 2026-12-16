// « Ma répartition » (spec 012) : des faits sur un partage fictif, jamais une note.
import { Pied, Retour } from '../app/composants';
import { Curseurs } from '../app/Curseurs';
import { changer, cours, etat } from '../app/etat';
import { Icone, Pastille } from '../app/icones';
import { Sens, Variation } from '../app/Sens';
import { calculer, DejaLa, montant, SommeAPlacer } from '../app/SommeAPlacer';
import type { Cours } from '../domaine/cours.ts';
import { DEVISE, somme, sommeAxe } from '../domaine/format.ts';
import { choisis, passe } from '../domaine/repartition.ts';
import { totalParts, type Parts } from '../domaine/scenario.ts';
import { couleur, FAMILLES, ICONE_FAMILLE, PLACEMENT } from '../donnees/placements.ts';
import { partsDe, PROFILS } from '../donnees/profils.ts';
import { Trait } from '../graphiques/commun';
import { Courbe } from '../graphiques/Courbe';

export function LienRepartition() {
  return (
    <a class="carte-lien" href="#repartition">
      <Pastille nom="balance" />
      <span>
        <b>Ma répartition</b>
        <span class="att pt">Partagez une somme fictive et regardez sa pire baisse passée.</span>
      </span>
      <Icone nom="droite" />
    </a>
  );
}

/** Combien mettre dans chaque placement pour une somme saisie (spec 015). */
function Montants({ parts }: { parts: Parts }) {
  const cles = choisis(parts);
  const lignes = cles.map((k) => ({ cle: k, nom: PLACEMENT[k].nom, part: parts[k] ?? 0 }));
  const r = calculer(lignes);
  return (
    <section class="pile">
      <h2>Combien mettre dans chaque placement</h2>
      <SommeAPlacer lignes={lignes} />
      {r && (
        <ul class="reco">
          {cles.map((k, i) => (
            <li key={k}>
              <Pastille nom={ICONE_FAMILLE[PLACEMENT[k].famille]} />
              <span class="corps">
                <span class="rang entre">
                  <b>{PLACEMENT[k].nom}</b>
                  <b class="num">{r.n !== null ? montant(r.ajouts[i] ?? 0) : `${parts[k]} %`}</b>
                </span>
                <DejaLa x={r} i={i} />
                <span class="att pt">
                  {parts[k]} % {r.avant ? 'prévus' : 'de la somme'}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Faits({ parts }: { parts: Parts }) {
  const cles = choisis(parts);
  const familles = FAMILLES.map((f) => ({ f, part: cles.reduce((t, k) => t + (PLACEMENT[k].famille === f ? (parts[k] ?? 0) : 0), 0) })).filter((x) => x.part > 0);
  const gros = cles.reduce((a, k) => ((parts[k] ?? 0) > (parts[a] ?? 0) ? k : a));
  const part = parts[gros] ?? 0;
  const crypto = familles.find((x) => x.f === 'Crypto')?.part ?? 0;
  return (
    <section class="pile">
      <h2>Ce que contient ce partage</h2>
      <ul class="puces-texte">
        <li>
          {familles.length > 1 ? `${familles.length} sortes de placements` : 'Une seule sorte de placement'} : {familles.map((x) => `${x.f.toLowerCase()} ${x.part} %`).join(', ')}.
        </li>
        <li>
          Plus grosse part : {PLACEMENT[gros].nom}, {part} %. Si elle perd la moitié de sa valeur, votre total perd {String(part / 2).replace('.', ',')} %.
        </li>
        {crypto > 0 && <li>Une crypto peut tout perdre. Votre total perdrait alors jusqu’à {crypto} %.</li>}
        {(parts.us ?? 0) > 0 && <li>Les actions suivies ici sont toutes américaines. C’est un seul pays et une seule monnaie.</li>}
      </ul>
    </section>
  );
}

function Passe({ c, parts }: { c: Cours; parts: Parts }) {
  const { devise, scenario } = etat.value;
  const base = DEVISE[devise].base;
  const r = passe(c, parts, devise, base);
  if (!r) return <p>La période commune à ces placements est trop courte pour un calcul.</p>;
  const m = r.mesures;
  const f = (v: number) => somme(v, devise);
  return (
    <section class="pile">
      <h2>Ce que ce partage a vécu</h2>
      <p class="phrase-cle">
        {f(base)} partagés ainsi en {c.date(r.x0)} sont devenus{' '}
        <b>
          <Sens x={m.total}>{f(base * (1 + m.total))}</Sens>
        </b>
        .{' '}
        {m.pireBaisse < 0 && (
          <>
            Pire baisse :{' '}
            <b>
              <Variation x={m.pireBaisse} d={0} />
            </b>
            , de {c.date(r.x0 + m.de)} à {c.date(r.x0 + m.a)}.
          </>
        )}
      </p>
      {r.recent && (
        <p class="att pt">
          Calcul sur {r.ans} {r.ans > 1 ? 'ans' : 'an'} : {PLACEMENT[r.recent].nom} est trop récent pour plus. Une période courte en dit moins.
        </p>
      )}
      <Courbe titre="Valeur de votre partage" dates={{ cours: c, x0: r.x0 }} hauteur={260} format={f} formatAxe={(v) => sommeAxe(v, devise)} lignes={[{ nom: 'Votre partage', valeurs: r.valeurs, couleur: 'var(--primary)' }]} />
      {r.seuls.length > 1 && (
        <div class="tab" tabIndex={0} role="region" aria-label="Votre partage et chaque placement seul">
          <table>
            <thead>
              <tr>
                <th scope="col">Même période</th>
                <th scope="col">{f(base)} valent</th>
                <th scope="col">Pire baisse</th>
              </tr>
            </thead>
            <tbody>
              {[{ k: null, mesures: m }, ...r.seuls].map((l) => (
                <tr key={l.k ?? 'partage'}>
                  <th scope="row">
                    <Trait couleur={l.k ? couleur(l.k) : 'var(--primary)'} tirets={l.k ? PLACEMENT[l.k].tirets : undefined} />
                    {l.k ? `${PLACEMENT[l.k].nom}, seul` : 'Votre partage'}
                  </th>
                  <td>
                    <Sens x={l.mesures.total}>{f(base * (1 + l.mesures.total))}</Sens>
                  </td>
                  <td>
                    <Variation x={l.mesures.pireBaisse} d={0} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p class="att pt">Partage remis en place chaque janvier. Moyennes mensuelles, avant frais, impôts et inflation. Le passé ne dit pas la suite.</p>
      <a class="ui-btn ui-btn--outline auto" href="#rejouer" onClick={() => changer({ scenario: { ...scenario, parts, annee: c.annee(r.x0), mois: c.mois(r.x0) } })}>
        Continuer dans Rejouer
      </a>
    </section>
  );
}

export function Repartition() {
  const c = cours.value;
  if (!c) return null;
  const parts = etat.value.repartition;
  return (
    <>
      <Retour href="#conseils">Conseils</Retour>
      <div class="tete">
        <h1 tabIndex={-1}>Ma répartition</h1>
        <p class="att">Un partage fictif, gardé sur cet appareil. Boussole montre des faits et ne dit pas si ce partage est bon pour vous.</p>
      </div>
      <form class="pile curseurs" onSubmit={(e) => e.preventDefault()}>
        <h2>Votre partage</h2>
        <p class="pt" id="partir">Partir d’un exemple :</p>
        <div class="puces" role="group" aria-labelledby="partir">
          {PROFILS.map((x) => (
            <button key={x.id} type="button" class="puce" onClick={() => changer({ repartition: partsDe(x) })}>
              <Icone nom={x.icone} />
              {x.nom}
            </button>
          ))}
        </div>
        <Curseurs c={c} parts={parts} onChange={(repartition) => changer({ repartition })} />
      </form>
      {totalParts(parts) === 100 && (
        <>
          <Montants parts={parts} />
          <Faits parts={parts} />
          <Passe c={c} parts={parts} />
        </>
      )}
      <Pied />
    </>
  );
}
