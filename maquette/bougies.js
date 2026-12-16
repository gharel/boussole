/* Chandeliers (bougies) : regroupement des cours, dessin, schéma de la leçon */
const JMS = 86400000;
const TRIM = ['janvier à mars', 'avril à juin', 'juillet à septembre', 'octobre à décembre'];

/* v : cours, x0 : mois du premier cours. Une bougie par an ou par trimestre.
   Début d'une bougie = fin de la précédente. */
function bougiesMois(v, x0, pas) {
  const G = [];
  let prec = null, cle = null;
  v.forEach((c, i) => {
    if (c == null) return;
    const m = x0 + i, k = pas === 'an' ? an(m) : an(m) + '-' + Math.floor(mo(m) / 3);
    if (prec == null) { prec = c; return; }
    if (k !== cle) { G.push({ t: pas === 'an' ? String(an(m)) : TRIM[Math.floor(mo(m) / 3)] + ' ' + an(m), a: an(m), o: prec, h: prec, l: prec, c }); cle = k; }
    const b = G.at(-1);
    b.h = Math.max(b.h, c); b.l = Math.min(b.l, c); b.c = c; prec = c;
  });
  return G;
}

/* Cours quotidiens : le plus haut et le plus bas sont ceux des jours, pas des moyennes du mois */
function bougiesJour(v, debut, depuis, pas) {
  const G = [], t0 = Date.parse(debut), i0 = Math.max(0, Math.round((Date.parse(depuis) - t0) / JMS) - 1);
  let prec = v[i0], cle = null;
  for (let i = i0 + 1; i < v.length; i++) {
    const d = new Date(t0 + i * JMS), a = d.getUTCFullYear(), m = d.getUTCMonth(), q = Math.floor(m / 3);
    const k = pas === 'an' ? a : pas === 'trim' ? a + '-' + q : Math.floor((i - i0 - 1) / 7);
    if (k !== cle) {
      G.push({ t: pas === 'an' ? String(a) : pas === 'trim' ? TRIM[q] + ' ' + a : `semaine du ${d.getUTCDate()} ${MO[m]} ${a}`, a: pas === 'sem' ? ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'][m] + (m === 0 ? ' ' + a : '') : a, o: prec, h: prec, l: prec, c: v[i] });
      cle = k;
    }
    const b = G.at(-1);
    b.h = Math.max(b.h, v[i]); b.l = Math.min(b.l, v[i]); b.c = v[i]; prec = v[i];
  }
  return G;
}

const bougie = (x, l, b, Y) => {
  const c = b.c >= b.o ? 'var(--hausse)' : 'var(--perte)', y = Y(Math.max(b.o, b.c)), h = Math.max(1.5, Math.abs(Y(b.o) - Y(b.c)));
  return `<path d="M${x} ${Y(b.h)}V${Y(b.l)}" stroke="${c}" stroke-width="${l > 14 ? 2 : 1.25}"/><rect x="${x - l / 2}" y="${y}" width="${l}" height="${h}" fill="${c}"/>`;
};

/* B : bougies ; o : f format, ft format d'axe, log, h hauteur */
function chandeliers(el, B, o = {}) {
  const f = o.f || eu, ft = o.ft || f;
  const dessiner = () => {
    const W = el.clientWidth;
    if (!W) return;
    const H = o.h || (W < 500 ? 260 : 340), G = 58, R = 8, T = 10, P = 24, n = B.length, pas = (W - G - R) / n, l = Math.max(2, Math.min(22, pas * 0.66));
    let mi = Math.min(...B.map(b => b.l)), ma = Math.max(...B.map(b => b.h));
    if (!o.log) { const m = (ma - mi) * 0.06; mi = Math.max(0, mi - m); ma += m; }
    const z = v => o.log ? Math.log10(v) : v, Y = v => +(T + (z(ma) - z(v)) * (H - T - P) / (z(ma) - z(mi))).toFixed(1), X = i => +(G + (i + 0.5) * pas).toFixed(1);
    const grad = [];
    if (o.log) {
      for (let e = Math.floor(z(mi)); e <= z(ma); e++) for (const m of z(ma) - z(mi) > 2.2 ? [1] : [1, 2, 5]) { const v = m * 10 ** e; if (v >= mi && v <= ma) grad.push(v); }
    } else {
      const r = (ma - mi) / 4, p = 10 ** Math.floor(Math.log10(r)), s = [1, 2, 2.5, 5, 10].find(m => m * p >= r) * p;
      for (let v = Math.ceil(mi / s) * s; v <= ma; v += s) grad.push(v);
    }
    let h = grad.map(v => `<path d="M${G} ${Y(v)}H${W - R}" stroke="var(--border)"/><text x="${G - 8}" y="${Y(v) + 4}" text-anchor="end">${ft(v)}</text>`).join('');
    let vu = B[0].a, dernier = -99;
    B.forEach((b, i) => {
      if ((b.a !== vu || (n < 25 && i === 0 && B[1]?.a !== b.a && pas > 52)) && X(i) - dernier > 52 && X(i) < W - 22) { h += `<text x="${X(i)}" y="${H - 4}" text-anchor="middle">${b.a}</text>`; dernier = X(i); }
      vu = b.a;
    });
    h += B.map((b, i) => bougie(X(i), l, b, Y)).join('');
    h += `<rect class="cur" visibility="hidden" y="${T}" width="${pas}" height="${H - T - P}" fill="var(--foreground)" opacity=".08"/>`;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" aria-hidden="true">${h}</svg><div class="bulle"></div>`;
    const bulle = el.querySelector('.bulle'), cur = el.querySelector('.cur');
    let ix = n - 1;
    const lireB = i => {
      ix = Math.max(0, Math.min(n - 1, i));
      const b = B[ix], v = b.c / b.o - 1;
      cur.setAttribute('visibility', 'visible');
      cur.setAttribute('x', G + ix * pas);
      bulle.innerHTML = `<span class="att">${b.t}</span><div><b>${v >= 0 ? 'Hausse' : 'Baisse'} ${pc(v)}</b></div>` + [['Début', b.o], ['Fin', b.c], ['Plus haut', b.h], ['Plus bas', b.l]].map(([t, x]) => `<div class="deux-col"><span class="att">${t}</span><b class="num">${f(x)}</b></div>`).join('');
      bulle.style.display = 'block';
      const w = bulle.offsetWidth;
      bulle.style.left = Math.max(0, Math.min(W - w, X(ix) + (X(ix) > W / 2 ? -w - 14 : 14))) + 'px';
      el.setAttribute('aria-valuenow', ix);
      el.setAttribute('aria-valuetext', bulle.innerText.replace(/\n+/g, ', '));
    };
    const fermer = () => { bulle.style.display = 'none'; cur.setAttribute('visibility', 'hidden'); };
    el.onpointermove = el.onpointerdown = e => lireB(Math.floor((e.clientX - el.getBoundingClientRect().left - G) / pas));
    el.onpointerleave = el.onblur = fermer;
    el.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); lireB(ix + d); } };
    el.tabIndex = 0;
    const b = B.at(-1);
    for (const [k, v] of Object.entries({ role: 'slider', 'aria-valuemin': 0, 'aria-valuemax': n - 1, 'aria-valuenow': n - 1, 'aria-valuetext': `${b.t}, fin ${f(b.c)}` })) el.setAttribute(k, v);
  };
  dessiner();
  let largeur = el.clientWidth;
  new ResizeObserver((_, obs) => {
    if (!el.isConnected) return obs.disconnect();
    if (largeur !== el.clientWidth) { largeur = el.clientWidth; dessiner(); }
  }).observe(el);
}

