import AxeBuilder from '@axe-core/playwright';
import { test as base, expect, type BrowserContext, type Page } from '@playwright/test';
import { LECONS } from '../../src/donnees/lecons';

/** Aucun test n’appelle les vrais services : réponses figées du cours du jour. */
export async function simulerDirect(context: BrowserContext): Promise<void> {
  await context.route('https://community-api.coinmetrics.io/**', (r) => {
    const hier = r.request().url().includes('start_time');
    const data = Object.entries(hier ? { btc: 45000, dot: 0.55, eth: 1400, eur: 1.08 } : { btc: 44000, dot: 0.54, eth: 1375, eur: 1.07 }).map(([asset, v]) => ({ asset, time: new Date(Date.now() - (hier ? 864e5 : 0)).toISOString(), ReferenceRateUSD: String(v) }));
    return r.fulfill({ json: { data }, headers: { 'access-control-allow-origin': '*' } });
  });
  await context.route('https://www.tradingview-widget.com/**', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="fr"><title>TradingView</title><body><p>Cours simulés</p></body></html>' }));
  await context.route('https://api.gold-api.com/**', (r) => r.fulfill({ json: { currency: 'USD', price: r.request().url().endsWith('XAU') ? 3657.28 : 42.08, updatedAt: new Date().toISOString() }, headers: { 'access-control-allow-origin': '*' } }));
}

/** Échoue sur toute erreur JavaScript ou console pendant le test. */
export const test = base.extend<{ erreurs: string[] }>({
  erreurs: [
    async ({ page, context }, use) => {
      await simulerDirect(context);
      const erreurs: string[] = [];
      page.on('pageerror', (e) => erreurs.push(e.message));
      page.on('console', (m) => {
        if (m.type() === 'error' && !m.text().includes('ERR_INTERNET_DISCONNECTED')) erreurs.push(m.text());
      });
      await use(erreurs);
      expect(erreurs, 'erreurs dans la console').toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

export const ECRANS = ['#apprendre', '#marches', '#fiche/us', '#fiche/btc', '#fiche/or', '#fiche/ob', '#fiche/obus', '#fiche/ag', '#fiche/eth', '#fiche/dot', '#fiche/dol', '#fiche/eu', '#fiche/ep', '#fiche/rien', '#comparer', '#comparer/us-ob-or-btc/10/xpf/baisses/reel', '#comparer/obus-eth-dot-dol/5/xpf/valeur', '#rejouer', '#aveugle', '#lexique', '#reglages', '#sources', '#conseils', '#offres', '#repartition', ...LECONS.map((l) => `#lecon/${l.id}`)];
export const TAILLES = [
  { width: 320, height: 640 },
  { width: 390, height: 844 },
  { width: 820, height: 1180 },
  { width: 1440, height: 900 },
];

/** Ouvre une ancre et attend les cours. `etat` : réglages déjà gardés sur l’appareil. */
export async function ouvrir(page: Page, ancre = '', etat?: object): Promise<void> {
  if (etat) await page.addInitScript((e) => localStorage.setItem('boussole:etat', JSON.stringify(e)), etat);
  await page.goto(`./${ancre}`);
  await expect(page.locator('#lancement')).toHaveCount(0);
  await expect(page.locator('main h1')).not.toHaveText(/Chargement/);
}
export async function aller(page: Page, ancre: string): Promise<void> {
  await page.evaluate((a) => {
    location.hash = a;
  }, ancre);
  await expect(page.locator('main h1')).toHaveCount(1);
  await page.waitForTimeout(40);
}

export async function violationsAxe(page: Page): Promise<string[]> {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
  return r.violations.map((v) => `${v.id} : ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}
/** Défilement horizontal de la page, ou élément coupé à droite hors d’un tableau qui défile. */
export const debordements = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const l = document.documentElement.clientWidth;
    const r = document.documentElement.scrollWidth > l ? ['la page défile'] : [];
    for (const e of document.querySelectorAll('main *')) {
      const b = e.getBoundingClientRect();
      if (b.width && b.right > l + 1 && !e.closest('.tab, .cache, .bulle')) r.push(`${e.tagName} ${e.className}`);
    }
    return r.slice(0, 6);
  });
