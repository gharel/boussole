import type { Page } from '@playwright/test';
import { aller, debordements, expect, ouvrir, test, violationsAxe } from './outils';

/** Tourne les pages d’une leçon jusqu’à un titre. */
async function tourner(page: Page, titre: string) {
  for (let i = 0; i < 9 && !(await page.getByRole('heading', { name: titre }).isVisible()); i++) await page.getByRole('button', { name: /^(Suivant|Passer)$/ }).click();
}

test('première ouverture, leçon faite, progression gardée', async ({ page }) => {
  await ouvrir(page);
  await expect(page.getByText('Elle ne vous conseille aucun achat')).toBeVisible();
  await page.getByRole('link', { name: 'Commencer la première leçon' }).click();
  await expect(page.locator('h1')).toBeFocused();
  await tourner(page, 'Question 1 sur 3');
  await page.getByLabel('plus de choses').check();
  await expect(page.getByText('Non, pas tout à fait.')).toBeVisible();
  await page.getByLabel('moins de choses').check();
  await page.getByRole('button', { name: 'Question suivante' }).click();
  await expect(page.getByRole('heading', { name: 'Question 2 sur 3' })).toBeVisible();
  await page.getByLabel('Les prix montent').check();
  await page.getByRole('button', { name: 'Question suivante' }).click();
  await page.getByLabel('Vous pouvez acheter moins').check();
  await expect(page.getByText('Bravo, la leçon est faite.')).toBeVisible();
  await page.reload();
  await page.goto('./#apprendre');
  await expect(page.getByText('1 sur 6 faites')).toBeVisible();
  await expect(page.getByText('Bienvenue dans Boussole')).toHaveCount(0);
  await expect(page.getByRole('link', { name: /^À suivre/ })).toContainText('Lire une courbe');
  await expect(page.getByRole('heading', { name: 'La question du jour' })).toBeVisible();
});

