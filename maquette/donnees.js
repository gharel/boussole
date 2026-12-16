/* Textes et calculs de la maquette. Les cours viennent de cours.js (window.COURS). */
const C = window.COURS, N = C.n;
const MO = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const an = i => 2006 + Math.floor((10 + i) / 12), mo = i => (10 + i) % 12, dt = i => MO[mo(i)] + ' ' + an(i);

const S = {
  us: { n: 'Actions États-Unis', c: 'S&P 500, dividendes réinvestis', f: 'Actions', t: '', l: 'action', d: 'Une part des 500 plus grandes entreprises cotées aux États-Unis.', g: 'Des bénéfices des entreprises : hausse du cours et dividendes.', r: 'Une baisse de près de moitié est arrivée entre 2007 et 2009. Le dollar ajoute son propre mouvement.' },
  fr: { n: 'Actions France', c: 'Indice OCDE, sans dividendes', f: 'Actions', t: '7 3', l: 'action', d: 'Les actions françaises, suivies par un indice de l’OCDE. Ce n’est pas le CAC 40.', g: 'De la hausse des cours. Les dividendes ne sont pas comptés ici : le gain réel est plus élevé.', r: 'Un seul pays, donc peu de diversification.' },
  ob: { n: 'Obligation d’État France', c: '10 ans, reconstituée à partir du taux', f: 'Obligations', t: '10 4', l: 'obligation', d: 'Un prêt à l’État français sur 10 ans, renouvelé chaque mois.', g: 'Des intérêts versés et de la variation de prix.', r: 'Son prix baisse quand les taux montent.' },
  or: { n: 'Or', c: 'Prix d’une once, soit 31,1 grammes', f: 'Or', t: '2 3', l: 'or', u: '1 once d’or', d: 'Un métal rare, coté en dollars dans le monde entier.', g: 'Seulement de la hausse du prix : l’or ne verse ni intérêt ni dividende.', r: 'Il peut baisser longtemps, comme entre 2012 et 2013.' },
  btc: { n: 'Bitcoin', c: 'Cours depuis juillet 2010', f: 'Crypto', t: '', l: 'crypto', u: '1 bitcoin', d: 'Une monnaie numérique sans État ni entreprise derrière elle.', g: 'Seulement de la hausse du prix : aucun revenu.', r: 'En 2011, il a perdu plus de 80 % en cinq mois. Une perte totale reste possible.' },
  ep: { n: 'Épargne sans risque', c: 'Taux de dépôt de la BCE', f: 'Épargne', t: '4 3', l: 'inflation', d: 'Un repère : l’argent placé au taux de dépôt de la BCE. Ce n’est pas le Livret A.', g: 'Des intérêts.', r: 'L’inflation peut dépasser les intérêts : on perd alors du pouvoir d’achat.' },
};

const LX = [
  ['Action', 'Une part d’une entreprise. Elle donne droit à une part des bénéfices distribués.'],
  ['Chandelier', 'Un dessin en forme de bougie. Il montre le prix du début, de la fin, le plus haut et le plus bas d’une période.'],
  ['Coupon', 'L’intérêt versé par une obligation.'],
  ['Diversifier', 'Répartir son argent pour qu’un seul échec ne suffise pas à tout perdre.'],
  ['Dividende', 'La part du bénéfice qu’une entreprise verse à ses actionnaires.'],
  ['Échelle logarithmique', 'Une graduation où une même hauteur représente toujours le même pourcentage.'],
  ['Franc Pacifique (XPF)', 'La monnaie de la Nouvelle-Calédonie, de la Polynésie française et de Wallis-et-Futuna. 1 000 XPF valent toujours 8,38 €.'],
  ['ETF', 'Un fonds coté en bourse qui suit un indice, en général avec des frais réduits.'],
  ['Indice', 'Un panier de valeurs qui résume un marché.'],
  ['Inflation', 'La hausse générale des prix. Elle réduit ce qu’une même somme permet d’acheter.'],
  ['Obligation', 'Un prêt à un État ou à une entreprise, remboursé à une date prévue.'],
  ['Once', 'L’unité de poids de l’or coté : environ 31,1 grammes.'],
  ['Pire baisse', 'Le plus grand écart entre un sommet et le creux qui l’a suivi.'],
  ['Taux de dépôt', 'Le taux auquel la BCE rémunère l’argent que les banques lui confient.'],
];

