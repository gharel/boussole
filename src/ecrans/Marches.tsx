import { useState } from 'preact/hooks';
import { Affichage, Choix, Choisir, Lire, Mesures, periodePour, Pied, Reglages, Retour, SiJeGarde } from '../app/composants';
import { cours, etat, joursBitcoin } from '../app/etat';
import { MOTS, Phrase } from '../app/Mots';
import { bougiesJour, bougiesMois, type PasBougie } from '../domaine/bougies.ts';
import { dernierJour, rebaser, type Cours, type Trois } from '../domaine/cours.ts';
import { dateJour, DEVISE, nombre, pourcent, somme, sommeAxe } from '../domaine/format.ts';
import { reperer } from '../domaine/mots.ts';
import { DEVISES, PERIODES, type ClePlacement, type Devise } from '../domaine/types.ts';
import { couleur, FAMILLES, PLACEMENT } from '../donnees/placements.ts';
import { REPERES } from '../donnees/reperes.ts';
import { Chandeliers } from '../graphiques/Chandeliers';
import { Courbe } from '../graphiques/Courbe';

/** Prix d’une unité : le dernier jour connu pour le bitcoin, sinon la moyenne du dernier mois. */
function prixActuel(c: Cours, k: ClePlacement): { trois: Trois; quand: string } {
  const jour = k === 'btc' && joursBitcoin.value ? dernierJour(joursBitcoin.value) : null;
  if (jour) return { trois: jour.prix, quand: `Prix du ${dateJour(jour.date)}` };
  const fin = c.dernier(k);
  return { trois: c.troisDevises(c.brut(k)[fin] ?? 0, fin), quand: `Prix moyen de ${c.date(fin)}` };
}

/** « soit 992 $ ou 106 960 XPF » : les deux autres devises. */
const autres = (t: Trois, d: Devise) =>
  `soit ${DEVISES.filter((x) => x !== d)
    .map((x) => somme(t[x], x))
    .join(' ou ')}`;

/** Valeur finale de la somme de base, dans les trois devises. */
const finale = (c: Cours, k: ClePlacement, d: Devise, total: number): Trois => {
  const fin = c.dernier(k);
  return c.troisDevises((DEVISE[d].base * (1 + total)) / c.taux(d, fin), fin);
};

