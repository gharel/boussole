import { useState } from 'preact/hooks';
import { Choix, Lire, Pied, Reglages } from '../app/composants';
import { changer, cours, etat } from '../app/etat';
import { ancreComparaison, type Comparaison } from '../app/routage';
import { rebaser } from '../domaine/cours.ts';
import { DEVISE, duree, pourcent, somme, sommeAxe } from '../domaine/format.ts';
import { baisses, departs } from '../domaine/mesures.ts';
import type { ClePlacement, CleSerie } from '../domaine/types.ts';
import { couleur, PLACEMENT } from '../donnees/placements.ts';
import { Trait } from '../graphiques/commun';
import { Courbe } from '../graphiques/Courbe';

export function Comparer({ adresse }: { adresse: Comparaison | null }) {
  const c = cours.value;
  const [copie, setCopie] = useState('');
  if (!c) return null;
  const s = etat.value;
  const voulue: Comparaison = adresse ?? { cles: s.comparaison, periode: s.periode, devise: s.devise, vue: 'valeur', reel: s.reel };
  const cles = c.placements.filter((k) => voulue.cles.includes(k));
  // Une série retirée ne laisse jamais l’écran avec un seul placement.
  for (const k of c.placements) if (cles.length < 2 && !cles.includes(k)) cles.push(k);
  const x = { ...voulue, cles };
  const log = s.log && x.vue === 'valeur';

  /** Le choix va dans l’adresse (elle se partage) et dans les réglages de l’appareil. */
  const choisir = (p: Partial<Comparaison> & { log?: boolean }) => {
    const { log: l, ...reste } = p;
    const n = { ...x, ...reste };
    changer({ comparaison: n.cles, periode: n.periode, devise: n.devise, reel: n.reel, ...(l === undefined ? {} : { log: l }) });
    setCopie('');
    location.replace(ancreComparaison(n));
  };

  // Une série sans dividendes ne se compare qu’à une série sans dividendes.
  const sansDividendes = cles.includes('us') && cles.includes('fr');
  const serie = (k: ClePlacement): CleSerie => (sansDividendes && k === 'us' ? 'usp' : k);
  const fin = Math.min(...cles.map((k) => c.serie(serie(k), x.devise, x.reel).findLastIndex((v) => v !== null)));
  const fenetres = cles.map((k) => ({ k, f: c.fenetre(serie(k), x.periode, x.devise, x.reel, fin) }));
  const x0 = Math.max(...fenetres.map((y) => y.f.x0));
  const retarde = fenetres.find((y) => y.f.x0 === x0 && y.f.partielle);
  const R = fenetres.map(({ k, f }) => ({ k, valeurs: f.valeurs.slice(x0 - f.x0) }));
  const base = DEVISE[x.devise].base;
  const mise = somme(base, x.devise);

  const copier = async () => {
    try {
      await navigator.clipboard.writeText(location.origin + location.pathname + ancreComparaison(x));
      setCopie(cles.includes('me') ? 'Lien copié. Votre fichier de cours n’est pas partagé.' : 'Lien copié.');
    } catch {
      setCopie('La copie a échoué. Copiez l’adresse du navigateur.');
    }
  };

  return (
    <>
      <div class="tete">
        <h1 tabIndex={-1}>Comparer</h1>
        <p class="att">De 2 à 4 placements, {mise} au même départ.</p>
      </div>
      <div class="puces" role="group" aria-label="Placements">
        {c.placements.map((k) => {
          const on = cles.includes(k);
          return (
            <button key={k} class="puce" type="button" aria-pressed={on} disabled={on ? cles.length < 3 : cles.length > 3} onClick={() => choisir({ cles: c.placements.filter((y) => (y === k ? !on : cles.includes(y))) })}>
              <Trait couleur={couleur(k)} tirets={PLACEMENT[k].tirets !== undefined} />
              {PLACEMENT[k].nom}
            </button>
          );
        })}
      </div>
      <div class="rang">
        <Choix
          nom="Vue"
          options={[
            { id: 'valeur', nom: 'Valeur' },
            { id: 'baisses', nom: 'Baisses' },
          ]}
          valeur={x.vue}
          onChange={(vue) => choisir({ vue })}
        />
        <Reglages nu reglages={['periode', 'devise']} valeurs={{ ...x, log: s.log }} onChange={choisir} />
      </div>
      <details class="plus">
        <summary>Inflation et échelle</summary>
        <Reglages reglages={x.vue === 'valeur' ? ['reel', 'log'] : ['reel']} valeurs={{ ...x, log: s.log }} onChange={choisir} />
        {x.devise === 'usd' && x.vue === 'baisses' && <p class="att pt">Aucun réglage pour les baisses en dollars.</p>}
      </details>
      <section class="pile">
        <h2>
          {x.vue === 'valeur' ? `${mise} placés en ` : 'Distance au dernier sommet depuis '}
          {c.date(x0)}
        </h2>
        {retarde && (
          <p class="att pt">
            Le départ est avancé au premier cours de ce placement : {PLACEMENT[retarde.k].nom}.{retarde.k === 'btc' && ' Presque tout son gain vient de ses premières années.'}
          </p>
        )}
        {sansDividendes && <p class="att pt">L’indice français ne compte pas les dividendes. Ceux des actions américaines sont donc retirés aussi.</p>}
        <div class="leg">
          {cles.map((k) => (
            <span key={k}>
              <Trait couleur={couleur(k)} tirets={PLACEMENT[k].tirets !== undefined} />
              {PLACEMENT[k].nom}
            </span>
          ))}
        </div>
        <Courbe
          titre="Comparaison"
          dates={{ cours: c, x0 }}
          log={log}
          baisses={x.vue === 'baisses'}
          format={x.vue === 'baisses' ? (v) => pourcent(v) : (v) => somme(v, x.devise)}
          formatAxe={x.vue === 'baisses' ? (v) => pourcent(v, 0) : (v) => sommeAxe(v, x.devise)}
          lignes={R.map(({ k, valeurs }) => ({ nom: PLACEMENT[k].nom, couleur: couleur(k), tirets: PLACEMENT[k].tirets, valeurs: x.vue === 'baisses' ? baisses(valeurs) : rebaser(valeurs, base) }))}
        />
        <Lire quoi={x.vue === 'baisses' ? 'baisses' : log ? 'log' : 'courbe'} />
      </section>
      <div class="tab" tabIndex={0} role="region" aria-label="Tableau de comparaison">
        <table>
          <thead>
            <tr>
              <th scope="col">Placement</th>
              <th scope="col">{mise} valent</th>
              <th scope="col">Par an</th>
              <th scope="col">Pire baisse</th>
              <th scope="col">Retour au sommet</th>
            </tr>
          </thead>
          <tbody>
            {R.map(({ k, valeurs }) => {
              const m = c.mesurer({ x0, valeurs });
              return (
                <tr key={k}>
                  <th scope="row">
                    <Trait couleur={couleur(k)} tirets={PLACEMENT[k].tirets !== undefined} />
                    {PLACEMENT[k].nom}
                  </th>
                  <td>{somme(base * (1 + m.total), x.devise)}</td>
                  <td>{pourcent(m.parAn)}</td>
                  <td>{pourcent(m.pireBaisse)}</td>
                  <td>{m.pireBaisse ? duree(m.retour) : '–'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div class="rang">
        <button type="button" class="ui-btn ui-btn--outline" onClick={() => void copier()}>
          Copier le lien de cette comparaison
        </button>
        <span class="att pt" role="status">
          {copie}
        </span>
      </div>
      <section class="pile">
        <h2>Et en partant à un autre moment ?</h2>
        <p>Gain par an d’un placement gardé 5 ans, pour tous les mois de départ depuis 20 ans.</p>
        <div class="tab" tabIndex={0} role="region" aria-label="Autres départs">
          <table>
            <thead>
              <tr>
                <th scope="col">Gardé 5 ans</th>
                <th scope="col">Pire départ</th>
                <th scope="col">Départ médian</th>
                <th scope="col">Meilleur départ</th>
              </tr>
            </thead>
            <tbody>
              {cles.map((k) => {
                const d = departs(c.fenetre(serie(k), 20, x.devise, x.reel).valeurs);
                return (
                  <tr key={k}>
                    <th scope="row">{PLACEMENT[k].nom}</th>
                    <td>{pourcent(d?.pire ?? null)}</td>
                    <td>{pourcent(d?.median ?? null)}</td>
                    <td>{pourcent(d?.meilleur ?? null)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <Pied />
    </>
  );
}
