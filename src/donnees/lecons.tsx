// Leçons en facile à lire et à comprendre (spec 004) : une idée par phrase, mots courants, sommes pour 100 €.
// Les sommes tirées des cours sont calculées ici, jamais recopiées. Un exemple inventé le dit.
import type { VNode } from 'preact';
import { rebaser, type Cours } from '../domaine/cours.ts';
import { duree, pourcent, somme } from '../domaine/format.ts';
import { baisses } from '../domaine/mesures.ts';
import type { CleSerie } from '../domaine/types.ts';
import { Courbe } from '../graphiques/Courbe';
import type { Lecture } from './lire.ts';

export interface Question {
  texte: string;
  reponses: string[];
  bonne: number;
  explication: string;
}
export interface Lecon {
  id: string;
  niveau: 'debutant' | 'intermediaire';
  titre: string;
  savoir: string[];
  exemple: (c: Cours) => string[];
  graphique?: {
    titre: string;
    lecture: Lecture;
    legende?: { nom: string; couleur: string; tirets?: boolean }[];
    /** Absent pour la leçon des chandeliers : l’écran construit la bougie par étapes. */
    dessin?: (c: Cours) => VNode;
  };
  /** Bouton qui change le taux d’un prêt. */
  reglage?: true;
  lien?: { nom: string; url: string };
  retenir: string[];
  questions: [Question, Question, Question];
}

export const NIVEAUX = [
  { id: 'debutant', nom: 'Débutant', pour: 'Vous n’avez jamais investi. Commencez ici.' },
  { id: 'intermediaire', nom: 'Intermédiaire', pour: 'Vous connaissez les actions et les obligations.' },
] as const;

const q = (texte: string, reponses: string[], bonne: number, explication: string): Question => ({ texte, reponses, bonne, explication });

/** 100 € placés il y a 20 ans. */
const cent = (c: Cours, k: CleSerie) => {
  const f = c.fenetre(k, 20);
  return { x0: f.x0, valeurs: rebaser(f.valeurs) };
};
const fin = (c: Cours, k: CleSerie) => somme(cent(c, k).valeurs.at(-1) ?? 0);
const debut = (c: Cours, k: CleSerie) => c.date(cent(c, k).x0);
const dernier = (c: Cours, k: CleSerie) => c.date(c.dernier(k));
const creux = (c: Cours, k: CleSerie) => {
  const f = c.fenetre(k, 20);
  const m = c.mesurer(f);
  return { reste: somme(100 * (1 + m.pireBaisse)), de: c.date(f.x0 + m.de), a: c.date(f.x0 + m.a), retour: m.retour };
};
const attente = (mois: number | null) => (mois === null ? 'Aujourd’hui, vous n’avez pas encore retrouvé vos 100 €.' : `Il faut attendre ${duree(mois)} pour retrouver vos 100 €.`);
const seule = (titre: string, k: CleSerie, nom: string, couleur: string, hauteur = 240) => (c: Cours) => {
  const f = cent(c, k);
  return <Courbe titre={titre} hauteur={hauteur} dates={{ cours: c, x0: f.x0 }} lignes={[{ nom, valeurs: f.valeurs, couleur }]} />;
};
const annees = (n: number, f: (i: number) => number) => Array.from({ length: n + 1 }, (_, i) => f(i));

/** 100 € au plus haut des actions, tout en actions ou partagés en trois, pendant 7 ans au plus. */
function partage(c: Cours) {
  const us = c.fenetre('us', 20);
  const m = c.mesurer(us);
  const depart = us.x0 + m.de;
  const suite = (k: CleSerie) =>
    rebaser(
      c
        .serie(k)
        .slice(depart, depart + 85)
        .filter((v) => v !== null),
    );
  const actions = suite('us');
  const or = suite('or');
  const ob = suite('ob');
  return { depart, bas: Math.min(84, m.a - m.de), actions, partage: actions.map((v, i) => (v + (or[i] ?? 0) + (ob[i] ?? 0)) / 3) };
}

