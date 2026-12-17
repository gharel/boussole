// Devise choisie depuis l’en-tête de chaque écran (spec 017) : les trois côte à côte, une liste sur un écran très étroit.
import { DEVISE } from '../domaine/format.ts';
import { DEVISES, type Devise } from '../domaine/types.ts';
import { changer, etat, route } from './etat';
import { ancreComparaison } from './routage';

const NOM: Record<Devise, string> = { usd: 'Dollar', eur: 'Euro', xpf: 'Franc Pacifique' };

/** Comparer garde sa devise dans l’adresse, qui se partage : elle suit le choix. */
function choisir(devise: Devise) {
  changer({ devise });
  const r = route.value;
  if (r.ecran === 'comparer' && r.adresse) location.replace(ancreComparaison({ ...r.adresse, devise }));
}

export function DeviseEntete() {
  const r = route.value;
  const devise = r.ecran === 'comparer' && r.adresse ? r.adresse.devise : etat.value.devise;
  return (
    <>
      <div class="ui-tabs devise-entete" role="group" aria-label="Devise">
        {DEVISES.map((d) => (
          <button key={d} type="button" class="ui-tabs__trigger" aria-pressed={d === devise} aria-label={NOM[d]} title={NOM[d]} onClick={() => choisir(d)}>
            {DEVISE[d].signe}
          </button>
        ))}
      </div>
      <select class="ui-select devise-liste" aria-label="Devise" value={devise} onChange={(e) => choisir(e.currentTarget.value as Devise)}>
        {DEVISES.map((d) => (
          <option key={d} value={d}>
            {DEVISE[d].signe}
          </option>
        ))}
      </select>
    </>
  );
}
