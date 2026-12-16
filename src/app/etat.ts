// État de l’application : réglages gardés sur l’appareil, cours chargés, écran affiché.
import { computed, signal } from '@preact/signals';
import { Cours } from '../domaine/cours.ts';
import { avecFichier } from '../domaine/fichier.ts';
import { ETAT_INITIAL, lireEtat, type Etat } from '../domaine/sauvegarde.ts';
import type { CoursMensuels, JoursBitcoin } from '../domaine/types.ts';
import { PLACEMENT } from '../donnees/placements.ts';
import { lireAncre, type Route } from './routage';

const CLE = 'boussole:etat';

function relire(): Etat {
  try {
    return lireEtat(JSON.parse(localStorage.getItem(CLE) ?? 'null'));
  } catch {
    return ETAT_INITIAL;
  }
}

export const etat = signal<Etat>(relire());
export const route = signal<Route>(lireAncre(location.hash));
const publies = signal<CoursMensuels | null>(null);
const fichier = computed(() => etat.value.fichier);
/** Cours publiés, plus le fichier importé s’il y en a un. */
export const cours = computed(() => {
  if (fichier.value) PLACEMENT.me.nom = fichier.value.nom;
  return publies.value && new Cours(avecFichier(publies.value, fichier.value));
});
export const joursBitcoin = signal<JoursBitcoin | null>(null);
export const echec = signal(false);

export function changer(p: Partial<Etat>): void {
  etat.value = { ...etat.value, ...p };
  try {
    localStorage.setItem(CLE, JSON.stringify(etat.value));
  } catch {
    // Stockage bloqué : les choix valent pour cette visite.
  }
}

export function effacer(): void {
  etat.value = ETAT_INITIAL;
  try {
    localStorage.removeItem(CLE);
  } catch {
    // Rien n’était gardé.
  }
}

const CACHE = 'boussole-cours';

/**
 * Lit d’abord la copie gardée sur l’appareil (affichage immédiat, hors ligne), puis la dernière version en ligne.
 * Les cours ne font pas partie du cache de l’appli : leur mise à jour quotidienne ne demande aucun accord.
 */
async function charger<T>(fichier: string, recevoir: (d: T) => void): Promise<boolean> {
  const url = `${import.meta.env.BASE_URL}donnees/${fichier}`;
  const cache = typeof caches === 'undefined' ? null : await caches.open(CACHE).catch(() => null);
  let recu = false;
  const garde = await cache?.match(url).catch(() => undefined);
  if (garde) {
    try {
      recevoir((await garde.json()) as T);
      recu = true;
    } catch {
      // Copie abîmée : la version en ligne la remplacera.
    }
  }
  try {
    const r = await fetch(url, { cache: 'no-cache', signal: AbortSignal.timeout(20_000) });
    if (!r.ok) throw new Error(String(r.status));
    const copie = r.clone();
    recevoir((await r.json()) as T);
    recu = true;
    await cache?.put(url, copie).catch(() => undefined);
  } catch {
    // Hors ligne : la copie gardée suffit.
  }
  return recu;
}

export async function chargerCours(): Promise<void> {
  echec.value = false;
  const ok = await charger<CoursMensuels>('mensuel.json', (d) => {
    publies.value = d;
  });
  echec.value = !ok;
  if (ok) await charger<JoursBitcoin>('bitcoin-jours.json', (d) => {
    joursBitcoin.value = d;
  });
}