/* Nombres à la française, avec espaces insécables */
const nf = (x, d = 0) => x.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
const eu = x => nf(x, Math.abs(x) < 10 && x ? 2 : 0) + ' €';
const pc = (x, d = 1) => (x > 0 ? '+' : x < 0 ? '−' : '') + nf(Math.abs(x * 100), Math.abs(x) >= 10 ? 0 : d) + ' %';
const duree = m => m == null ? 'Pas encore' : m < 24 ? m + ' mois' : Math.floor(m / 12) + ' ans' + (m % 12 ? ' et ' + m % 12 + ' mois' : '');

/* Devises. Le franc Pacifique a une parité fixe : 1 000 XPF = 8,38 €. */
const XPF = 1000 / 8.38;
const DEV = { usd: ['Dollar', '$', 100], eur: ['Euro', '€', 100], xpf: ['XPF', 'XPF', 10000] };
const taux = (d, i) => d === 'usd' ? C.fx[i] : d === 'xpf' ? XPF : 1;
const somme = (v, d) => nf(v, d !== 'xpf' && Math.abs(v) < 10 && v ? 2 : 0) + '\u00a0' + DEV[d][1];
const sommeAxe = (v, d) => {
  const u = d === 'xpf' ? '' : DEV[d][1];
  return v >= 1e6 ? nf(v / 1e6, v % 1e6 ? 1 : 0) + ' M' + u : v >= 1e4 ? nf(v / 1e3, v % 1e3 ? 1 : 0) + ' k' + u : nf(v, v < 1 && v > 0 ? 2 : 0) + (u && ' ' + u);
};
/* Série dans une devise, ou aux prix français du dernier mois (jamais en dollars) */
const serie = (k, d = 'eur', reel = false) => C[k].map((v, i) => v == null ? null : v * taux(d, i) * (reel && d !== 'usd' ? C.prix[N - 1] / C.prix[i] : 1));

/* Mesures d'une série a dont le premier élément est le mois x0 */
function mesures(a, x0) {
  const s = a.findIndex(v => v != null), fin = a.length - 1;
  let pic = a[s], pi = s, dd = 0, da = s, db = s;
  for (let i = s; i <= fin; i++) {
    if (a[i] > pic) { pic = a[i]; pi = i; }
    if (a[i] / pic - 1 < dd) { dd = a[i] / pic - 1; da = pi; db = i; }
  }
  let retour = null;
  for (let i = db; dd < 0 && i <= fin; i++) if (a[i] >= a[da]) { retour = i - da; break; }
  let pire = null;
  for (let i = s; i + 12 <= fin; i++) if (mo(i + x0) === 11) {
    const v = a[i + 12] / a[i] - 1;
    if (!pire || v < pire.v) pire = { v, a: an(i + x0 + 12) };
  }
  const n = fin - s, tot = a[fin] / a[s] - 1;
  return { s, tot, ann: n >= 12 ? (1 + tot) ** (12 / n) - 1 : null, dd, da, db, retour, pire };
}

/* Scénario : versement en fin de mois, frais mensuels, rééquilibrage en janvier */
function scenario(s, d) {
  const i0 = (s.a - 2006) * 12 - 10, K = Object.keys(s.r).filter(k => s.r[k]);
  if (K.some(k => C[k][i0] == null)) return null;
  const X = Object.fromEntries(K.map(k => [k, serie(k, d)]));
  const h = Object.fromEntries(K.map(k => [k, s.s * s.r[k] / 100]));
  let vers = s.s, frais = 0, sous = 0, creux = 0, pic = s.s, v = s.s;
  const A = [v], D = [vers], ft = 1 - (1 - s.f / 100) ** (1 / 12);
  for (let i = i0 + 1; i < N; i++) {
    v = 0;
    for (const k of K) {
      h[k] *= X[k][i] / X[k][i - 1];
      const c = h[k] * ft;
      frais += c;
      h[k] += s.m * s.r[k] / 100 - c;
      v += h[k];
    }
    vers += s.m;
    if (s.eq && mo(i) === 0) for (const k of K) h[k] = v * s.r[k] / 100;
    A.push(v); D.push(vers);
    if (v < vers) sous++;
    pic = Math.max(pic, v); creux = Math.max(creux, pic - v);
  }
  return { i0, A, D, v, vers, frais, sous, creux };
}
