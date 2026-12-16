// Infobulle : s’ouvre au survol, au clavier et au toucher ; se ferme avec Échap, au défilement ou en touchant ailleurs.
import type { ComponentChildren } from 'preact';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'preact/hooks';

const MARGE = 8;

export function Infobulle({ texte, children }: { texte: string; children: ComponentChildren }) {
  const id = useId();
  const [ouverte, setOuverte] = useState(false);
  const bouton = useRef<HTMLButtonElement>(null);
  const bulle = useRef<HTMLSpanElement>(null);

  // Position fixe : la liste coupe ce qui dépasse de ses bords.
  useLayoutEffect(() => {
    const b = bulle.current;
    const r = bouton.current?.getBoundingClientRect();
    if (!ouverte || !b || !r) return;
    const gauche = Math.min(r.left, document.documentElement.clientWidth - b.offsetWidth - MARGE);
    const dessus = r.top - b.offsetHeight - MARGE;
    b.style.left = `${Math.max(MARGE, gauche)}px`;
    b.style.top = `${dessus > MARGE ? dessus : r.bottom + MARGE}px`;
  }, [ouverte, texte]);

  useEffect(() => {
    if (!ouverte) return;
    const fermer = () => setOuverte(false);
    const ailleurs = (e: Event) => {
      if (!bouton.current?.contains(e.target as Node)) fermer();
    };
    const touche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fermer();
    };
    addEventListener('pointerdown', ailleurs);
    addEventListener('keydown', touche);
    addEventListener('scroll', fermer, { passive: true });
    addEventListener('resize', fermer);
    return () => {
      removeEventListener('pointerdown', ailleurs);
      removeEventListener('keydown', touche);
      removeEventListener('scroll', fermer);
      removeEventListener('resize', fermer);
    };
  }, [ouverte]);

  return (
    <span
      class="info"
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') setOuverte(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') setOuverte(false);
      }}
    >
      <button ref={bouton} type="button" class="info__bouton" aria-describedby={id} onClick={() => setOuverte(true)} onFocus={() => setOuverte(true)} onBlur={() => setOuverte(false)}>
        {children}
      </button>
      <span ref={bulle} id={id} role="tooltip" class={`info__bulle${ouverte ? ' ouverte' : ''}`}>
        {texte}
      </span>
    </span>
  );
}
