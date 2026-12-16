// Mots du lexique à toucher dans une phrase : la définition s’ouvre sans quitter l’écran (spec 008).
import { useState } from 'preact/hooks';
import type { Morceau } from '../domaine/mots.ts';
import { LEXIQUE } from '../donnees/lexique.ts';
import { Dialogue } from './Dialogue';

export const MOTS = LEXIQUE.map((l) => l[0]);
const SENS = new Map(LEXIQUE);

/** Une phrase coupée par `reperer`. */
export function Phrase({ morceaux }: { morceaux: readonly Morceau[] }) {
  const [ouvert, setOuvert] = useState<string | null>(null);
  return (
    <>
      {morceaux.map((m, i) =>
        typeof m === 'string' ? (
          m
        ) : (
          // Un lien, et non un bouton : il reste collé à l’apostrophe et au point qui l’entourent.
          <a
            key={i}
            class="mot"
            role="button"
            aria-haspopup="dialog"
            href="#lexique"
            onClick={(e) => {
              e.preventDefault();
              setOuvert(m.mot);
            }}
            onKeyDown={(e) => {
              if (e.key !== ' ') return;
              e.preventDefault();
              setOuvert(m.mot);
            }}
          >
            {m.ecrit}
          </a>
        ),
      )}
      {ouvert && (
        <Dialogue
          id="titre-mot"
          titre={ouvert}
          onFermer={() => setOuvert(null)}
          pied={
            <a class="ui-btn ui-btn--outline" href="#lexique">
              Ouvrir le lexique
            </a>
          }
        >
          <p>{SENS.get(ouvert)}</p>
        </Dialogue>
      )}
    </>
  );
}