export function Marches() {
  const c = cours.value;
  if (!c) return null;
  const { periode, devise, reel } = etat.value;
  const fin = c.fin;
  const base = somme(DEVISE[devise].base, devise);
  return (
    <>
      <div class="tete">
        <h1 tabIndex={-1}>Marchés</h1>
        <p class="att">Le gain sur la période, et ce qui restait de {base} au pire moment. Dernier mois : {c.date(fin)}.</p>
      </div>
      <div>
        <Reglages reglages={['periode']} />
        <Affichage reglages={['devise', 'reel']} />
      </div>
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
                  const duree = periodePour(k, periode);
                  const m = c.mesurer(c.fenetre(k, duree, devise, reel));
                  const prix = p.unite ? prixActuel(c, k) : null;
                  const trois = prix?.trois ?? finale(c, k, devise, m.total);
                  return (
                    <li key={k}>
                      <a class="ligne" href={`#fiche/${k}`}>
                        <span class="corps">
                          <b>{p.nom}</b>
                          <span class="att pt">{p.serie}</span>
                          {c.dernier(k) < fin && <span class="att pt">jusqu’à {c.date(c.dernier(k))}</span>}
                        </span>
                        <span class="v num">
                          <b>{pourcent(m.total, 0)}</b>
                          <span class="att pt">
                            en {duree} {duree > 1 ? 'ans' : 'an'}
                          </span>
                        </span>
                        <span class="jauge" aria-hidden="true">
                          <i style={{ width: `${100 * (1 + m.pireBaisse)}%`, background: couleur(k) }} />
                        </span>
                        <span class="prix num">
                          <span class="att">
                            Au pire moment : {somme(DEVISE[devise].base * (1 + m.pireBaisse), devise)} ({pourcent(m.pireBaisse, 0)})
                          </span>
                          <span>
                            {prix ? `${p.unite} : ${somme(trois[devise], devise)}` : `${base} ${reel && devise !== 'usd' ? 'valent, sans la hausse des prix,' : 'valent'} ${somme(trois[devise], devise)}`}
                            {(prix || !reel || devise === 'usd') && <span class="att">, {autres(trois, devise)}</span>}
                          </span>
                          {prix && k === 'btc' && <span class="att">{prix.quand}</span>}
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
  return <FicheConnue c={c} k={k} />;
}

function FicheConnue({ c, k }: { c: Cours; k: ClePlacement }) {
  const { devise, reel, log, graphique } = etat.value;
  const [tout, setTout] = useState(false);
  const periode = tout ? etat.value.periode : periodePour(k, etat.value.periode);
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
  const prix = p.unite ? prixActuel(c, k) : null;
  const trois = finale(c, k, devise, m.total);
  const apres = reel && devise !== 'usd';
  const reperes = REPERES.map((r) => ({ ...r, rang: c.rang(r.annee, r.mois) - w.x0 }))
    .filter((r) => r.rang > 0 && r.rang < w.valeurs.length)
    .map((r, i) => ({ ...r, numero: i + 1 }));
  const textes = reperer([p.quoi, p.gain, p.risque, p.frais], MOTS);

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
      <div class="tete">
        {prix && (
          <p>
            <span class="prix-net">{somme(prix.trois[devise], devise)}</span> <span class="att">{autres(prix.trois, devise)}</span>
            <br />
            <span class="att pt">
              {prix.quand}, pour {p.unite}.{k === 'or' && ` Soit ${somme(prix.trois[devise] / 31.1034768, devise)} le gramme.`}
            </span>
          </p>
        )}
        <p class="phrase-cle">
          {somme(base, devise)} placés en {quand} sont devenus <b>{somme(trois[devise], devise)}</b>
          {apres ? ', sans la hausse des prix' : `, ${autres(trois, devise)}`}.{' '}
          {m.pireBaisse < 0 && (
            <>
              Au pire moment, la valeur a baissé de <b>{pourcent(-m.pireBaisse, 0).slice(1)}</b>.
            </>
          )}
        </p>
      </div>
      <section class="pile">
        <h2 class={bougies ? undefined : 'cache'}>{titre}</h2>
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
        {w.partielle && (
          <p class="att pt">
            Les cours commencent en {quand}.{k === 'btc' && ' Un bitcoin valait alors quelques centimes. Presque tout ce gain vient des premières années.'}
          </p>
        )}
        {bougies ? (
          <Chandeliers titre={`Chandeliers, ${p.nom}`} bougies={dessinBougies()} log={log} format={format} formatAxe={formatAxe} />
        ) : (
          <Courbe titre={`Courbe, ${p.nom}`} dates={{ cours: c, x0: w.x0 }} lignes={[{ nom: p.nom, valeurs: rebaser(w.valeurs, base), couleur: couleur(k) }]} log={log} format={format} formatAxe={formatAxe} reperes={reperes} />
        )}
        <div class="rang">
          <Choix
            nom="Période"
            options={PERIODES.map((n) => ({ id: n, nom: k === 'btc' && n === 20 ? 'Depuis 2010' : `${n} ${n > 1 ? 'ans' : 'an'}` }))}
            valeur={periode}
            onChange={(n) => {
              setTout(n === 20);
              Choisir({ periode: n });
            }}
          />
          <Choix
            nom="Graphique"
            options={[
              { id: 'courbe', nom: 'Courbe' },
              { id: 'chandeliers', nom: 'Chandeliers' },
            ]}
            valeur={graphique}
            onChange={(v) => Choisir({ graphique: v })}
          />
        </div>
        <div>
          <Affichage reglages={['devise', 'reel', 'log']} />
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
      <SiJeGarde c={c} k={k} />
      <section class="pile">
        <h2>Comprendre ce placement</h2>
        <p>
          <Phrase morceaux={textes[0] ?? []} />
        </p>
        <h3>D’où vient le gain</h3>
        <p>
          <Phrase morceaux={textes[1] ?? []} />
        </p>
        <h3>Ce qui peut mal tourner</h3>
        <p>
          <Phrase morceaux={textes[2] ?? []} />
        </p>
        <h3>Les frais</h3>
        <p>
          <Phrase morceaux={textes[3] ?? []} />
        </p>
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
        <p class="att pt">
          En {c.date(fin)}, 1 € = {nombre(c.taux('usd', fin), 2)} $. 1 000 XPF = 8,38 €, un taux fixe.
        </p>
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
