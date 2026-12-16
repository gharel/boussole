// Quiz de profil (spec 014) : la réponse la plus prudente décide, sans points ni moyenne.
export const ID_PROFILS = ['prudent', 'equilibre', 'dynamique'] as const;
export type IdProfil = (typeof ID_PROFILS)[number];
/** « livret » : argent utile trop tôt pour être placé. */
export type Verdict = IdProfil | 'livret';

const ORDRE: readonly Verdict[] = ['livret', ...ID_PROFILS];

/** Le verdict, et le rang de la première question qui l’impose. */
export function verdict(reponses: readonly Verdict[]): { verdict: Verdict; cause: number } {
  const rangs = reponses.map((r) => ORDRE.indexOf(r));
  const cause = rangs.indexOf(Math.min(...rangs));
  return { verdict: reponses[cause] ?? 'prudent', cause };
}
