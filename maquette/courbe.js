/* Courbe SVG : L = [{ n: nom, v: valeurs, c: couleur, t: pointillé }], x0 = mois de départ.
   o : h hauteur, f format de lecture, ft format d'axe, log, bas (0 en haut), sansDate, an (un point par année). */
function courbe(el, L, x0, o = {}) {
  const f = o.f || eu;
  const axe = o.ft || (v => v >= 1e6 ? nf(v / 1e6) + ' M€' : v >= 1e4 ? nf(v / 1e3) + ' k€' : nf(v, v < 1 && v > 0 ? 2 : 0) + ' €');

  function dessiner() {
    const W = el.clientWidth;
    if (!W) return;
    const H = o.h || (W < 500 ? 240 : 320), noms = L.length > 1 && W > 600;
    const R = noms ? 170 : 8, G = 58, B = 24, T = 10, n = L[0].v.length, log = o.log;
    const tout = L.flatMap(l => l.v.filter(v => v != null));
    let mi = Math.min(...tout), ma = Math.max(...tout);
    if (o.bas) ma = 0; else if (!log) mi = Math.min(0, mi);
    const z = v => log ? Math.log10(v) : v, a = z(mi), b = z(ma);
    const X = i => G + i * (W - G - R) / (n - 1), Y = v => T + (b - z(v)) * (H - T - B) / ((b - a) || 1);

    const grad = [];
    if (log) {
      for (let e = Math.floor(a); e <= b; e++) for (const m of b - a > 2.2 ? [1] : [1, 2, 5]) {
        const v = m * 10 ** e;
        if (v >= mi && v <= ma) grad.push(v);
      }
    } else {
      const r = (ma - mi) / 4, p = 10 ** Math.floor(Math.log10(r)), s = [1, 2, 2.5, 5, 10].find(m => m * p >= r) * p;
      for (let v = Math.ceil(mi / s) * s; v <= ma + 1e-9; v += s) grad.push(v);
    }
    let h = grad.map(v => `<path d="M${G} ${Y(v)}H${W - R}" stroke="var(--border)"/><text x="${G - 8}" y="${Y(v) + 4}" text-anchor="end">${axe(v)}</text>`).join('');

    if (o.an) for (let i = 0; i < n; i += n > 12 ? 5 : 2)
      h += `<text x="${X(i)}" y="${H - 4}" text-anchor="${i === n - 1 ? 'end' : 'middle'}">${i ? 'An ' + i : 'Début'}</text>`;
    else if (!o.sansDate) {
      const pas = Math.max(1, Math.ceil(n / 12 / ((W - G - R) / 64)));
      for (let i = 0; i < n; i++) if (mo(i + x0) === 0 && (an(i + x0) - an(x0) - 1) % pas === 0 && X(i) < W - R - 14)
        h += `<text x="${X(i)}" y="${H - 4}" text-anchor="middle">${an(i + x0)}</text>`;
    }
    for (const l of L) {
      let d = '', trace = false;
      l.v.forEach((v, i) => {
        if (v == null) { trace = false; return; }
        d += (trace ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1);
        trace = true;
      });
      h += `<path d="${d}" fill="none" stroke="${l.c}" stroke-width="2" stroke-dasharray="${l.t || ''}" stroke-linejoin="round"/>`;
    }
    if (noms) {
      const p = L.map(l => ({ n: l.n, y: Y(l.v.at(-1)) + 4 })).sort((q, r) => q.y - r.y);
      p.forEach((q, i) => { if (i) q.y = Math.max(q.y, p[i - 1].y + 16); });
      const trop = p.at(-1).y - (H - B);
      for (const q of p) h += `<text class="nom" x="${W - R + 8}" y="${trop > 0 ? q.y - trop : q.y}">${q.n}</text>`;
    }
    h += `<g class="cur" visibility="hidden"><path d="M0 ${T}V${H - B}" stroke="var(--muted-foreground)"/></g>`;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" aria-hidden="true">${h}</svg><div class="bulle"></div>`;

    const bulle = el.querySelector('.bulle'), cur = el.querySelector('.cur');
    let ix = n - 1;
    const lire = i => {
      ix = Math.max(0, Math.min(n - 1, i));
      cur.setAttribute('visibility', 'visible');
      cur.setAttribute('transform', `translate(${X(ix)} 0)`);
      bulle.innerHTML = `<span class="att">${o.an ? (ix ? 'Après ' + ix + (ix > 1 ? ' ans' : ' an') : 'Au début') : o.sansDate ? 'Mois ' + (ix + 1) : dt(ix + x0)}</span>` + L.map(l =>
        `<div><i class="trait" style="color:${l.c}"></i><b class="num">${l.v[ix] == null ? 'pas de cours' : f(l.v[ix])}</b>${L.length > 1 ? `<span class="att">${l.n}</span>` : ''}</div>`).join('');
      bulle.style.display = 'block';
      const w = bulle.offsetWidth;
      bulle.style.left = Math.max(0, Math.min(W - w, X(ix) + (X(ix) > W / 2 ? -w - 12 : 12))) + 'px';
      el.setAttribute('aria-valuenow', ix);
      el.setAttribute('aria-valuetext', bulle.innerText.replace(/\n+/g, ', '));
    };
    const fermer = () => { bulle.style.display = 'none'; cur.setAttribute('visibility', 'hidden'); };
    el.onpointermove = el.onpointerdown = e => lire(Math.round((e.clientX - el.getBoundingClientRect().left - G) / ((W - G - R) / (n - 1))));
    el.onpointerleave = el.onblur = fermer;
    el.onkeydown = e => {
      const d = { ArrowLeft: -1, ArrowRight: 1, PageUp: -12, PageDown: 12 }[e.key];
      if (d) { e.preventDefault(); lire(ix + d); }
    };
    el.tabIndex = 0;
    for (const [k, v] of Object.entries({ role: 'slider', 'aria-valuemin': 0, 'aria-valuemax': n - 1, 'aria-valuenow': n - 1, 'aria-valuetext': L.map(l => l.n + ' ' + f(l.v.at(-1))).join(', ') })) el.setAttribute(k, v);
  }
  dessiner();
  let largeur = el.clientWidth;
  new ResizeObserver((_, obs) => {
    if (!el.isConnected) return obs.disconnect();
    if (largeur !== el.clientWidth) { largeur = el.clientWidth; dessiner(); }
  }).observe(el);
}

const mini = (a, c) => {
  const b = a.filter(v => v != null), i = Math.min(...b), x = Math.max(...b);
  return `<svg class="mini" viewBox="0 0 72 32" aria-hidden="true"><path d="${b.map((v, j) => (j ? 'L' : 'M') + (j * 72 / (b.length - 1)).toFixed(1) + ' ' + (30 - 28 * (v - i) / (x - i)).toFixed(1)).join('')}" fill="none" stroke="${c}" stroke-width="1.75"/></svg>`;
};
