// Une devinette avant chaque leçon, un essai après, et parfois un mois à trouver sur la courbe (spec 008).
// Les bonnes réponses tirées des cours sont calculées, jamais recopiées.
import type { Cours } from '../domaine/cours.ts';
import { duree, pourcent, somme } from '../domaine/format.ts';
import { baisses, departs } from '../domaine/mesures.ts';
import type { ClePlacement, CleSerie } from '../domaine/types.ts';

export interface Devinette {
  texte: string;
  reponses: string[];
  bonne: number;
  /** Ce que l’on découvre, juste ou non. */
  suite: string;
}
export interface Defi {
  consigne: string;
  cle: ClePlacement;
  vue: 'valeur' | 'baisses';
  cible: 'haut' | 'bas';
  /** Écart accepté, en mois. */
  ecart: number;
  /** Même courbe que la leçon : le défi prend sa place. */
  remplace?: true;
}
export interface Activite {
  deviner: (c: Cours) => Devinette;
  /** Le graphique de la leçon répond à la devinette : sa page suit juste après. */
  montrer?: true;
  defi?: Defi;
  essai: { texte: string; href: string };
}

const rond = (v: number) => somme(v < 200 ? Math.round(v / 5) * 5 : Math.round(v / 10) * 10);
/** Ce que sont devenus 100 € placés il y a 20 ans. */
const final = (c: Cours, k: CleSerie) => 100 * (1 + c.mesurer(c.fenetre(k, 20)).total);
/** La bonne somme, parmi des sommes trop petites ou trop grandes. */
const parmi = (v: number, facteurs: readonly number[]) => {
  const bonne = facteurs.indexOf(1);
  return { reponses: facteurs.map((f) => rond(v * f)), bonne };
};
const creux = (c: Cours, k: CleSerie) => 100 * (1 + c.mesurer(c.fenetre(k, 20)).pireBaisse);

