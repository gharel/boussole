// Hausse en vert, baisse en rouge (spec 011). Le signe ou les mots restent : la couleur ne dit jamais tout.
import type { ComponentChildren } from 'preact';
import { pourcent } from '../domaine/format.ts';

/** Colore un contenu selon le sens de `x` (gain ou perte, en fraction). Presque nul : sans couleur. */
export function Sens({ x, children }: { x: number | null | undefined; children: ComponentChildren }) {
  return <span class={!x || Math.abs(x) < 0.00005 ? undefined : x > 0 ? 'monte' : 'descend'}>{children}</span>;
}

/** Pourcentage avec son signe et sa couleur. Un arrondi à 0 % reste neutre. */
export function Variation({ x, d = 1 }: { x: number | null; d?: number }) {
  const t = pourcent(x, d);
  return <Sens x={/^[+−]/.test(t) ? x : 0}>{t}</Sens>;
}
