import AxeBuilder from '@axe-core/playwright';
import { test as base, expect, type Page } from '@playwright/test';
import { LECONS } from '../../src/donnees/lecons';

/** Échoue sur toute erreur JavaScript ou console pendant le test. */
export const test = base.extend<{ erreurs: string[] }>({
  erreurs: [
    async ({ page }, use) => {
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

export const ECRANS = ['#apprendre', '#marches', '#fiche/us', '#fiche/btc', '#fiche/or', '#fiche/ob', '#fiche/ep', '#fiche/rien', '#comparer', '#comparer/us-ob-or-btc/10/xpf/baisses/reel', '#fiche/me', '#rejouer', '#lexique', '#reglages', '#sources', ...LECONS.map((l) => `#lecon/${l.id}`)];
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
