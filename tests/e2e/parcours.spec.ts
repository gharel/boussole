import { aller, expect, ouvrir, test } from './outils';

test('première ouverture, leçon faite, progression gardée', async ({ page }) => {
  await ouvrir(page);
  await expect(page.getByText('Elle ne vous conseille aucun achat')).toBeVisible();
  await page.getByRole('link', { name: 'Commencer la première leçon' }).click();
  await expect(page.locator('h1')).toBeFocused();
  await page.getByLabel('plus de choses').check();
  await expect(page.getByText('Non, pas tout à fait.')).toBeVisible();
  await page.getByLabel('moins de choses').check();
  await page.getByLabel('Les prix montent').check();
  await expect(page.getByText('2 sur 3.')).toBeVisible();
  await page.getByLabel('Vous pouvez acheter moins').check();
  await expect(page.getByText('Bravo, la leçon est faite.')).toBeVisible();
  await page.reload();
  await page.goto('./#apprendre');
  await expect(page.getByText('1 sur 6 faites')).toBeVisible();
  await expect(page.getByText('Bienvenue dans Boussole')).toHaveCount(0);
});

test('leçon des chandeliers : cinq étapes, puis lecture au clavier', async ({ page }) => {
  await ouvrir(page, '#lecon/bougies');
  await expect(page.getByRole('img', { name: 'Une bougie : début 100 €, fin 120 €' })).toBeVisible();
  await page.getByRole('button', { name: 'Étape 4' }).click();
  await expect(page.getByRole('img', { name: /plus bas 90/ })).toBeVisible();
  await page.getByRole('button', { name: 'Étape 5' }).click();
  const g = page.getByRole('slider', { name: /Prix d’une once d’or/ });
  await g.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('.bulle')).toBeVisible();
  await expect(page.locator('.bulle')).toContainText('Plus haut');
  await expect(g).toHaveAttribute('aria-valuetext', /(Hausse|Baisse).*Début.*Plus bas/);
});

