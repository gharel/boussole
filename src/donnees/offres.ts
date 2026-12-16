// Quatre offres gratuites comparées (spec 010). Ordre alphabétique, ni note ni lien de parrainage.
// Chaque case dit d’où elle vient. Revolut refuse la lecture automatique de son site et celui de Deblock
// ne livre aucun tarif : leurs chiffres viennent d’autres sites. Relevé dans docs/SOURCES.md.
import { dateJour } from '../domaine/format.ts';

export const LU = '2026-12-16';
export const LU_LE = dateJour(new Date(LU));
/** Plus de trois mois : les tarifs ont pu changer, l’écran le dit. */
export const tarifsAnciens = (maintenant = Date.now()): boolean => maintenant - Date.parse(LU) > 92 * 864e5;

export const OFFRES = [
  { id: 'bitstack', nom: 'Bitstack', offre: 'Standard', quoi: 'Épargne en bitcoin seulement.' },
  { id: 'deblock', nom: 'Deblock', offre: 'Standard', quoi: 'Compte en euros et cryptos.' },
  { id: 'n26', nom: 'N26', offre: 'Standard', quoi: 'Banque, actions, ETF et cryptos.' },
  { id: 'revolut', nom: 'Revolut', offre: 'Standard', quoi: 'Banque, actions, ETF et cryptos.' },
] as const;
export type CleOffre = (typeof OFFRES)[number]['id'];

export type Origine = 'officiel' | 'autre' | 'absent';
export const ORIGINE: Record<Origine, string> = { officiel: 'Site officiel', autre: 'Autre site', absent: 'Non trouvé' };
export interface Case {
  texte: string;
  detail?: string;
  origine: Origine;
}
export interface Critere {
  titre: string;
  cases: Record<CleOffre, Case>;
}

const c = (origine: Origine, texte: string, detail?: string): Case => ({ origine, texte, ...(detail && { detail }) });

export const CRITERES: Critere[] = [
  {
    titre: 'Ouvert en Nouvelle-Calédonie ?',
    cases: {
      bitstack: c('absent', 'À demander', 'Rien n’est écrit sur les pages lues.'),
      deblock: c('autre', 'Oui, selon deux sites', 'À confirmer auprès de Deblock.'),
      n26: c('officiel', 'Non', 'La Nouvelle-Calédonie n’est pas dans sa liste. Les DOM et TOM sont exclus.'),
      revolut: c('autre', 'Non, à notre connaissance', 'Fermeture des comptes annoncée pour le 20 février 2026. Un retour est évoqué, sans date.'),
    },
  },
  {
    titre: 'Le compte et la carte',
    cases: {
      bitstack: c('officiel', '0 € par mois', 'Carte en plus : 9,99 € et la livraison, ou 14,97 € livrée, selon la page.'),
      deblock: c('autre', '0 € par mois'),
      n26: c('officiel', '0 € par mois', 'Carte virtuelle gratuite. Carte physique : 10 €.'),
      revolut: c('autre', '0 € par mois', 'Livraison de la carte : 7,99 €.'),
    },
  },
  {
    titre: 'Entrée et sortie : actions et ETF',
    cases: {
      bitstack: c('officiel', 'Pas proposé'),
      deblock: c('autre', 'Pas proposé'),
      n26: c('officiel', '0,90 € par ordre', 'À l’achat et à la vente. La page du PEA annonce 0 €.'),
      revolut: c('autre', '1 € par ordre', 'À l’achat et à la vente. Change : 1 % au-delà de 1 000 € par mois, et le week-end. Pas de PEA.'),
    },
  },
  {
    titre: 'Entrée et sortie : cryptos',
    cases: {
      bitstack: c('officiel', '1,5 % sous 250 €', '1,25 % jusqu’à 1 000 €, 1 % au-delà. Par carte : 0,70 % de plus. Écart de prix : 0 à 1 % de plus.'),
      deblock: c('autre', '1,99 %', 'À l’achat, à la vente et à l’échange.'),
      n26: c('officiel', '1,5 % pour le bitcoin', '2,5 % pour les autres, 3,5 % pour les moins échangées.'),
      revolut: c('autre', 'Environ 1,5 %', '1,49 % selon un site. 2,5 % hors bitcoin selon un autre. Écart de prix en plus.'),
    },
  },
  {
    titre: 'Envoyer ses cryptos ailleurs',
    cases: {
      bitstack: c('officiel', 'Gratuit en 24 h', 'Dès 50 000 satoshis (0,0005 bitcoin). Envoi rapide payant.'),
      deblock: c('absent', 'Frais de réseau à demander', 'Vous gardez vous-même les clés.'),
      n26: c('absent', 'À demander'),
      revolut: c('absent', 'À demander'),
    },
  },
  {
    titre: 'Retirer des billets',
    cases: {
      bitstack: c('officiel', '200 € ou 5 retraits par mois', 'Puis 1 %, au moins 1 €.'),
      deblock: c('autre', '100 € par mois', 'Puis 1 %, au moins 1 €.'),
      n26: c('officiel', '2 retraits par mois', 'En zone euro. Ailleurs : 1,7 %.'),
      revolut: c('autre', '200 € ou 5 retraits par mois', 'Puis 2 %, au moins 1 €.'),
    },
  },
  {
    titre: 'Frais de gestion chaque année',
    cases: {
      bitstack: c('officiel', '0 €', 'Frais de tenue de compte.'),
      deblock: c('autre', 'Aucun frais cité'),
      n26: c('absent', 'Garde des titres : à demander', 'Les ETF ont aussi leurs propres frais.'),
      revolut: c('autre', '0 € de garde', 'Les ETF ont aussi leurs propres frais.'),
    },
  },
  {
    titre: 'Robo-advisor',
    cases: {
      bitstack: c('officiel', 'Aucun sur les pages lues', 'Achats automatiques de bitcoin.'),
      deblock: c('absent', 'Aucun trouvé'),
      n26: c('absent', 'Aucun trouvé', 'Un plan d’achats automatiques existe, mais vous choisissez tout.'),
      revolut: c('autre', 'Oui : 0,75 % par an', 'Frais des ETF en plus. Départ à 10 € ou 100 € selon les sites. Frais de sortie : aucun cité.'),
    },
  },
];

