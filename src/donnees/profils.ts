// Répartition recommandée par profil (spec 013). Des repères publiés, croisés entre eux : aucune norme officielle.
// Pages lues le 17 décembre 2026 ; relevé dans docs/SOURCES.md.
import type { NomIcone } from '../app/icones';
import type { IdProfil } from '../domaine/quiz-profil.ts';
import type { Parts } from '../domaine/scenario.ts';

export interface Ligne {
  nom: string;
  icone: NomIcone;
  role: string;
}
/** L’ordre vaut pour toutes les répartitions. */
export const LIGNES = {
  actions: { nom: 'Actions ou ETF', icone: 'immeuble', role: 'Pour faire grandir l’argent sur 10 ans ou plus. Un ETF en contient beaucoup d’un coup.' },
  obligations: { nom: 'Obligations et fonds euros', icone: 'banque', role: 'Pour amortir. Une obligation longue peut quand même baisser.' },
  epargne: { nom: 'Épargne disponible', icone: 'tirelire', role: 'Livrets et comptes rémunérés. En plus de l’argent de secours.' },
  matieres: { nom: 'Or et matières premières', icone: 'gemme', role: 'Elles bougent souvent autrement que les actions. L’or ne verse aucun revenu.' },
  crypto: { nom: 'Crypto', icone: 'bitcoin', role: 'Facultatif. Seulement ce que vous pouvez perdre en entier.' },
  devises: { nom: 'Devises', icone: 'billet', role: 'Aucune part à prévoir : vos actions en dollars en contiennent déjà.' },
} as const satisfies Record<string, Ligne>;
export type CleLigne = keyof typeof LIGNES;
export const CLES_LIGNES = Object.keys(LIGNES) as CleLigne[];

export interface Profil {
  id: IdProfil;
  nom: string;
  icone: NomIcone;
  pour: string;
  /** Part minimale d’actifs peu risqués, arrêté du 1er juillet 2024, horizon de 10 ans ou moins. */
  sur: number;
  parts: Record<CleLigne, { de: number; a: number; exemple: number }>;
}
const p = (de: number, a: number, exemple: number) => ({ de, a, exemple });

export const PROFILS: readonly Profil[] = [
  {
    id: 'prudent',
    nom: 'Prudent',
    icone: 'bouclier',
    pour: 'Vous voulez surtout éviter les grosses baisses.',
    sur: 50,
    parts: { actions: p(0, 20, 15), obligations: p(50, 80, 50), epargne: p(10, 30, 30), matieres: p(0, 5, 5), crypto: p(0, 0, 0), devises: p(0, 0, 0) },
  },
  {
    id: 'equilibre',
    nom: 'Équilibré',
    icone: 'balance',
    pour: 'Vous acceptez des baisses pour gagner un peu plus.',
    sur: 30,
    parts: { actions: p(30, 60, 50), obligations: p(25, 50, 35), epargne: p(5, 20, 10), matieres: p(0, 10, 5), crypto: p(0, 2, 0), devises: p(0, 0, 0) },
  },
  {
    id: 'dynamique',
    nom: 'Dynamique',
    icone: 'fusee',
    pour: 'Vous avez plus de 10 ans devant vous et supportez de fortes baisses.',
    sur: 20,
    parts: { actions: p(60, 80, 70), obligations: p(10, 25, 20), epargne: p(0, 10, 5), matieres: p(0, 10, 5), crypto: p(0, 2, 0), devises: p(0, 0, 0) },
  },
];

/** Le placement suivi par Boussole qui joue chaque rôle, pour rejouer un exemple. */
export const partsDe = (x: Profil): Parts => ({ us: x.parts.actions.exemple, ob: x.parts.obligations.exemple, ep: x.parts.epargne.exemple, or: x.parts.matieres.exemple });

export const SOURCES_PROFILS = [
  { nom: 'Arrêté du 1er juillet 2024, texte repris par un site : part minimale peu risquée', url: 'https://veilleenvers.marielavie.com/arrete-instaurant-une-gestion-pilotee-profilee-en-ce-qui-concerne-les-contrats-de-capitalisation-et-certains-contrats-dassurance-vie/' },
  { nom: 'finref.fr : profils d’investisseur', url: 'https://finref.fr/fiches/profils-investisseur-resume/' },
  { nom: 'Signal Alpha : allocation d’actifs, or et crypto', url: 'https://signal-alpha.fr/allocation-actifs/' },
  { nom: 'L’investisseur long terme : répartir son épargne', url: 'https://www.l-investisseur-long-terme.fr/repartition-epargne-ideale-le-guide-complet/' },
  { nom: 'Conseil Investissement : allocation d’actifs', url: 'https://conseilinvestissement.fr/allocation-actifs-portefeuille-rebalancer-2026/' },
  { nom: 'BlackRock : 1 à 2 % de bitcoin au plus (en anglais, gérant qui en vend)', url: 'https://www.blackrock.com/institutions/en-us/insights/thought-leadership/portfolio-design/sizing-bitcoin-in-portfolios' },
];
