import { useRef, useState } from 'preact/hooks';
import { Pied, Retour } from '../app/composants';
import { cours } from '../app/etat';
import { Sens } from '../app/Sens';
import { AJOUT, decider, DEPART, DUREE, finie, PAS, sansRienFaire, tirer, valeur, type Decision, type Partie } from '../domaine/aveugle.ts';
import { somme } from '../domaine/format.ts';
import { PLACEMENT } from '../donnees/placements.ts';
import { Courbe } from '../graphiques/Courbe';

/** « À l’aveugle » (spec 005) : décider sans connaître le placement ni l’époque. */
export function Aveugle() {
  const c = cours.value;
  const [p, setP] = useState<Partie | null>(null);
  const bloc = useRef<HTMLDivElement>(null);
  const focus = () => requestAnimationFrame(() => bloc.current?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true }));
  if (!c) return null;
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
    <>
      <Retour href="#rejouer">Rejouer</Retour>
      <div class="tete">
        <h1 tabIndex={-1}>À l’aveugle</h1>
        <p>Une vraie période de 5 ans, sans nom ni date. Tous les {PAS} mois, vous décidez. La période se révèle à la fin.</p>
      </div>
      <div class="pile" ref={bloc}>
        {!p ? (
          <button class="ui-btn auto" type="button" onClick={lancer}>
            Lancer une période
          </button>
        ) : (
          <>
            <p role="status">
              {fin ? 'À la fin, vous avez' : p.parts > 0 ? `Vos ${somme(DEPART + p.ajoute)} valent` : 'Vous avez vendu. Vous gardez'} <b class="num"><Sens x={valeur(p) / (DEPART + p.ajoute) - 1}>{somme(valeur(p))}</Sens></b>.{!fin && ` Mois ${p.mois} sur ${DUREE}.`}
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
                  Sans rien faire, vous auriez <b class="num"><Sens x={sansRienFaire(p) / (DEPART + p.ajoute) - 1}>{somme(sansRienFaire(p))}</Sens></b>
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
      <Pied />
    </>
  );
}
