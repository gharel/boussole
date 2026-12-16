// Leçons en facile à lire et à comprendre (spec 004) : une idée par phrase, mots courants, sommes pour 100 €.
// Les sommes tirées des cours sont calculées ici, jamais recopiées. Un exemple inventé le dit.
import type { VNode } from 'preact';
import { rebaser, type Cours } from '../domaine/cours.ts';
import { duree, nombre, pourcent, somme } from '../domaine/format.ts';
import { baisses } from '../domaine/mesures.ts';
import type { Niveau } from '../domaine/sauvegarde.ts';
import { rejouer } from '../domaine/scenario.ts';
import type { CleSerie } from '../domaine/types.ts';
import { Courbe } from '../graphiques/Courbe';
import { PRATIQUE } from './lecons-pratique';
import type { Lecture } from './lire.ts';

export interface Question {
  texte: string;
  reponses: string[];
  bonne: number;
  explication: string;
}
export interface Lecon {
  id: string;
  niveau: Niveau;
  titre: string;
  savoir: string[];
  exemple: (c: Cours) => string[];
  graphique?: {
    titre: string;
    lecture: Lecture;
    /** Premier graphique, à comparer avec le second. */
    avant?: { titre: string; dessin: (c: Cours) => VNode };
    legende?: { nom: string; couleur: string; tirets?: boolean }[];
    /** Absent pour la leçon des chandeliers : l’écran construit la bougie par étapes. */
    dessin?: (c: Cours) => VNode;
  };
  /** Bouton qui change le taux d’un prêt. */
  reglage?: true;
  lien?: { nom: string; url: string };
  /** Remplace « Un exemple ». */
  titreExemple?: string;
  sources?: { nom: string; url: string }[];
  retenir: string[];
  questions: [Question, Question, Question];
}

