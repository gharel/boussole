import { signal } from '@preact/signals';
import { useState } from 'preact/hooks';
import { ActionsEtf } from '../app/ActionsEtf';
import { Affichage, Choix, Choisir, Lire, Mesures, Pied, Reglages, Retour, SiJeGarde } from '../app/composants';
import { actualiserDirect, cotes, suivi } from '../app/direct';
import { changer, cours, derniers, etat, jours } from '../app/etat';
import { Icone, Pastille } from '../app/icones';
import { Infobulle } from '../app/Infobulle';
import { MOTS, Phrase } from '../app/Mots';
import { Sens, Variation } from '../app/Sens';
import { bougiesJour, bougiesMois, type PasBougie } from '../domaine/bougies.ts';
import { dernierJour, rebaser, type Cours, type Trois } from '../domaine/cours.ts';
import { prixDirect } from '../domaine/direct.ts';
import { dateJour, DEVISE, heure, nombre, nomMois, pourcent, somme, sommeAxe } from '../domaine/format.ts';
import { reperer } from '../domaine/mots.ts';
import { DEVISES, PERIODES, type ClePlacement, type Devise } from '../domaine/types.ts';
import { couleur, FAMILLES, ICONE_FAMILLE, PLACEMENT } from '../donnees/placements.ts';
import { REPERES } from '../donnees/reperes.ts';
import { Chandeliers } from '../graphiques/Chandeliers';
import { Courbe } from '../graphiques/Courbe';

/** Une monnaie ne se lit pas dans elle-même : le dollar passe en euros, l’euro en dollars (le XPF le suit). */
const devisePour = (k: ClePlacement, d: Devise): Devise => (k === 'eu' ? 'usd' : k === 'dol' && d === 'usd' ? 'eur' : d);

/** Prix d’une unité. Une monnaie garde 4 décimales, et 2 en XPF ; l’argent garde ses centimes. */
const prixUnite = (k: ClePlacement, v: number, d: Devise) => (PLACEMENT[k].famille === 'Devises' ? `${nombre(v, d === 'xpf' ? 2 : 4)} ${DEVISE[d].signe}` : k === 'ag' && d !== 'xpf' ? `${nombre(v, 2)} ${DEVISE[d].signe}` : somme(v, d));

/** Le prix dans les autres devises. Pour une monnaie, la sienne est inutile. */
const autresPrix = (k: ClePlacement, t: Trois, d: Devise) =>
  DEVISES.filter((x) => x !== d && !(k === 'dol' && x === 'usd') && !(k === 'eu' && x === 'eur'))
    .map((x) => prixUnite(k, t[x], x))
    .join(' ou ');

/** Prix d’une unité : en direct, sinon le dernier jour connu (cryptos), sinon la moyenne du dernier mois. */
function prixActuel(c: Cours, k: ClePlacement, d: Devise): { trois: Trois; date: string; quand: string; variation: number | null } {
  const direct = prixDirect(cotes.value, k, d, derniers.value?.change.valeur ?? 0);
  if (direct) return { trois: direct.trois, date: heure(direct.quand), quand: `Prix de ${heure(direct.quand)}`, variation: direct.variation };
  const serie = jours.value[k];
  const jour = serie ? dernierJour(serie) : null;
  if (jour) return { trois: jour.prix, date: dateJour(jour.date), quand: `Prix du ${dateJour(jour.date)}`, variation: null };
  const change = derniers.value?.change;
  if (change && (k === 'dol' || k === 'eu')) {
    const eur = k === 'eu' ? 1 : 1 / change.valeur;
    return { trois: { usd: eur * change.valeur, eur, xpf: eur * c.taux('xpf', 0) }, date: dateTaux(change.date), quand: `Taux du ${dateTaux(change.date)}`, variation: null };
  }
  const fin = c.dernier(k);
  return { trois: c.troisDevises(c.brut(k)[fin] ?? 0, fin), date: `moyenne, ${c.date(fin)}`, quand: `Prix moyen de ${c.date(fin)}`, variation: null };
}

/** « 14 décembre 2026 » ou « novembre 2026 ». */
const dateTaux = (d: string) => (d.length > 7 ? dateJour(new Date(d)) : `${nomMois(Number(d.slice(5, 7)) - 1)} ${d.slice(0, 4)}`);
const tauxDe = (k: ClePlacement) => (k === 'ob' || k === 'obus' ? (derniers.value?.[k] ?? null) : null);

