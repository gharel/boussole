// Chaque écran, de 320 à 1440 px, en clair et en sombre : débordements et accessibilité.
import { aller, debordements, ECRANS, expect, ouvrir, TAILLES, test, violationsAxe } from './outils';

for (const graphique of ['courbe', 'chandeliers'] as const)
  test(`aucun débordement (${graphique}, XPF)`, async ({ page }) => {
    test.setTimeout(120_000);
    await ouvrir(page, '', { devise: 'xpf', graphique, fichier: { nom: 'Un placement au nom très long pour voir', devise: 'eur', debut: '2015-01', valeurs: Array.from({ length: 120 }, (_, i) => 100 + i) } });
    for (const t of TAILLES) {
      await page.setViewportSize(t);
      for (const e of ECRANS) {
        await aller(page, e);
        expect(await debordements(page), `${e} à ${t.width} px`).toEqual([]);
      }
    }
  });

for (const colorScheme of ['light', 'dark'] as const)
  for (const width of [390, 1440])
    test(`accessibilité (${colorScheme}, ${width} px)`, async ({ page }) => {
      test.setTimeout(180_000);
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize({ width, height: 900 });
      await ouvrir(page, '', { graphique: 'chandeliers', faites: ['inflation'], fichier: { nom: 'Un placement au nom très long pour voir', devise: 'eur', debut: '2015-01', valeurs: Array.from({ length: 120 }, (_, i) => 100 + i) } });
      for (const e of ECRANS) {
        await aller(page, e);
        expect(await violationsAxe(page), e).toEqual([]);
      }
    });
