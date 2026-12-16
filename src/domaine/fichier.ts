// Lecture d’un fichier de cours personnel (spec 007). Tout reste sur l’appareil.
import { XPF_POUR_UN_EURO } from './format.ts';
import { DEVISES, type CoursMensuels, type Devise } from './types.ts';

/** Cours gardés sur l’appareil : moyennes mensuelles sans trou, dans la devise du fichier. */
export interface Fichier {
  nom: string;
  devise: Devise;
  /** Premier mois, AAAA-MM. */
  debut: string;
  valeurs: number[];
}
export interface Tableau {
  /** Colonnes qui contiennent des nombres. */
  colonnes: { rang: number; nom: string }[];
  /** Colonne proposée : clôture si elle existe, sinon la première. */
  proposee: number;
  lignes: { date: string; cellules: string[] }[];
  /** Jour et mois impossibles à distinguer (tous au plus 12) : lu comme jour/mois. */
  ambigu: boolean;
}

export const TAILLE_MAX = 5_000_000;
const MOIS_MIN = 13;
const rangMois = (m: string): number => Number(m.slice(0, 4)) * 12 + Number(m.slice(5, 7)) - 1;
const moisDuRang = (r: number): string => `${Math.floor(r / 12)}-${String((r % 12) + 1).padStart(2, '0')}`;

/** Découpe une ligne CSV, guillemets compris. */
function decouper(ligne: string, sep: string): string[] {
  const r: string[] = [];
  let c = '';
  let dans = false;
  for (let i = 0; i < ligne.length; i++) {
    const x = ligne[i];
    if (x === '"') {
      if (dans && ligne[i + 1] === '"') {
        c += '"';
        i++;
      } else dans = !dans;
    } else if (x === sep && !dans) {
      r.push(c.trim());
      c = '';
    } else c += x;
  }
  return [...r, c.trim()];
}

/** « 1 234,56 », « 1,234.56 » ou « 1234.56 ». */
export function lireNombre(s: string): number | null {
  let t = s.replace(/[\s\u00a0\u202f€$%]|XPF/g, '');
  const [v, p] = [t.lastIndexOf(','), t.lastIndexOf('.')];
  if (v >= 0 && p >= 0) t = v > p ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '');
  else if (v >= 0) t = t.indexOf(',') === v ? t.replace(',', '.') : t.replace(/,/g, '');
  return /^[-+]?\d+(\.\d+)?(e[-+]?\d+)?$/i.test(t) ? Number(t) : null;
}

const deux = (s: string | undefined) => (s ?? '').padStart(2, '0');
type Ordre = 'jma' | 'mja';
/** Date en AAAA-MM-JJ ; sans jour, le premier du mois. Null si ce n’en est pas une. */
function lireDate(s: string, ordre: Ordre): string | null {
  let m = /^(\d{4})[-/.](\d{1,2})(?:[-/.](\d{1,2}))?(?:[T ].*)?$/.exec(s);
  let r = m ? `${m[1]}-${deux(m[2])}-${deux(m[3] ?? '1')}` : null;
  if (!r) {
    m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})(?: .*)?$/.exec(s);
    if (m) r = ordre === 'jma' ? `${m[3]}-${deux(m[2])}-${deux(m[1])}` : `${m[3]}-${deux(m[1])}-${deux(m[2])}`;
  }
  if (!r) {
    m = /^(\d{1,2})[-/.](\d{4})$/.exec(s);
    if (m) r = `${m[2]}-${deux(m[1])}-01`;
  }
  if (!r) return null;
  const t = Date.parse(`${r}T00:00:00Z`);
  return Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== r ? null : r;
}