export const LECONS: Lecon[] = [
  {
    id: 'inflation',
    niveau: 'debutant',
    titre: 'Pourquoi l’argent perd de la valeur',
    savoir: ['Les prix montent avec le temps.', 'On appelle cela l’inflation.', 'Vous gardez un billet de 100 €. Dans 20 ans, c’est toujours un billet de 100 €.', 'Mais ce billet achète moins de choses.'],
    exemple: (c) => [`En ${debut(c, 'prix')}, vos courses coûtent 100 €.`, `En ${dernier(c, 'prix')}, les mêmes courses coûtent environ ${fin(c, 'prix')}.`],
    graphique: { titre: 'Le prix des mêmes courses en France', lecture: 'courbe', dessin: seule('Le prix des mêmes courses en France', 'prix', 'Prix', 'var(--foreground)', 220) },
    retenir: ['L’inflation veut dire : les prix montent.', 'L’argent gardé chez soi perd de la valeur.'],
    questions: [
      q('Les prix montent. Votre billet de 100 € achète…', ['plus de choses', 'moins de choses', 'autant de choses'], 1, 'Le billet ne change pas, mais les choses coûtent plus cher.'),
      q('Que veut dire le mot inflation ?', ['Les prix montent', 'Les salaires montent', 'La bourse monte'], 0, 'L’inflation parle des prix de ce que vous achetez.'),
      q('Votre épargne gagne 1 €. Les prix montent de 3 €. Que se passe-t-il ?', ['Vous pouvez acheter plus', 'Vous pouvez acheter moins'], 1, 'Votre somme grossit moins vite que les prix.'),
    ],
  },
  {
    id: 'courbe',
    niveau: 'debutant',
    titre: 'Lire une courbe',
    savoir: ['Une courbe est une ligne.', 'Elle montre comment une somme change avec le temps.', 'Une courbe qui a monté peut descendre demain.', 'Elle montre le passé. Elle ne dit pas l’avenir.'],
    exemple: (c) => [`Vous placez 100 € en or en ${debut(c, 'or')}.`, `En ${dernier(c, 'or')}, votre or vaut ${fin(c, 'or')}.`, 'Entre les deux, la ligne est descendue plusieurs fois.'],
    graphique: { titre: '100 € placés en or', lecture: 'courbe', dessin: seule('100 € placés en or', 'or', 'Or', 'var(--or)') },
    retenir: ['De gauche à droite, le temps passe.', 'De bas en haut, la somme augmente.'],
    questions: [
      q('La ligne descend. Que se passe-t-il ?', ['Le placement perd de la valeur', 'Le temps recule', 'Le placement gagne de la valeur'], 0, 'En bas, la somme est plus petite.'),
      q('Où se trouve la date la plus récente ?', ['À gauche', 'À droite', 'En haut'], 1, 'Le temps va de gauche à droite.'),
      q('La ligne monte depuis 5 ans. Que va-t-elle faire demain ?', ['Monter', 'Descendre', 'On ne sait pas'], 2, 'La courbe montre le passé. Elle ne dit pas l’avenir.'),
    ],
  },
  {
    id: 'action',
    niveau: 'debutant',
    titre: 'Une action',
    savoir: [
      'Une action est un petit morceau d’une entreprise.',
      'Vous achetez une action : une petite partie de l’entreprise est à vous.',
      'L’entreprise va bien : l’action peut valoir plus cher.',
      'L’entreprise va mal : l’action peut valoir moins cher, ou plus rien.',
      'L’entreprise peut aussi vous verser de l’argent. On appelle cela un dividende.',
    ],
    exemple: (c) => {
      const x = creux(c, 'us');
      return [`Vous placez 100 € dans 500 grandes entreprises des États-Unis, en ${debut(c, 'us')}.`, `En ${dernier(c, 'us')}, vous avez ${fin(c, 'us')}.`, `Il y a eu de fortes baisses. Entre ${x.de} et ${x.a}, 100 € sont devenus ${x.reste}.`];
    },
    graphique: { titre: '100 € placés en actions des États-Unis', lecture: 'courbe', dessin: seule('100 € placés en actions des États-Unis', 'us', 'Actions', 'var(--us)') },
    retenir: ['Une action est un morceau d’entreprise.', 'Elle peut monter. Elle peut aussi baisser beaucoup.'],
    questions: [
      q('Vous achetez une action. Vous avez…', ['prêté de l’argent à l’entreprise', 'un petit morceau de l’entreprise', 'un gain garanti'], 1, 'Vous possédez une petite partie de l’entreprise. Rien n’est garanti.'),
      q('Qu’est-ce qu’un dividende ?', ['De l’argent versé par l’entreprise', 'Une taxe', 'Le prix de l’action'], 0, 'L’entreprise partage une partie de son bénéfice.'),
      q('L’entreprise ferme et ne peut plus payer. Votre action…', ['garde son prix', 'peut ne plus rien valoir'], 1, 'Vous pouvez perdre tout l’argent placé dans cette action.'),
    ],
  },
  {
    id: 'obligation',
    niveau: 'debutant',
    titre: 'Une obligation',
    savoir: ['Une obligation est un prêt.', 'Vous prêtez de l’argent à un État ou à une entreprise.', 'Chaque année, on vous verse un peu d’argent. Ce sont les intérêts.', 'À la fin, on vous rend la somme prêtée.', 'Le risque : celui qui emprunte ne peut pas rembourser.'],
    exemple: () => ['Vous prêtez 100 € pendant 10 ans.', 'Vous recevez 3 € chaque année.', 'Après 10 ans, vous avez reçu 30 €. On vous rend aussi vos 100 €.', 'Cet exemple est inventé.'],
    graphique: {
      titre: 'L’argent reçu pendant 10 ans',
      lecture: 'courbe',
      dessin: () => <Courbe titre="L’argent reçu pendant 10 ans" hauteur={220} lignes={[{ nom: 'Argent reçu', valeurs: annees(10, (i) => 3 * i + (i === 10 ? 100 : 0)), couleur: 'var(--ob)' }]} />,
    },
    retenir: ['Une action : vous possédez un morceau.', 'Une obligation : vous prêtez.'],
    questions: [
      q('Une obligation, c’est…', ['un prêt', 'un morceau d’entreprise', 'une pièce d’or'], 0, 'Vous prêtez votre argent, puis on vous le rend.'),
      q('Que recevez-vous chaque année ?', ['Des intérêts', 'Toute la somme prêtée', 'Rien'], 0, 'Les intérêts sont le prix payé pour votre prêt.'),
      q('Quel est le risque d’une obligation ?', ['Il n’y en a pas', 'Celui qui emprunte ne rembourse pas'], 1, 'Un État ou une entreprise peut avoir de graves problèmes d’argent.'),
    ],
  },
  {
    id: 'risque',
    niveau: 'debutant',
    titre: 'Le risque',
    savoir: ['Le risque, c’est de perdre de l’argent.', 'Un placement peut beaucoup monter. Il peut aussi beaucoup baisser.', 'Après une baisse, il faut parfois attendre des années.', 'Parfois, la valeur ne revient jamais.', 'Gardez de côté l’argent dont vous avez besoin bientôt.'],
    exemple: (c) => {
      const x = creux(c, 'us');
      return [`Vous placez 100 € en actions des États-Unis en ${x.de}.`, `En ${x.a}, il vous reste ${x.reste}.`, attente(x.retour)];
    },
    graphique: {
      titre: 'Les baisses des actions des États-Unis',
      lecture: 'baisses',
      dessin: (c) => {
        const f = c.fenetre('us', 20);
        return (
          <Courbe
            titre="Les baisses des actions des États-Unis"
            hauteur={220}
            baisses
            dates={{ cours: c, x0: f.x0 }}
            lignes={[{ nom: 'Baisse', valeurs: baisses(f.valeurs), couleur: 'var(--us)' }]}
            format={(v) => pourcent(v)}
            formatAxe={(v) => pourcent(v, 0)}
          />
        );
      },
    },
    retenir: ['Un gain possible va souvent avec un risque.', 'Regardez toujours la pire baisse.'],
    questions: [
      q('Vous avez besoin de cet argent dans 3 mois. Que risque-t-il en actions ?', ['Rien', 'De valoir moins le jour où vous en avez besoin'], 1, 'Une baisse peut durer des années. Trois mois peuvent être trop courts.'),
      q('Après une forte baisse, la valeur revient…', ['toujours', 'parfois, après des années, ou jamais'], 1, 'Personne ne peut promettre le retour.'),
      q('Deux placements ont le même gain. Que regardez-vous aussi ?', ['Leur nom', 'Leur pire baisse'], 1, 'La pire baisse montre ce que vous auriez pu vivre.'),
    ],
  },
  {
    id: 'arnaque',
    niveau: 'debutant',
    titre: 'Reconnaître une arnaque',
    savoir: ['Une arnaque, c’est un mensonge pour prendre votre argent.', 'On vous promet un gros gain sans risque : c’est faux.', 'On vous presse de payer vite : arrêtez.', 'On vous demande un code ou un mot de passe : refusez.', 'Parlez-en à une personne de confiance avant de payer.'],
    exemple: () => ['Un message dit : « Placez 250 €. Gagnez 1 000 € en une semaine, c’est garanti. »', 'Ne répondez pas. Ne payez pas.', 'Cherchez le nom de la société sur le site de l’AMF. L’AMF surveille la bourse en France.'],
    lien: { nom: 'Ouvrir le site de l’AMF', url: 'https://www.amf-france.org/fr/espace-epargnants' },
    retenir: ['Un gros gain sans risque n’existe pas.', 'Prenez toujours le temps de vérifier.'],
    questions: [
      q('On vous promet de doubler votre argent sans risque. Que faites-vous ?', ['Je paie vite', 'Je paie une petite somme', 'Je ne paie pas et je vérifie'], 2, 'Même une petite somme est perdue. Vérifiez d’abord.'),
      q('Un conseiller demande votre mot de passe au téléphone. Que faites-vous ?', ['Je le donne', 'Je refuse et je raccroche'], 1, 'Un vrai conseiller ne demande jamais votre mot de passe.'),
      q('On vous dit : « Payez ce soir, demain ce sera trop tard. » C’est…', ['une bonne raison de payer', 'un signe d’arnaque'], 1, 'On vous presse pour vous empêcher de réfléchir.'),
    ],
  },

  {
    id: 'bougies',
    niveau: 'intermediaire',
    titre: 'Lire un graphique en chandeliers',
    savoir: ['Une courbe montre un seul prix à la fois.', 'Un chandelier montre 4 prix : le début, la fin, le plus haut et le plus bas.', 'Il ressemble à une bougie. On dit aussi : une bougie.', 'Une bougie résume une période. Par exemple : une semaine ou un an.'],
    exemple: () => ['Au début du mois, une action vaut 100 €.', 'Pendant le mois, elle descend à 90 €, puis elle monte à 130 €.', 'À la fin du mois, elle vaut 120 €.', 'Une seule bougie montre tout cela. Construisez-la avec les boutons.'],
    graphique: { titre: 'Construire une bougie', lecture: 'chandeliers' },
    retenir: ['Vert : la fin est plus haute que le début.', 'Rouge : la fin est plus basse que le début.', 'Trait fin : le plus haut et le plus bas.'],
    questions: [
      q('Une bougie est rouge. Que s’est-il passé ?', ['Le prix a monté', 'Le prix a baissé', 'Le prix n’a pas bougé'], 1, 'La fin est plus basse que le début.'),
      q('Que montre le haut du trait fin ?', ['Le prix le plus haut', 'Le prix de la fin', 'Le prix du début'], 0, 'Le trait fin va du prix le plus bas au prix le plus haut.'),
      q('Cinq bougies vertes se suivent. La prochaine sera…', ['verte', 'rouge', 'on ne sait pas'], 2, 'Les bougies montrent le passé. Elles ne disent pas ce qui va arriver.'),
    ],
  },
  {
    id: 'composes',
    niveau: 'intermediaire',
    titre: 'Les intérêts des intérêts',
    savoir: ['Vous placez de l’argent. Il rapporte des intérêts.', 'Vous laissez ces intérêts sur le placement.', 'L’année suivante, les intérêts rapportent eux aussi.', 'On appelle cela les intérêts composés.', 'Plus le temps passe, plus l’effet est grand.'],
    exemple: () => ['Vous placez 100 €. Le placement rapporte 5 € pour 100 € chaque année.', 'Après 1 an, vous avez 105 €.', `Après 20 ans, vous avez ${somme(100 * 1.05 ** 20)}, et non 200 €.`, 'Cet exemple est inventé : un vrai placement change chaque année.'],
    graphique: {
      titre: '100 € pendant 20 ans',
      lecture: 'courbe',
      legende: [
        { nom: 'Vous laissez les intérêts', couleur: 'var(--us)' },
        { nom: 'Vous retirez les intérêts', couleur: 'var(--btc)', tirets: true },
      ],
      dessin: () => (
        <Courbe
          titre="100 € pendant 20 ans"
          hauteur={250}
          lignes={[
            { nom: 'Intérêts laissés', valeurs: annees(20, (i) => 100 * 1.05 ** i), couleur: 'var(--us)' },
            { nom: 'Intérêts retirés', valeurs: annees(20, (i) => 100 + 5 * i), couleur: 'var(--btc)', tirets: '6 4' },
          ]}
        />
      ),
    },
    retenir: ['Les intérêts rapportent aussi des intérêts.', 'Le temps compte beaucoup.'],
    questions: [
      q('La ligne « Vous laissez les intérêts » monte de plus en plus vite. Pourquoi ?', ['Vous ajoutez de l’argent', 'Les intérêts rapportent aussi', 'Les prix baissent'], 1, 'Votre somme de départ ne change pas. Ce sont les intérêts qui grossissent.'),
      q('Vous retirez les intérêts chaque année. Votre somme…', ['rapporte la même chose chaque année', 'rapporte de plus en plus'], 0, 'Les intérêts retirés ne rapportent plus rien.'),
      q('Qu’est-ce qui renforce le plus cet effet ?', ['Le temps', 'La couleur du graphique', 'Le jour de la semaine'], 0, 'Chaque année, il y a un peu plus d’intérêts qui rapportent.'),
    ],
  },
  {
    id: 'etf',
    niveau: 'intermediaire',
    titre: 'Un ETF',
    savoir: ['Un ETF est un panier.', 'Dans ce panier, il y a beaucoup d’actions ou d’obligations.', 'Vous achetez une part du panier en une seule fois.', 'Le panier copie une liste. Cette liste s’appelle un indice.', 'Si la liste baisse, l’ETF baisse aussi.', 'L’ETF prend des frais chaque année.'],
    exemple: () => ['Un ETF copie la liste des 500 grandes entreprises des États-Unis.', 'Vous achetez une part. Vous avez un tout petit morceau de chacune.', 'La courbe montre un ETF imaginaire, avec 30 centimes de frais par an pour 100 €.'],
    graphique: {
      titre: '100 € dans un ETF imaginaire',
      lecture: 'courbe',
      dessin: (c) => {
        const f = cent(c, 'us');
        return <Courbe titre="100 € dans un ETF imaginaire" hauteur={240} dates={{ cours: c, x0: f.x0 }} lignes={[{ nom: 'ETF imaginaire', valeurs: f.valeurs.map((v, i) => v * 0.997 ** (i / 12)), couleur: 'var(--us)' }]} />;
      },
    },
    retenir: ['Un ETF est un panier qui copie une liste.', 'Beaucoup d’entreprises ne veut pas dire sans risque.'],
    questions: [
      q('La liste copiée perd la moitié de sa valeur. L’ETF…', ['ne bouge pas', 'perd environ la moitié aussi', 'monte'], 1, 'L’ETF copie la liste, à la hausse comme à la baisse.'),
      q('Comment s’appelle la liste copiée par l’ETF ?', ['Un indice', 'Un dividende', 'Un coupon'], 0, 'Un indice est une liste qui résume un marché.'),
      q('Pourquoi acheter un panier et non une seule action ?', ['Pour ne jamais perdre', 'Pour ne pas dépendre d’une seule entreprise'], 1, 'Une entreprise qui ferme fait moins mal. Mais tout le panier peut baisser.'),
    ],
  },
  {
    id: 'or',
    niveau: 'intermediaire',
    titre: 'L’or',
    savoir: ['L’or est un métal rare.', 'Son prix change chaque jour.', 'L’or ne verse pas d’intérêts. Il ne verse pas de dividendes.', 'Vous gagnez seulement si vous le revendez plus cher.'],
    exemple: (c) => {
      const x = creux(c, 'or');
      return [`Vous achetez pour 100 € d’or en ${x.de}.`, `En ${x.a}, votre or vaut ${x.reste}.`, attente(x.retour)];
    },
    graphique: { titre: '100 € placés en or', lecture: 'courbe', dessin: seule('100 € placés en or', 'or', 'Or', 'var(--or)') },
    retenir: ['L’or ne verse rien.', 'L’or peut baisser pendant des années.'],
    questions: [
      q('Combien l’or vous verse-t-il chaque année ?', ['Rien', '3 € pour 100 €', 'Cela dépend de l’année'], 0, 'L’or ne verse rien. Seul son prix change.'),
      q('Comment gagnez-vous de l’argent avec l’or ?', ['En le gardant dans un coffre', 'En le revendant plus cher'], 1, 'Sans revente plus chère, il n’y a pas de gain.'),
      q('Le prix de l’or peut-il baisser ?', ['Non, c’est un métal rare', 'Oui, parfois pendant des années'], 1, 'Être rare ne protège pas d’une baisse.'),
    ],
  },
  {
    id: 'taux',
    niveau: 'intermediaire',
    titre: 'Pourquoi une obligation baisse quand les taux montent',
    savoir: ['Le taux, c’est ce que rapporte un prêt chaque année.', 'Vous avez prêté 100 €. Vous recevez 3 € par an.', 'Demain, les nouveaux prêts rapportent 5 € par an.', 'Personne ne veut payer 100 € votre prêt à 3 €.', 'Pour le vendre, vous devez baisser son prix.'],
    exemple: () => ['Votre prêt dure encore 10 ans.', 'Bougez le bouton. Regardez le prix de votre prêt.'],
    reglage: true,
    graphique: { titre: '100 € placés en obligations de l’État français', lecture: 'courbe', dessin: seule('100 € placés en obligations de l’État français', 'ob', 'Obligation', 'var(--ob)', 220) },
    retenir: ['Les taux montent : le prix des anciennes obligations baisse.', 'Les taux baissent : leur prix monte.'],
    questions: [
      q('Les nouveaux prêts rapportent 2 € au lieu de 3 €. Le prix de votre prêt à 3 €…', ['monte', 'baisse', 'ne change pas'], 0, 'Votre prêt rapporte plus que les nouveaux. Il vaut donc plus cher.'),
      q('Les taux montent. Vous gardez votre obligation jusqu’à la fin. On vous rend…', ['moins que la somme prêtée', 'la somme prêtée, si l’emprunteur peut payer'], 1, 'La baisse de prix compte seulement si vous vendez avant la fin.'),
      q('Qu’est-ce que le taux ?', ['Ce que rapporte un prêt chaque année', 'La durée du prêt'], 0, 'Un taux de 3 % veut dire : 3 € par an pour 100 €.'),
    ],
  },
  {
    id: 'diversifier',
    niveau: 'intermediaire',
    titre: 'Ne pas tout mettre au même endroit',
    savoir: ['Vous mettez tout votre argent dans un seul placement.', 'Il baisse : tout votre argent baisse.', 'Vous partagez votre argent entre plusieurs placements.', 'L’un baisse : les autres peuvent tenir.', 'On appelle cela diversifier.', 'Tout peut quand même baisser en même temps.'],
    exemple: (c) => {
      const p = partage(c);
      const quand = c.date(p.depart + p.bas);
      return [
        `Vous placez 100 € en actions en ${c.date(p.depart)}. En ${quand}, il reste ${somme(p.actions[p.bas] ?? 0)}.`,
        `Vous partagez ces 100 € en trois : actions, or et obligations. En ${quand}, vous avez ${somme(p.partage[p.bas] ?? 0)}.`,
        'Cet exemple montre une seule période. Le partage ne protège pas toujours.',
      ];
    },
    graphique: {
      titre: '100 € en actions, ou partagés en trois',
      lecture: 'courbe',
      legende: [
        { nom: 'Tout en actions', couleur: 'var(--us)' },
        { nom: 'Partagés en trois', couleur: 'var(--foreground)', tirets: true },
      ],
      dessin: (c) => {
        const p = partage(c);
        return (
          <Courbe
            titre="100 € en actions, ou partagés en trois"
            hauteur={260}
            dates={{ cours: c, x0: p.depart }}
            lignes={[
              { nom: 'Tout en actions', valeurs: p.actions, couleur: 'var(--us)' },
              { nom: 'Partagés en trois', valeurs: p.partage, couleur: 'var(--foreground)', tirets: '6 4' },
            ]}
          />
        );
      },
    },
    retenir: ['Partager réduit le risque.', 'Partager ne supprime pas le risque.'],
    questions: [
      q('Vous partagez votre argent entre trois placements. Pouvez-vous perdre ?', ['Non, jamais', 'Oui, mais un seul échec fait moins mal'], 1, 'Le risque est plus petit. Il existe toujours.'),
      q('Vous avez 5 actions de 5 banques. Votre argent est-il bien partagé ?', ['Oui, il y a 5 actions', 'Non, elles peuvent baisser ensemble'], 1, 'Des placements qui se ressemblent baissent souvent en même temps.'),
      q('Que veut dire diversifier ?', ['Partager son argent entre plusieurs placements', 'Changer de placement chaque jour'], 0, 'L’idée est de ne pas dépendre d’un seul placement.'),
    ],
  },
];
export const LECON = new Map(LECONS.map((l) => [l.id, l]));
