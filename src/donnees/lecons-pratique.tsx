// Niveau « Se lancer » (spec 008) : des repères pratiques, chacun avec sa source. Rien n’est conseillé.
// Pages officielles lues le 16 décembre 2026 ; relevé dans docs/SOURCES.md.
import { pourcent, somme } from '../domaine/format.ts';
import { departs } from '../domaine/mesures.ts';
import { Courbe } from '../graphiques/Courbe';
import type { Lecon } from './lecons';

const annees = (n: number, f: (i: number) => number) => Array.from({ length: n + 1 }, (_, i) => f(i));

export const PRATIQUE: Lecon[] = [
  {
    id: 'secours',
    niveau: 'pratique',
    titre: 'L’argent de secours',
    savoir: ['Une voiture tombe en panne. Un travail s’arrête.', 'Vous avez alors besoin d’argent tout de suite.', 'Cet argent doit être facile à reprendre.', 'On appelle cela l’épargne de précaution.', 'En bourse, il peut valoir moins le jour où vous en avez besoin.'],
    exemple: () => ['Vous dépensez 1 500 € par mois.', 'Un repère souvent cité : garder 3 à 6 mois de dépenses.', `Pour vous, cela fait entre ${somme(4500)} et ${somme(9000)}.`, 'Ce repère change selon votre famille et votre travail.'],
    retenir: ['L’argent de secours reste disponible.', 'On le met de côté avant de penser à la bourse.'],
    sources: [{ nom: 'Les clés de la banque : mettre de l’argent de côté', url: 'https://www.lesclesdelabanque.com/particulier/comment-mettre-argent-de-cote/' }],
    questions: [
      { texte: 'À quoi sert l’argent de secours ?', reponses: ['À payer un imprévu', 'À gagner le plus possible en bourse', 'À payer ses impôts chaque mois'], bonne: 0, explication: 'Il doit être là le jour où un problème arrive.' },
      { texte: 'Vous dépensez 1 000 € par mois. Combien font 3 mois de dépenses ?', reponses: ['300 €', '3 000 €', '30 000 €'], bonne: 1, explication: '3 fois 1 000 € font 3 000 €.' },
      { texte: 'Pourquoi ne pas mettre cet argent en actions ?', reponses: ['C’est interdit par la loi', 'Il peut baisser au mauvais moment', 'Les actions ne se vendent jamais'], bonne: 1, explication: 'Une baisse peut durer des années. Un imprévu n’attend pas.' },
    ],
  },
  {
    id: 'dettes',
    niveau: 'pratique',
    titre: 'Les dettes d’abord ?',
    savoir: ['Un crédit vous coûte des intérêts chaque année. Ce coût est connu d’avance.', 'Un placement peut rapporter. Ce gain n’est pas connu d’avance.', 'Comparez toujours les deux.', 'Rembourser plus tôt peut coûter des frais. Demandez-les à votre banque.'],
    exemple: () => ['Vous avez 100 €. Vous avez aussi un crédit de 100 €.', 'Le crédit vous coûte 8 € cette année.', 'Vous placez les 100 € : ils rapportent 4 €. Vous perdez 4 €.', 'Pour gagner, le placement doit rapporter plus de 8 €. Rien ne le garantit.', 'Cet exemple est inventé.'],
    graphique: {
      titre: 'Un crédit à 8 % et un placement à 4 %',
      lecture: 'courbe',
      legende: [
        { nom: 'Ce que vous devez', couleur: 'var(--btc)' },
        { nom: 'Ce que vous avez', couleur: 'var(--us)', tirets: true },
      ],
      dessin: () => (
        <Courbe
          titre="Un crédit à 8 % et un placement à 4 %"
          hauteur={230}
          lignes={[
            { nom: 'Ce que vous devez', valeurs: annees(10, (i) => 100 * 1.08 ** i), couleur: 'var(--btc)' },
            { nom: 'Ce que vous avez', valeurs: annees(10, (i) => 100 * 1.04 ** i), couleur: 'var(--us)', tirets: '6 4' },
          ]}
        />
      ),
    },
    retenir: ['Le coût d’un crédit est sûr. Le gain d’un placement ne l’est pas.', 'Des dettes trop lourdes : demandez vite de l’aide. Cette aide est gratuite.'],
    sources: [
      { nom: 'Banque de France : réduire ses dettes', url: 'https://www.mesquestionsdargent.fr/budget/comment-reduire-ses-dettes' },
      { nom: 'IEOM, dans le Pacifique : aide aux particuliers', url: 'https://www.ieom.fr/Particuliers' },
    ],
    questions: [
      { texte: 'Un crédit coûte 8 € par an. Un placement rapporte 4 €. Vous gardez les deux. Au total…', reponses: ['vous gagnez 4 €', 'vous perdez 4 €', 'vous ne gagnez ni ne perdez rien'], bonne: 1, explication: 'Vous recevez 4 €, mais vous payez 8 €.' },
      { texte: 'Lequel est connu d’avance ?', reponses: ['Le coût du crédit à taux fixe', 'Le gain d’une action dans un an', 'Le prix de l’or le mois prochain'], bonne: 0, explication: 'Le contrat écrit le coût du crédit. Personne ne connaît le prix d’une action dans un an.' },
      { texte: 'Vous n’arrivez plus à payer vos dettes. Que faites-vous ?', reponses: ['Je place en bourse pour me refaire', 'Je demande vite de l’aide', 'J’attends que cela passe tout seul'], bonne: 1, explication: 'La Banque de France et l’IEOM aident gratuitement.' },
    ],
  },
  {
    id: 'duree',
    niveau: 'pratique',
    titre: 'Pendant combien de temps ?',
    savoir: ['Demandez-vous d’abord : quand aurai-je besoin de cet argent ?', 'Les actions montent et baissent beaucoup.', 'Plus vous attendez, plus une baisse a le temps de s’effacer.', 'Pour les actions, l’AMF parle d’au moins 10 ans.', 'Même après 10 ans, une perte reste possible.'],
    exemple: (c) => {
      const v = c.fenetre('us', 20).valeurs;
      const part = (mois: number) => {
        const d = departs(v, mois);
        return d ? (d.perdants ? `${d.perdants} ${d.perdants > 1 ? 'départs' : 'départ'} sur ${d.nombre} ${d.perdants > 1 ? 'ont' : 'a'} perdu de l’argent.` : `aucun départ sur ${d.nombre} n’a perdu d’argent.`) : '';
      };
      const pire = departs(v, 12)?.pire ?? 0;
      return ['Voici les actions des États-Unis, pour tous les mois de départ depuis 20 ans.', `Gardées 1 an : ${part(12)} Le pire : ${pourcent(pire, 0)}.`, `Gardées 5 ans : ${part(60)}`, `Gardées 10 ans : ${part(120)}`, 'C’est une seule période de l’histoire. Ce n’est pas une promesse.'];
    },
    retenir: ['Besoin de l’argent bientôt : évitez de dépendre d’une baisse.', 'Le temps réduit le risque. Il ne le supprime pas.'],
    sources: [{ nom: 'AMF : fixer sa durée de placement', url: 'https://www.amf-france.org/fr/espace-epargnants/savoir-bien-investir/cadrer-son-projet/fixer-son-horizon-de-placement' }],
    questions: [
      { texte: 'Vous achetez une maison dans un an. Que risque votre argent en actions ?', reponses: ['De baisser juste avant l’achat', 'Rien, un an suffit pour effacer une baisse', 'D’être bloqué pendant dix ans'], bonne: 0, explication: 'Sur un an, une forte baisse est déjà arrivée.' },
      { texte: 'Quelle durée l’AMF cite-t-elle pour les actions ?', reponses: ['Au moins 6 mois', 'Au moins 2 ans', 'Au moins 10 ans'], bonne: 2, explication: 'L’AMF parle d’au moins 10 ans pour un placement en actions.' },
      { texte: 'Après 10 ans, êtes-vous sûr de gagner ?', reponses: ['Oui, c’est garanti par l’AMF', 'Non, une perte reste possible', 'Oui, si vous avez un ETF'], bonne: 1, explication: 'Le passé ne dit pas l’avenir.' },
    ],
  },
  {
    id: 'demander-frais',
    niveau: 'pratique',
    titre: 'Trouver les frais',
    savoir: ['Un placement n’est jamais gratuit.', 'Frais d’entrée : vous payez au début.', 'Frais de gestion : vous payez chaque année.', 'Frais de sortie : vous payez à la fin.', 'Pour un fonds ou un ETF, un document montre tous les frais. C’est le DIC.', 'DIC veut dire : document d’informations clés.'],
    exemple: () => ['Vous placez 100 € dans un fonds. Les frais d’entrée sont de 3 €.', 'Il reste 97 € à placer.', 'Les frais de gestion sont de 2 € par an pour 100 €.', 'Vous gardez le fonds 10 ans, et son prix ne bouge pas.', `À la fin, vous avez ${somme(97 * 0.98 ** 10)}.`, 'Cet exemple est inventé.'],
    graphique: {
      titre: '100 € quand le prix ne bouge pas',
      lecture: 'courbe',
      dessin: () => <Courbe titre="100 € quand le prix ne bouge pas" hauteur={220} lignes={[{ nom: 'Votre argent', valeurs: annees(10, (i) => (i ? 97 * 0.98 ** i : 100)), couleur: 'var(--us)' }]} />,
    },
    retenir: ['Demandez le DIC avant de signer. Il est gratuit.', 'Une action seule n’a pas de DIC. Demandez alors les frais du compte et de l’achat.'],
    sources: [
      { nom: 'AMF : les frais des placements', url: 'https://www.amf-france.org/fr/espace-epargnants/les-frais-des-placements-financiers-0' },
      { nom: 'AMF : le document d’informations clés', url: 'https://www.amf-france.org/fr/espace-epargnants/actualites-mises-en-garde/le-document-dinformations-cles-dic-est-desormais-generalise-tous-les-placements-collectifs' },
    ],
    questions: [
      { texte: 'Quels frais payez-vous chaque année ?', reponses: ['Les frais d’entrée', 'Les frais de gestion', 'Les frais de sortie'], bonne: 1, explication: 'L’entrée et la sortie se paient une fois. La gestion se paie tous les ans.' },
      { texte: 'Où lire tous les frais d’un ETF ?', reponses: ['Dans le DIC', 'Dans le journal du jour', 'Sur votre bulletin de salaire'], bonne: 0, explication: 'Le DIC montre les frais et la durée conseillée.' },
      { texte: 'Le prix ne bouge pas pendant 10 ans. Votre argent…', reponses: ['reste exactement le même', 'diminue à cause des frais', 'augmente grâce aux frais'], bonne: 1, explication: 'Les frais sont retirés même quand le prix ne monte pas.' },
    ],
  },
  {
    id: 'demander-banque',
    niveau: 'pratique',
    titre: 'Les questions à poser',
    savoir: ['Vous avez le droit de poser toutes vos questions.', 'Prenez des notes. Ne signez pas le jour même.', 'Une société doit avoir une autorisation pour proposer un placement.', 'Des escrocs copient le nom de vraies sociétés. Cherchez le numéro de téléphone vous-même.'],
    exemple: () => ['Combien vais-je payer, au début et chaque année ?', 'Puis-je perdre de l’argent ? Combien, dans le pire des cas ?', 'Puis-je reprendre mon argent quand je veux ?', 'Pendant combien de temps faut-il le garder ?', 'Pourquoi ce placement est-il fait pour moi ?', 'Pouvez-vous me donner le DIC ?'],
    titreExemple: 'Six questions à copier',
    retenir: ['Vous ne comprenez pas la réponse : ne signez pas.', 'Être absent d’une liste noire ne prouve pas que la société est autorisée.'],
    sources: [
      { nom: 'AMF : vérifier une autorisation', url: 'https://www.amf-france.org/fr/espace-epargnants/proteger-son-epargne/faire-les-verifications' },
      { nom: 'AMF : vérifier votre intermédiaire', url: 'https://www.amf-france.org/fr/quelles-sont-les-verifications-faire-concernant-votre-intermediaire-financier' },
    ],
    questions: [
      { texte: 'Vous ne comprenez pas la réponse du conseiller. Que faites-vous ?', reponses: ['Je signe, car il connaît son métier', 'Je ne signe pas', 'Je signe pour une petite somme'], bonne: 1, explication: 'Demandez une autre explication. Vous pouvez aussi partir.' },
      { texte: 'Une société n’est pas sur la liste noire. Est-elle autorisée ?', reponses: ['Oui, cela suffit pour le savoir', 'Pas forcément', 'Oui, si son site est joli'], bonne: 1, explication: 'La liste noire n’est pas complète. Cherchez aussi son autorisation.' },
      { texte: 'On vous appelle au nom d’une banque connue. Que faites-vous ?', reponses: ['Je raccroche et je cherche son numéro moi-même', 'Je donne mon numéro de compte pour vérifier', 'Je rappelle le numéro donné par cette personne au téléphone'], bonne: 0, explication: 'Un escroc peut utiliser le nom d’une vraie banque.' },
    ],
  },
  {
    id: 'caledonie',
    niveau: 'pratique',
    titre: 'Investir depuis la Nouvelle-Calédonie',
    savoir: ['Vous comptez en francs Pacifique. 1 000 XPF valent toujours 8,38 €.', 'Votre argent suit donc l’euro. Il bouge face au dollar.', 'La Nouvelle-Calédonie a ses propres impôts et son propre code des impôts.', 'La plupart de ces impôts sont gérés par la DSF, la Direction des services fiscaux.', 'Ce que vous lisez sur l’impôt en France ne s’applique donc pas toujours à vous.'],
    exemple: () => [
      'Le Livret A existe aussi en Nouvelle-Calédonie. Son taux est de 1,70 % depuis août 2026. Il n’y a pas d’impôt sur ses intérêts.',
      'Un autre dépôt rapporte 100 XPF d’intérêts. Le total des taxes est de 12 XPF. Des foyers modestes peuvent être exonérés.',
      'Une société calédonienne verse 100 XPF de dividende. Le total des taxes est de 20 XPF.',
      'Une société française verse 100 XPF de dividende. La France peut en garder jusqu’à 15.',
      'Vous vendez des actions avec un gain. Ce gain n’est pas taxé aujourd’hui. Un rapport officiel propose de le taxer.',
      'Le PEA est réservé aux personnes qui ont leur domicile fiscal en France.',
      'Votre domicile fiscal est en Nouvelle-Calédonie ? Vous ne pouvez donc sans doute pas en ouvrir. Demandez à la banque.',
      'Ces règles ont été lues le 16 décembre 2026. Elles peuvent changer.',
    ],
    titreExemple: 'Ce que disent les sources',
    retenir: ['Demandez à la banque : ce compte est-il ouvert aux Calédoniens ?', 'Demandez à la DSF : quels impôts vais-je payer ?', 'Ajoutez les frais de change et de virement à vos comptes.'],
    sources: [
      { nom: 'DSF : impôt sur les dividendes (IRVM)', url: 'https://dsf.gouv.nc/impots/limpot-sur-le-revenu-des-valeurs-mobilieres-irvm' },
      { nom: 'DSF : impôt sur les intérêts (IRCDC)', url: 'https://dsf.gouv.nc/impots/impot-sur-le-revenu-des-creances-depots-et-cautionnements-ircdc' },
      { nom: 'Inspection générale des finances : les impôts calédoniens (septembre 2026)', url: 'https://www.igf.gouv.fr/files/igf/files/contributed/Rapports%20de%20mission/2026/2026-E-047_Rapport-Caledonie.pdf' },
      { nom: 'Impôts français : qui peut ouvrir un PEA', url: 'https://bofip.impots.gouv.fr/bofip/1415-PGP.html' },
      { nom: 'Impôts français : accord avec la Nouvelle-Calédonie', url: 'https://bofip.impots.gouv.fr/bofip/1771-PGP.html' },
      { nom: 'Société Générale Calédonienne : le Livret A', url: 'https://societegenerale.nc/fr/particuliers/epargner/livrets-depargne/livret/' },
      { nom: 'IEOM : la banque centrale du franc Pacifique', url: 'https://www.ieom.fr/' },
    ],
    questions: [
      { texte: 'Qui gère la plupart des impôts en Nouvelle-Calédonie ?', reponses: ['L’AMF, à Paris', 'La DSF', 'La Banque centrale européenne'], bonne: 1, explication: 'La DSF est la Direction des services fiscaux de Nouvelle-Calédonie.' },
      { texte: 'L’euro vaut moins de dollars. Et le franc Pacifique ?', reponses: ['Il vaut aussi moins de dollars', 'Il vaut plus de dollars qu’avant', 'Il ne change pas face au dollar'], bonne: 0, explication: 'Le franc Pacifique suit toujours l’euro.' },
      { texte: 'Votre compte à terme rapporte 100 XPF d’intérêts. Combien vous reste-t-il ?', reponses: ['100 XPF', '88 XPF', '80 XPF'], bonne: 1, explication: 'Le total des taxes est de 12 XPF. Le Livret A, lui, échappe à cet impôt.' },
    ],
  },
];
