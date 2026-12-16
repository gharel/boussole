/* node maquette/verifier.mjs : erreurs, débordements, axe-core, captures. Emprunte les modules de ../fonte. */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';
const r = createRequire(new URL('../../fonte/package.json', import.meta.url));
const { chromium } = r('@playwright/test'), Axe = r('@axe-core/playwright').default;
const u = new URL('index.html', import.meta.url).href, cap = fileURLToPath(new URL('captures/', import.meta.url));
mkdirSync(cap, { recursive: true });
const b = await chromium.launch({ args: ['--mute-audio'] });
let ko = 0;
const dit = (...a) => { ko++; console.log(...a); };
for (const w of [320, 390, 820, 1440]) for (const t of ['light', 'dark']) {
  const c = await b.newContext({ viewport: { width: w, height: w < 500 ? 844 : 900 }, colorScheme: t, hasTouch: w < 900, isMobile: w < 500 });
  const p = await c.newPage();
  p.on('pageerror', e => dit('ERREUR', e.message));
  for (const e of ['apprendre', 'marches', 'fiche/us', 'fiche/btc', 'comparer', 'rejouer', 'lexique', ...['inflation', 'courbe', 'action', 'obligation', 'risque', 'arnaque', 'bougies', 'composes', 'etf', 'or', 'taux', 'diversifier', 'crypto', 'change', 'dividendes', 'frais', 'dca', 'log'].map(l => 'lecon/' + l)]) {
    await p.goto(u + '#' + e);
    await p.waitForTimeout(120);
    const d = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (d > 0) dit('DEBORDE', w, e, d);
    if (w !== 390 && w !== 1440) continue;
    const a = await new Axe({ page: p }).analyze();
    for (const v of a.violations) dit('AXE', w, t, e, v.id, v.nodes.length, String(v.nodes[0].target), v.nodes[0].any[0]?.message ?? '');
    await p.screenshot({ path: `${cap}${e.replace('/', '-')}-${w}-${t}.png` });
  }
  await p.goto(u + '#rejouer');
  await p.click('#go');
  for (let i = 0; i < 16; i++) await p.click('#av [data-a=g]');
  if (!await p.locator('#av [data-a=re]').count()) dit('AVEUGLE sans fin');
  await p.goto(u + '#fiche/or');
  await p.click('[data-gr=bougies]');
  for (const [k, per, dev] of [['or', 20, 'eur'], ['or', 10, 'xpf'], ['us', 20, 'usd'], ['btc', 1, 'usd'], ['btc', 5, 'xpf'], ['ob', 5, 'xpf'], ['btc', 20, 'eur']]) {
    await p.goto(u + '#fiche/' + k);
    await p.click(`[data-p="${per}"]`);
    await p.click(`[data-dev=${dev}]`);
    const d = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (d > 0) dit('DEBORDE bougies', w, k, d);
    if (w === 390 || w === 1440) {
      const a = await new Axe({ page: p }).analyze();
      for (const x of a.violations) dit('AXE bougies', w, t, k, x.id, String(x.nodes[0].target), x.nodes[0].any[0]?.message ?? '');
      await p.screenshot({ path: `${cap}bougies-${k}-${per}-${dev}-${w}-${t}.png`, fullPage: true });
    }
  }
  await p.goto(u + '#rejouer');
  await p.click('[data-dev=xpf]');
  if (await p.inputValue('#s-s') !== '100000') dit('DEVISE', await p.inputValue('#s-s'));
  if (w === 390) await p.screenshot({ path: `${cap}rejouer-xpf-${w}-${t}.png`, fullPage: true });
  await p.goto(u + '#marches');
  if (w === 390 || w === 1440) await p.screenshot({ path: `${cap}marches-xpf-${w}-${t}.png` });
  await p.goto(u + '#lecon/bougies');
  for (const n of [1, 2, 3, 4, 5]) {
    await p.click(`[data-etape="${n}"]`);
    if (w === 390) await p.locator('#g').screenshot({ style: '.nav{visibility:hidden}', path: `${cap}etape-${n}-${t}.png` });
  }
  await p.locator('#g').focus();
  await p.keyboard.press('ArrowLeft');
  if (!await p.locator('.bulle').isVisible()) dit('CLAVIER bougies');
  await p.check('[name=rep][value="1"]');
  if (!(await p.textContent('#rq')).startsWith('Oui')) dit('QUESTION');
  await p.goto(u + '#comparer');
  await p.click('[data-cmp=btc]');
  await p.click('[data-vue=baisses]');
  await p.locator('#g').focus();
  await p.keyboard.press('ArrowLeft');
  if (!await p.locator('.bulle').isVisible()) dit('CLAVIER');
  if (w >= 390) await p.screenshot({ path: `${cap}comparer-baisses-${w}-${t}.png` });
  await c.close();
}
await b.close();
console.log(ko ? ko + ' problème(s)' : 'Tout est bon');
