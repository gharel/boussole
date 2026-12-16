// Cours du jour : à l’ouverture, toutes les 5 minutes, et au retour sur l’appli (spec 009).
import { effect, signal } from '@preact/signals';
import { avecVeille, lireMetal, lireReferences, METAUX, type Cotes } from '../domaine/direct.ts';
import { etat } from './etat';

const PAS = 5 * 60_000;
const REFERENCES = 'https://community-api.coinmetrics.io/v4/timeseries/asset-metrics?assets=btc,eth,dot,eur&metrics=ReferenceRateUSD&frequency=1m&limit_per_asset=1';

export const cotes = signal<Cotes>({});
export const suivi = signal<'attente' | 'ok' | 'echec'>('attente');
let dernierAppel = -Infinity;

async function lire(url: string): Promise<unknown> {
  const r = await fetch(url, { signal: AbortSignal.timeout(15_000), credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

export async function actualiserDirect(): Promise<void> {
  dernierAppel = Date.now();
  const hier = new Date(dernierAppel - 864e5).toISOString().slice(0, 19);
  const poser = (c: Cotes) => {
    // Le direct a pu être coupé pendant l’attente.
    if (!etat.value.direct || !Object.keys(c).length) return false;
    cotes.value = { ...cotes.value, ...c };
    return true;
  };
  const reponses = await Promise.allSettled([
    Promise.all([lire(`${REFERENCES}&paging_from=end`), lire(`${REFERENCES}&paging_from=start&start_time=${hier}`).catch(() => null)]).then(([a, b]) => poser(avecVeille(lireReferences(a), lireReferences(b)))),
    ...(Object.keys(METAUX) as (keyof typeof METAUX)[]).map((k) =>
      lire(`https://api.gold-api.com/price/${METAUX[k]}`).then((x) => {
        const c = lireMetal(x);
        return c !== null && poser({ [k]: c });
      }),
    ),
  ]);
  suivi.value = reponses.some((r) => r.status === 'fulfilled' && r.value) ? 'ok' : 'echec';
}

export function demarrerDirect(): void {
  const verifier = () => {
    // Quelques secondes de marge : le minuteur ne doit pas sauter un tour.
    if (etat.peek().direct && !document.hidden && navigator.onLine && Date.now() - dernierAppel > PAS - 5000) void actualiserDirect();
  };
  setInterval(verifier, PAS);
  document.addEventListener('visibilitychange', verifier);
  addEventListener('online', verifier);
  effect(() => {
    if (etat.value.direct) verifier();
    else {
      dernierAppel = -Infinity;
      cotes.value = {};
      suivi.value = 'attente';
    }
  });
}
