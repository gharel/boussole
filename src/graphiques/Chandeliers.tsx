import { Sens } from '../app/Sens';
import type { Bougie } from '../domaine/bougies.ts';
import { graduations } from '../domaine/echelle.ts';
import { pourcent, somme, sommeAxe } from '../domaine/format.ts';
import { Cadre, Graduations, MARGES } from './commun';

const DROITE = 8;

function DessinBougie({ x, largeur, b, y, neutre = false }: { x: number; largeur: number; b: Pick<Bougie, 'debut' | 'fin' | 'haut' | 'bas'>; y: (v: number) => number; neutre?: boolean }) {
  const couleur = neutre ? 'var(--muted-foreground)' : b.fin >= b.debut ? 'var(--hausse)' : 'var(--perte)';
  const haut = y(Math.max(b.debut, b.fin));
  return (
    <>
      <path d={`M${x} ${y(b.haut)}V${y(b.bas)}`} stroke={couleur} stroke-width={largeur > 14 ? 2 : 1.25} />
      <rect x={x - largeur / 2} y={haut} width={largeur} height={Math.max(1.5, Math.abs(y(b.debut) - y(b.fin)))} fill={couleur} />
    </>
  );
}

interface Props {
  titre: string;
  bougies: Bougie[];
  hauteur?: number;
  log?: boolean;
  format?: (v: number) => string;
  formatAxe?: (v: number) => string;
}

export function Chandeliers({ titre, bougies, hauteur = 280, log = false, format = (v) => somme(v), formatAxe = (v) => sommeAxe(v) }: Props) {
  const H = hauteur;
  const n = bougies.length;
  let mini = Math.min(...bougies.map((b) => b.bas));
  let maxi = Math.max(...bougies.map((b) => b.haut));
  if (!log) {
    const marge = (maxi - mini) * 0.06;
    mini = Math.max(0, mini - marge);
    maxi += marge;
  }
  const z = (v: number) => (log ? Math.log10(v) : v);
  const Y = (v: number) => MARGES.haut + ((z(maxi) - z(v)) * (H - MARGES.haut - MARGES.bas)) / (z(maxi) - z(mini) || 1);
  const pas = (W: number) => (W - MARGES.gauche - DROITE) / n;
  const X = (i: number, W: number) => MARGES.gauche + (i + 0.5) * pas(W);
  const sens = (b: Bougie) => `${b.fin >= b.debut ? 'Hausse' : 'Baisse'} ${pourcent(b.fin / b.debut - 1)}`;
  const quatre = (b: Bougie): [string, number][] => [
    ['Début', b.debut],
    ['Fin', b.fin],
    ['Plus haut', b.haut],
    ['Plus bas', b.bas],
  ];

  /** Une étiquette quand l’année (ou le mois) change, sans chevauchement. */
  const etiquettes = (W: number) => {
    const r: { x: number; texte: string }[] = [];
    let dernier = -99;
    bougies.forEach((b, i) => {
      const x = X(i, W);
      if (b.etiquette === bougies[i - 1]?.etiquette || x - dernier < 52 || x > W - 22) return;
      // Première période presque vide : l’étiquette suivante est plus utile.
      if (i === 0 && pas(W) < 52 && bougies[1]?.etiquette !== b.etiquette) return;
      r.push({ x, texte: b.etiquette });
      dernier = x;
    });
    return r;
  };

  return (
    <Cadre
      titre={titre}
      hauteur={H}
      points={n}
      rang={(x, W) => Math.floor((x - MARGES.gauche) / pas(W))}
      abscisse={X}
      texte={(i) => {
        const b = bougies[i];
        return b ? `${b.titre}, ${sens(b)}, ${quatre(b).map(([t, v]) => `${t} ${format(v)}`).join(', ')}` : '';
      }}
      bulle={(i) => {
        const b = bougies[i];
        if (!b) return null;
        return (
          <>
            <span class="att">{b.titre}</span>
            <div>
              <b>
                <Sens x={b.fin / b.debut - 1}>{sens(b)}</Sens>
              </b>
            </div>
            {quatre(b).map(([t, v]) => (
              <div key={t} class="deux-col">
                <span class="att">{t}</span>
                <b class="num">{format(v)}</b>
              </div>
            ))}
          </>
        );
      }}
      dessin={(W, lu) => (
        <>
          <Graduations valeurs={graduations(mini, maxi, log)} y={Y} droite={W - DROITE} format={formatAxe} />
          {etiquettes(W).map((e) => (
            <text key={e.x} x={e.x} y={H - 4} text-anchor="middle">
              {e.texte}
            </text>
          ))}
          {lu !== null && <rect x={MARGES.gauche + lu * pas(W)} y={MARGES.haut} width={pas(W)} height={H - MARGES.haut - MARGES.bas} fill="var(--foreground)" opacity="0.08" />}
          {bougies.map((b, i) => (
            <DessinBougie key={b.titre} x={X(i, W)} largeur={Math.max(2, Math.min(22, pas(W) * 0.66))} b={b} y={Y} />
          ))}
        </>
      )}
    />
  );
}

/** Schéma de la leçon : une seule bougie, avec ses repères. Étapes 1 à 4. */
export function SchemaBougie({ etape }: { etape: number }) {
  const b = etape === 3 ? { debut: 120, fin: 100, haut: 130, bas: 90 } : { debut: 100, fin: 120, haut: 130, bas: 90 };
  const complet = etape >= 4;
  const Y = (v: number) => 20 + (132 - v) * 4.6;
  const reperes: [string, number][] = [['Début', b.debut], ['Fin', b.fin]];
  if (complet) reperes.push(['Plus haut', b.haut], ['Plus bas', b.bas]);
  return (
    <div class="gr" role="img" aria-label={`Une bougie : ${reperes.map(([t, v]) => `${t.toLowerCase()} ${v} €`).join(', ')}`}>
      <svg viewBox="0 0 340 240" style={{ maxWidth: '420px' }} aria-hidden="true">
        <DessinBougie x={90} largeur={56} y={Y} neutre={etape === 1} b={complet ? b : { ...b, haut: Math.max(b.debut, b.fin), bas: Math.min(b.debut, b.fin) }} />
        {reperes.map(([t, v]) => (
          <g key={t}>
            <path d={`M132 ${Y(v)}H158`} stroke="var(--muted-foreground)" stroke-dasharray="3 3" />
            <text class="nom grand" x="166" y={Y(v) + 5}>
              {`${t} : ${v} €`}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