/* Schéma de la leçon : une seule bougie, grande, avec ses repères */
function schemaBougie(el, n) {
  const b = n === 3 ? { o: 120, c: 100, h: 130, l: 90 } : { o: 100, c: 120, h: 130, l: 90 };
  const Y = v => 20 + (132 - v) * 4.6, seul = n < 4;
  const rep = (v, t) => `<path d="M132 ${Y(v)}H158" stroke="var(--muted-foreground)" stroke-dasharray="3 3"/><text class="nom" x="166" y="${Y(v) + 5}" style="font-size:15px">${t} : ${v} €</text>`;
  const corps = seul ? { ...b, h: Math.max(b.o, b.c), l: Math.min(b.o, b.c) } : b;
  const neutre = n === 1 ? ' style="--hausse:var(--muted-foreground)"' : '';
  el.innerHTML = `<svg viewBox="0 0 340 240" style="max-width:420px"${neutre} aria-hidden="true">${bougie(90, 56, corps, Y)}${rep(b.o, 'Début')}${rep(b.c, 'Fin')}${seul ? '' : rep(b.h, 'Plus haut') + rep(b.l, 'Plus bas')}</svg>`;
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', `Une bougie : début ${b.o} €, fin ${b.c} €${seul ? '' : `, plus haut ${b.h} €, plus bas ${b.l} €`}`);
}