/** Trouve le séparateur, la colonne des dates et celles des nombres. Null si le fichier n’a pas de dates. */
export function lireTableau(texte: string): Tableau | null {
  const brut = texte
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((l) => l.trim());
  const essai = brut.slice(0, 20).join('\n');
  const sep = ['\t', ';', ','].find((x) => essai.includes(x)) ?? ',';
  const lignes = brut.map((l) => decouper(l, sep));
  const corps = lignes.slice(1);
  const largeur = Math.max(0, ...lignes.slice(0, 50).map((l) => l.length));
  const colonnes = Array.from({ length: largeur }, (_, i) => i);
  const dates = colonnes.find((i) => corps.slice(0, 50).some((l) => lireDate(l[i] ?? '', 'jma') ?? lireDate(l[i] ?? '', 'mja')));
  if (dates === undefined) return null;

  const barres = corps.map((l) => /^(\d{1,2})[-/.](\d{1,2})[-/.]\d{4}/.exec(l[dates] ?? '')).filter((m) => m !== null);
  const jourDabord = barres.some((m) => Number(m[1]) > 12);
  const moisDabord = !jourDabord && barres.some((m) => Number(m[2]) > 12);
  const ordre: Ordre = moisDabord ? 'mja' : 'jma';

  const premiere = lignes[0] ?? [];
  const entete = lireDate(premiere[dates] ?? '', ordre) === null;
  const lues = (entete ? corps : lignes).flatMap((cellules) => {
    const date = lireDate(cellules[dates] ?? '', ordre);
    return date ? [{ date, cellules }] : [];
  });
  const nombres = colonnes
    .filter((i) => i !== dates && lues.some((l) => lireNombre(l.cellules[i] ?? '') !== null))
    .map((rang) => ({ rang, nom: (entete && premiere[rang]) || `Colonne ${rang + 1}` }));
  const proposee = nombres.find((n) => /^(close|cl[oô]ture|dernier|valeur|vl|prix)$/i.test(n.nom)) ?? nombres[0];
  return proposee ? { colonnes: nombres, proposee: proposee.rang, lignes: lues, ambigu: barres.length > 0 && !jourDabord && !moisDabord } : null;
}

export type Lecture = { debut: string; fin: string; valeurs: number[] } | { erreur: string };

/** Moyenne de chaque mois terminé, depuis 2006. Un mois manquant ou un prix nul refuse le fichier. */
export function lireCours(t: Tableau, colonne: number, aujourdhui: string): Lecture {
  const mois = new Map<string, number[]>();
  for (const l of t.lignes) {
    const m = l.date.slice(0, 7);
    if (m < '2006-01' || m >= aujourdhui.slice(0, 7)) continue;
    const v = lireNombre(l.cellules[colonne] ?? '');
    if (v === null) continue;
    if (v <= 0) return { erreur: `Le prix du ${l.date} est nul ou négatif.` };
    mois.set(m, [...(mois.get(m) ?? []), v]);
  }
  const cles = [...mois.keys()].sort();
  const [debut, fin] = [cles[0], cles.at(-1)];
  if (debut === undefined || fin === undefined || cles.length < MOIS_MIN) return { erreur: `Il faut au moins ${MOIS_MIN} mois terminés, depuis janvier 2006. Ce fichier en a ${cles.length}.` };
  for (let r = rangMois(debut); r <= rangMois(fin); r++) if (!mois.has(moisDuRang(r))) return { erreur: `Il manque un mois : ${moisDuRang(r).split('-').reverse().join('/')}.` };
  return { debut, fin, valeurs: cles.map((k) => (mois.get(k) ?? []).reduce((a, b) => a + b, 0) / (mois.get(k)?.length ?? 1)) };
}

/** Relit un fichier gardé ou importé ; null s’il est abîmé. */
export function validerFichier(brut: unknown): Fichier | null {
  const f = (typeof brut === 'object' && brut !== null ? brut : {}) as Record<string, unknown>;
  const devise = DEVISES.find((d) => d === f['devise']);
  const valeurs = f['valeurs'];
  if (!devise || typeof f['nom'] !== 'string' || typeof f['debut'] !== 'string' || !/^20\d\d-(0[1-9]|1[0-2])$/.test(f['debut']) || f['debut'] < '2006-01') return null;
  if (!Array.isArray(valeurs) || valeurs.length < MOIS_MIN || valeurs.length > 1200 || !valeurs.every((v) => typeof v === 'number' && Number.isFinite(v) && v > 0)) return null;
  return { nom: f['nom'].trim().slice(0, 40) || 'Mon fichier', devise, debut: f['debut'], valeurs: valeurs as number[] };
}

/** Ajoute le fichier aux cours publiés, en euros, au taux moyen de chaque mois. */
export function avecFichier(d: CoursMensuels, f: Fichier | null): CoursMensuels {
  if (!f) return d;
  const decalage = rangMois(f.debut) - rangMois(d.debut);
  const me = d.series.fx.map((fx, i) => {
    const v = f.valeurs[i - decalage];
    if (v === undefined) return null;
    if (f.devise === 'usd') return fx === null ? null : v / fx;
    return f.devise === 'xpf' ? v / XPF_POUR_UN_EURO : v;
  });
  return { ...d, series: { ...d.series, me } };
}
