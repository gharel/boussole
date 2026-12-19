import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { Apprendre, Lexique } from '../ecrans/Apprendre';
import { Aveugle } from '../ecrans/Aveugle';
import { Comparer } from '../ecrans/Comparer';
import { Conseils, Offres } from '../ecrans/Conseils';
import { EcranLecon } from '../ecrans/Lecon';
import { Fiche, Marches } from '../ecrans/Marches';
import { Rejouer } from '../ecrans/Rejouer';
import { Repartition } from '../ecrans/Repartition';
import { Reglages, Sources } from '../ecrans/Reglages';
import { BoutonInstaller, BoutonTheme, LienPerso } from './boutons';
import { chargerCours, cours, echec, route } from './etat';
import { Icone, SpriteIcones } from './icones';
import { DeviseEntete } from './DeviseEntete';
import { BandeauMaj } from './MiseAJour';
import { ONGLETS, ongletDe, type Route } from './routage';

function Ecran({ r }: { r: Route }) {
  switch (r.ecran) {
    case 'apprendre':
      return <Apprendre />;
    case 'lecon':
      return <EcranLecon key={r.id} id={r.id} />;
    case 'marches':
      return <Marches />;
    case 'fiche':
      return <Fiche key={r.id} id={r.id} />;
    case 'comparer':
      return <Comparer adresse={r.adresse} />;
    case 'rejouer':
      return <Rejouer />;
    case 'aveugle':
      return <Aveugle />;
    case 'lexique':
      return <Lexique />;
    case 'reglages':
      return <Reglages />;
    case 'sources':
      return <Sources />;
    case 'conseils':
      return <Conseils />;
    case 'offres':
      return <Offres />;
    case 'repartition':
      return <Repartition />;
  }
}

function Attente() {
  if (!echec.value) return <h1 tabIndex={-1}>Chargement des cours…</h1>;
  return (
    <>
      <h1 tabIndex={-1}>Cours indisponibles</h1>
      <p>Boussole a besoin d’Internet à la première ouverture. Vérifiez votre connexion.</p>
      <button type="button" class="ui-btn auto" onClick={() => void chargerCours()}>
        Réessayer
      </button>
    </>
  );
}

/** Position de défilement de chaque écran, par ancre : la liste retrouve sa position au retour d’une de ses fiches. */
const positions = new Map<string, number>();
let indice = 0;
let ancre = '';
let ecranQuitte = '';
/** Écran de liste auquel appartient chaque fiche. */
const LISTE_DE: Record<string, string> = { lecon: 'apprendre', fiche: 'marches' };

function ancreActuelle(): string {
  return location.hash || '#';
}

function noterDefilement() {
  // Entre le changement d’ancre et l’effet qui le prend en compte, le défilement (page raccourcie, inertie)
  // appartient déjà au nouvel écran : ne jamais l’inscrire sous l’ancre de l’écran quitté.
  if (ancre && ancreActuelle() === ancre) positions.set(ancre, Math.round(scrollY));
}

export function Coque() {
  const r = route.value;
  const ecran = r.ecran + ('id' in r ? `/${r.id}` : '');
  const premier = useRef(true);

  useEffect(() => {
    // Boussole remet elle-même la position : le navigateur ne la restaure pas de son côté.
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    addEventListener('scroll', noterDefilement, { passive: true });
    return () => removeEventListener('scroll', noterDefilement);
  }, []);

  // Après un changement d’écran, avant l’affichage : haut de page, ou position gardée au retour sur une liste
  // (retour arrière ou lien depuis l’une de ses fiches), et focus sur le titre.
  useLayoutEffect(() => {
    const quitte = ecranQuitte;
    ancre = ancreActuelle();
    ecranQuitte = r.ecran;
    const h1 = document.querySelector<HTMLElement>('main h1');
    document.title = r.ecran === 'apprendre' ? 'Boussole' : `${h1?.textContent ?? ''}\u00a0· Boussole`;
    const connu = (history.state as { indice?: number } | null)?.indice;
    const retour = connu !== undefined && connu < indice;
    if (connu === undefined) {
      indice = premier.current ? 0 : indice + 1;
      history.replaceState({ indice }, '');
    } else indice = connu;
    if (premier.current) {
      premier.current = false;
      return;
    }
    h1?.focus({ preventScroll: true });
    const versListe = LISTE_DE[quitte] === r.ecran;
    const garde = retour || versListe ? positions.get(ancre) : undefined;
    scrollTo(0, garde ?? 0);
    if (garde) {
      // Une seconde fois quand la page a fini de se dessiner.
      requestAnimationFrame(() => {
        if (ancreActuelle() === ancre) scrollTo(0, garde);
      });
    }
  }, [ecran]);

  const pret = cours.value !== null;
  return (
    <>
      <SpriteIcones />
      <a
        class="saut"
        href="#contenu"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('contenu')?.focus();
        }}
      >
        Aller au contenu
      </a>
      <header class="haut">
        <a class="ui-appbar__brand" href="#apprendre">
          <img class="ui-appbar__icon" src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" />
          <span class="nom-appli">Boussole</span>
        </a>
        <DeviseEntete />
        <div class="ui-appbar__actions">
          <BoutonInstaller />
          <a class="ui-btn ui-btn--ghost ui-btn--icon" href="#reglages" aria-label="Réglages" title="Réglages" aria-current={ongletDe(r) === 'reglages' ? 'page' : undefined}>
            <Icone nom="reglages" />
          </a>
          <BoutonTheme />
          <LienPerso />
        </div>
      </header>
      <nav class="nav" aria-label="Écrans">
        {ONGLETS.map((o) => (
          <a key={o.id} href={`#${o.id}`} aria-current={o.id === ongletDe(r) ? 'page' : undefined}>
            <Icone nom={o.icone} />
            {o.nom}
          </a>
        ))}
      </nav>
      <BandeauMaj />
      <main id="contenu" tabIndex={-1}>
        {pret ? <Ecran r={r} /> : <Attente />}
      </main>
    </>
  );
}
