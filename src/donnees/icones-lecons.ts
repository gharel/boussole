// Une icône par leçon et par niveau (spec 013) : décoratives, le titre reste à côté.
import type { NomIcone } from '../app/icones';
import type { Niveau } from '../domaine/sauvegarde.ts';

export const ICONE_NIVEAU: Record<Niveau, NomIcone> = { debutant: 'pousse', intermediaire: 'livre', avance: 'montagne', pratique: 'fusee' };

export const ICONE_LECON: Record<string, NomIcone> = {
  inflation: 'baisse',
  courbe: 'courbe',
  action: 'immeuble',
  obligation: 'banque',
  risque: 'balance',
  arnaque: 'alerte',
  bougies: 'bougies',
  composes: 'hausse',
  etf: 'portefeuille',
  or: 'gemme',
  taux: 'pourcent',
  diversifier: 'couches',
  crypto: 'bitcoin',
  change: 'echange',
  dividendes: 'pieces',
  frais: 'recu',
  versements: 'calendrier',
  log: 'regle',
  secours: 'bouee',
  dettes: 'carte',
  duree: 'sablier',
  'demander-frais': 'loupe',
  'demander-banque': 'question',
  caledonie: 'lieu',
};