export const NIVEAUX = [
  { id: 'debutant', nom: 'Débutant', pour: 'Vous n’avez jamais investi. Commencez ici.' },
  { id: 'intermediaire', nom: 'Intermédiaire', pour: 'Vous connaissez les actions et les obligations.' },
  { id: 'avance', nom: 'Avancé', pour: 'Vous voulez comparer et comprendre les détails.' },
  { id: 'pratique', nom: 'Se lancer', pour: 'Avant de placer de l’argent : ce qu’il faut vérifier et demander.' },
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

/** Courbe des baisses d’un placement, sur toute la période. */
const dessinBaisses = (titre: string, k: CleSerie, hauteur = 220) => (c: Cours) => {
  const f = c.fenetre(k, 20);
  return (
    <Courbe
      titre={titre}
      hauteur={hauteur}
      baisses
      dates={{ cours: c, x0: f.x0 }}
      lignes={[{ nom: 'Baisse', valeurs: baisses(f.valeurs), couleur: `var(--${k})` }]}
      format={(v) => pourcent(v)}
      formatAxe={(v) => pourcent(v, 0)}
    />
  );
};

/** 12 000 € en une fois, ou 100 € par mois pendant 120 mois, en actions des États-Unis, dès janvier 2007. */
function fois(c: Cours) {
  const base = { devise: 'eur', annee: 2007, mois: 0, frais: 0, parts: { us: 100 }, equilibre: false } as const;
  const suite = (somme: number, mensuel: number) => {
    const r = rejouer(c, { ...base, somme, mensuel });
    return 'refus' in r ? [] : r.valeurs.slice(0, 120);
  };
  return { x0: c.rang(2007, 0), unique: suite(12000, 0), mensuel: suite(100, 100) };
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
      q('Votre épargne gagne 1 €. Les prix montent de 3 €. Que se passe-t-il ?', ['Vous pouvez acheter plus', 'Vous pouvez acheter moins', 'Rien ne change pour vous'], 1, 'Votre somme grossit moins vite que les prix.'),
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
      q('Qu’est-ce qu’un dividende ?', ['De l’argent versé par l’entreprise', 'Une taxe payée à l’État chaque année', 'Le prix de l’action'], 0, 'L’entreprise partage une partie de son bénéfice.'),
      q('L’entreprise ferme et ne peut plus payer. Votre action…', ['garde son prix de départ', 'peut ne plus rien valoir', 'devient une obligation'], 1, 'Vous pouvez perdre tout l’argent placé dans cette action.'),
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
      q('Quel est le risque d’une obligation ?', ['Il n’y a aucun risque avec un prêt', 'L’emprunteur ne rembourse pas', 'Vous devez prêter encore plus'], 1, 'Un État ou une entreprise peut avoir de graves problèmes d’argent.'),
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
      q('Vous avez besoin de cet argent dans 3 mois. Que risque-t-il en actions ?', ['Rien, trois mois suffisent pour gagner', 'De valoir moins ce jour-là', 'De devenir une obligation'], 1, 'Une baisse peut durer des années. Trois mois peuvent être trop courts.'),
      q('Après une forte baisse, la valeur revient…', ['toujours, il suffit d’attendre un peu', 'parfois, ou jamais', 'toujours, car l’État rembourse'], 1, 'Personne ne peut promettre le retour.'),
      q('Deux placements ont le même gain. Que regardez-vous aussi ?', ['Leur nom', 'Leur pire baisse', 'Leur couleur sur le graphique'], 1, 'La pire baisse montre ce que vous auriez pu vivre.'),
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
      q('On vous promet de doubler votre argent sans risque. Que faites-vous ?', ['Je paie vite, avant la fin de l’offre', 'Je paie une petite somme pour essayer', 'Je ne paie pas et je vérifie'], 2, 'Même une petite somme est perdue. Vérifiez d’abord.'),
      q('Un conseiller demande votre mot de passe au téléphone. Que faites-vous ?', ['Je le donne, car il travaille à ma banque', 'Je refuse et je raccroche', 'Je donne seulement la moitié'], 1, 'Un vrai conseiller ne demande jamais votre mot de passe.'),
      q('On vous dit : « Payez ce soir, demain ce sera trop tard. » C’est…', ['une bonne raison de payer vite', 'un signe d’arnaque', 'une règle normale de la bourse'], 1, 'On vous presse pour vous empêcher de réfléchir.'),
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
      q('La ligne « Vous laissez les intérêts » monte de plus en plus vite. Pourquoi ?', ['Vous ajoutez de l’argent chaque mois', 'Les intérêts rapportent aussi', 'Les prix baissent'], 1, 'Votre somme de départ ne change pas. Ce sont les intérêts qui grossissent.'),
      q('Vous retirez les intérêts chaque année. Votre somme…', ['rapporte la même chose chaque année', 'rapporte de plus en plus chaque année', 'ne rapporte plus rien'], 0, 'Les intérêts retirés ne rapportent plus rien.'),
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
      q('La liste copiée perd la moitié de sa valeur. L’ETF…', ['ne bouge pas, car il est partagé', 'perd environ la moitié aussi', 'monte'], 1, 'L’ETF copie la liste, à la hausse comme à la baisse.'),
      q('Comment s’appelle la liste copiée par l’ETF ?', ['Un indice', 'Un dividende', 'Un coupon'], 0, 'Un indice est une liste qui résume un marché.'),
      q('Pourquoi acheter un panier et non une seule action ?', ['Pour être certain de ne jamais perdre', 'Pour ne pas tout miser sur une seule', 'Pour ne payer aucun frais'], 1, 'Une entreprise qui ferme fait moins mal. Mais tout le panier peut baisser.'),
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
      q('Comment gagnez-vous de l’argent avec l’or ?', ['En le gardant longtemps dans un coffre', 'En le revendant plus cher', 'En touchant ses intérêts'], 1, 'Sans revente plus chère, il n’y a pas de gain.'),
      q('Le prix de l’or peut-il baisser ?', ['Non, c’est un métal rare', 'Oui, pendant des années', 'Oui, mais jamais plus d’un mois'], 1, 'Être rare ne protège pas d’une baisse.'),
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
      q('Les taux montent. Vous gardez votre obligation jusqu’à la fin. On vous rend…', ['moins que la somme prêtée, car le prix a baissé', 'la somme prêtée, si l’emprunteur peut payer', 'plus que la somme prêtée'], 1, 'La baisse de prix compte seulement si vous vendez avant la fin.'),
      q('Qu’est-ce que le taux ?', ['Ce que rapporte un prêt chaque année', 'Le nombre d’années que dure un prêt', 'La somme totale que vous avez prêtée'], 0, 'Un taux de 3 % veut dire : 3 € par an pour 100 €.'),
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
      q('Vous partagez votre argent entre trois placements. Pouvez-vous perdre ?', ['Non, jamais, car les trois se compensent', 'Oui, mais souvent moins', 'Non, sauf si une banque ferme'], 1, 'Le risque est plus petit. Il existe toujours.'),
      q('Vous avez 5 actions de 5 banques. Votre argent est-il bien partagé ?', ['Oui, car il y a 5 actions différentes', 'Non, elles peuvent baisser ensemble', 'Oui, les banques sont toutes sûres'], 1, 'Des placements qui se ressemblent baissent souvent en même temps.'),
      q('Que veut dire diversifier ?', ['Partager son argent entre plusieurs placements', 'Changer de placement chaque jour de bourse', 'Garder tout son argent dans un seul placement'], 0, 'L’idée est de ne pas dépendre d’un seul placement.'),
    ],
  },

  {
    id: 'crypto',
    niveau: 'avance',
    titre: 'Les cryptomonnaies',
    savoir: ['Une cryptomonnaie est une monnaie numérique.', 'Le bitcoin est la plus connue.', 'Aucun État ne la garantit.', 'Elle ne verse pas d’intérêts.', 'Son prix peut beaucoup changer en une journée.', 'Vous perdez vos codes d’accès : vous pouvez perdre tout votre argent.'],
    exemple: (c) => {
      const x = creux(c, 'btc');
      return [`Vous placez 100 € en bitcoin en ${x.de}.`, `En ${x.a}, il vous reste ${x.reste}.`, 'D’autres très fortes baisses ont suivi.'];
    },
    graphique: { titre: 'Les baisses du bitcoin', lecture: 'baisses', dessin: dessinBaisses('Les baisses du bitcoin', 'btc', 240) },
    retenir: ['Les baisses sont très fortes et arrivent souvent.', 'Vous pouvez perdre tout votre argent.'],
    questions: [
      q('Qui garantit la valeur du bitcoin ?', ['La banque centrale', 'Personne', 'L’État'], 1, 'Son prix dépend seulement de ce que les acheteurs acceptent de payer.'),
      q('Vous perdez vos codes d’accès. Que se passe-t-il ?', ['La banque vous donne de nouveaux codes', 'Vous pouvez tout perdre', 'L’État vous rembourse'], 1, 'Personne ne peut retrouver vos codes à votre place.'),
      q('Le bitcoin a beaucoup monté dans le passé. Va-t-il encore monter ?', ['Oui', 'Non', 'On ne sait pas'], 2, 'Le passé ne dit pas l’avenir.'),
    ],
  },
  {
    id: 'change',
    niveau: 'avance',
    titre: 'L’euro et le dollar',
    savoir: ['Les actions des États-Unis se paient en dollars.', 'Vous comptez en euros. Il faut donc changer la monnaie.', 'Le prix du dollar change chaque jour.', 'Le dollar monte : votre placement vaut plus d’euros.', 'Le dollar baisse : votre placement vaut moins d’euros.', 'Le franc Pacifique suit l’euro : 1 000 XPF valent toujours 8,38 €.'],
    exemple: () => ['Votre action vaut 100 dollars. Son prix ne bouge pas.', 'Un euro vaut 1 dollar : vous avez 100 €.', 'Plus tard, un euro vaut 1,25 dollar : vous avez 80 €.', 'Vous perdez 20 € à cause de la monnaie.', 'Cet exemple est inventé.'],
    graphique: {
      titre: 'Le prix de 1 € en dollars',
      lecture: 'change',
      dessin: (c) => {
        const f = c.fenetre('fx', 20);
        const prix = (v: number) => `${nombre(v, 2)}\u00a0$`;
        return <Courbe titre="Le prix de 1 € en dollars" hauteur={230} dates={{ cours: c, x0: f.x0 }} lignes={[{ nom: '1 €', valeurs: f.valeurs, couleur: 'var(--foreground)' }]} format={prix} formatAxe={prix} />;
      },
    },
    retenir: ['Un placement en dollars a deux mouvements : son prix et la monnaie.', 'La monnaie peut ajouter un gain ou une perte.'],
    questions: [
      q('Le dollar baisse. Votre action en dollars ne bouge pas. En euros, vous avez…', ['moins', 'plus', 'pareil'], 0, 'Chaque dollar vaut moins d’euros.'),
      q('Votre action monte en dollars. Pouvez-vous perdre en euros ?', ['Non, c’est impossible si l’action monte', 'Oui, si le dollar baisse beaucoup', 'Non, la banque bloque le prix'], 1, 'La perte sur la monnaie peut être plus grande que le gain sur le prix.'),
      q('Vous comptez en francs Pacifique. Le dollar change-t-il la valeur de votre placement ?', ['Oui, comme pour l’euro', 'Non, car il ne bouge jamais', 'Non, seulement en euros'], 0, 'Le franc Pacifique suit l’euro. Il bouge donc de la même façon face au dollar.'),
    ],
  },
  {
    id: 'dividendes',
    niveau: 'avance',
    titre: 'Les dividendes',
    savoir: ['Une entreprise gagne de l’argent.', 'Elle peut en verser une partie à ceux qui ont des actions. C’est le dividende.', 'Vous pouvez dépenser cet argent.', 'Vous pouvez aussi racheter des actions avec. On dit : réinvestir.', 'Un graphique sans dividendes montre moins que le vrai gain.'],
    exemple: (c) => [`Vous placez 100 € en actions des États-Unis, en ${debut(c, 'us')}.`, `Sans les dividendes, vous avez ${fin(c, 'usp')} en ${dernier(c, 'usp')}.`, `Avec les dividendes réinvestis, vous avez ${fin(c, 'us')}.`],
    graphique: {
      titre: 'Ce que les dividendes ajoutent',
      lecture: 'courbe',
      legende: [
        { nom: 'Avec dividendes', couleur: 'var(--us)' },
        { nom: 'Sans dividendes', couleur: 'var(--btc)', tirets: true },
      ],
      dessin: (c) => {
        const f = cent(c, 'us');
        return (
          <Courbe
            titre="Ce que les dividendes ajoutent"
            hauteur={250}
            dates={{ cours: c, x0: f.x0 }}
            lignes={[
              { nom: 'Avec dividendes', valeurs: f.valeurs, couleur: 'var(--us)' },
              { nom: 'Sans dividendes', valeurs: cent(c, 'usp').valeurs, couleur: 'var(--btc)', tirets: '6 4' },
            ]}
          />
        );
      },
    },
    retenir: ['Demandez toujours : avec ou sans dividendes ?', 'Comparez des graphiques faits de la même façon.'],
    questions: [
      q('Un graphique ne compte pas les dividendes. Le vrai gain est…', ['plus petit', 'plus grand ou égal', 'impossible à connaître'], 1, 'Les dividendes s’ajoutent au prix.'),
      q('Que veut dire réinvestir ?', ['Racheter des actions avec les dividendes', 'Vendre ses actions pour dépenser l’argent', 'Placer de l’argent pour la première fois'], 0, 'Les nouvelles actions peuvent aussi verser des dividendes.'),
      q('Une entreprise verse-t-elle toujours un dividende ?', ['Oui, la loi l’oblige chaque année', 'Non, elle choisit', 'Oui, si son prix monte'], 1, 'Elle peut le baisser ou l’arrêter.'),
    ],
  },
  {
    id: 'frais',
    niveau: 'avance',
    titre: 'Les frais',
    savoir: ['Les frais sont l’argent que vous payez pour un placement.', 'Beaucoup de frais sont retirés chaque année.', 'Ils semblent petits.', 'Après 20 ans, ils peuvent coûter très cher.'],
    exemple: () => ['Vous placez 100 €. Le placement rapporte 5 € pour 100 € chaque année, avant les frais.', `Avec 30 centimes de frais par an pour 100 €, vous avez ${somme(100 * (1.05 * 0.997) ** 20)} après 20 ans.`, `Avec 2 € de frais par an pour 100 €, vous avez ${somme(100 * (1.05 * 0.98) ** 20)}.`, 'Cet exemple est inventé.'],
    graphique: {
      titre: 'Petits frais et gros frais',
      lecture: 'courbe',
      legende: [
        { nom: '30 centimes de frais', couleur: 'var(--us)' },
        { nom: '2 € de frais', couleur: 'var(--btc)', tirets: true },
      ],
      dessin: () => (
        <Courbe
          titre="Petits frais et gros frais"
          hauteur={240}
          lignes={[
            { nom: '30 centimes de frais', valeurs: annees(20, (i) => 100 * (1.05 * 0.997) ** i), couleur: 'var(--us)' },
            { nom: '2 € de frais', valeurs: annees(20, (i) => 100 * (1.05 * 0.98) ** i), couleur: 'var(--btc)', tirets: '6 4' },
          ]}
        />
      ),
    },
    retenir: ['Regardez les frais avant de choisir.', 'Vous payez les frais même quand le placement baisse.'],
    questions: [
      q('Votre placement baisse cette année. Payez-vous des frais ?', ['Oui', 'Non, jamais quand le prix baisse', 'Non, ils sont rendus'], 0, 'Les frais annuels sont retirés les bonnes et les mauvaises années.'),
      q('Deux ETF copient la même liste. L’un a plus de frais. Lequel garde le plus de votre argent ?', ['Celui qui a plus de frais', 'Celui qui a moins de frais', 'Les deux en gardent autant'], 1, 'La liste est la même. La différence vient surtout des frais.'),
      q('Pourquoi de petits frais comptent-ils après 20 ans ?', ['Ils sont retirés chaque année', 'Ils sont tous payés le dernier jour', 'Ils font monter le prix affiché'], 0, 'L’argent retiré ne rapporte plus rien les années suivantes.'),
    ],
  },
  {
    id: 'versements',
    niveau: 'avance',
    titre: 'Investir en une fois ou chaque mois',
    savoir: ['Vous pouvez placer toute votre somme le même jour.', 'Vous pouvez aussi placer un peu chaque mois.', 'Chaque mois, le prix est différent.', 'Vous évitez de tout acheter au plus haut.', 'Mais si le prix monte sans arrêt, vous gagnez moins.'],
    exemple: (c) => {
      const d = fois(c);
      return [
        'Vous avez 12 000 €. Vous choisissez les actions des États-Unis, en janvier 2007.',
        `En une fois : vous avez ${somme(d.unique.at(-1) ?? 0)} en ${c.date(d.x0 + d.unique.length - 1)}. Au pire moment, il restait ${somme(Math.min(...d.unique))}.`,
        `Avec 100 € par mois pendant 10 ans : vous avez ${somme(d.mensuel.at(-1) ?? 0)}.`,
        'Avec un autre départ, le résultat change. Essayez dans Rejouer.',
      ];
    },
    graphique: {
      titre: '12 000 € en une fois, ou 100 € par mois',
      lecture: 'courbe',
      legende: [
        { nom: 'En une fois', couleur: 'var(--us)' },
        { nom: 'Chaque mois', couleur: 'var(--btc)', tirets: true },
      ],
      dessin: (c) => {
        const d = fois(c);
        return (
          <Courbe
            titre="12 000 € en une fois, ou 100 € par mois"
            hauteur={250}
            dates={{ cours: c, x0: d.x0 }}
            lignes={[
              { nom: 'En une fois', valeurs: d.unique, couleur: 'var(--us)' },
              { nom: 'Chaque mois', valeurs: d.mensuel, couleur: 'var(--btc)', tirets: '6 4' },
            ]}
          />
        );
      },
    },
    retenir: ['En une fois : tout dépend plus du jour choisi.', 'Chaque mois : l’effet du jour choisi est plus petit.'],
    questions: [
      q('Pourquoi placer un peu chaque mois ?', ['Pour être certain de gagner à la fin', 'Pour ne pas dépendre d’un seul jour', 'Pour ne payer aucun frais'], 1, 'Vous achetez à des prix différents. Le gain n’est jamais sûr.'),
      q('Le prix monte sans arrêt. Quelle méthode gagne le plus ?', ['En une fois', 'Chaque mois', 'Les deux donnent la même somme'], 0, 'Tout votre argent profite de la hausse dès le premier jour.'),
      q('Le prix baisse juste après votre premier achat. Quelle méthode perd le moins ?', ['En une fois', 'Chaque mois', 'Les deux perdent autant'], 1, 'Une petite partie seulement de votre argent était placée.'),
    ],
  },
  {
    id: 'log',
    niveau: 'avance',
    titre: 'L’échelle logarithmique',
    savoir: ['Sur un graphique normal, chaque trait ajoute la même somme : 100, 200, 300.', 'Sur une échelle logarithmique, chaque étape multiplie : 1, 10, 100.', 'Elle aide à voir un placement qui a été multiplié de nombreuses fois.', 'Elle montre mieux les anciennes baisses.', 'Mais elle fait paraître les gains récents plus petits.'],
    exemple: () => ['Voici les mêmes actions, dessinées de deux façons.', 'En haut, la baisse de 2008 se voit à peine.', 'En bas, elle se voit bien.'],
    graphique: {
      titre: 'Échelle logarithmique',
      lecture: 'log',
      avant: { titre: 'Échelle normale', dessin: seule('Actions des États-Unis, échelle normale', 'us', 'Actions', 'var(--us)', 200) },
      dessin: (c) => {
        const f = cent(c, 'us');
        return <Courbe titre="Actions des États-Unis, échelle logarithmique" hauteur={200} log dates={{ cours: c, x0: f.x0 }} lignes={[{ nom: 'Actions', valeurs: f.valeurs, couleur: 'var(--us)' }]} />;
      },
    },
    retenir: ['Regardez les nombres à gauche avant de lire la ligne.', 'Une même hauteur veut dire : multiplié par le même nombre.'],
    questions: [
      q('Sur une échelle logarithmique, passer de 10 à 100 prend la même hauteur que…', ['passer de 100 à 190', 'passer de 100 à 1 000', 'passer de 1 000 à 1 090'], 1, 'Dans les deux cas, la somme est multipliée par 10.'),
      q('Pourquoi utiliser cette échelle ?', ['Pour mieux voir les anciennes baisses', 'Pour cacher les pertes des mauvaises années', 'Pour prévoir les prix'], 0, 'Les petites sommes du début prennent plus de place.'),
      q('Vous changez d’échelle. Votre gain change-t-il ?', ['Oui, il devient plus grand', 'Non', 'Oui, il devient plus petit'], 1, 'Seul le dessin change. Les sommes restent les mêmes.'),
    ],
  },
  ...PRATIQUE,
];
export const LECON = new Map(LECONS.map((l) => [l.id, l]));