test('fiche : trois devises, chandeliers, inflation absente en dollars', async ({ page }) => {
  await ouvrir(page, '#fiche/btc');
  await expect(page.getByText(/soit .*\$ ou .*XPF/).first()).toBeVisible();
  await expect(page.getByText(/Prix du \d/)).toBeVisible();
  await expect(page.getByRole('button', { name: '10 ans' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Depuis 2010' }).click();
  await expect(page.getByText(/quelques centimes/)).toBeVisible();
  await page.getByRole('button', { name: 'Chandeliers' }).click();
  await page.getByRole('button', { name: '1 an', exact: true }).click();
  await expect(page.getByText(/par semaine\. Calculée avec les prix de chaque jour/)).toBeVisible();
  await page.getByText(/^Affichage/).click();
  await page.getByRole('button', { name: 'Après inflation' }).click();
  await expect(page.getByText(/tous les 3\smois\. Calculée avec les prix moyens/)).toBeVisible();
  await page.getByRole('button', { name: 'Dollar' }).click();
  await expect(page.getByRole('button', { name: 'Après inflation' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: /en dollars/ })).toBeVisible();
});

test('comparer : 2 à 4 placements, adresse partagée, retour à l’écran précédent', async ({ page }) => {
  await ouvrir(page, '#marches');
  await page.getByRole('link', { name: 'Comparer' }).click();
  await page.getByRole('button', { name: 'Bitcoin' }).click();
  await expect(page.getByText(/La période passe à 10\sans/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Épargne au taux de la BCE' })).toBeDisabled();
  await page.getByRole('button', { name: 'Mieux voir toutes les courbes' }).click();
  await expect(page.getByRole('button', { name: 'Revenir à l’échelle normale' })).toBeVisible();
  await page.getByRole('button', { name: '20 ans' }).click();
  await expect(page.getByText(/Le départ est avancé/)).toBeVisible();
  await page.getByText(/^Affichage/).click();
  await page.getByRole('button', { name: 'Baisses' }).click();
  await page.getByRole('button', { name: 'XPF' }).click();
  await expect(page).toHaveURL(/#comparer\/us-ob-or-btc\/20\/xpf\/baisses$/);
  await expect(page.getByRole('button', { name: 'XPF' })).toBeFocused();
  await page.goBack();
  await expect(page.locator('h1')).toHaveText('Marchés');
  await aller(page, '#comparer/us-or/5/usd/valeur');
  await expect(page.getByRole('heading', { name: /100 \$ placés/ })).toBeVisible();
});

test('lexique et réglages : recherche, export, import, effacement', async ({ page }) => {
  await ouvrir(page, '#lexique');
  await page.getByLabel('Chercher un mot').fill('echeance');
  await expect(page.locator('dt')).toHaveText(['Échéance']);
  await aller(page, '#reglages');
  await page.getByRole('button', { name: 'XPF' }).click();
  const [fichier] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Exporter' }).click()]);
  await page.getByRole('button', { name: 'Tout effacer' }).click();
  await page.getByRole('button', { name: 'Effacer', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Euro' })).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#fichier-import').setInputFiles(await fichier.path());
  await page.getByRole('button', { name: 'Remplacer' }).click();
  await expect(page.getByRole('button', { name: 'XPF' })).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#fichier-import').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await expect(page.getByText('Ce fichier ne vient pas de Boussole.')).toBeVisible();
});

test('hors ligne : l’appli et les derniers cours restent là', async ({ page, context }) => {
  await ouvrir(page, '#marches');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(async () => (await (await caches.open('boussole-cours')).keys()).length)).toBe(2);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText(/Dernier mois/)).toBeVisible();
  await aller(page, '#lecon/or');
  await expect(page.locator('h1')).toHaveText('L’or');
});

test('première ouverture sans cours : message et nouvel essai', async ({ page, erreurs }) => {
  await page.route('**/donnees/*.json', (r) => r.fulfill({ status: 503 }));
  await page.goto('./');
  await expect(page.locator('h1')).toHaveText('Cours indisponibles');
  await page.unroute('**/donnees/*.json');
  await page.getByRole('button', { name: 'Réessayer' }).click();
  await expect(page.locator('h1')).toHaveText('Apprendre');
  erreurs.length = 0;
});

test('rejouer : total à 100 %, devise, enregistrement, réouverture', async ({ page }) => {
  await ouvrir(page, '#rejouer');
  await expect(page.getByText('Valeur finale').first()).toBeVisible();
  await page.getByLabel('Or', { exact: true }).fill('20');
  await expect(page.getByRole('status').filter({ hasText: /Total\s: 110\s%/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Pas encore de résultat' })).toBeVisible();
  await page.getByLabel('Or', { exact: true }).fill('10');
  await page.getByRole('button', { name: 'XPF' }).click();
  await expect(page.getByLabel(/Somme de départ/)).toHaveValue('100000');
  await page.getByLabel('Nom du scénario').fill('Prudent');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByLabel(/Somme de départ/).fill('500');
  await page.reload();
  await expect(page.getByLabel(/Somme de départ/)).toHaveValue('500');
  await page.getByRole('button', { name: 'Ouvrir Prudent' }).click();
  await expect(page.getByLabel(/Somme de départ/)).toHaveValue('100000');
  await page.getByRole('button', { name: 'Supprimer Prudent' }).click();
  await expect(page.getByRole('button', { name: 'Ouvrir Prudent' })).toHaveCount(0);
});

test('à l’aveugle : aucun indice avant la fin, puis la période', async ({ page }) => {
  await ouvrir(page, '#apprendre');
  await page.getByRole('link', { name: /Jouer à l’aveugle/ }).click();
  const bloc = page.locator('main');
  await page.getByRole('button', { name: 'Lancer une période' }).click();
  await bloc.getByRole('slider').focus();
  for (let i = 0; i < 16; i++) {
    const html = await bloc.evaluate((e) => e.outerHTML.replace(/ (d|x|y)="[^"]*"/g, ''));
    expect(html).not.toMatch(/États-Unis|Obligation|Bitcoin|\bOr\b|20[012]\d|janvier|septembre|--(us|or|ob|btc)\b/);
    const b = bloc.getByRole('button');
    await b.nth(i === 2 ? 1 : i === 4 ? 2 : i === 6 ? 1 : 0).click();
    await expect(b.first()).toBeFocused();
  }
  await expect(bloc.getByText(/C’était/)).toBeVisible();
  await expect(bloc.getByText(/Sans rien faire/)).toBeVisible();
});

test('leçon : devinette, mot expliqué, mois à trouver, essai', async ({ page }) => {
  await ouvrir(page, '#lecon/risque');
  await page.getByRole('button', { name: /^20\s€/ }).or(page.locator('.rep .puce').first()).first().click();
  await expect(page.getByText(/Bien vu|Surprise/)).toBeVisible();
  await page.locator('.mot').first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.mot').first()).toBeFocused();
  const g = page.getByRole('slider', { name: /Les baisses des actions/ });
  await g.focus();
  await page.keyboard.press('Home');
  await page.getByRole('button', { name: /^Valider/ }).click();
  await expect(page.getByText(/plus tard/)).toBeVisible();
  await g.focus();
  await page.keyboard.press('Home');
  for (let i = 0; i < 28; i++) await page.keyboard.press('ArrowRight');
  await page.getByRole('button', { name: /^Valider/ }).click();
  await expect(page.getByText(/C’était mars 2009/)).toBeVisible();
  await page.getByRole('link', { name: 'Essayer' }).click();
  await expect(page.locator('h1')).toHaveText('Comparer');
});

test('rejouer : virgule acceptée, saisie illisible signalée', async ({ page }) => {
  await ouvrir(page, '#rejouer');
  const frais = page.getByLabel(/Frais par an/);
  await expect(frais).toHaveValue('0,3');
  await frais.fill('abc');
  await expect(page.getByText(/Écrivez un nombre/)).toBeVisible();
  await frais.fill('2,5');
  await page.reload();
  await expect(frais).toHaveValue('2,5');
});
