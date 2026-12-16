import type { ComponentChildren, RefObject } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';

/** Largeur réelle d’un bloc, suivie quand la fenêtre change. */
export function useLargeur(ref: RefObject<HTMLElement | null>): number {
  const [largeur, setLargeur] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mesurer = () => setLargeur(el.clientWidth);
    mesurer();
    const o = new ResizeObserver(mesurer);
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return largeur;
}

export const MARGES = { gauche: 58, haut: 10, bas: 24 };

interface PropsCadre {
  titre: string;
  hauteur: number;
  /** Nombre de points lisibles, et rang d’un point d’après l’abscisse du doigt ou de la souris. */
  points: number;
  rang: (x: number, largeur: number) => number;
  /** Abscisse du point lu, pour placer la bulle. */
  abscisse: (i: number, largeur: number) => number;
  texte: (i: number) => string;
  bulle: (i: number) => ComponentChildren;
  dessin: (largeur: number, lu: number | null) => ComponentChildren;
  /** Point lu au doigt, à la souris ou au clavier. */
  onLu?: ((i: number) => void) | undefined;
}

/** Cadre commun des graphiques : lecture au doigt, à la souris et au clavier, avec une bulle. */
export function Cadre({ titre, hauteur, points, rang, abscisse, texte, bulle, dessin, onLu }: PropsCadre) {
  const ref = useRef<HTMLDivElement>(null);
  const refBulle = useRef<HTMLDivElement>(null);
  const largeur = useLargeur(ref);
  const [lu, setLu] = useState<number | null>(null);
  const courant = lu === null ? null : Math.min(lu, points - 1);

  useLayoutEffect(() => {
    const b = refBulle.current;
    if (!b || courant === null) return;
    const x = abscisse(courant, largeur);
    const w = b.offsetWidth;
    b.style.left = `${Math.max(0, Math.min(largeur - w, x + (x > largeur / 2 ? -w - 14 : 14)))}px`;
  });

  const aller = (i: number) => {
    const j = Math.max(0, Math.min(points - 1, i));
    setLu(j);
    onLu?.(j);
  };
  const pointer = (e: PointerEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (r) aller(rang(e.clientX - r.left, largeur));
  };
  return (
    <div
      ref={ref}
      class="gr"
      style={{ minHeight: `${hauteur}px` }}
      role="slider"
      tabIndex={0}
      aria-label={`${titre} : flèches gauche et droite pour lire`}
      aria-valuemin={0}
      aria-valuemax={points - 1}
      aria-valuenow={courant ?? points - 1}
      aria-valuetext={texte(courant ?? points - 1)}
      onPointerDown={pointer}
      onPointerMove={pointer}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') setLu(null);
      }}
      onBlur={() => setLu(null)}
      onKeyDown={(e) => {
        const pas = { ArrowLeft: -1, ArrowRight: 1, PageUp: -12, PageDown: 12 }[e.key];
        if (pas) aller((courant ?? points - 1) + pas);
        else if (e.key === 'Home') aller(0);
        else if (e.key === 'End') aller(points - 1);
        else if (e.key === 'Escape') setLu(null);
        else return;
        e.preventDefault();
      }}
    >
      {largeur > 0 && (
        <svg viewBox={`0 0 ${largeur} ${hauteur}`} height={hauteur} aria-hidden="true">
          {dessin(largeur, courant)}
        </svg>
      )}
      {courant !== null && largeur > 0 && (
        <div class="bulle" ref={refBulle}>
          {bulle(courant)}
        </div>
      )}
    </div>
  );
}

export function Graduations({ valeurs, y, droite, format }: { valeurs: number[]; y: (v: number) => number; droite: number; format: (v: number) => string }) {
  return (
    <>
      {valeurs.map((v) => (
        <g key={v}>
          <path d={`M${MARGES.gauche} ${y(v)}H${droite}`} stroke="var(--border)" />
          <text x={MARGES.gauche - 8} y={y(v) + 4} text-anchor="end">
            {format(v)}
          </text>
        </g>
      ))}
    </>
  );
}

/** Échantillon d’une légende, avec les mêmes tirets que la courbe. */
export const Trait = ({ couleur, tirets }: { couleur: string; tirets?: string | boolean | undefined }) => (
  <svg class="trait" viewBox="0 0 24 4" aria-hidden="true">
    <path d="M0 2H24" stroke={couleur} stroke-width="3" stroke-dasharray={tirets === true ? '6 4' : tirets || undefined} />
  </svg>
);
