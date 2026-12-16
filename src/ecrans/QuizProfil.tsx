// Trouver son profil en quatre questions (spec 014). Les réponses ne sont pas gardées.
import { useRef, useState } from 'preact/hooks';
import { Icone, Pastille } from '../app/icones';
import { verdict, type IdProfil, type Verdict } from '../domaine/quiz-profil.ts';
import { PROFILS } from '../donnees/profils.ts';

interface Q {
  sujet: string;
  texte: string;
  reponses: { texte: string; vers: Verdict }[];
}

/** `reste` : ce qui restait de la somme au pire moment, pour chaque exemple de profil. */
const questions = (base: string, reste: Record<IdProfil, string>): Q[] => [
  {
    sujet: 'la durée',
    texte: 'Dans combien de temps aurez-vous besoin de cet argent ?',
    reponses: [
      { texte: 'Dans moins de 3 ans', vers: 'livret' },
      { texte: 'Dans 3 à 10 ans', vers: 'equilibre' },
      { texte: 'Dans plus de 10 ans', vers: 'dynamique' },
    ],
  },
  {
    sujet: 'la baisse supportée',
    texte: `Vous placez ${base}. Jusqu’où la valeur peut-elle descendre sans vous empêcher de dormir ?`,
    reponses: (['prudent', 'equilibre', 'dynamique'] as const).map((vers) => ({ texte: `Jusqu’à ${reste[vers]}`, vers })),
  },
  {
    sujet: 'votre réaction',
    texte: 'Vos placements baissent fortement. Que faites-vous ?',
    reponses: [
      { texte: 'Je vends tout', vers: 'prudent' },
      { texte: 'Je vends une partie', vers: 'equilibre' },
      { texte: 'J’attends', vers: 'dynamique' },
    ],
  },
  {
    sujet: 'l’effet d’une perte',
    texte: 'Vous perdez une grande partie de cet argent. Que se passe-t-il ?',
    reponses: [
      { texte: 'J’ai du mal à payer mes dépenses', vers: 'prudent' },
      { texte: 'Je dois repousser un projet', vers: 'equilibre' },
      { texte: 'Ma vie de tous les jours ne change pas', vers: 'dynamique' },
    ],
  },
];

export function QuizProfil({ base, reste, onProfil }: { base: string; reste: Record<IdProfil, string>; onProfil: (p: IdProfil) => void }) {
  const [rep, setRep] = useState<Verdict[] | null>(null);
  const bloc = useRef<HTMLDivElement>(null);
  const liste = questions(base, reste);
  const aller = (r: Verdict[] | null) => {
    setRep(r);
    // Le bouton touché disparaît : le focus revient au bloc, sans faire sauter la page.
    requestAnimationFrame(() => bloc.current?.focus({ preventScroll: true }));
  };
  const repondre = (v: Verdict) => {
    const r = [...(rep ?? []), v];
    aller(r);
    if (r.length === liste.length) {
      const fin = verdict(r).verdict;
      if (fin !== 'livret') onProfil(fin);
    }
  };
  const q = rep ? liste[rep.length] : undefined;
  const fin = rep && !q ? verdict(rep) : null;
  const profil = fin ? PROFILS.find((p) => p.id === fin.verdict) : undefined;
  return (
    <div class="quiz" ref={bloc} tabIndex={-1} role="group" aria-label="Quiz de profil">
      {!rep && (
        <button type="button" class="ui-btn auto" onClick={() => aller([])}>
          <Icone nom="question" />
          Trouver mon profil en {liste.length} questions
        </button>
      )}
      {rep && q && (
        <div class="rep">
          <div class="rang entre">
            <span class="att pt">
              Question {rep.length + 1} sur {liste.length}
            </span>
            <button type="button" class="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => aller(rep.length ? rep.slice(0, -1) : null)}>
              {rep.length ? 'Précédente' : 'Fermer'}
            </button>
          </div>
          <h3>{q.texte}</h3>
          <div class="reponses">
            {q.reponses.map((r) => (
              <button key={r.texte} type="button" class="choix" onClick={() => repondre(r.vers)}>
                {r.texte}
              </button>
            ))}
          </div>
        </div>
      )}
      {fin && (
        <div class="rep" role="status">
          <p class="fete">
            <Pastille nom={profil?.icone ?? 'tirelire'} />
            <b>{profil ? `Votre profil : ${profil.nom.toLowerCase()}` : 'Gardez cet argent sur un livret'}</b>
          </p>
          <p>
            {profil
              ? rep?.every((r) => r === fin.verdict)
                ? 'Vos quatre réponses vont dans le même sens.'
                : `Votre réponse la plus prudente décide. Ici : ${liste[fin.cause]?.sujet}.`
              : 'Vous en aurez besoin trop tôt. Une baisse n’aurait pas le temps de se rattraper. Les profils qui suivent valent pour un argent placé plus longtemps.'}
          </p>
          <p class="att pt">Un repère, pas le questionnaire d’un conseiller. Vos réponses ne sont pas gardées.</p>
          <button type="button" class="ui-btn ui-btn--outline auto" onClick={() => aller([])}>
            Recommencer
          </button>
        </div>
      )}
    </div>
  );
}
