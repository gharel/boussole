import { cours, etat, joursBitcoin } from '../app/etat';
import { Choix, Choisir, Lire, Mesures, Pied, Reglages, Retour } from '../app/composants';
import { bougiesJour, bougiesMois, type PasBougie } from '../domaine/bougies.ts';
import { rebaser } from '../domaine/cours.ts';
import { DEVISE, nombre, pourcent, somme, sommeAxe } from '../domaine/format.ts';
import { DEVISES, type ClePlacement } from '../domaine/types.ts';
import { couleur, FAMILLES, PLACEMENT } from '../donnees/placements.ts';
import { REPERES } from '../donnees/reperes.ts';
import { Chandeliers } from '../graphiques/Chandeliers';
import { Courbe, MiniCourbe } from '../graphiques/Courbe';

export function Marches() {
  const c = cours.value;
  if (!c) return null;
  const { periode, devise, reel } = etat.value;
  const fin = c.fin;
  return (
    <>
      <div class="tete">
        <h1 tabIndex={-1}>Marchés</h1>
        <p class="att">Le gain sur la période et, dessous, la pire baisse. Dernier cours : {c.date(fin)}.</p>
      </div>
      <Reglages reglages={['periode', 'devise', 'reel']} />
      <div class="cols">
        {FAMILLES.map((f) => {
          const cles = c.placements.filter((k) => PLACEMENT[k].famille === f);
          if (!cles.length) return null;
          return (
            <section class="pile" key={f}>
              <h2>{f}</h2>
              <ul class="liste">
                {cles.map((k) => {
                  const p = PLACEMENT[k];
                  const w = c.fenetre(k, periode, devise, reel);
                  const m = c.mesurer(w);
                  return (
                    <li key={k}>
                      <a class="ligne" href={`#fiche/${k}`}>
                        <span class="corps">
                          <b>{p.nom}</b>
                          <span class="att pt">{p.serie}</span>
                          {c.dernier(k) < fin && <span class="att pt">jusqu’à {c.date(c.dernier(k))}</span>}
                        </span>
                        <MiniCourbe valeurs={w.valeurs} couleur={couleur(k)} />
                        <span class="v num">
                          <b>{m.total > 99 ? `× ${nombre(m.total + 1)}` : pourcent(m.total, 0)}</b>
                          <span class="att pt">pire {pourcent(m.pireBaisse, 0)}</span>
                        </span>
                        <span class="prix num">
                          <span class="att">{p.unite ?? '100 € devenus'}</span>
                          {c.troisDevises(k, p.unite !== undefined, w.x0).map((t) => (
                            <span key={t.devise}>{somme(t.valeur, t.devise)}</span>
                          ))}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
      <p class="pt">
        Votre placement n’est pas dans la liste ? <a href="#reglages">Ajoutez votre fichier de cours</a>
      </p>
      <Pied />
    </>
  );
}

const TEXTE_PAS: Record<PasBougie, string> = { an: 'par an', trimestre: 'tous les 3 mois', semaine: 'par semaine' };

export function Fiche({ id }: { id: string }) {
  const c = cours.value;
  if (!c) return null;
  const k = c.placements.find((x): x is ClePlacement => x === id);
  if (!k)
    return (
      <>
        <Retour href="#marches">Marchés</Retour>
        <h1 tabIndex={-1}>Placement introuvable</h1>
        <p>Ce placement n’est pas dans Boussole.</p>
      </>
    );
  const { periode, devise, reel, log, graphique } = etat.value;
  const p = PLACEMENT[k];
  const w = c.fenetre(k, periode, devise, reel);
  const m = c.mesurer(w);
  const quand = c.date(w.x0);
  const base = DEVISE[devise].base;
  const bougies = graphique === 'chandeliers';
  // Les vrais cours de chaque jour existent pour le bitcoin, avant inflation.
  const jours = k === 'btc' && (!reel || devise === 'usd') ? joursBitcoin.value : null;
  const pas: PasBougie = periode === 20 ? 'an' : periode === 1 && jours ? 'semaine' : 'trimestre';
  const titre = bougies && p.unite ? `Prix de ${p.unite}, en ${{ usd: 'dollars', eur: 'euros', xpf: 'XPF' }[devise]}` : `${somme(base, devise)} placés en ${quand}`;
  const format = (v: number) => somme(v, devise);
  const formatAxe = (v: number) => sommeAxe(v, devise);
  const fin = c.dernier(k);
  const trois = c.troisDevises(k, p.unite !== undefined, w.x0);
  const reperes = REPERES.map((r, i) => ({ ...r, numero: i + 1, rang: c.rang(r.annee, r.mois) - w.x0 })).filter((r) => r.rang > 0 && r.rang < w.valeurs.length);

  const dessinBougies = () => {
    if (!jours) return bougiesMois(p.unite ? w.valeurs : rebaser(w.valeurs, base), w.x0, pas === 'an' ? 'an' : 'trimestre', c);
    const suivant = w.x0 + 1;
    const depuis = `${c.annee(suivant)}-${String(c.mois(suivant) + 1).padStart(2, '0')}-01`;
    const v = devise === 'usd' ? jours.usd : devise === 'xpf' ? jours.eur.map((x) => x * c.taux('xpf', 0)) : jours.eur;
    return bougiesJour(v, jours.debut, depuis, pas);
  };

  return (
    <>
      <Retour href="#marches">Marchés</Retour>
      <div class="tete">
        <h1 tabIndex={-1}>{p.nom}</h1>
        <p class="att">{p.serie}</p>
      </div>
      <section class="pile">
        <h2>{p.unite ? `Prix de ${p.unite}` : `Ce que valent 100 € placés en ${quand}`}</h2>
        <dl class="mes trois">
          {trois.map((t) => (
            <div key={t.devise}>
              <dt>{DEVISE[t.devise].enToutesLettres}</dt>
              <dd>
                {somme(t.valeur, t.devise)}
                {k === 'or' && <small>{somme(t.valeur / 31.1034768, t.devise)} le gramme</small>}
              </dd>
            </div>
          ))}
        </dl>
        <p class="att pt">
          {p.unite ? `Prix moyen de ${c.date(fin)}.` : `Ce placement n’a pas de prix unique. Valeur en ${c.date(fin)}.`} 1 € = {nombre(c.taux('usd', fin), 2)} $. 1 000 XPF = 8,38 €, un taux fixe.
        </p>
      </section>
      <div class="rang">
        <Choix
          nom="Graphique"
          options={[
            { id: 'courbe', nom: 'Courbe' },
            { id: 'chandeliers', nom: 'Chandeliers' },
          ]}
          valeur={graphique}
          onChange={(v) => Choisir({ graphique: v })}
        />
        <Reglages reglages={['periode', 'devise']} nu />
      </div>
      <details class="plus">
        <summary>Inflation et échelle</summary>
        <Reglages reglages={['reel', 'log']} />
      </details>
      <section class="pile">
        <h2>{titre}</h2>
        {bougies && (
          <>
            <p class="att pt">
              Une bougie {TEXTE_PAS[pas]}. {jours ? 'Calculée avec les prix de chaque jour.' : 'Calculée avec les prix moyens de chaque mois : les pics d’une seule journée n’apparaissent pas.'}
            </p>
            <div class="leg">
              <span>
                <i class="carre" style={{ background: 'var(--hausse)' }} />
                Le prix a monté
              </span>
              <span>
                <i class="carre" style={{ background: 'var(--perte)' }} />
                Le prix a baissé
              </span>
            </div>
          </>
        )}
        {w.partielle && <p class="att pt">Les cours commencent en {quand}. Le graphique ne couvre pas toute la période.</p>}
        {bougies ? (
          <Chandeliers titre={`Chandeliers, ${p.nom}`} bougies={dessinBougies()} log={log} format={format} formatAxe={formatAxe} />
        ) : (
          <Courbe titre={`Courbe, ${p.nom}`} dates={{ cours: c, x0: w.x0 }} lignes={[{ nom: p.nom, valeurs: rebaser(w.valeurs, base), couleur: couleur(k) }]} log={log} format={format} formatAxe={formatAxe} reperes={reperes} />
        )}
        <div>
          <Lire quoi={bougies ? 'chandeliers' : log ? 'log' : 'courbe'} />
          {!bougies && reperes.length > 0 && (
            <details class="lire">
              <summary>Les repères numérotés</summary>
              <ol>
                {reperes.map((r) => (
                  <li key={r.numero} value={r.numero}>
                    {r.texte}{' '}
                    <a href={r.url} rel="noopener">
                      {r.source}
                    </a>
                  </li>
                ))}
              </ol>
              <p class="att pt">Un repère situe l’époque. Il n’explique pas, à lui seul, un mouvement de prix.</p>
            </details>
          )}
        </div>
      </section>
      <Mesures m={m} c={c} x0={w.x0} />
      <section class="pile">
        <h2>Comprendre ce placement</h2>
        <p>{p.quoi}</p>
        <h3>D’où vient le gain</h3>
        <p>{p.gain}</p>
        <h3>Ce qui peut mal tourner</h3>
        <p>{p.risque}</p>
        <h3>Les frais</h3>
        <p>{p.frais}</p>
        <div class="rang">
          <a class="ui-btn ui-btn--outline" href={`#lecon/${p.lecon}`}>
            Ouvrir la leçon
          </a>
          <a class="ui-btn ui-btn--ghost" href="#comparer">
            Comparer des placements
          </a>
        </div>
      </section>
      <details>
        <summary>Voir les prix en tableau</summary>
        <div class="tab" tabIndex={0} role="region" aria-label="Prix en tableau">
          <table>
            <thead>
              <tr>
                <th scope="col">Mois</th>
                {DEVISES.map((d) => (
                  <th scope="col" key={d}>
                    {DEVISE[d].nom}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {c.brut(k).map((v, i) => {
                if (i < w.x0 || v === null || (c.mois(i) !== 11 && i !== fin)) return null;
                const euros = p.unite ? v : (v / (c.brut(k)[w.x0] ?? v)) * 100;
                return (
                  <tr key={i}>
                    <th scope="row">{c.date(i)}</th>
                    {DEVISES.map((d) => (
                      <td key={d}>{somme(euros * c.taux(d, i), d)}</td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>
      <Pied />
    </>
  );
}
