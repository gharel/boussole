import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import { Icone } from './icones';

interface Props {
  id: string;
  titre: string;
  surtitre?: string;
  /** Demande de fermeture (Échap, croix) : au parent de confirmer si besoin. */
  onFermer: () => void;
  children: ComponentChildren;
  pied?: ComponentChildren;
}

/** Fenêtre modale accessible (élément dialog natif), plein écran sur téléphone. Rend le focus à l’élément d’origine. */
export function Dialogue({ id, titre, surtitre, onFermer, children, pied }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const origine = document.activeElement as HTMLElement | null;
    const d = ref.current;
    d?.showModal();
    d?.querySelector<HTMLElement>('[autofocus], input, select, textarea')?.focus();
    return () => {
      d?.close();
      queueMicrotask(() => origine?.focus?.());
    };
  }, []);
  return (
    <dialog
      ref={ref}
      class="dialogue"
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        onFermer();
      }}
    >
      <div class="dialogue__forme">
        <div class="dialogue__entete">
          <div>
            {surtitre && <p class="surtitre">{surtitre}</p>}
            <h2 id={id}>{titre}</h2>
          </div>
          <button type="button" class="ui-btn ui-btn--ghost ui-btn--icon" aria-label="Fermer" onClick={onFermer}>
            <Icone nom="croix" />
          </button>
        </div>
        <div class="dialogue__corps">{children}</div>
        {pied && <div class="dialogue__pied">{pied}</div>}
      </div>
    </dialog>
  );
}

/** Confirmation simple (suppression, abandon). */
export function Confirmation({
  titre,
  texte,
  action,
  destructive = true,
  onOui,
  onNon,
}: {
  titre: string;
  texte: string;
  action: string;
  destructive?: boolean;
  onOui: () => void;
  onNon: () => void;
}) {
  return (
    <Dialogue
      id="titre-confirmation"
      titre={titre}
      onFermer={onNon}
      pied={
        <>
          <button type="button" class="ui-btn ui-btn--outline" onClick={onNon} autofocus>
            Annuler
          </button>
          <button type="button" class={`ui-btn${destructive ? ' ui-btn--destructive' : ''}`} onClick={onOui}>
            {action}
          </button>
        </>
      }
    >
      <p>{texte}</p>
    </Dialogue>
  );
}
