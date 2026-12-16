// Récupère les cours, les contrôle et écrit les fichiers publiés : node outils/cours/collecter.ts [--sans-reseau]
// Une source en échec garde sa dernière version valide (donnees-sources/). Adresses et licences : docs/SOURCES.md.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { calculer, controler, extraire, joursBitcoin, type Lignes, type Regles, type Sources } from './calcul.ts';

const BCE = (serie: string, depuis = '2006-01') => `https://data-api.ecb.europa.eu/service/data/${serie}?format=csvdata&detail=dataonly&startPeriod=${depuis}`;
const GITHUB = 'https://raw.githubusercontent.com/datasets';
const MOIS: Regles = { pas: 'mois', prix: true, anormal: 0.3 };

interface Source extends Regles {
  url: string;
  lire: (texte: string) => Lignes;
  /** Licence pas encore confirmée : rien n’est téléchargé ni publié, l’appli masque la série. */
  retenue?: boolean;
}

const bceMois = (t: string) => extraire(t, 'TIME_PERIOD', ['OBS_VALUE'], undefined, 7);
const bceJour = (t: string) => extraire(t, 'TIME_PERIOD', ['OBS_VALUE']);

const SOURCES: Record<keyof Sources, Source> = {
  sp500: { ...MOIS, url: `${GITHUB}/s-and-p-500/main/data/data.csv`, lire: (t) => extraire(t, 'Date', ['SP500', 'Dividend'], undefined, 7) },
  or: { ...MOIS, url: `${GITHUB}/gold-prices/main/data/monthly.csv`, lire: (t) => extraire(t, 'Date', ['Price'], undefined, 7) },
  change: { pas: 'jour-ouvre', prix: true, anormal: 0.06, url: BCE('EXR/D.USD.EUR.SP00.A'), lire: bceJour },
  actionsFrance: {
    ...MOIS,
    retenue: true,
    url: 'https://sdmx.oecd.org/public/rest/data/OECD.SDD.STES,DSD_STES@DF_FINMARK,4.0/FRA.M.SHARE......?startPeriod=2006-01&format=csvfile',
    lire: (t) => extraire(t, 'TIME_PERIOD', ['OBS_VALUE'], (l) => l['REF_AREA'] === 'FRA', 7),
  },
  tauxFrance: { pas: 'mois', prix: false, url: BCE('IRS/M.FR.L.L40.CI.0000.EUR.N.Z'), lire: bceMois },
  depot: { pas: 'jour', prix: false, url: BCE('FM/D.U2.EUR.4F.KR.DFR.LEV'), lire: bceJour },
  prixFrance: { pas: 'mois', prix: true, anormal: 0.03, url: BCE('HICP/M.FR.N.000000.4D0.INX'), lire: bceMois },
  bitcoin: {
    pas: 'jour',
    prix: true,
    url: 'https://community-api.coinmetrics.io/v4/timeseries/asset-metrics?assets=btc&metrics=PriceUSD&frequency=1d&start_time=2010-07-18&page_size=10000',
    lire: (t) => {
      const r = JSON.parse(t) as { data: { time: string; PriceUSD?: string }[]; next_page_token?: string };
      if (r.next_page_token) throw new Error('réponse sur plusieurs pages');
      return r.data.filter((x) => x.PriceUSD).map((x): Lignes[number] => [x.time.slice(0, 10), Number(x.PriceUSD)]);
    },
  },
};

const fichier = (cle: string) => `donnees-sources/${cle}.csv`;
const lireFichier = (cle: string): Lignes =>
  existsSync(fichier(cle))
    ? readFileSync(fichier(cle), 'utf8')
        .trim()
        .split('\n')
        .map((l) => {
          const [date = '', ...v] = l.split(',');
          return [date, ...v.map((x) => (x === '' ? null : Number(x)))];
        })
    : [];
const dire = (niveau: 'warning' | 'error', texte: string) => console.log(process.env['GITHUB_ACTIONS'] ? `::${niveau}::${texte}` : `${niveau === 'error' ? 'ÉCHEC' : 'ALERTE'} ${texte}`);

async function telecharger(url: string): Promise<string> {
  for (let essai = 1; ; essai++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(60_000) });
      if (!r.ok) throw new Error(`réponse ${r.status}`);
      return await r.text();
    } catch (e) {
      if (essai === 3) throw e;
      await new Promise((f) => setTimeout(f, 5000 * essai));
    }
  }
}

async function actualiser(cle: keyof Sources): Promise<Lignes> {
  if (SOURCES[cle].retenue) return [];
  const anciennes = lireFichier(cle);
  if (process.argv.includes('--sans-reseau')) return anciennes;
  const s = SOURCES[cle];
  try {
    const nouvelles = s.lire(await telecharger(s.url));
    const { erreurs, alertes } = controler(nouvelles, anciennes, s);
    if (erreurs.length) throw new Error(erreurs.slice(0, 3).join(' ; '));
    // Seules les variations nouvelles sont signalées : le passé a déjà été relu.
    const connu = anciennes.at(-1)?.[0] ?? '9999';
    for (const a of alertes) if (a > connu) dire('warning', `${cle}, ${a}`);
    writeFileSync(fichier(cle), nouvelles.map((l) => l.map((v) => v ?? '').join(',')).join('\n') + '\n');
    console.log(`${cle} : ${nouvelles.length} valeurs, jusqu’à ${nouvelles.at(-1)?.[0]}`);
    return nouvelles;
  } catch (e) {
    dire('error', `${cle} : ${(e as Error).message}. Version gardée : ${anciennes.at(-1)?.[0] ?? 'aucune'}`);
    if (!anciennes.length) throw e;
    return anciennes;
  }
}

const sources = {} as Sources;
for (const cle of Object.keys(SOURCES) as (keyof Sources)[]) sources[cle] = await actualiser(cle);
writeFileSync('public/donnees/mensuel.json', JSON.stringify(calculer(sources, new Date().toISOString().slice(0, 10))) + '\n');
writeFileSync('public/donnees/bitcoin-jours.json', JSON.stringify(joursBitcoin(sources)) + '\n');