test('leçon des chandeliers : cinq étapes, puis lecture au clavier', async ({ page }) => {
  await ouvrir(page, '#lecon/bougies', { entiere: true });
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
  await expect(page.getByText(/Prix de \d+\sh\s\d+.*en 24\sh/)).toBeVisible();
  await expect(page.getByRole('button', { name: '10 ans' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Depuis 2010' }).click();
  await expect(page.getByText(/quelques centimes/)).toBeVisible();
  await page.getByRole('button', { name: 'Chandeliers' }).click();
  await page.getByRole('button', { name: '1 an', exact: true }).click();
  await expect(page.getByText(/par semaine\. Calculée avec les prix de chaque jour/)).toBeVisible();
  await page.getByText(/^Affichage/).click();
  await page.getByRole('button', { name: 'Après inflation' }).click();
  await expect(page.getByText(/tous les 3\smois\. Calculée avec les prix moyens/)).toBeVisible();
  await page.getByRole('main').getByRole('button', { name: 'Dollar' }).click();
  await expect(page.getByRole('button', { name: 'Après inflation' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: /en dollars/ })).toBeVisible();
});

test('cours du jour : prix, rafraîchissement, coupure, panne', async ({ page, context, erreurs }) => {
  await page.clock.install();
  let appels = 0;
  page.on('request', (r) => {
    if (r.url().includes('paging_from=end')) appels++;
  });
  await ouvrir(page, '#marches');
  const ligne = (nom: string) => page.locator('.jour li').filter({ has: page.locator('b', { hasText: new RegExp(`^${nom}$`) }) });
  await expect(ligne('Bitcoin')).toContainText(/41\s121\s€/);
  await expect(ligne('Bitcoin')).toContainText(/−1,31\s% en 24\sh/);
  await expect(ligne('Euro')).toContainText(/1,0700\s\$/);
  await expect(ligne('Dollar')).toContainText(/0,9346\s€/);
  await expect(ligne('Obligation d’État États-Unis')).toContainText(/\d,\d\d\s%/);
  expect(appels).toBe(1);
  await page.clock.fastForward('05:00');
  await expect.poll(() => appels).toBe(2);
  await page.getByRole('button', { name: 'Actualiser' }).click();
  await expect.poll(() => appels).toBe(3);
  await page.reload();
  await expect.poll(() => appels).toBe(4);
  await aller(page, '#reglages');
  await page.getByLabel('Cours du jour en direct').uncheck();
  await aller(page, '#marches');
  await expect(page.getByText(/Le direct est coupé/)).toBeVisible();
  await page.getByRole('button', { name: 'Actions et ETF' }).click();
  await expect(page.getByText(/ces cours ne sont pas affichés/)).toBeVisible();
  await expect(page.locator('.cadre-tv')).toHaveCount(0);
  await page.getByRole('button', { name: 'Aujourd’hui' }).click();
  await expect(page.getByRole('button', { name: 'Actualiser' })).toHaveCount(0);
  await page.clock.fastForward('10:00');
  expect(appels).toBe(4);
  for (const u of ['https://community-api.coinmetrics.io/**', 'https://api.gold-api.com/**']) await context.route(u, (r) => r.abort());
  await aller(page, '#reglages');
  await page.getByLabel('Cours du jour en direct').check();
  await aller(page, '#marches');
  await expect(page.getByText(/Le direct ne répond pas/)).toBeVisible();
  await expect(ligne('Bitcoin')).toContainText(/\d+\s\p{L}+\s20\d\d/u);
  erreurs.length = 0;
});

test('crypto récente : périodes possibles seulement', async ({ page }) => {
  await ouvrir(page, '#fiche/dot');
  await expect(page.getByRole('button', { name: '5 ans', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: '10 ans', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Depuis 2020' }).click();
  await expect(page.getByText(/Les cours commencent en août 2020/)).toBeVisible();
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
  await expect(page.getByRole('main').getByRole('button', { name: 'Euro' })).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#fichier-import').setInputFiles(await fichier.path());
  await page.getByRole('button', { name: 'Remplacer' }).click();
  await expect(page.getByRole('button', { name: 'XPF' })).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#fichier-import').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await expect(page.getByText('Ce fichier ne vient pas de Boussole.')).toBeVisible();
});

test('hors ligne : l’appli et les derniers cours restent là', async ({ page, context }) => {
  await ouvrir(page, '#marches');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(async () => (await (await caches.open('boussole-cours')).keys()).length)).toBe(5);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('button', { name: 'Sur plusieurs années' }).click();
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
  await page.getByRole('button', { name: 'Suivant' }).click();
  await expect(page.getByRole('group', { name: /^Page 2 sur/ })).toBeFocused();
  await expect(page.getByRole('slider', { name: /Les baisses des actions/ })).toBeVisible();
  await page.getByRole('button', { name: 'Précédent' }).click();
  await expect(page.getByText(/Bien vu|Surprise/)).toBeVisible();
  await page.getByRole('button', { name: 'Tout voir sur une page' }).click();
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

test('pire et meilleur moment : dates au survol, au clavier ; conseils et offres', async ({ page }) => {
  await ouvrir(page, '#marches');
  await page.getByRole('button', { name: 'Sur plusieurs années' }).click();
  const pire = page.getByRole('button', { name: /Au pire moment/ }).first();
  const meilleur = page.getByRole('button', { name: /Au meilleur moment/ }).first();
  const bulle = page.locator('.info__bulle.ouverte');
  await expect(bulle).toHaveCount(0);
  await pire.hover();
  await expect(bulle).toContainText(/placés\sau\splus\shaut,\sen\s\p{L}+\s\d{4},\set\srevendus\sen\s\p{L}+\s\d{4}/u);
  await page.mouse.move(0, 0);
  await expect(bulle).toHaveCount(0);
  await meilleur.focus();
  await expect(bulle).toContainText('Personne ne connaît ces dates');
  await expect(bulle).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Escape');
  await expect(bulle).toHaveCount(0);
  await page.getByRole('link', { name: 'Conseils', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Bien diversifier' })).toBeVisible();
  await page.getByRole('link', { name: /quatre offres gratuites/ }).click();
  await expect(page.getByRole('heading', { name: 'Robo-advisor', exact: true })).toBeVisible();
  await expect(page.getByRole('row', { name: /N26/ })).toContainText(/2,98\s€.*1,80\s€/);
});

test('favoris en premier, répartition, tarifs anciens', async ({ page }) => {
  await ouvrir(page, '#fiche/btc');
  await page.getByRole('button', { name: 'Favori' }).click();
  await aller(page, '#marches');
  await expect(page.locator('.jour > .liste > li')).toHaveCount(1);
  await page.getByText('Choisir mes favoris').click();
  await page.getByRole('group', { name: 'Favoris' }).getByRole('button', { name: 'Or', exact: true }).click();
  await expect(page.locator('.jour > .liste > li')).toHaveCount(2);
  await page.reload();
  await expect(page.locator('.jour > .liste > li')).toHaveCount(2);
  await aller(page, '#repartition');
  await expect(page.getByText(/3\ssortes\sde\splacements/)).toBeVisible();
  await page.getByLabel('Or', { exact: true }).fill('0');
  await expect(page.getByText('Ce que ce partage a vécu')).toHaveCount(0);
  await page.getByLabel('Bitcoin').fill('10');
  await expect(page.getByText(/Une\scrypto\speut\stout\sperdre/)).toBeVisible();
  await expect(page.getByRole('row', { name: /Votre partage/ })).toBeVisible();
  await page.getByRole('link', { name: 'Continuer dans Rejouer' }).click();
  await expect(page.getByLabel('Bitcoin')).toHaveValue('10');
  await expect(page.getByText('Valeur finale').first()).toBeVisible();
  await aller(page, '#offres');
  await expect(page.getByText(/plus\sde\strois\smois/)).toHaveCount(0);
  await page.clock.setFixedTime(new Date('2027-04-01'));
  await aller(page, '#conseils');
  await aller(page, '#offres');
  await expect(page.getByText(/plus\sde\strois\smois/)).toBeVisible();
});

test('conseils : argent de secours, répartition recommandée, points cochés', async ({ page }) => {
  await ouvrir(page, '#conseils');
  await page.getByLabel(/Vos dépenses par mois/).fill('1500');
  await expect(page.getByText(/4\s500\s€\sà\s9\s000\s€/)).toBeVisible();
  const profil = page.getByRole('group', { name: 'Profil', exact: true });
  await expect(profil.getByRole('button', { name: 'Équilibré' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.reco li')).toHaveCount(6);
  await expect(page.locator('.reco li').first()).toContainText(/30\sà\s60\s%/);
  await profil.getByRole('button', { name: 'Prudent' }).click();
  await expect(page.locator('.reco li').first()).toContainText(/0\sà\s20\s%/);
  await page.getByLabel(/Vérifié\s: Regardez vos dettes/).check();
  await expect(page.getByText(/1\ssur\s10\svérifiés/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/1\ssur\s10\svérifiés/)).toBeVisible();
  await profil.getByRole('button', { name: 'Dynamique' }).click();
  await page.getByRole('link', { name: 'Essayer ce partage' }).click();
  await expect(page.getByRole('slider', { name: 'Actions États-Unis' })).toHaveValue('70');
  await expect(page.getByRole('row', { name: /Votre partage/ })).toBeVisible();
});

test('somme à placer : un montant par placement, gardé d’un écran à l’autre, jamais enregistré', async ({ page }) => {
  await ouvrir(page, '#conseils');
  const champ = page.getByLabel(/Somme à placer/);
  const lignes = page.locator('.reco li');
  await champ.fill('abc');
  await expect(page.getByText(/par\sexemple\s10000/)).toBeVisible();
  await champ.fill('20 000');
  await expect(lignes.first()).toContainText(/10\s000\s€/);
  await expect(lignes.first()).toContainText(/6\s000\s€\sà\s12\s000\s€/);
  await page.getByRole('group', { name: 'Profil', exact: true }).getByRole('button', { name: 'Prudent' }).click();
  await expect(lignes.first()).toContainText(/3\s000\s€/);
  expect(await violationsAxe(page)).toEqual([]);
  await page.getByRole('link', { name: 'Essayer ce partage' }).click();
  await expect(champ).toHaveValue('20 000');
  await expect(lignes).toHaveCount(4);
  await expect(lignes.first()).toContainText(/3\s000\s€/);
  expect(await violationsAxe(page)).toEqual([]);
  await page.reload();
  await expect(champ).toHaveValue('');
});

test('placements déjà là : où ajouter la somme, sans vendre', async ({ page }) => {
  await ouvrir(page, '#conseils');
  const lignes = page.locator('.reco li');
  await page.getByText('J’ai déjà des placements').click();
  await page.getByLabel(/Actions ou ETF \(/).fill('8000');
  await expect(page.getByText(/Écrivez\sla\ssomme\sà\splacer/)).toBeVisible();
  await expect(lignes.first()).toContainText(/100\s%\sdu\stotal/);
  await page.getByLabel(/Somme à placer/).fill('1000');
  await expect(lignes.first().locator('b.num')).toHaveText(/^0\s€$/);
  await expect(page.getByText(/il\sfaut\sajouter/)).toContainText(/8\s000\s€/);
  expect(await violationsAxe(page)).toEqual([]);
  await page.getByLabel(/Somme à placer/).fill('8000');
  await expect(page.getByText(/vous\sretrouvez\sle\spartage\sprévu/)).toBeVisible();
  await page.getByLabel(/Crypto \(/).fill('300');
  await expect(page.getByText(/Aucune\spart\sn’est\sprévue/)).toBeVisible();
  await page.getByRole('link', { name: 'Essayer ce partage' }).click();
  await expect(page.getByLabel(/Actions États-Unis \(/)).toHaveValue('8000');
  await expect(page.getByText(/vous\sretrouvez\sle\spartage\sprévu/)).toBeVisible();
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  expect(await violationsAxe(page)).toEqual([]);
});

test('devise dans l’en-tête : partout, gardée, suivie par Comparer', async ({ page }) => {
  await ouvrir(page, '#conseils');
  const devise = page.locator('header').getByRole('group', { name: 'Devise' });
  await expect(devise.getByRole('button')).toHaveCount(3);
  await devise.getByRole('button', { name: 'Franc Pacifique' }).click();
  await expect(page.getByLabel(/Somme à placer \(XPF\)/)).toBeVisible();
  await aller(page, '#comparer/us-or/20/eur/valeur');
  await devise.getByRole('button', { name: 'Dollar' }).click();
  await expect(page).toHaveURL(/\/usd\//);
  await expect(devise.getByRole('button', { name: 'Dollar' })).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await aller(page, '#reglages');
  await expect(page.getByRole('main').getByRole('group', { name: 'Devise' }).getByRole('button', { name: 'Dollar' })).toHaveAttribute('aria-pressed', 'true');
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(devise).toBeHidden();
  await page.locator('header').getByRole('combobox', { name: 'Devise' }).selectOption('eur');
  await expect(page.getByRole('main').getByRole('group', { name: 'Devise' }).getByRole('button', { name: 'Euro' })).toHaveAttribute('aria-pressed', 'true');
  expect(await violationsAxe(page)).toEqual([]);
});

test('quiz de profil : la réponse la plus prudente décide', async ({ page }) => {
  await ouvrir(page, '#conseils');
  const quiz = page.getByRole('group', { name: 'Quiz de profil' });
  const repondre = async (...r: (string | RegExp)[]) => {
    for (const name of r) await quiz.getByRole('button', { name }).click();
  };
  await repondre(/Trouver mon profil/, 'Dans plus de 10 ans');
  await expect(quiz).toBeFocused();
  await quiz.locator('.reponses button').last().click();
  await repondre('Je vends tout', 'Ma vie de tous les jours ne change pas');
  await expect(quiz.getByText(/Votre profil\s: prudent/)).toBeVisible();
  await expect(quiz.getByText(/votre réaction/)).toBeVisible();
  await expect(page.getByRole('group', { name: 'Profil', exact: true }).getByRole('button', { name: 'Prudent' })).toHaveAttribute('aria-pressed', 'true');
  expect(await violationsAxe(page)).toEqual([]);
  await page.reload();
  await expect(page.locator('.reco li').first()).toContainText(/0\sà\s20\s%/);
  await repondre(/Trouver mon profil/, 'Dans moins de 3 ans');
  expect(await violationsAxe(page)).toEqual([]);
  await quiz.locator('.reponses button').last().click();
  await repondre('J’attends', 'Ma vie de tous les jours ne change pas');
  await expect(quiz.getByText('Gardez cet argent sur un livret')).toBeVisible();
});

test('leçon en pages : chaque page accessible et sans débordement', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 320, height: 640 });
  await ouvrir(page, '#lecon/taux');
  for (let i = 0; i < 9; i++) {
    expect(await violationsAxe(page), `page ${i + 1}`).toEqual([]);
    expect(await debordements(page), `page ${i + 1}`).toEqual([]);
    const suivant = page.getByRole('button', { name: /^(Suivant|Passer)$/ });
    if (!(await suivant.count())) break;
    await suivant.click();
  }
  await expect(page.getByRole('heading', { name: 'À vous d’essayer' })).toBeVisible();
});

test('retour sur une liste : mêmes filtres et même position, quel que soit le lien', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await ouvrir(page, '#marches');
  await page.getByRole('button', { name: 'Sur plusieurs années' }).click();
  await page.evaluate(() => scrollTo(0, 900));
  await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(900);
  const retour = ['goBack', 'lien', 'onglet'] as const;
  for (const sortie of retour) {
    await page.locator('a[href^="#fiche/"]').nth(3).click();
    await expect(page.locator('main h1')).toBeFocused();
    expect(await page.evaluate(() => Math.round(scrollY)), `fiche (${sortie})`).toBe(0);
    if (sortie === 'goBack') await page.goBack();
    else if (sortie === 'lien') await page.locator('a.retour').first().click();
    else await page.locator('nav.nav a[href="#marches"]').click();
    await expect(page.getByRole('button', { name: 'Sur plusieurs années' })).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => page.evaluate(() => Math.round(scrollY)), sortie).toBe(900);
  }
});
