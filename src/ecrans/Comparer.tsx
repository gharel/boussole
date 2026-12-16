import { useState } from 'preact/hooks';
import { Affichage, Choix, Lire, Pied, Reglages } from '../app/composants';
import { changer, cours, etat } from '../app/etat';
import { ancreComparaison, type Comparaison } from '../app/routage';
import { Sens, Variation } from '../app/Sens';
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
  const [gardes, setGardes] = useState<1 | 5 | 10>(5);
  const [raccourci, setRaccourci] = useState(false);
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
  // Un placement bien plus haut que les autres les réduit à une ligne plate.
  const sommets = R.map((y) => Math.max(...rebaser(y.valeurs, 1))).sort((a, b) => b - a);
  const ecrase = x.vue === 'valeur' && (sommets[0] ?? 0) > 10 * (sommets[1] ?? Infinity);

  const copier = async () => {
    try {
      await navigator.clipboard.writeText(location.origin + location.pathname + ancreComparaison(x));
      setCopie('Lien copié.');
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
            <button key={k} class="puce" type="button" aria-label={PLACEMENT[k].nom} aria-pressed={on} disabled={on ? cles.length < 3 : cles.length > 3} onClick={() => {
                // Bitcoin et ether ajoutés sur 20 ans commenceraient presque à zéro : la période passe à 10 ans.
                const court = (k === 'btc' || k === 'eth') && !on && x.periode === 20;
                setRaccourci(court);
                choisir({ cles: c.placements.filter((y) => (y === k ? !on : cles.includes(y))), ...(court ? { periode: 10 as const } : {}) });
              }}
            >
              <Trait couleur={couleur(k)} tirets={PLACEMENT[k].tirets} />
              {PLACEMENT[k].court ?? PLACEMENT[k].nom}
            </button>
          );
        })}
      </div>
      <section class="pile">
        <h2>
          {x.vue === 'valeur' ? `${mise} placés en ` : 'Distance au dernier sommet depuis '}
          {c.date(x0)}
        </h2>
        {retarde && (
          <p class="att pt">
            Le départ est avancé au premier cours de ce placement : {PLACEMENT[retarde.k].nom}.{(retarde.k === 'btc' || retarde.k === 'eth') && ' Presque tout son gain vient de ses premières années.'}
          </p>
        )}
        {sansDividendes && <p class="att pt">L’indice français ne compte pas les dividendes. Ceux des actions américaines sont donc retirés aussi.</p>}
        {raccourci && x.periode === 10 && <p class="att pt">La période passe à 10 ans. Avant, cette crypto valait très peu : son gain cacherait tout le reste.</p>}
        {ecrase && (
          <div class="rang">
            <p class="pt">{log ? 'Échelle logarithmique : une même hauteur multiplie la somme par le même nombre.' : 'Une courbe monte si haut que les autres semblent plates.'}</p>
            <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" onClick={() => choisir({ log: !log })}>
              {log ? 'Revenir à l’échelle normale' : 'Mieux voir toutes les courbes'}
            </button>
          </div>
        )}
        <Courbe
          titre="Comparaison"
          dates={{ cours: c, x0 }}
          log={log}
          baisses={x.vue === 'baisses'}
          format={x.vue === 'baisses' ? (v) => pourcent(v) : (v) => somme(v, x.devise)}
          formatAxe={x.vue === 'baisses' ? (v) => pourcent(v, 0) : (v) => sommeAxe(v, x.devise)}
          lignes={R.map(({ k, valeurs }) => ({ nom: PLACEMENT[k].nom, couleur: couleur(k), tirets: PLACEMENT[k].tirets, valeurs: x.vue === 'baisses' ? baisses(valeurs) : rebaser(valeurs, base) }))}
        />
        <div class="rang">
          <Reglages nu reglages={['periode']} valeurs={{ ...x, log: s.log }} onChange={choisir} />
          <Choix
            nom="Vue"
            options={[
              { id: 'valeur', nom: 'Valeur' },
              { id: 'baisses', nom: 'Baisses' },
            ]}
            valeur={x.vue}
            onChange={(vue) => choisir({ vue })}
          />
        </div>
        <Affichage reglages={x.vue === 'valeur' ? ['devise', 'reel', 'log'] : ['devise', 'reel']} valeurs={{ ...x, log: s.log }} onChange={choisir} />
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
                    <Trait couleur={couleur(k)} tirets={PLACEMENT[k].tirets} />
                    {PLACEMENT[k].nom}
                  </th>
                  <td>
                    <Sens x={m.total}>{somme(base * (1 + m.total), x.devise)}</Sens>
                  </td>
                  <td>
                    <Variation x={m.parAn} />
                  </td>
                  <td>
                    <Variation x={m.pireBaisse} />
                  </td>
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
        <p>Boussole essaie tous les mois de départ depuis 20 ans. Voici ce que deviennent {mise}, gardés 1, 5 ou 10 ans. C’est une seule période de l’histoire, pas une promesse.</p>
        <Choix nom="Durée gardée" options={([1, 5, 10] as const).map((n) => ({ id: n, nom: `${n} ${n > 1 ? 'ans' : 'an'}` }))} valeur={gardes} onChange={setGardes} />
        <div class="tab" tabIndex={0} role="region" aria-label="Autres départs">
          <table>
            <thead>
              <tr>
                <th scope="col">Placement</th>
                <th scope="col">Départs perdants</th>
                <th scope="col">Au pire</th>
                <th scope="col">Au milieu</th>
              </tr>
            </thead>
            <tbody>
              {cles.map((k) => {
                const d = departs(c.fenetre(serie(k), 20, x.devise, x.reel).valeurs, gardes * 12);
                const v = (g: number | undefined) => (g === undefined ? '–' : <Sens x={g}>{somme(base * (1 + g), x.devise)}</Sens>);
                return (
                  <tr key={k}>
                    <th scope="row">{PLACEMENT[k].nom}</th>
                    <td>{d ? `${d.perdants} sur ${d.nombre}` : '–'}</td>
                    <td>{v(d?.pire)}</td>
                    <td>{v(d?.median)}</td>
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