/** Un favori a un prix du jour ou un taux. */
const suivable = (k: ClePlacement) => Boolean(PLACEMENT[k].unite) || tauxDe(k) !== null;
const basculer = (k: ClePlacement) => {
  const { favoris } = etat.value;
  changer({ favoris: favoris.includes(k) ? favoris.filter((x) => x !== k) : [...favoris, k] });
};

/** « Aujourd’hui » : le dernier prix de tout ce qui en a un, et les taux d’État (spec 009). */
function Aujourdhui({ c }: { c: Cours }) {
  const [message, setMessage] = useState('');
  const { direct, devise, favoris } = etat.value;
  const valeurs = [...c.placements.filter((k) => !tauxDe(k)), ...c.placements.filter(tauxDe)].filter(suivable);
  const premiers = valeurs.filter((k) => favoris.includes(k));
  const reste = valeurs.filter((k) => !favoris.includes(k));
  const actualiser = async () => {
    setMessage('Recherche des derniers prix…');
    await actualiserDirect();
    setMessage(suivi.value === 'ok' ? 'Les prix sont à jour.' : 'Pas de réponse. Les prix affichés sont les derniers connus.');
  };
  const ligne = (k: ClePlacement) => {
    const d = devisePour(k, devise);
    const p = PLACEMENT[k];
    const taux = tauxDe(k);
    if (!p.unite && !taux) return null;
    const prix = prixActuel(c, k, d);
    return (
      <li key={k}>
        <a href={`#fiche/${k}`}>
          <Pastille nom={ICONE_FAMILLE[p.famille]} />
          <span class="corps">
            <b>{p.nom}</b>
            <span class="att pt">{taux ? 'Taux par an, sur 10 ans' : `${k === 'or' || k === 'ag' ? 'l’once, ' : ''}soit ${autresPrix(k, prix.trois, d)}`}</span>
          </span>
          <span class="v num">
            <b>{taux ? `${nombre(taux.valeur, 2)} %` : prixUnite(k, prix.trois[d], d)}</b>
            <span class="att pt">
              {taux ? (
                dateTaux(taux.date)
              ) : prix.variation === null ? (
                prix.date
              ) : (
                <>
                  <Variation x={prix.variation} d={2} /> en 24 h
                </>
              )}
            </span>
          </span>
        </a>
      </li>
    );
  };
  const heures = Object.values(cotes.value).map((x) => x.quand);
  const etatDirect = !direct
    ? 'Le direct est coupé dans les Réglages. Voici les derniers prix publiés.'
    : heures.length
      ? `Prix de ${heure(Math.max(...heures))}. Mise à jour toutes les 5 minutes.`
      : suivi.value === 'echec'
        ? 'Le direct ne répond pas. Voici les derniers prix publiés.'
        : 'Derniers prix publiés. Recherche des prix du jour…';
  return (
    <section class="jour">
      <h2>Aujourd’hui</h2>
      <div class="rang">
        <p class="att pt">{etatDirect}</p>
        {direct && (
          <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" onClick={() => void actualiser()}>
            Actualiser
          </button>
        )}
      </div>
      <p class="cache" role="status">
        {message}
      </p>
      <ul class="liste">{(premiers.length ? premiers : valeurs).map(ligne)}</ul>
      <div>
        {premiers.length > 0 && reste.length > 0 && (
          <details class="plus">
            <summary>
              Les autres valeurs <span class="att">: {reste.length}</span>
            </summary>
            <ul class="liste">{reste.map(ligne)}</ul>
          </details>
        )}
        <details class="plus">
          <summary>Choisir mes favoris</summary>
          <p class="att pt">Vos favoris s’affichent en premier.</p>
          <div class="puces" role="group" aria-label="Favoris">
            {valeurs.map((k) => (
              <button key={k} type="button" class="puce" aria-pressed={favoris.includes(k)} onClick={() => basculer(k)}>
                {PLACEMENT[k].nom}
              </button>
            ))}
          </div>
        </details>
      </div>
    </section>
  );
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

const VUES = [
  { id: 'jour', nom: 'Aujourd’hui' },
  { id: 'actions', nom: 'Actions et ETF' },
  { id: 'annees', nom: 'Sur plusieurs années' },
] as const;
/** Gardée pendant la visite : revenir d’une fiche rouvre la même vue. */
const vue = signal<(typeof VUES)[number]['id']>('jour');

export function Marches() {
  const c = cours.value;
  if (!c) return null;
  return (
    <>
      <div class="tete">
        <h1 tabIndex={-1}>Marchés</h1>
        <p class="att">Les prix du jour, et ce qu’ils ont donné sur plusieurs années.</p>
      </div>
      <div class="vues">
        <Choix nom="Vue" options={VUES} valeur={vue.value} onChange={(v) => (vue.value = v)} />
      </div>
      {vue.value === 'jour' && <Aujourdhui c={c} />}
      {vue.value === 'actions' && <ActionsEtf />}
      {vue.value === 'annees' && <PlusieursAnnees c={c} />}
      <Pied />
    </>
  );
}

function PlusieursAnnees({ c }: { c: Cours }) {
  const { periode, reel, devise: choisie } = etat.value;
  const fin = c.fin;
  return (
    <>
      <div class="tete">
        <h2>Sur plusieurs années</h2>
        <p class="att">Le gain sur la période, puis ce que devenaient {somme(DEVISE[choisie].base, choisie)} au pire et au meilleur moment. Touchez un moment pour voir ses dates. Dernier mois : {c.date(fin)}.</p>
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
              <h3 class="avec-icone">
                <Icone nom={ICONE_FAMILLE[f]} />
                {f}
              </h3>
              <ul class="liste">
                {cles.map((k) => {
                  const p = PLACEMENT[k];
                  const devise = devisePour(k, choisie);
                  const base = somme(DEVISE[devise].base, devise);
                  const duree = c.periodePour(k, periode);
                  const w = c.fenetre(k, duree, devise, reel);
                  const m = c.mesurer(w);
                  const moment = (x: number) => <Sens x={x}>{`${somme(DEVISE[devise].base * (1 + x), devise)} (${pourcent(x, 0)})`}</Sens>;
                  const dates = (de: number, a: number) => `${c.date(w.x0 + de)}, et revendus en ${c.date(w.x0 + a)}`;
                  const trois = finale(c, k, devise, m.total);
                  return (
                    <li key={k}>
                      <a class="ligne" href={`#fiche/${k}`}>
                        <span class="corps">
                          <b>{p.nom}</b>
                          <span class="att pt">{p.serie}</span>
                          {c.dernier(k) < fin && <span class="att pt">jusqu’à {c.date(c.dernier(k))}</span>}
                        </span>
                        <span class="v num">
                          <b>
                            <Variation x={m.total} d={0} />
                          </b>
                          <span class="att pt">
                            en {duree} {duree > 1 ? 'ans' : 'an'}
                          </span>
                        </span>
                        <span class="jauge" aria-hidden="true">
                          <i style={{ width: `${100 * (1 + m.pireBaisse)}%`, background: couleur(k) }} />
                        </span>
                        <span class="prix num">
                          <span>
                            {base} {reel && devise !== 'usd' ? 'valent, sans la hausse des prix,' : 'valent'} <Sens x={m.total}>{somme(trois[devise], devise)}</Sens>
                            {(!reel || devise === 'usd') && <span class="att">, {autres(trois, devise)}</span>}
                          </span>
                        </span>
                      </a>
                      <div class="moments num">
                        <Infobulle texte={m.pireBaisse ? `${base} placés au plus haut, en ${dates(m.de, m.a)}, au plus bas.` : 'Aucune baisse sur cette période.'}>Au pire moment : {moment(m.pireBaisse)}</Infobulle>
                        <Infobulle texte={m.meilleureHausse ? `${base} placés au plus bas, en ${dates(m.hausseDe, m.hausseA)}, au plus haut. Personne ne connaît ces dates d’avance.` : 'Aucune hausse sur cette période.'}>
                          Au meilleur moment : {moment(m.meilleureHausse)}
                        </Infobulle>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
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
  const { reel, log, graphique } = etat.value;
  const devise = devisePour(k, etat.value.devise);
  const [tout, setTout] = useState(false);
  const periode = tout ? etat.value.periode : c.periodePour(k, etat.value.periode);
  const p = PLACEMENT[k];
  const w = c.fenetre(k, periode, devise, reel);
  const m = c.mesurer(w);
  const quand = c.date(w.x0);
  const base = DEVISE[devise].base;
  const bougies = graphique === 'chandeliers';
  // Les vrais cours de chaque jour existent pour les cryptos, avant inflation.
  const quotidiens = !reel || devise === 'usd' ? (jours.value[k] ?? null) : null;
  const pas: PasBougie = periode === 20 ? 'an' : periode === 1 && quotidiens ? 'semaine' : 'trimestre';
  const titre = bougies && p.unite ? `Prix de ${p.unite}, en ${{ usd: 'dollars', eur: 'euros', xpf: 'XPF' }[devise]}` : `${somme(base, devise)} placés en ${quand}`;
  const format = (v: number) => somme(v, devise);
  const formatAxe = (v: number) => sommeAxe(v, devise);
  const fin = c.dernier(k);
  const prix = p.unite ? prixActuel(c, k, devise) : null;
  const taux = tauxDe(k);
  const ans = (fin - c.premier(k)) / 12;
  const trois = finale(c, k, devise, m.total);
  const apres = reel && devise !== 'usd';
  const reperes = REPERES.map((r) => ({ ...r, rang: c.rang(r.annee, r.mois) - w.x0 }))
    .filter((r) => r.rang > 0 && r.rang < w.valeurs.length)
    .map((r, i) => ({ ...r, numero: i + 1 }));
  const textes = reperer([p.quoi, p.gain, p.risque, p.frais], MOTS);

  const dessinBougies = () => {
    if (!quotidiens) return bougiesMois(p.unite ? w.valeurs : rebaser(w.valeurs, base), w.x0, pas === 'an' ? 'an' : 'trimestre', c);
    const suivant = w.x0 + 1;
    const depuis = `${c.annee(suivant)}-${String(c.mois(suivant) + 1).padStart(2, '0')}-01`;
    const v = devise === 'usd' ? quotidiens.usd : devise === 'xpf' ? quotidiens.eur.map((x) => x * c.taux('xpf', 0)) : quotidiens.eur;
    return bougiesJour(v, quotidiens.debut, depuis, pas);
  };

  return (
    <>
      <Retour href="#marches">Marchés</Retour>
      <div class="tete">
        <h1 tabIndex={-1}>{p.nom}</h1>
        <p class="att">{p.serie}</p>
        {suivable(k) && (
          <button type="button" class="ui-btn ui-btn--outline ui-btn--sm auto favori" aria-pressed={etat.value.favoris.includes(k)} onClick={() => basculer(k)}>
            <Icone nom="etoile" />
            Favori
          </button>
        )}
      </div>
      <div class="tete">
        {prix && (
          <p>
            <span class="prix-net">{prixUnite(k, prix.trois[devise], devise)}</span> <span class="att">soit {autresPrix(k, prix.trois, devise)}</span>
            <br />
            <span class="att pt">
              {prix.quand}, pour {p.unite}.{prix.variation !== null && (
                <>
                  {' '}
                  <Variation x={prix.variation} d={2} /> en 24 h.
                </>
              )}
              {(k === 'or' || k === 'ag') && ` Soit ${somme(prix.trois[devise] / 31.1034768, devise)} le gramme.`}
            </span>
          </p>
        )}
        {taux && (
          <p>
            <span class="prix-net">{nombre(taux.valeur, 2)} %</span> <span class="att">par an</span>
            <br />
            <span class="att pt">Taux d’un prêt de 10 ans, {dateTaux(taux.date)}.</span>
          </p>
        )}
        {devise !== etat.value.devise && <p class="att pt">Le cours est montré en {devise === 'usd' ? 'dollars : en euros et en XPF, il ne bouge pas.' : 'euros : en dollars, il ne bouge pas.'}</p>}
        <p class="phrase-cle">
          {somme(base, devise)} placés en {quand} sont devenus{' '}
          <b>
            <Sens x={m.total}>{somme(trois[devise], devise)}</Sens>
          </b>
          {apres ? ', sans la hausse des prix' : `, ${autres(trois, devise)}`}.{' '}
          {m.pireBaisse < 0 && (
            <>
              Au pire moment, la valeur a baissé de{' '}
              <b>
                <Sens x={m.pireBaisse}>{pourcent(-m.pireBaisse, 0).slice(1)}</Sens>
              </b>
              .
            </>
          )}
        </p>
      </div>
      <section class="pile">
        <h2 class={bougies ? undefined : 'cache'}>{titre}</h2>
        {bougies && (
          <>
            <p class="att pt">
              Une bougie {TEXTE_PAS[pas]}. {quotidiens ? 'Calculée avec les prix de chaque jour.' : 'Calculée avec les prix moyens de chaque mois : les pics d’une seule journée n’apparaissent pas.'}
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
            {k === 'eth' && ' Un ether valait alors environ 1 dollar. Presque tout ce gain vient des premières années.'}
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
            options={PERIODES.filter((n) => n <= ans || n === 20).map((n) => ({ id: n, nom: n > ans ? `Depuis ${c.annee(c.premier(k))}` : `${n} ${n > 1 ? 'ans' : 'an'}` }))}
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