/** Reste d’une somme après un achat puis une vente au même prix. `taux` : commission ; `fixe` : frais par ordre. */
export const allerRetour = (s: number, { taux = 0, fixe = 0 }: { taux?: number; fixe?: number }): number => (s * (1 - taux) - fixe) * (1 - taux) - fixe;

export const COUTS: { nom: string; bitcoin: number; etf: number | null }[] = [
  { nom: 'Bitstack', bitcoin: 0.015, etf: null },
  { nom: 'Deblock', bitcoin: 0.0199, etf: null },
  { nom: 'N26', bitcoin: 0.015, etf: 0.9 },
  { nom: 'Revolut', bitcoin: 0.0149, etf: 1 },
];

export const SOURCES_OFFRES: { nom: string; url: string }[] = [
  { nom: 'Bitstack : tarifs (officiel)', url: 'https://www.bitstack-app.com/pricing' },
  { nom: 'Bitstack : aide sur les frais (officiel, 7 octobre 2026)', url: 'https://help.bitstack-app.com/en/articles/6377515-what-are-bitstack-s-prices-and-fees' },
  { nom: 'Deblock : fiche de Café de la Bourse (article sponsorisé, 21 octobre 2026)', url: 'https://www.cafedelabourse.com/fiches-courtiers/deblock' },
  { nom: 'Deblock : fiche de MoneyRadar (site rémunéré par des liens, 27 novembre 2026)', url: 'https://moneyradar.org/crypto/deblock/' },
  { nom: 'Deblock en Nouvelle-Calédonie : Un jour en Calédonie (janvier 2026)', url: 'https://www.unjourencaledonie.com/ouvrir-un-compte-bancaire-en-nouvelle-caledonie/' },
  { nom: 'N26 : tarifs (officiel)', url: 'https://n26.com/fr-fr/tarifs' },
  { nom: 'N26 : cryptos (officiel)', url: 'https://n26.com/fr-fr/crypto' },
  { nom: 'N26 : pays acceptés (officiel)', url: 'https://support.n26.com/fr-fr/compte-et-informations-personnelles/ouvrir-un-compte/puis-je-ouvrir-un-compte-n26' },
  { nom: 'Revolut : tarifs relevés par Ma banque en ligne (10 octobre 2026)', url: 'https://ma-banque-en-ligne.fr/neobanque/revolut/tarifs/' },
  { nom: 'Revolut : bourse et robo-advisor, MoneyVox (9 décembre 2026)', url: 'https://www.moneyvox.fr/epargne/revolut/bourse-en-ligne' },
  { nom: 'Revolut : actions, Détective Banque (23 octobre 2026)', url: 'https://www.detective-banque.fr/banque/acheter-des-actions-avec-revolut/' },
  { nom: 'Revolut en Nouvelle-Calédonie : Radio Cocotier (24 décembre 2025)', url: 'https://radiococotier.nc/2025/12/24/revolut-notifie-la-fermeture-prochaine-de-comptes-en-caledonie/' },
];
