// Lecture d’une colonne d’un classeur .xlsx (Banque mondiale), sans dépendance.
import { inflateRawSync } from 'node:zlib';

/** Fichiers texte d’une archive ZIP, d’après son répertoire central. */
function ouvrirZip(b: Buffer): (nom: string) => string {
  const fin = b.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6]));
  if (fin < 0) throw new Error('classeur illisible');
  const entrees = new Map<string, [debut: number, taille: number, methode: number]>();
  let p = b.readUInt32LE(fin + 16);
  for (let i = b.readUInt16LE(fin + 10); i > 0; i--) {
    const n = b.readUInt16LE(p + 28);
    entrees.set(b.toString('utf8', p + 46, p + 46 + n), [b.readUInt32LE(p + 42), b.readUInt32LE(p + 20), b.readUInt16LE(p + 10)]);
    p += 46 + n + b.readUInt16LE(p + 30) + b.readUInt16LE(p + 32);
  }
  return (nom) => {
    const e = entrees.get(nom);
    if (!e) throw new Error(`${nom} absent du classeur`);
    const debut = e[0] + 30 + b.readUInt16LE(e[0] + 26) + b.readUInt16LE(e[0] + 28);
    const brut = b.subarray(debut, debut + e[1]);
    return (e[2] === 8 ? inflateRawSync(brut, { maxOutputLength: 50_000_000 }) : brut).toString('utf8');
  };
}

/** Colonne titrée `titre` de la feuille « Monthly Prices », en CSV : date,prix (AAAA-MM). */
export function colonneMensuelle(classeur: Buffer, titre: string): string {
  const lire = ouvrirZip(classeur);
  const rid = /<sheet [^>]*name="Monthly Prices"[^>]*r:id="(\w+)"/.exec(lire('xl/workbook.xml'))?.[1];
  const cible = (lire('xl/_rels/workbook.xml.rels').match(/<Relationship [^>]*>/g) ?? []).find((r) => r.includes(`Id="${rid}"`));
  const feuille = /Target="([^"]+)"/.exec(cible ?? '')?.[1];
  if (!rid || !feuille) throw new Error('feuille Monthly Prices introuvable');
  const textes = [...lire('xl/sharedStrings.xml').matchAll(/<si>(.*?)<\/si>/gs)].map((m) => [...(m[1] ?? '').matchAll(/<t[^>]*>([^<]*)<\/t>/g)].map((t) => t[1]).join(''));
  const cellules = [...lire(`xl/${feuille}`).matchAll(/<c r="([A-Z]+)(\d+)"([^>]*)><v>([^<]*)<\/v>/g)].map((m) => ({ col: m[1], ligne: m[2], valeur: (m[3] ?? '').includes('t="s"') ? (textes[Number(m[4])] ?? '') : (m[4] ?? '') }));
  const col = cellules.find((c) => c.valeur.trim() === titre)?.col;
  if (!col) throw new Error(`colonne ${titre} introuvable`);
  const prix = new Map(cellules.filter((c) => c.col === col).map((c) => [c.ligne, c.valeur]));
  const lignes = cellules.flatMap((c) => {
    const m = c.col === 'A' ? /^(\d{4})M(\d{2})$/.exec(c.valeur) : null;
    return m ? [`${m[1]}-${m[2]},${prix.get(c.ligne) ?? ''}`] : [];
  });
  return ['date,prix', ...lignes].join('\n');
}
