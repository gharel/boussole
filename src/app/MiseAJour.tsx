// Mises à jour (spec 015) : bouton des réglages et bandeau.
import { useEffect, useState } from 'preact/hooks';
import { abonnerMaj, appliquerMaj, etatMaj, majOccupee, rechercherMaj, TEXTES_MAJ } from './maj';

function useEtatMaj() {
  const [etat, setEtat] = useState(etatMaj);
  useEffect(() => {
    const suivre = () => setEtat(etatMaj());
    suivre();
    return abonnerMaj(suivre);
  }, []);
  return etat;
}

/** Cherche une mise à jour, puis l’applique quand elle est prête. */
export function RechercheMaj() {
  const etat = useEtatMaj();
  const prete = etat === 'prete';
  return (
    <div class="recherche-maj">
      <button
        type="button"
        class={prete ? 'ui-btn' : 'ui-btn ui-btn--outline'}
        aria-disabled={majOccupee(etat)}
        onClick={() => void (prete ? appliquerMaj() : rechercherMaj())}
      >
        {prete ? 'Mettre à jour' : 'Rechercher une mise à jour'}
      </button>
      <p class="ui-note" role="status">
        {TEXTES_MAJ[etat]}
      </p>
    </div>
  );
}

/** Bandeau « Nouvelle version prête » : jamais de rechargement sans accord. */
export function BandeauMaj() {
  const etat = useEtatMaj();
  const [plusTard, setPlusTard] = useState(false);
  if (etat !== 'prete' || plusTard) return null;
  return (
    <div class="bandeau-maj" role="status">
      <p>{TEXTES_MAJ.prete}</p>
      <div class="bandeau-maj__actions">
        <button type="button" class="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => setPlusTard(true)}>
          Plus tard
        </button>
        <button type="button" class="ui-btn ui-btn--sm" onClick={() => void appliquerMaj()}>
          Mettre à jour
        </button>
      </div>
    </div>
  );
}
