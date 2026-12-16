/* Écrans de la maquette. Navigation par ancre : #marches, #fiche/or, #lecon/obligation… */
const $ = (s, r = document) => r.querySelector(s);
const st = {
  p: 20, reel: false, log: false, vue: 'valeur', cmp: ['us', 'or', 'ob'],
  sim: { s: 1000, m: 100, a: 2007, f: 0.3, eq: true, r: { us: 60, ob: 30, or: 10, btc: 0, ep: 0 } },
  faites: ['inflation', 'courbe'], niv: 'deb', dev: 'eur', gr: 'courbe',
};

const IC = {
  apprendre: '<path d="M12 7v14M3 18V5a1 1 0 0 1 1-1h5a3 3 0 0 1 3 3 3 3 0 0 1 3-3h5a1 1 0 0 1 1 1v13h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  marches: '<path d="M3 3v16a2 2 0 0 0 2 2h16M7 14l4-4 3 3 6-6"/>',
  comparer: '<path d="M6 20V10M12 20V4M18 20v-7"/>',
  rejouer: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l4 2"/>',
  lexique: '<path d="M4 19V5a2 2 0 0 1 2-2h14v18H6a2 2 0 0 1-2-2zm0 0a2 2 0 0 1 2-2h14M9 7h6"/>',
  g: '<path d="m15 18-6-6 6-6"/>', d: '<path d="m9 18 6-6-6-6"/>', ok: '<path d="m5 12 5 5 9-10"/>',
  sys: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 0 0 0-18z" fill="currentColor"/>',
  light: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  dark: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>',
};
const I = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const onglets = (id, o, v, l) => `<div class="ui-tabs" role="group" aria-label="${l}">${o.map(([a, b]) => `<button type="button" class="ui-tabs__trigger" data-${id}="${a}" aria-pressed="${String(a) === String(v)}">${b}</button>`).join('')}</div>`;
const periodes = (l = [1, 5, 10, 20]) => onglets('p', l.map(a => [a, a + (a > 1 ? ' ans' : ' an')]), st.p, 'Période');
const devises = () => onglets('dev', Object.entries(DEV).map(([k, d]) => [k, d[0]]), st.dev, 'Devise');
const valeurs = () => st.dev === 'usd' ? '' : onglets('reel', [['0', 'Avant inflation'], ['1', 'Après inflation']], +st.reel, 'Inflation en France');
const val = k => serie(k, st.dev, st.reel), mon = v => somme(v, st.dev), axe = v => sommeAxe(v, st.dev), base = () => DEV[st.dev][2];
/* Prix moyen du dernier mois dans les trois devises. Sans prix (indice) : valeur de 100 € placés au mois x. */
const trois = (k, x) => {
  const i = Math.max(x, C[k].findIndex(v => v != null)), e = S[k].u ? C[k][N - 1] : C[k][N - 1] / C[k][i] * 100;
  return ['usd', 'eur', 'xpf'].map(d => [d, e * taux(d, N - 1)]);
};
const echelle = () => onglets('log', [['0', 'Normale'], ['1', 'Logarithmique']], +st.log, 'Échelle');
const trait = k => `<i class="trait" style="color:var(--${k})"></i>`;
const pied = '<footer>Cours mensuels de novembre 2006 à novembre 2026. Sources : Robert Shiller, OCDE, Banque mondiale, BCE, Coin Metrics. Les performances passées ne préjugent pas des performances futures. Boussole explique les placements et n’en conseille aucun.</footer>';
const lire = (k, ouvert) => `<details class="lire" ${ouvert ? 'open' : ''}><summary>Comment lire ce graphique</summary><ol>${LIRE[k].map(x => `<li>${x}</li>`).join('')}</ol>${k === 'bougies' && !location.hash.startsWith('#lecon') ? '<a class="lien" href="#lecon/bougies">Voir la leçon pas à pas</a>' : ''}</details>`;
const depart = () => N - 1 - st.p * 12;

