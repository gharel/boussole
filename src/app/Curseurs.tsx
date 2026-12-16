// Curseurs d’une répartition, total 100 % : communs à Rejouer et à « Ma répartition ».
import { useState } from 'preact/hooks';
import { Icone } from './icones';
import type { Cours } from '../domaine/cours.ts';
import { totalParts, type Parts } from '../domaine/scenario.ts';
import type { ClePlacement } from '../domaine/types.ts';
import { ICONE_FAMILLE, PLACEMENT } from '../donnees/placements.ts';

/** Toujours visibles ; les autres placements sont repliés. */
const COURANTS: readonly ClePlacement[] = ['us', 'ob', 'or', 'btc', 'ep'];

export function Curseurs({ c, parts, onChange }: { c: Cours; parts: Parts; onChange: (p: Parts) => void }) {
  const total = totalParts(parts);
  const [autresOuverts] = useState(() => c.placements.some((k) => !COURANTS.includes(k) && (parts[k] ?? 0) > 0));
  const part = (k: ClePlacement) => (
    <div class="part" key={k}>
      <label for={`r-${k}`}>
        <Icone nom={ICONE_FAMILLE[PLACEMENT[k].famille]} />
        {PLACEMENT[k].nom}
      </label>
      <input type="range" id={`r-${k}`} min="0" max="100" step="5" value={parts[k] ?? 0} onInput={(e) => onChange({ ...parts, [k]: e.currentTarget.valueAsNumber })} />
      <output class="num" for={`r-${k}`}>
        {parts[k] ?? 0} %
      </output>
    </div>
  );
  return (
    <>
      {c.placements.filter((k) => COURANTS.includes(k)).map(part)}
      <details class="plus" open={autresOuverts}>
        <summary>Autres placements</summary>
        {c.placements.filter((k) => !COURANTS.includes(k)).map(part)}
      </details>
      <p class="pt" role="status">
        {total === 100 ? 'Total : 100 %' : <b>{`Total : ${total} %. Il faut 100 % pour calculer.`}</b>}
      </p>
    </>
  );
}