export const ACTIVITES: Record<string, Activite> = {
  inflation: {
    deviner: (c) => ({ texte: 'Des courses coûtaient 100 € il y a 20 ans. Combien coûtent-elles aujourd’hui ?', ...parmi(final(c, 'prix'), [0.6, 1, 2]), suite: `Elles coûtent environ ${rond(final(c, 'prix'))}.` }),
    montrer: true,
    essai: { texte: 'Regardez les marchés avant, puis après l’inflation.', href: '#marches' },
  },
  courbe: {
    deviner: (c) => ({ texte: 'Vous avez placé 100 € en or il y a 20 ans. Combien avez-vous ?', ...parmi(final(c, 'or'), [0.2, 0.5, 1]), suite: `Vous avez environ ${rond(final(c, 'or'))}. Mais la route n’était pas droite.` }),
    montrer: true,
    defi: { consigne: 'Trouvez le mois où l’or valait le plus cher.', cle: 'or', vue: 'valeur', cible: 'haut', ecart: 2, remplace: true },
    essai: { texte: 'Ouvrez la fiche de l’or. Changez la période.', href: '#fiche/or' },
  },
  action: {
    deviner: (c) => ({ texte: '100 € placés en actions des États-Unis, il y a 20 ans. Combien aujourd’hui ?', ...parmi(final(c, 'us'), [0.15, 0.4, 1]), suite: `Environ ${rond(final(c, 'us'))}. Mais au pire moment, la valeur a presque été divisée par deux.` }),
    montrer: true,
    essai: { texte: 'Ouvrez la fiche des actions des États-Unis.', href: '#fiche/us' },
  },
  obligation: {
    deviner: () => ({ texte: 'Vous prêtez 100 € à un État pour 10 ans. Que recevez-vous ?', reponses: ['Une petite somme chaque année, puis mes 100 €', 'Une part du pays', 'Rien avant 10 ans, puis le double'], bonne: 0, suite: 'L’État paie des intérêts chaque année, puis rend la somme prêtée.' }),
    essai: { texte: 'Regardez comment une obligation a vraiment évolué.', href: '#fiche/ob' },
  },
  risque: {
    deviner: (c) => ({ texte: 'Au pire moment, que restait-il de 100 € placés en actions des États-Unis ?', ...parmi(creux(c, 'us'), [0.2, 1, 1.6]), suite: `Il restait environ ${rond(creux(c, 'us'))}.` }),
    montrer: true,
    defi: { consigne: 'Trouvez le mois où la baisse était la plus forte.', cle: 'us', vue: 'baisses', cible: 'bas', ecart: 2, remplace: true },
    essai: { texte: 'Comparez les baisses de plusieurs placements.', href: '#comparer/us-ob-or/20/eur/baisses' },
  },
  arnaque: {
    deviner: () => ({ texte: 'Quelle phrase doit vous faire fuir ?', reponses: ['« Vous pouvez perdre de l’argent. »', '« Gain garanti, sans aucun risque. »', '« Prenez le temps de lire. »'], bonne: 1, suite: 'Un gros gain garanti n’existe pas. C’est le signe d’une arnaque.' }),
    essai: { texte: 'Apprenez les questions à poser avant de payer.', href: '#lecon/demander-banque' },
  },
  bougies: {
    deviner: () => ({ texte: 'Combien de prix une seule bougie montre-t-elle ?', reponses: ['1 prix', '2 prix', '4 prix'], bonne: 2, suite: 'Une bougie montre le début, la fin, le plus haut et le plus bas.' }),
    essai: { texte: 'Ouvrez la fiche du bitcoin et choisissez « Chandeliers ».', href: '#fiche/btc' },
  },
  composes: {
    deviner: () => ({ texte: '100 € rapportent 5 % chaque année. Vous ne touchez à rien pendant 20 ans. Combien avez-vous ?', ...parmi(100 * 1.05 ** 20, [0.45, 0.75, 1]), suite: `Vous avez environ ${rond(100 * 1.05 ** 20)}. Sans les intérêts des intérêts, vous auriez 200 €.` }),
    montrer: true,
    essai: { texte: 'Rejouez des versements de chaque mois dans le passé.', href: '#rejouer' },
  },
  etf: {
    deviner: () => ({ texte: 'Vous voulez un morceau de 500 entreprises. Combien d’achats faut-il ?', reponses: ['500 achats', '50 achats', 'Un seul achat'], bonne: 2, suite: 'Un ETF est un panier : un seul achat suffit.' }),
    essai: { texte: 'Regardez la liste des 500 entreprises, dans la fiche des actions.', href: '#fiche/us' },
  },
  or: {
    deviner: (c) => {
      const m = c.mesurer(c.fenetre('or', 20)).retour;
      return m === null
        ? { texte: 'Après sa pire baisse, l’or est-il revenu à son sommet ?', reponses: ['Oui', 'Pas encore'], bonne: 1, suite: 'Son ancien sommet n’est pas encore retrouvé.' }
        : { texte: 'Après sa pire baisse, combien de temps l’or a-t-il mis pour revenir à son sommet ?', reponses: ['3 mois', '1 an', duree(m)], bonne: 2, suite: `Il a fallu ${duree(m)}, en comptant depuis le sommet.` };
    },
    montrer: true,
    defi: { consigne: 'Trouvez le mois où l’or était le plus loin de son sommet.', cle: 'or', vue: 'baisses', cible: 'bas', ecart: 2 },
    essai: { texte: 'Comparez l’or et les actions.', href: '#comparer/us-or/20/eur/valeur' },
  },
  taux: {
    deviner: () => ({ texte: 'Les nouveaux prêts rapportent plus que le vôtre. Le prix de votre prêt…', reponses: ['monte', 'baisse', 'ne bouge pas'], bonne: 1, suite: 'Il baisse : les acheteurs préfèrent les nouveaux prêts.' }),
    essai: { texte: 'Cherchez la baisse de 2022 sur la fiche de l’obligation.', href: '#fiche/ob' },
  },
  diversifier: {
    deviner: () => ({ texte: 'En 2008, les actions ont chuté. Un argent partagé en trois a…', reponses: ['perdu autant', 'perdu moins', 'doublé'], bonne: 1, suite: 'Il a perdu moins cette fois-là. Ce n’est pas toujours vrai.' }),
    montrer: true,
    essai: { texte: 'Changez la répartition dans Rejouer.', href: '#rejouer' },
  },
  crypto: {
    deviner: (c) => ({ texte: 'Au pire moment, que restait-il de 100 € placés en bitcoin ?', ...parmi(creux(c, 'btc'), [1, 3, 5]), suite: `Il restait environ ${rond(creux(c, 'btc'))}.` }),
    montrer: true,
    defi: { consigne: 'Trouvez le mois de la plus forte baisse du bitcoin.', cle: 'btc', vue: 'baisses', cible: 'bas', ecart: 2, remplace: true },
    essai: { texte: 'Ouvrez la fiche du bitcoin. Regardez sa pire baisse.', href: '#fiche/btc' },
  },
  change: {
    deviner: () => ({ texte: 'Votre action en dollars ne bouge pas. Pouvez-vous perdre de l’argent en euros ?', reponses: ['Oui', 'Non'], bonne: 0, suite: 'Oui, si le dollar baisse face à l’euro.' }),
    essai: { texte: 'Affichez les mêmes actions en dollars, puis en euros.', href: '#fiche/us' },
  },
  dividendes: {
    deviner: (c) => ({ texte: `Sans les dividendes, 100 € en actions sont devenus ${rond(final(c, 'usp'))}. Et avec les dividendes ?`, ...parmi(final(c, 'us'), [0.8, 1, 2.5]), suite: `Environ ${rond(final(c, 'us'))}.` }),
    montrer: true,
    essai: { texte: 'Lisez sous chaque nom : avec ou sans dividendes ?', href: '#marches' },
  },
  frais: {
    deviner: () => {
      const perte = 100 * (1.05 * 0.997) ** 20 - 100 * (1.05 * 0.98) ** 20;
      return { texte: 'Pour 100 €, 2 € de frais par an au lieu de 30 centimes. Combien cela coûte-t-il en 20 ans ?', ...parmi(perte, [0.2, 0.5, 1]), suite: `Environ ${rond(perte)}, si le placement rapporte 5 % par an.` };
    },
    montrer: true,
    essai: { texte: 'Changez les frais dans Rejouer : 0,3 %, puis 2 %.', href: '#rejouer' },
  },
  versements: {
    deviner: () => ({ texte: 'Le prix monte pendant 10 ans, sans jamais baisser. Quelle méthode gagne le plus ?', reponses: ['Tout placer au début', 'Placer un peu chaque mois', 'Les deux pareil'], bonne: 0, suite: 'Tout placer au début. Mais personne ne sait d’avance si le prix va monter.' }),
    essai: { texte: 'Comparez les deux méthodes avec votre départ.', href: '#rejouer' },
  },
  log: {
    deviner: () => ({ texte: 'Passer de 1 € à 10 €, ou de 100 € à 1 000 € : quel gain est le plus fort, pour chaque euro placé ?', reponses: ['Le premier', 'Le second', 'Les deux sont égaux'], bonne: 2, suite: 'Les deux multiplient la somme par 10. L’échelle logarithmique leur donne la même hauteur.' }),
    essai: { texte: 'Comparez le bitcoin et l’or, puis changez l’échelle.', href: '#comparer/or-btc/10/eur/valeur' },
  },
  secours: {
    deviner: () => ({ texte: 'Votre voiture tombe en panne ce soir. Où prendre l’argent ?', reponses: ['Dans un compte disponible tout de suite', 'Dans des actions qui viennent de baisser', 'Dans un bien à vendre en six mois'], bonne: 0, suite: 'Un imprévu demande un argent disponible tout de suite.' }),
    essai: { texte: 'Regardez combien une baisse peut durer.', href: '#comparer/us-ob-or/20/eur/baisses' },
  },
  dettes: {
    deviner: () => ({ texte: 'Un crédit vous coûte 8 % par an. Un placement peut rapporter 4 %. Qui gagne ?', reponses: ['Le placement', 'Le crédit coûte plus que le gain', 'C’est pareil'], bonne: 1, suite: 'Le crédit coûte deux fois plus que ce que le placement rapporte.' }),
    montrer: true,
    essai: { texte: 'Relisez la leçon sur les intérêts composés.', href: '#lecon/composes' },
  },
  duree: {
    deviner: (c) => {
      const d = departs(c.fenetre('us', 20).valeurs, 12);
      const p = d ? d.perdants / d.nombre : 0;
      return { texte: 'Sur 100 départs en actions des États-Unis, gardées 1 an, combien ont perdu ?', reponses: [0, p, 0.6].map((x) => (x ? `Environ ${Math.round(x * 100)}` : 'Aucun')), bonne: 1, suite: `Environ ${Math.round(p * 100)} sur 100, depuis 20 ans. Le pire a fait ${pourcent(d?.pire ?? 0, 0)}.` };
    },
    essai: { texte: 'Regardez « Et si je le garde… » sur chaque fiche.', href: '#fiche/us' },
  },
  'demander-frais': {
    deviner: () => ({ texte: 'Un placement ne monte pas et ne baisse pas. Après 10 ans, avez-vous autant d’argent ?', reponses: ['Oui', 'Non, un peu moins'], bonne: 1, suite: 'Les frais sont retirés chaque année, même sans gain.' }),
    montrer: true,
    essai: { texte: 'Essayez plusieurs frais dans Rejouer.', href: '#rejouer' },
  },
  'demander-banque': {
    deviner: () => ({ texte: 'Un conseiller vous presse de signer ce soir. Que faites-vous ?', reponses: ['Je signe', 'Je demande du temps'], bonne: 1, suite: 'Vous pouvez toujours prendre le temps de lire.' }),
    essai: { texte: 'Cherchez un mot que vous ne connaissez pas.', href: '#lexique' },
  },
  caledonie: {
    deviner: () => ({ texte: '1 000 francs Pacifique valent toujours…', reponses: ['8,38 €', '10 €', 'Cela change chaque jour'], bonne: 0, suite: 'Ce prix est fixe : 1 000 XPF valent 8,38 €.' }),
    essai: { texte: 'Affichez la fiche des actions en XPF.', href: '#fiche/us' },
  },
};

/** Rang du point à trouver, dans la série affichée par le défi. */
export function cibleDuDefi(d: Defi, valeurs: readonly number[]): { suite: number[]; rang: number } {
  const suite = d.vue === 'baisses' ? baisses(valeurs) : [...valeurs];
  return { suite, rang: suite.indexOf(d.cible === 'haut' ? Math.max(...suite) : Math.min(...suite)) };
}
