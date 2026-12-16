// iPhone (WebKit), à la largeur d’un 12 mini et au zoom d’affichage (320 px).
import { aller, debordements, ECRANS, expect, ouvrir, test } from './outils';

test('iPhone : écrans sans débordement, lecture au doigt', async ({ page }) => {
  test.setTimeout(120_000);
  await ouvrir(page, '', { devise: 'xpf', graphique: 'chandeliers', entiere: true });
  for (const width of [375, 320]) {
    await page.setViewportSize({ width, height: 700 });
    for (const e of ECRANS) {
      await aller(page, e);
      expect(await debordements(page), `${e} à ${width} px`).toEqual([]);
    }
  }
  await aller(page, '#fiche/or');
  await page.getByRole('slider').tap();
  await expect(page.locator('.bulle')).toBeVisible();
  await expect(page.locator('.bulle')).toContainText('XPF');
});

test('iPhone : la date du meilleur moment au toucher', async ({ page }) => {
  await ouvrir(page, '#marches');
  await page.getByRole('button', { name: 'Sur plusieurs années' }).tap();
  await page.getByRole('button', { name: /Au meilleur moment/ }).first().tap();
  await expect(page.locator('.info__bulle.ouverte')).toContainText('placés au plus bas');
  await page.locator('h1').tap();
  await expect(page.locator('.info__bulle.ouverte')).toHaveCount(0);
});
