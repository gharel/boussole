import { useState } from 'preact/hooks';
import type { Cours } from '../domaine/cours.ts';
import { graduations } from '../domaine/echelle.ts';
import { somme, sommeAxe } from '../domaine/format.ts';
import { Cadre, Graduations, MARGES, Trait } from './commun';

export interface Ligne {
  nom: string;
  valeurs: readonly number[];
  couleur: string;
  tirets?: string | undefined;
}

interface Props {
  titre: string;
  lignes: Ligne[];
  /** Dates : cours et rang du premier mois. Sans elles, un point vaut un an (« An 5 »). */
  dates?: { cours: Cours; x0: number };
  /** Sans dates, un point vaut un mois : période cachée d’« À l’aveugle ». */
  enMois?: boolean;
  hauteur?: number;
  log?: boolean;
  /** Le haut est à zéro : vue des baisses. */
  baisses?: boolean;
  format?: (v: number) => string;
  formatAxe?: (v: number) => string;
  reperes?: { rang: number; numero: number }[];
}

const etroit = () => matchMedia('(max-width: 499px)').matches;

export function Courbe({ titre, lignes, dates, enMois = false, hauteur, log = false, baisses = false, format = (v) => somme(v), formatAxe = (v) => sommeAxe(v), reperes = [] }: Props) {
  const [petit] = useState(etroit);
  const H = hauteur ?? (petit ? 240 : 320);
  const n = lignes[0]?.valeurs.length ?? 0;
  const tout = lignes.flatMap((l) => l.valeurs);
  const maxi = baisses ? 0 : Math.max(...tout);
  const mini = baisses || log ? Math.min(...tout) : Math.min(0, ...tout);
  const z = (v: number) => (log ? Math.log10(v) : v);
  const droite = (W: number) => (lignes.length > 1 && W > 600 ? 170 : 8);
  const X = (i: number, W: number) => MARGES.gauche + (i * (W - MARGES.gauche - droite(W))) / Math.max(1, n - 1);
  const Y = (v: number) => MARGES.haut + ((z(maxi) - z(v)) * (H - MARGES.haut - MARGES.bas)) / (z(maxi) - z(mini) || 1);
  const quand = (i: number) => (dates ? dates.cours.date(dates.x0 + i) : i === 0 ? 'Au début' : enMois ? `Mois ${i}` : `Après ${i} ${i > 1 ? 'ans' : 'an'}`);

  const axeTemps = (W: number) => {
    if (enMois) {
      return Array.from({ length: n }, (_, i) => i)
        .filter((i) => i % (n > 36 && W < 500 ? 12 : n > 24 ? 6 : 3) === 0)
        .map((i) => ({ x: X(i, W), texte: i ? String(i) : 'Mois 0', ancre: i === n - 1 ? 'end' : 'middle' }));
    }
    if (!dates) {
      return Array.from({ length: n }, (_, i) => i)
        .filter((i) => i % (n > 12 ? 5 : 2) === 0)
        .map((i) => ({ x: X(i, W), texte: i ? `An ${i}` : 'Début', ancre: i === n - 1 ? 'end' : 'middle' }));
    }
    const { cours, x0 } = dates;
    const pas = Math.max(1, Math.ceil(n / 12 / ((W - MARGES.gauche - droite(W)) / 64)));
    return Array.from({ length: n }, (_, i) => i)
      .filter((i) => cours.mois(x0 + i) === 0 && (cours.annee(x0 + i) - cours.annee(x0) - 1) % pas === 0 && X(i, W) < W - droite(W) - 14)
      .map((i) => ({ x: X(i, W), texte: String(cours.annee(x0 + i)), ancre: 'middle' }));
  };

  /** Noms au bout des courbes, écartés d’au moins 16 px. */
  const noms = (W: number) => {
    if (droite(W) < 100) return [];
    const p = lignes.map((l) => ({ nom: l.nom, y: Y(l.valeurs.at(-1) ?? 0) + 4 })).sort((a, b) => a.y - b.y);
    p.forEach((q, i) => {
      const avant = p[i - 1];
      if (avant) q.y = Math.max(q.y, avant.y + 16);
    });
    const trop = Math.max(0, (p.at(-1)?.y ?? 0) - (H - MARGES.bas));
    return p.map((q) => ({ ...q, y: q.y - trop }));
  };

  return (
    <Cadre
      titre={titre}
      hauteur={H}
      points={n}
      rang={(x, W) => Math.round(((x - MARGES.gauche) / (W - MARGES.gauche - droite(W))) * (n - 1))}
      abscisse={X}
      texte={(i) => `${quand(i)}, ${lignes.map((l) => `${lignes.length > 1 ? `${l.nom} ` : ''}${format(l.valeurs[i] ?? 0)}`).join(', ')}`}
      bulle={(i) => (
        <>
          <span class="att">{quand(i)}</span>
          {lignes.map((l) => (
            <div key={l.nom}>
              <Trait couleur={l.couleur} tirets={l.tirets !== undefined} />
              <b class="num">{format(l.valeurs[i] ?? 0)}</b>
              {lignes.length > 1 && <span class="att">{l.nom}</span>}
            </div>
          ))}
        </>
      )}
      dessin={(W, lu) => (
        <>
          <Graduations valeurs={graduations(mini, maxi, log)} y={Y} droite={W - droite(W)} format={formatAxe} />
          {axeTemps(W).map((t) => (
            <text key={t.texte} x={t.x} y={H - 4} text-anchor={t.ancre}>
              {t.texte}
            </text>
          ))}
          {reperes.map((r) => (
            <g key={r.numero}>
              <path d={`M${X(r.rang, W)} ${MARGES.haut + 8}V${H - MARGES.bas}`} stroke="var(--muted-foreground)" stroke-dasharray="2 4" />
              <text x={X(r.rang, W)} y={MARGES.haut + 3} text-anchor="middle">
                {r.numero}
              </text>
            </g>
          ))}
          {lignes.map((l) => (
            <path
              key={l.nom}
              d={l.valeurs.map((v, i) => `${i ? 'L' : 'M'}${X(i, W).toFixed(1)} ${Y(v).toFixed(1)}`).join('')}
              fill="none"
              stroke={l.couleur}
              stroke-width="2"
              stroke-dasharray={l.tirets}
              stroke-linejoin="round"
            />
          ))}
          {noms(W).map((q) => (
            <text key={q.nom} class="nom" x={W - droite(W) + 8} y={q.y}>
              {q.nom}
            </text>
          ))}
          {lu !== null && <path d={`M${X(lu, W)} ${MARGES.haut}V${H - MARGES.bas}`} stroke="var(--muted-foreground)" />}
        </>
      )}
    />
  );
}

/** Petite courbe d’une liste, décorative : les chiffres sont écrits à côté. */
export function MiniCourbe({ valeurs, couleur }: { valeurs: readonly number[]; couleur: string }) {
  const [mini, maxi] = [Math.min(...valeurs), Math.max(...valeurs)];
  const d = valeurs.map((v, i) => `${i ? 'L' : 'M'}${((i * 72) / Math.max(1, valeurs.length - 1)).toFixed(1)} ${(30 - (28 * (v - mini)) / (maxi - mini || 1)).toFixed(1)}`).join('');
  return (
    <svg class="mini" viewBox="0 0 72 32" aria-hidden="true">
      <path d={d} fill="none" stroke={couleur} stroke-width="1.75" />
    </svg>
  );
}