const V = {
  apprendre() {
    const [k, nom, pour] = NIV.find(n => n[0] === st.niv), l = ORDRE.filter(c => LE[c].n === k), ok = l.filter(c => st.faites.includes(c));
    const suivante = l.find(c => !st.faites.includes(c));
    return `
    <div class="tete"><h1>Apprendre</h1><p class="att">18 leçons courtes, écrites pour être faciles à lire et à comprendre.</p></div>
    ${onglets('niv', NIV.map(n => [n[0], n[1]]), st.niv, 'Niveau')}
    <section class="pile"><h2>${nom}</h2><p>${pour}</p>
      <div class="avance"><progress max="${l.length}" value="${ok.length}" aria-label="Leçons faites"></progress><span class="pt">${ok.length} sur ${l.length} faites</span></div>
      <ol class="liste">${l.map((c, i) => {
        const f = ok.includes(c);
        return `<li><a href="#lecon/${c}"><span class="no ${f ? 'ok' : ''}">${f ? I('ok') : i + 1}</span><span class="corps"><b>${LE[c].t}</b>${f ? '<span class="att pt">Faite</span>' : ''}</span>${I('d')}</a></li>`;
      }).join('')}</ol>
      ${suivante ? `<a class="ui-btn auto" href="#lecon/${suivante}">${ok.length ? 'Continuer' : 'Commencer'} le niveau</a>` : '<p>Vous avez fini ce niveau.</p>'}</section>${pied}`;
  },

  marches() {
    const x = depart(), fam = [...new Set(Object.values(S).map(s => s.f))];
    return `
    <div class="tete"><h1>Marchés</h1><p class="att">Le gain sur la période et, dessous, la pire baisse. Dernier cours : novembre 2026.</p></div>
    <div class="rang">${periodes()}${devises()}${valeurs()}</div>
    <div class="cols">${fam.map(f => `<section class="pile"><h2>${f}</h2><ul class="liste">${Object.keys(S).filter(k => S[k].f === f).map(k => {
      const a = val(k).slice(x), m = mesures(a, x);
      return `<li><a class="ligne" href="#fiche/${k}"><span class="corps"><b>${S[k].n}</b><span class="att pt">${S[k].c}</span></span>${mini(a, `var(--${k})`)}<span class="v num"><b>${m.tot > 99 ? '× ' + nf(m.tot + 1) : pc(m.tot, 0)}</b><br><span class="att pt">pire ${pc(m.dd, 0)}</span></span><span class="prix num"><span class="att">${S[k].u || '100 € devenus'}</span>${trois(k, x).map(([d, v]) => `<span>${somme(v, d)}</span>`).join('')}</span></a></li>`;
    }).join('')}</ul></section>`).join('')}</div>${pied}`;
  },

  fiche(k) {
    const s = S[k];
    if (!s) return V.marches();
    const x = depart(), a = val(k).slice(x), m = mesures(a, x), q = dt(x + m.s), bg = st.gr === 'bougies';
    const pas = st.p === 20 ? 'an' : st.p === 1 && k === 'btc' && !st.reel ? 'sem' : 'trim', jour = k === 'btc' && !st.reel;
    const ech = s.u ? 1 : base() / a[m.s];
    apres(() => {
      const o = { log: st.log, f: mon, ft: axe };
      if (!bg) return courbe($('#g'), [{ n: s.n, v: a.map(v => v == null ? null : v / a[m.s] * base()), c: `var(--${k})` }], x, o);
      const J = C.btcj, suivant = x + 1, depuis = `${an(suivant)}-${String(mo(suivant) + 1).padStart(2, '0')}-01`;
      chandeliers($('#g'), jour ? bougiesJour(st.dev === 'usd' ? J.usd : J.eur.map(v => v * taux(st.dev)), J.debut, depuis, pas) : bougiesMois(a.map(v => v == null ? null : v * ech), x, pas), o);
    });
    return `
    <a class="retour" href="#marches">${I('g')}Marchés</a>
    <div class="tete"><h1>${s.n}</h1><p class="att">${s.c}</p></div>
    <section class="pile"><h2>${s.u ? `Prix de ${s.u}` : `Ce que valent 100 € placés en ${q}`}</h2>
      <dl class="mes trois">${trois(k, x).map(([d, v]) => `<div><dt>${{ usd: 'En dollars', eur: 'En euros', xpf: 'En francs Pacifique' }[d]}</dt><dd>${somme(v, d)}${k === 'or' ? `<small>${somme(v / 31.1034768, d)} le gramme</small>` : ''}</dd></div>`).join('')}</dl>
      <p class="att pt">${s.u ? 'Prix moyen de novembre 2026.' : 'Un indice n’a pas de prix. Valeur en novembre 2026.'} 1 € = ${nf(C.fx[N - 1], 2)} $. 1 000 XPF = 8,38 €, un taux fixe.</p></section>
    <div class="rang">${onglets('gr', [['courbe', 'Courbe'], ['bougies', 'Chandeliers']], st.gr, 'Graphique')}${periodes()}${devises()}</div>
    <details class="plus" ${st.plus ? 'open' : ''}><summary>Inflation et échelle</summary><div class="rang">${valeurs()}${echelle()}</div></details>
    <section class="pile"><h2>${bg && s.u ? `Prix de ${s.u}, en ${{ usd: 'dollars', eur: 'euros', xpf: 'XPF' }[st.dev]}` : `${mon(base())} placés en ${q}`}</h2>
      ${bg ? `<p class="att pt">Une bougie ${{ an: 'par an', trim: 'tous les 3 mois', sem: 'par semaine' }[pas]}. ${jour ? 'Calculée avec les prix de chaque jour.' : 'Calculée avec les prix moyens de chaque mois : les pics d’une seule journée n’apparaissent pas.'}</p><div class="leg"><span><i class="carre" style="background:var(--hausse)"></i>Le prix a monté</span><span><i class="carre" style="background:var(--perte)"></i>Le prix a baissé</span></div>` : ''}
      ${m.s ? `<p class="att pt">Les cours commencent en ${q}. Le graphique ne couvre pas toute la période.</p>` : ''}
      <div class="gr" id="g" aria-label="${bg ? 'Chandeliers' : 'Courbe'} : flèches gauche et droite pour lire"></div>${lire(bg ? 'bougies' : st.log ? 'log' : 'courbe')}</section>
    <dl class="mes">
      <div><dt>Rendement par an</dt><dd>${pc(m.ann)}</dd></div>
      <div><dt>Pire baisse</dt><dd>${pc(m.dd)}<small>${m.dd ? dt(x + m.da) + ' à ' + dt(x + m.db) : 'aucune'}</small></dd></div>
      <div><dt>Retour au sommet</dt><dd>${m.dd ? duree(m.retour) : '–'}<small>après la pire baisse</small></dd></div>
      <div><dt>Pire année</dt><dd>${m.pire ? pc(m.pire.v) : '–'}<small>${m.pire ? m.pire.a : 'période trop courte'}</small></dd></div></dl>
    <section class="pile"><h2>Comprendre ce placement</h2><p>${s.d}</p>
      <h3>D’où vient le gain</h3><p>${s.g}</p><h3>Ce qui peut mal tourner</h3><p>${s.r}</p>
      <div class="rang"><a class="ui-btn ui-btn--outline" href="#lecon/${s.l}">Ouvrir la leçon</a><a class="ui-btn ui-btn--ghost" href="#comparer">Comparer des placements</a></div></section>
    <details><summary>Voir les prix en tableau</summary><div class="tab" tabindex="0" role="region" aria-label="Prix en tableau"><table><thead><tr><th scope="col">Mois</th><th scope="col">Dollar</th><th scope="col">Euro</th><th scope="col">XPF</th></tr></thead><tbody>
      ${C[k].map((v, i) => i >= x && v != null && (mo(i) === 11 || i === N - 1) ? `<tr><th scope="row">${dt(i)}</th>${['usd', 'eur', 'xpf'].map(d => `<td>${somme((s.u ? v : v / C[k][x + m.s] * 100) * taux(d, i), d)}</td>`).join('')}</tr>` : '').join('')}</tbody></table></div></details>${pied}`;
  },

  comparer() {
    const K = Object.keys(S).filter(k => st.cmp.includes(k)), voulu = depart(), x = Math.max(voulu, ...K.map(k => C[k].findIndex(v => v != null)));
    const mix = K.includes('us') && K.includes('fr'), src = k => val(mix && k === 'us' ? 'usp' : k);
    const R = K.map(k => ({ k, a: src(k).slice(x) }));
    const L = R.map(({ k, a }) => {
      let pic = 0;
      return { n: S[k].n, c: `var(--${k})`, t: S[k].t, v: a.map(v => st.vue !== 'baisses' ? v / a[0] * base() : v / (pic = Math.max(pic, v)) - 1) };
    });
    apres(() => courbe($('#g'), L, x, st.vue === 'valeur' ? { log: st.log, f: mon, ft: axe } : { bas: true, f: v => pc(v), ft: v => pc(v, 0) }));
    return `
    <div class="tete"><h1>Comparer</h1><p class="att">De 2 à 4 placements, ${mon(base())} au même départ.</p></div>
    <div class="puces" role="group" aria-label="Placements">${Object.keys(S).map(k => {
      const on = K.includes(k);
      return `<button class="puce" type="button" data-cmp="${k}" aria-pressed="${on}" ${(on ? K.length < 3 : K.length > 3) ? 'disabled' : ''}>${trait(k)}${S[k].n}</button>`;
    }).join('')}</div>
    <div class="rang">${onglets('vue', [['valeur', 'Valeur'], ['baisses', 'Baisses']], st.vue, 'Vue')}${periodes()}${devises()}${valeurs()}${st.vue === 'valeur' ? echelle() : ''}</div>
    <section class="pile"><h2>${st.vue === 'valeur' ? mon(base()) + ' placés en ' : 'Distance au dernier sommet depuis '}${dt(x)}</h2>
      ${x > voulu ? '<p class="att pt">Le départ est avancé au premier cours du bitcoin. Presque tout son gain vient de ses premières années.</p>' : ''}
      ${mix ? '<p class="att pt">L’indice français ne compte pas les dividendes. Ceux des actions américaines sont donc retirés aussi.</p>' : ''}
      <div class="leg">${K.map(k => `<span>${trait(k)}${S[k].n}</span>`).join('')}</div>
      <div class="gr" id="g" aria-label="Comparaison : flèches gauche et droite pour lire les mois"></div>${lire(st.vue === 'baisses' ? 'baisses' : st.log ? 'log' : 'courbe')}</section>
    <div class="tab" tabindex="0" role="region" aria-label="Tableau de comparaison"><table><thead><tr><th scope="col">Placement</th><th scope="col">${mon(base())} valent</th><th scope="col">Par an</th><th scope="col">Pire baisse</th><th scope="col">Retour au sommet</th></tr></thead><tbody>
      ${R.map(({ k, a }) => { const m = mesures(a, x); return `<tr><th scope="row">${trait(k)}${S[k].n}</th><td>${mon(a.at(-1) / a[0] * base())}</td><td>${pc(m.ann)}</td><td>${pc(m.dd)}</td><td>${m.dd ? duree(m.retour) : '–'}</td></tr>`; }).join('')}</tbody></table></div>
    <section class="pile"><h2>Et en partant à un autre moment ?</h2><p>Gain par an d’un placement gardé 5 ans, pour tous les mois de départ connus.</p>
      <div class="tab" tabindex="0" role="region" aria-label="Autres départs"><table><thead><tr><th scope="col">Gardé 5 ans</th><th scope="col">Pire départ</th><th scope="col">Départ médian</th><th scope="col">Meilleur départ</th></tr></thead><tbody>
      ${K.map(k => { const a = src(k).filter(v => v != null), r = a.slice(0, -60).map((v, i) => (a[i + 60] / v) ** 0.2 - 1).sort((p, q) => p - q); return `<tr><th scope="row">${S[k].n}</th><td>${pc(r[0])}</td><td>${pc(r[r.length >> 1])}</td><td>${pc(r.at(-1))}</td></tr>`; }).join('')}</tbody></table></div></section>${pied}`;
  },

  rejouer() {
    const s = st.sim, champs = [['s', `Somme de départ (${DEV[st.dev][1]})`, 0, 1e8, 100], ['m', `Versement par mois (${DEV[st.dev][1]})`, 0, 1e7, 10], ['a', 'Année de départ', 2007, 2025, 1], ['f', 'Frais par an (%)', 0, 5, 0.1]];
    return `
    <div class="tete"><h1>Rejouer</h1><p class="att">Placez une somme fictive dans le passé et regardez ce qu’elle aurait vécu.</p></div>
    ${devises()}
    <div class="duo"><form class="pile" id="f"><h2>Votre scénario</h2>
      <div class="champs">${champs.map(([k, l, a, b, p]) => `<div class="ui-field"><label class="ui-label" for="s-${k}">${l}</label><input class="ui-input" id="s-${k}" name="${k}" type="number" inputmode="decimal" min="${a}" max="${b}" step="${p}" value="${s[k]}"></div>`).join('')}</div>
      <h3>Répartition</h3>
      ${Object.keys(s.r).map(k => `<div class="part"><label for="r-${k}">${S[k].n}</label><input type="range" id="r-${k}" name="${k}" min="0" max="100" step="5" value="${s.r[k]}"><output class="num" for="r-${k}">${s.r[k]} %</output></div>`).join('')}
      <p id="tot" class="pt" role="status"></p>
      <label class="inter"><input class="ui-switch" type="checkbox" role="switch" name="eq" ${s.eq ? 'checked' : ''}><span>Revenir à cette répartition chaque janvier</span></label></form><div class="pile" id="res"></div></div>
    <section class="pile"><h2>À l’aveugle</h2><p>Une vraie période de 5 ans, sans nom ni date. Tous les 3 mois, gardez ou vendez. La période se révèle à la fin.</p>
      <div id="av"><button class="ui-btn" type="button" id="go">Lancer une période</button></div></section>${pied}`;
  },

  lexique: () => `
    <div class="tete"><h1>Lexique</h1><p class="att">Chaque mot en deux phrases au plus.</p></div>
    <div class="ui-field"><label class="ui-label" for="q">Chercher un mot</label><input class="ui-input" id="q" type="search" autocomplete="off" style="max-width:420px"></div>
    <dl class="lex"></dl>${pied}`,

  lecon(k) {
    const l = LE[k];
    if (!l) return V.apprendre();
    const niv = NIV.find(n => n[0] === l.n), memes = ORDRE.filter(c => LE[c].n === l.n), suiv = ORDRE[ORDRE.indexOf(k) + 1], g = l.g;
    if (l.etapes) apres(() => etape(1)); else if (g) apres(() => g.f($('#g'), $('#g0')));
    return `<a class="retour" href="#apprendre">${I('g')}Apprendre</a>
    <article class="falc">
    <div class="tete"><h1>${l.t}</h1><p class="att">Niveau ${niv[1].toLowerCase()}, leçon ${memes.indexOf(k) + 1} sur ${memes.length}</p></div>
    <section class="phrases">${l.s.map(x => `<p>${x}</p>`).join('')}</section>
    <section class="phrases rep"><h2>Un exemple</h2>${l.e().map(x => `<p>${x}</p>`).join('')}
      ${l.lien ? `<a class="ui-btn ui-btn--outline auto" href="${l.lien[1]}" rel="noopener">${l.lien[0]}</a>` : ''}</section>
    ${l.reglage ? `<section class="pile"><h2>Changez le taux</h2>
      <div class="ui-field"><label class="ui-label" for="tx"><span>Un nouveau prêt de 100 € rapporte <b class="num" id="txv"></b> par an</span></label><input type="range" id="tx" min="0" max="8" step="0.5" value="5"></div>
      <div class="bal"><div><span>Nouveau prêt</span><span><span class="barre" style="width:72%"></span>100 €</span></div><div><span>Votre prêt</span><span><span class="barre" id="bx"></span><span id="bv" role="status"></span></span></div></div></section>` : ''}
    ${g ? `<section class="pile">${g.avant ? `<h2>${g.avant}</h2><div class="gr" id="g0" aria-label="${g.avant}"></div>` : ''}<h2>${g.t}</h2>
      ${l.etapes ? `<div class="rang" role="group" aria-label="Étapes">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="puce" data-etape="${n}">Étape ${n}</button>`).join('')}</div><p id="et" role="status"></p>` : ''}
      ${g.leg ? `<div class="leg">${g.leg.map(([n, c, t]) => `<span><i class="trait" style="color:${c};${t ? 'border-top-style:dashed' : ''}"></i>${n}</span>`).join('')}</div>` : ''}
      <div class="gr" id="g" aria-label="${g.t} : flèches gauche et droite pour lire"></div>${g.l ? lire(g.l, true) : ''}</section>` : ''}
    <section class="phrases"><h2>À retenir</h2><ul>${l.r.map(x => `<li>${x}</li>`).join('')}</ul></section>
    <section class="pile"><h2>Question</h2><fieldset><legend>${l.q[0]}</legend>${l.q[1].map((t, i) => `<label class="choix"><input type="radio" name="rep" value="${i}">${t}</label>`).join('')}</fieldset><p id="rq" role="status"></p></section>
    ${suiv ? `<a class="ui-btn auto" href="#lecon/${suiv}">Leçon suivante</a>` : '<a class="ui-btn auto" href="#marches">Voir les marchés</a>'}
    </article>${pied}`;
  },
};

function simuler() {
  const s = st.sim, tot = Object.values(s.r).reduce((a, b) => a + b, 0), res = $('#res');
  $('#tot').innerHTML = tot === 100 ? 'Total : 100 %' : `<b>Total : ${tot} %.</b> Il faut 100 % pour calculer.`;
  if (tot !== 100) { res.innerHTML = ''; return; }
  const o = scenario(s, st.dev);
  if (!o) { res.innerHTML = '<p>Les cours du bitcoin commencent en juillet 2010. Choisissez un départ en 2011 ou après.</p>'; return; }
  res.innerHTML = `<h2>De ${dt(o.i0)} à ${dt(N - 1)}</h2><dl class="mes deux">
    <div><dt>Valeur finale</dt><dd>${mon(o.v)}<small>${st.dev === 'usd' ? '' : mon(o.v * C.prix[o.i0] / C.prix[N - 1]) + ' aux prix de ' + s.a}</small></dd></div>
    <div><dt>Total versé</dt><dd>${mon(o.vers)}<small>frais payés : ${mon(o.frais)}</small></dd></div>
    <div><dt>Plus gros creux</dt><dd>${o.creux ? '−' : ''}${mon(o.creux)}<small>depuis le sommet précédent</small></dd></div>
    <div><dt>Sous le total versé</dt><dd>${o.sous} mois<small>sur ${o.A.length - 1}</small></dd></div></dl>
    <div class="leg"><span><i class="trait" style="color:var(--primary)"></i>Valeur</span><span><i class="trait" style="color:var(--muted-foreground);border-top-style:dashed"></i>Total versé</span></div>
    <div class="gr" id="g" aria-label="Valeur du scénario : flèches gauche et droite pour lire les mois"></div>
    ${lire('courbe')}<p class="att pt">Avant impôts.</p>`;
  courbe($('#g'), [{ n: 'Valeur', v: o.A, c: 'var(--primary)' }, { n: 'Total versé', v: o.D, c: 'var(--muted-foreground)', t: '5 4' }], o.i0, { h: 280, f: mon, ft: axe });
}

function aveugle() {
  const choix = ['us', 'fr', 'or', 'ob', 'btc'], k = choix[Math.floor(Math.random() * choix.length)];
  const deb = C[k].findIndex(v => v != null), x = deb + Math.floor(Math.random() * (N - deb - 60));
  const a = C[k].slice(x, x + 61).map(v => v / C[k][x] * 1000), el = $('#av');
  let i = 12, vendu = null;
  const pas = () => {
    const fin = i >= 60;
    el.innerHTML = `<div class="pile"><p>${vendu == null ? 'Vos 1 000 € valent' : 'Vous avez vendu et gardez'} <b class="num">${eu(vendu ?? a[i])}</b>.${fin ? '' : ` Mois ${i + 1} sur 61.`}</p>
      <div class="gr" id="ga" aria-label="Cours de la période cachée"></div>
      ${fin ? `<p><b>${S[k].n}</b>, de ${dt(x)} à ${dt(x + 60)}. Sans rien faire : <b>${eu(a[60])}</b>.${vendu != null ? ` En vendant : <b>${eu(vendu)}</b>.` : ''} Une seule période ne dit pas quelle décision est bonne en général.</p><button class="ui-btn auto" type="button" data-a="re">Lancer une autre période</button>`
      : `<div class="rang">${vendu == null ? '<button class="ui-btn" type="button" data-a="g">Garder 3 mois</button><button class="ui-btn ui-btn--outline" type="button" data-a="v">Tout vendre</button>' : '<button class="ui-btn" type="button" data-a="g">Avancer de 3 mois</button>'}</div>`}</div>`;
    courbe($('#ga'), [{ n: 'Valeur', v: a.slice(0, i + 1), c: 'var(--primary)' }], x, { sansDate: !fin, h: 220 });
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
      if (b.dataset.a === 're') return aveugle();
      if (b.dataset.a === 'v') vendu = a[i];
      i = Math.min(60, i + 3);
      pas();
      $('[data-a]', el).focus();
    });
  };
  pas();
}

/* Réglages communs : un clic change l'état, redessine et rend le focus */
const REGL = {
  p: v => st.p = +v, reel: v => st.reel = v === '1', log: v => st.log = v === '1', vue: v => st.vue = v, niv: v => st.niv = v, gr: v => st.gr = v,
  // 1 € vaut environ 119 XPF : les montants du scénario changent d'échelle avec la devise
  dev: v => { const r = DEV[v][2] / DEV[st.dev][2]; st.sim.s *= r; st.sim.m *= r; st.dev = v; },
  cmp: v => st.cmp = st.cmp.includes(v) ? st.cmp.filter(k => k !== v) : [...st.cmp, v],
};
$('#contenu').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b?.dataset.etape) return etape(+b.dataset.etape);
  const t = b && Object.keys(REGL).find(k => k in b.dataset);
  if (!t) return;
  const v = b.dataset[t];
  REGL[t](v);
  rendre(true);
  $(`[data-${t}="${v}"]`)?.focus();
});

function brancher(ecran) {
  if (ecran === 'rejouer') {
    const f = $('#f');
    f.onsubmit = e => e.preventDefault();
    f.oninput = ({ target: i }) => {
      if (i.name === 'eq') { st.sim.eq = i.checked; return simuler(); }
      if (i.value === '' || !i.checkValidity()) return;
      if (i.name in st.sim.r) { st.sim.r[i.name] = +i.value; i.nextElementSibling.textContent = i.value + ' %'; } else st.sim[i.name] = +i.value;
      simuler();
    };
    simuler();
    $('#go').onclick = aveugle;
  }
  if (ecran === 'lexique') {
    const n = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const f = () => $('.lex').innerHTML = LX.filter(l => n(l.join(' ')).includes(n($('#q').value.trim()))).map(l => `<div><dt>${l[0]}</dt><dd>${l[1]}</dd></div>`).join('') || '<div><dt>Aucun mot trouvé</dt><dd>Essayez un mot plus court.</dd></div>';
    $('#q').oninput = f;
    f();
  }
  if ($('#tx')) {
    const f = () => {
      const t = +$('#tx').value / 100, p = t ? 3 * (1 - (1 + t) ** -10) / t + 100 * (1 + t) ** -10 : 130;
      $('#txv').textContent = eu(t * 100);
      $('#bx').style.width = p * 0.72 + '%';
      $('#bv').textContent = `${nf(p)} €, ${p > 100.5 ? 'vous le vendez plus cher' : p < 99.5 ? 'vous le vendez moins cher' : 'le prix ne change pas'}`;
    };
    $('#tx').oninput = f;
    f();
  }
}

const insec = h => h.replace(/(^|>)[^<]+/g, t => t.replace(/ (?=[:;!?%€$»]|XPF)/g, '\u00a0').replace(/(\d) (?=ans|an\b|mois|minutes|000)/g, '$1\u00a0'));
$('#contenu').addEventListener('change', e => {
  if (e.target.name !== 'rep') return;
  const k = location.hash.split('/')[1], q = LE[k].q, ok = +e.target.value === q[2];
  if (ok && !st.faites.includes(k)) st.faites.push(k);
  $('#rq').innerHTML = insec(`<b>${ok ? 'Oui.' : 'Non, pas tout à fait.'}</b> ${q[3]}${ok ? ' La leçon est faite.' : ' Vous pouvez réessayer.'}`);
});

/* Leçon sur les chandeliers : la bougie se construit, puis les vraies bougies de l'or */
const ETAPES = [
  'Le gros rectangle va du prix du début au prix de la fin. Ici : de 100 € à 120 €.',
  'La fin est plus haute que le début. Le prix a monté : la bougie est verte.',
  'Ici, le prix commence à 120 € et finit à 100 €. Le prix a baissé : la bougie est rouge.',
  'On ajoute un trait fin. En haut, le prix le plus haut : 130 €. En bas, le prix le plus bas : 90 €.',
  'Voici de vraies bougies : le prix d’une once d’or. Il y a une bougie par an.',
];
function etape(n) {
  document.querySelectorAll('[data-etape]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.etape === n));
  $('#et').textContent = insec(ETAPES[n - 1]);
  const vieux = $('#g'), el = document.createElement('div');
  el.id = 'g'; el.className = 'gr';
  vieux.replaceWith(el);
  if (n < 5) return schemaBougie(el, n);
  el.setAttribute('aria-label', 'Bougies de l’or : flèches gauche et droite pour lire');
  chandeliers(el, bougiesMois(C.or, 0, 'an'), { ft: v => sommeAxe(v, 'eur') });
}

$('#contenu').addEventListener('toggle', e => { if (e.target.matches('.plus')) st.plus = e.target.open; }, true);

let suite = [];
const apres = f => suite.push(f);
const NAV = [['apprendre', 'Apprendre'], ['marches', 'Marchés'], ['comparer', 'Comparer'], ['rejouer', 'Rejouer'], ['lexique', 'Lexique']];
function rendre(garde) {
  const [e, k] = (location.hash.slice(1) || 'apprendre').split('/');
  if (e === 'contenu') return $('#contenu').focus();
  const ecran = V[e] ? e : 'apprendre', actif = { lecon: 'apprendre', fiche: 'marches' }[ecran] || ecran;
  $('.nav').innerHTML = NAV.map(([a, b]) => `<a href="#${a}" ${a === actif ? 'aria-current="page"' : ''}>${I(a)}${b}</a>`).join('');
  suite = [];
  $('#contenu').innerHTML = insec(V[ecran](k));
  suite.forEach(f => f());
  brancher(ecran);
  document.title = $('h1').textContent + ' : Boussole, maquette';
  if (!garde) scrollTo(0, 0);
}

const racine = document.documentElement, bt = $('#bouton-theme');
const majTheme = () => {
  const t = racine.dataset.theme || '';
  bt.innerHTML = I(t || 'sys');
  bt.setAttribute('aria-label', `Thème : ${{ '': 'celui du système', light: 'clair', dark: 'sombre' }[t]}. Changer de thème`);
  $('[name=theme-color]').content = getComputedStyle(racine).getPropertyValue('--theme-color').trim();
};
bt.onclick = () => {
  const l = ['', 'light', 'dark'], t = l[(l.indexOf(racine.dataset.theme || '') + 1) % 3];
  if (t) racine.dataset.theme = t; else delete racine.dataset.theme;
  try { t ? localStorage.setItem('skazy-outils:theme', t) : localStorage.removeItem('skazy-outils:theme'); } catch { /* stockage refusé */ }
  majTheme();
};
majTheme();
addEventListener('hashchange', () => rendre());
rendre();
