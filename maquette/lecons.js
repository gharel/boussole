/* Leçons en facile à lire et à comprendre (FALC) : une idée par phrase, mots courants,
   mots difficiles expliqués, sommes pour 100 € plutôt que pourcentages.
   Les sommes tirées des cours sont calculées ici, jamais recopiées à la main. */
const base100 = (k, i0 = 0) => C[k].slice(i0).map(v => v == null ? null : v / C[k][i0] * 100);
const fin100 = k => eu(base100(k).at(-1));
const creux100 = k => { const m = mesures(C[k], 0); return { r: eu(100 * (1 + m.dd)), de: dt(m.da), a: dt(m.db) }; };
const ligne = (n, v, c, t) => ({ n, v, c, t });
const coul = k => `var(--${k})`;

/* « Comment lire ce graphique » : le même texte partout où le graphique apparaît */
const LIRE = {
  courbe: ['En bas, il y a les années. Le temps va de gauche à droite.', 'À gauche, il y a les euros. Plus la ligne est haute, plus la somme est grande.', 'La ligne monte : le placement gagne de la valeur.', 'La ligne descend : le placement perd de la valeur.', 'Touchez la courbe pour lire la somme d’un mois.'],
  baisses: ['La ligne du haut est à 0. Elle veut dire : le placement est à son plus haut.', 'La ligne descend : le placement vaut moins que son plus haut.', 'Plus la ligne est basse, plus la perte est grande.', 'La ligne revient à 0 : la perte est effacée.'],
  bougies: ['Chaque bougie est une période : une semaine, 3 mois ou un an.', 'Le gros rectangle va du prix du début au prix de la fin.', 'Vert : le prix a monté. Rouge : le prix a baissé.', 'Le trait fin montre le prix le plus haut et le prix le plus bas.', 'Touchez une bougie pour lire ses 4 prix.', 'Les bougies montrent le passé. Elles ne disent pas ce qui va arriver.'],
  log: ['Les traits de gauche ne montent pas de façon régulière : 100, 200, 500, 1 000.', 'Une même hauteur veut dire : la somme est multipliée par le même nombre.', 'Passer de 100 à 200 prend la même hauteur que passer de 500 à 1 000.'],
};

const NIV = [
  ['deb', 'Débutant', 'Vous n’avez jamais investi. Commencez ici.'],
  ['int', 'Intermédiaire', 'Vous connaissez les actions et les obligations.'],
  ['ava', 'Avancé', 'Vous voulez comparer et comprendre les détails.'],
];

/* t titre, s à savoir, e exemple, g graphique { t titre, l lecture, leg légende, f dessin }, r à retenir, q [question, réponses, bonne, explication] */
const LE = {
  inflation: { n: 'deb', t: 'Pourquoi l’argent perd de la valeur',
    s: ['Les prix montent avec le temps.', 'On appelle cela l’inflation.', 'Vous gardez un billet de 100 €. Dans 20 ans, c’est toujours un billet de 100 €.', 'Mais ce billet achète moins de choses.'],
    e: () => [`En novembre 2006, vos courses coûtent 100 €.`, `En novembre 2026, les mêmes courses coûtent environ ${fin100('prix')}.`],
    g: { t: 'Le prix des mêmes courses en France', l: 'courbe', f: el => courbe(el, [ligne('Prix', base100('prix'), 'var(--foreground)')], 0, { h: 220 }) },
    r: ['L’inflation veut dire : les prix montent.', 'L’argent gardé chez soi perd de la valeur.'],
    q: ['Les prix montent. Votre billet de 100 € achète…', ['plus de choses', 'moins de choses', 'autant de choses'], 1, 'Le billet ne change pas, mais les choses coûtent plus cher.'] },
  courbe: { n: 'deb', t: 'Lire une courbe',
    s: ['Une courbe est une ligne.', 'Elle montre comment une somme change avec le temps.', 'Une courbe qui a monté peut descendre demain.', 'Elle montre le passé. Elle ne dit pas l’avenir.'],
    e: () => ['Vous placez 100 € en or en novembre 2006.', `En novembre 2026, votre or vaut ${fin100('or')}.`, 'Entre les deux, la ligne est descendue plusieurs fois.'],
    g: { t: '100 € placés en or', l: 'courbe', f: el => courbe(el, [ligne('Or', base100('or'), coul('or'))], 0, { h: 240 }) },
    r: ['De gauche à droite, le temps passe.', 'De bas en haut, la somme augmente.'],
    q: ['La ligne descend. Que se passe-t-il ?', ['Le placement perd de la valeur', 'Le temps recule', 'Le placement gagne de la valeur'], 0, 'En bas, la somme est plus petite.'] },
  action: { n: 'deb', t: 'Une action',
    s: ['Une action est un petit morceau d’une entreprise.', 'Vous achetez une action : une petite partie de l’entreprise est à vous.', 'L’entreprise va bien : l’action peut valoir plus cher.', 'L’entreprise va mal : l’action peut valoir moins cher, ou plus rien.', 'L’entreprise peut aussi vous verser de l’argent. On appelle cela un dividende.'],
    e: () => ['Vous placez 100 € dans 500 grandes entreprises des États-Unis, en novembre 2006.', `En novembre 2026, vous avez ${fin100('us')}.`, `Il y a eu de fortes baisses. Entre ${creux100('us').de} et ${creux100('us').a}, 100 € sont devenus ${creux100('us').r}.`],
    g: { t: '100 € placés en actions des États-Unis', l: 'courbe', f: el => courbe(el, [ligne('Actions', base100('us'), coul('us'))], 0, { h: 240 }) },
    r: ['Une action est un morceau d’entreprise.', 'Elle peut monter. Elle peut aussi baisser beaucoup.'],
    q: ['Vous achetez une action. Vous avez…', ['prêté de l’argent à l’entreprise', 'un petit morceau de l’entreprise', 'un gain garanti'], 1, 'Vous possédez une petite partie de l’entreprise. Rien n’est garanti.'] },
  obligation: { n: 'deb', t: 'Une obligation',
    s: ['Une obligation est un prêt.', 'Vous prêtez de l’argent à un État ou à une entreprise.', 'Chaque année, on vous verse un peu d’argent. Ce sont les intérêts.', 'À la fin, on vous rend la somme prêtée.', 'Le risque : celui qui emprunte ne peut pas rembourser.'],
    e: () => ['Vous prêtez 100 € pendant 10 ans.', 'Vous recevez 3 € chaque année.', 'Après 10 ans, vous avez reçu 30 €. On vous rend aussi vos 100 €.'],
    g: { t: 'L’argent reçu pendant 10 ans', l: 'courbe', f: el => courbe(el, [ligne('Argent reçu', Array.from({ length: 11 }, (_, i) => 3 * i + (i === 10 ? 100 : 0)), coul('ob'))], 0, { h: 220, an: true }) },
    r: ['Une action : vous possédez un morceau.', 'Une obligation : vous prêtez.'],
    q: ['Une obligation, c’est…', ['un prêt', 'un morceau d’entreprise', 'une pièce d’or'], 0, 'Vous prêtez votre argent, puis on vous le rend.'] },
  risque: { n: 'deb', t: 'Le risque',
    s: ['Le risque, c’est de perdre de l’argent.', 'Un placement peut beaucoup monter. Il peut aussi beaucoup baisser.', 'Après une baisse, il faut parfois attendre des années.', 'Parfois, la valeur ne revient jamais.', 'Gardez de côté l’argent dont vous avez besoin bientôt.'],
    e: () => { const m = mesures(C.us, 0); return [`Vous placez 100 € en actions des États-Unis en ${dt(m.da)}.`, `En ${dt(m.db)}, il vous reste ${eu(100 * (1 + m.dd))}.`, `Il faut attendre ${duree(m.retour)} pour retrouver vos 100 €.`]; },
    g: { t: 'Les baisses des actions des États-Unis', l: 'baisses', f: el => { let p = 0; courbe(el, [ligne('Baisse', C.us.map(v => v / (p = Math.max(p, v)) - 1), coul('us'))], 0, { h: 220, bas: true, f: v => pc(v), ft: v => pc(v, 0) }); } },
    r: ['Un gain possible va souvent avec un risque.', 'Regardez toujours la pire baisse.'],
    q: ['Vous avez besoin de cet argent dans 3 mois. Que risque-t-il en actions ?', ['Rien', 'De valoir moins le jour où vous en avez besoin'], 1, 'Une baisse peut durer des années. Trois mois peuvent être trop courts.'] },
  arnaque: { n: 'deb', t: 'Reconnaître une arnaque',
    s: ['Une arnaque, c’est un mensonge pour prendre votre argent.', 'On vous promet un gros gain sans risque : c’est faux.', 'On vous presse de payer vite : arrêtez.', 'On vous demande un code ou un mot de passe : refusez.', 'Parlez-en à une personne de confiance avant de payer.'],
    e: () => ['Un message dit : « Placez 250 €. Gagnez 1 000 € en une semaine, c’est garanti. »', 'Ne répondez pas. Ne payez pas.', 'Cherchez le nom de la société sur le site de l’AMF. L’AMF surveille la bourse en France.'],
    lien: ['Ouvrir le site de l’AMF', 'https://www.amf-france.org/fr/espace-epargnants'],
    r: ['Un gros gain sans risque n’existe pas.', 'Prenez toujours le temps de vérifier.'],
    q: ['On vous promet de doubler votre argent sans risque. Que faites-vous ?', ['Je paie vite', 'Je paie une petite somme', 'Je ne paie pas et je vérifie'], 2, 'Même une petite somme est perdue. Vérifiez d’abord.'] },

  bougies: { n: 'int', t: 'Lire un graphique en chandeliers',
    s: ['Une courbe montre un seul prix à la fois.', 'Un chandelier montre 4 prix : le début, la fin, le plus haut et le plus bas.', 'Il ressemble à une bougie. On dit aussi : une bougie.', 'Une bougie résume une période. Par exemple : une semaine ou un an.'],
    e: () => ['Au début du mois, l’action vaut 100 €.', 'Pendant le mois, elle descend à 90 €, puis elle monte à 130 €.', 'À la fin du mois, elle vaut 120 €.', 'Une seule bougie montre tout cela. Construisez-la avec les boutons.'],
    etapes: true,
    g: { t: 'Construire une bougie', l: 'bougies' },
    r: ['Vert : la fin est plus haute que le début.', 'Rouge : la fin est plus basse que le début.', 'Trait fin : le plus haut et le plus bas.'],
    q: ['Une bougie est rouge. Que s’est-il passé ?', ['Le prix a monté', 'Le prix a baissé', 'Le prix n’a pas bougé'], 1, 'La fin est plus basse que le début.'] },
  composes: { n: 'int', t: 'Les intérêts des intérêts',
    s: ['Vous placez de l’argent. Il rapporte des intérêts.', 'Vous laissez ces intérêts sur le placement.', 'L’année suivante, les intérêts rapportent eux aussi.', 'On appelle cela les intérêts composés.', 'Plus le temps passe, plus l’effet est grand.'],
    e: () => ['Vous placez 100 €. Le placement rapporte 5 € pour 100 € chaque année.', 'Après 1 an, vous avez 105 €.', `Après 20 ans, vous avez ${eu(100 * 1.05 ** 20)}, et non 200 €.`, 'Cet exemple est inventé : un vrai placement change chaque année.'],
    g: { t: '100 € pendant 20 ans', l: 'courbe', leg: [['Vous laissez les intérêts', 'var(--us)'], ['Vous retirez les intérêts', 'var(--btc)', '6 4']], f: el => { const a = [...Array(21).keys()]; courbe(el, [ligne('Intérêts laissés', a.map(i => 100 * 1.05 ** i), 'var(--us)'), ligne('Intérêts retirés', a.map(i => 100 + 5 * i), 'var(--btc)', '6 4')], 0, { h: 250, an: true }); } },
    r: ['Les intérêts rapportent aussi des intérêts.', 'Le temps compte beaucoup.'],
    q: ['Pourquoi la ligne bleue monte-t-elle de plus en plus vite ?', ['Vous ajoutez de l’argent', 'Les intérêts rapportent aussi', 'Les prix baissent'], 1, 'Votre somme de départ ne change pas. Ce sont les intérêts qui grossissent.'] },
  etf: { n: 'int', t: 'Un ETF',
    s: ['Un ETF est un panier.', 'Dans ce panier, il y a beaucoup d’actions ou d’obligations.', 'Vous achetez une part du panier en une seule fois.', 'Le panier copie une liste. Cette liste s’appelle un indice.', 'Si la liste baisse, l’ETF baisse aussi.', 'L’ETF prend des frais chaque année.'],
    e: () => ['Un ETF copie la liste des 500 grandes entreprises des États-Unis.', 'Vous achetez une part. Vous avez un tout petit morceau de chacune.', 'La courbe montre un ETF imaginaire, avec 30 centimes de frais par an pour 100 €.'],
    g: { t: '100 € dans un ETF imaginaire', l: 'courbe', f: el => courbe(el, [ligne('ETF imaginaire', base100('us').map((v, i) => v * 0.997 ** (i / 12)), coul('us'))], 0, { h: 240 }) },
    r: ['Un ETF est un panier qui copie une liste.', 'Beaucoup d’entreprises ne veut pas dire sans risque.'],
    q: ['La liste copiée perd la moitié de sa valeur. L’ETF…', ['ne bouge pas', 'perd environ la moitié aussi', 'monte'], 1, 'L’ETF copie la liste, à la hausse comme à la baisse.'] },
  or: { n: 'int', t: 'L’or',
    s: ['L’or est un métal rare.', 'Son prix change chaque jour.', 'L’or ne verse pas d’intérêts. Il ne verse pas de dividendes.', 'Vous gagnez seulement si vous le revendez plus cher.'],
    e: () => { const c = creux100('or'); return [`Vous achetez pour 100 € d’or en ${c.de}.`, `En ${c.a}, votre or vaut ${c.r}.`, `Il faut attendre ${duree(mesures(C.or, 0).retour)} pour retrouver 100 €.`]; },
    g: { t: '100 € placés en or', l: 'courbe', f: el => courbe(el, [ligne('Or', base100('or'), coul('or'))], 0, { h: 240 }) },
    r: ['L’or ne verse rien.', 'L’or peut baisser pendant des années.'],
    q: ['Combien l’or vous verse-t-il chaque année ?', ['Rien', '3 € pour 100 €', 'Cela dépend de l’année'], 0, 'L’or ne verse rien. Seul son prix change.'] },
  taux: { n: 'int', t: 'Pourquoi une obligation baisse quand les taux montent',
    s: ['Le taux, c’est ce que rapporte un prêt chaque année.', 'Vous avez prêté 100 €. Vous recevez 3 € par an.', 'Demain, les nouveaux prêts rapportent 5 € par an.', 'Personne ne veut payer 100 € votre prêt à 3 €.', 'Pour le vendre, vous devez baisser son prix.'],
    e: () => ['Bougez le bouton. Regardez le prix de votre prêt.'],
    reglage: true,
    g: { t: '100 € placés en obligations de l’État français', l: 'courbe', f: el => courbe(el, [ligne('Obligation', base100('ob'), coul('ob'))], 0, { h: 220 }) },
    r: ['Les taux montent : le prix des anciennes obligations baisse.', 'Les taux baissent : leur prix monte.'],
    q: ['Les nouveaux prêts rapportent 2 € au lieu de 3 €. Le prix de votre prêt à 3 €…', ['monte', 'baisse', 'ne change pas'], 0, 'Votre prêt rapporte plus que les nouveaux. Il vaut donc plus cher.'] },
  diversifier: { n: 'int', t: 'Ne pas tout mettre au même endroit',
    s: ['Vous mettez tout votre argent dans un seul placement.', 'Il baisse : tout votre argent baisse.', 'Vous partagez votre argent entre plusieurs placements.', 'L’un baisse : les autres peuvent tenir.', 'On appelle cela diversifier.', 'Tout peut quand même baisser en même temps.'],
    e: () => { const i = C.us.indexOf(Math.max(...C.us.slice(0, 12))), j = mesures(C.us, 0).db, g = k => C[k][j] / C[k][i] * 100, m = (g('us') + g('or') + g('ob')) / 3; return [`Vous placez 100 € en actions en ${dt(i)}. En ${dt(j)}, il reste ${eu(g('us'))}.`, `Vous partagez ces 100 € en trois : actions, or et obligations. En ${dt(j)}, vous avez ${eu(m)}.`, 'Cet exemple montre une seule période. Le partage ne protège pas toujours.']; },
    g: { t: '100 € en actions, ou partagés en trois', l: 'courbe', leg: [['Tout en actions', coul('us')], ['Partagés en trois', 'var(--foreground)', '6 4']], f: el => { const u = base100('us').slice(0, 85), o = base100('or'), b = base100('ob'); courbe(el, [ligne('Tout en actions', u, coul('us')), ligne('Partagés en trois', u.map((v, i) => (v + o[i] + b[i]) / 3), 'var(--foreground)', '6 4')], 0, { h: 260 }); } },
    r: ['Partager réduit le risque.', 'Partager ne supprime pas le risque.'],
    q: ['Vous partagez votre argent entre trois placements. Pouvez-vous perdre ?', ['Non, jamais', 'Oui, mais un seul échec fait moins mal'], 1, 'Le risque est plus petit. Il existe toujours.'] },

  crypto: { n: 'ava', t: 'Les cryptomonnaies',
    s: ['Une cryptomonnaie est une monnaie numérique.', 'Le bitcoin est la plus connue.', 'Aucun État ne la garantit.', 'Elle ne verse pas d’intérêts.', 'Son prix peut beaucoup changer en une journée.', 'Vous perdez vos codes d’accès : vous pouvez perdre tout votre argent.'],
    e: () => { const c = creux100('btc'); return [`Vous placez 100 € en bitcoin en ${c.de}.`, `En ${c.a}, il vous reste ${c.r}.`, 'D’autres très fortes baisses ont suivi.']; },
    g: { t: 'Les baisses du bitcoin', l: 'baisses', f: el => { let p = 0; const i = C.btc.findIndex(v => v != null); courbe(el, [ligne('Baisse', C.btc.slice(i).map(v => v / (p = Math.max(p, v)) - 1), coul('btc'))], i, { h: 240, bas: true, f: v => pc(v), ft: v => pc(v, 0) }); } },
    r: ['Les baisses sont très fortes et arrivent souvent.', 'Vous pouvez perdre tout votre argent.'],
    q: ['Qui garantit la valeur du bitcoin ?', ['La banque centrale', 'Personne', 'L’État'], 1, 'Son prix dépend seulement de ce que les acheteurs acceptent de payer.'] },
  change: { n: 'ava', t: 'L’euro et le dollar',
    s: ['Les actions des États-Unis se paient en dollars.', 'Vous comptez en euros. Il faut donc changer la monnaie.', 'Le prix du dollar change chaque jour.', 'Le dollar monte : votre placement vaut plus d’euros.', 'Le dollar baisse : votre placement vaut moins d’euros.'],
    e: () => ['Votre action vaut 100 dollars. Son prix ne bouge pas.', 'Un euro vaut 1 dollar : vous avez 100 €.', 'Un euro vaut 1,25 dollar : vous avez 80 €.', 'Vous perdez 20 € à cause de la monnaie.'],
    g: { t: 'Le prix de 1 € en dollars', l: null, f: el => courbe(el, [ligne('1 €', C.fx, 'var(--foreground)')], 0, { h: 230, f: v => nf(v, 2) + ' $', ft: v => nf(v, 2) + ' $' }) },
    r: ['Un placement en dollars a deux mouvements : son prix et la monnaie.'],
    q: ['Le dollar baisse. Votre action en dollars ne bouge pas. En euros, vous avez…', ['moins', 'plus', 'pareil'], 0, 'Chaque dollar vaut moins d’euros.'] },
  dividendes: { n: 'ava', t: 'Les dividendes',
    s: ['Une entreprise gagne de l’argent.', 'Elle peut en verser une partie à ceux qui ont des actions. C’est le dividende.', 'Vous pouvez dépenser cet argent.', 'Vous pouvez aussi racheter des actions avec. On dit : réinvestir.', 'Un graphique sans dividendes montre moins que le vrai gain.'],
    e: () => ['Vous placez 100 € en actions des États-Unis, en novembre 2006.', `Sans les dividendes, vous avez ${fin100('usp')} en novembre 2026.`, `Avec les dividendes réinvestis, vous avez ${fin100('us')}.`],
    g: { t: 'Ce que les dividendes ajoutent', l: 'courbe', leg: [['Avec dividendes', coul('us')], ['Sans dividendes', coul('btc'), '6 4']], f: el => courbe(el, [ligne('Avec dividendes', base100('us'), coul('us')), ligne('Sans dividendes', base100('usp'), coul('btc'), '6 4')], 0, { h: 250 }) },
    r: ['Demandez toujours : avec ou sans dividendes ?', 'Comparez des graphiques faits de la même façon.'],
    q: ['Un graphique ne compte pas les dividendes. Le vrai gain est…', ['plus petit', 'plus grand ou égal', 'impossible'], 1, 'Les dividendes s’ajoutent au prix.'] },
  frais: { n: 'ava', t: 'Les frais',
    s: ['Les frais sont l’argent que vous payez pour un placement.', 'Ils sont retirés chaque année.', 'Ils semblent petits.', 'Après 20 ans, ils peuvent coûter très cher.'],
    e: () => ['Vous placez 100 €. Le placement rapporte 5 € pour 100 € chaque année, avant les frais.', `Avec 30 centimes de frais pour 100 €, vous avez ${eu(100 * (1.05 * 0.997) ** 20)} après 20 ans.`, `Avec 2 € de frais pour 100 €, vous avez ${eu(100 * (1.05 * 0.98) ** 20)}.`, 'Cet exemple est inventé.'],
    g: { t: 'Petits frais et gros frais', l: 'courbe', leg: [['30 centimes de frais', 'var(--us)'], ['2 € de frais', 'var(--btc)', '6 4']], f: el => { const a = [...Array(21).keys()]; courbe(el, [ligne('30 centimes de frais', a.map(i => 100 * (1.05 * 0.997) ** i), 'var(--us)'), ligne('2 € de frais', a.map(i => 100 * (1.05 * 0.98) ** i), 'var(--btc)', '6 4')], 0, { h: 240, an: true }); } },
    r: ['Regardez les frais avant de choisir.', 'Vous payez les frais même quand le placement baisse.'],
    q: ['Votre placement baisse cette année. Payez-vous des frais ?', ['Oui', 'Non'], 0, 'Les frais annuels sont retirés les bonnes et les mauvaises années.'] },
  dca: { n: 'ava', t: 'Investir en une fois ou chaque mois',
    s: ['Vous pouvez placer toute votre somme le même jour.', 'Vous pouvez aussi placer un peu chaque mois.', 'Chaque mois, le prix est différent.', 'Vous évitez de tout acheter au plus haut.', 'Mais si le prix monte sans arrêt, vous gagnez moins.'],
    e: () => { const d = fois(); return ['Vous avez 12 000 €. Vous choisissez les actions des États-Unis, en janvier 2007.', `En une fois : vous avez ${eu(d.a.at(-1))} en ${dt(d.i0 + d.a.length - 1)}. Au pire moment, il restait ${eu(Math.min(...d.a))}.`, `Avec 100 € par mois pendant 10 ans : vous avez ${eu(d.b.at(-1))}.`, 'Avec un autre départ, le résultat change.']; },
    g: { t: 'En une fois ou 100 € par mois', l: 'courbe', leg: [['En une fois', 'var(--us)'], ['Chaque mois', 'var(--btc)', '6 4']], f: el => { const d = fois(); courbe(el, [ligne('En une fois', d.a, 'var(--us)'), ligne('Chaque mois', d.b, 'var(--btc)', '6 4')], d.i0, { h: 250 }); } },
    r: ['En une fois : tout dépend plus du jour choisi.', 'Chaque mois : l’effet du jour choisi est plus petit.'],
    q: ['Pourquoi placer un peu chaque mois ?', ['Pour être sûr de gagner', 'Pour ne pas dépendre d’un seul jour'], 1, 'Vous achetez à des prix différents. Le gain n’est jamais sûr.'] },
  log: { n: 'ava', t: 'L’échelle logarithmique',
    s: ['Sur un graphique normal, chaque trait ajoute la même somme : 100, 200, 300.', 'Sur une échelle logarithmique, chaque étape multiplie : 1, 10, 100.', 'Elle aide à voir un placement qui a été multiplié de nombreuses fois.', 'Elle montre mieux les anciennes baisses. Mais elle fait paraître les gains récents plus petits.'],
    e: () => ['Voici les mêmes actions, dessinées de deux façons.', 'En haut, la baisse de 2008 se voit à peine.', 'En bas, elle se voit bien.'],
    g: { t: 'Actions des États-Unis, échelle logarithmique', l: 'log', avant: 'Actions des États-Unis, échelle normale', f: (el, el0) => { const L = [ligne('Actions', base100('us'), coul('us'))]; courbe(el0, L, 0, { h: 200 }); courbe(el, L, 0, { h: 200, log: true }); } },
    r: ['Regardez les nombres à gauche avant de lire la ligne.', 'Une même hauteur veut dire : multiplié par le même nombre.'],
    q: ['Sur une échelle logarithmique, passer de 10 à 100 prend la même hauteur que…', ['passer de 100 à 190', 'passer de 100 à 1 000'], 1, 'Dans les deux cas, la somme est multipliée par 10.'] },
};
const ORDRE = Object.keys(LE);

/* 12 000 € en une fois, ou 100 € par mois pendant 120 mois, en actions des États-Unis */
function fois() {
  const i0 = 2, a = [], b = [];
  let parts = 0;
  for (let i = 0; i < 120; i++) {
    const p = C.us[i0 + i];
    parts += 100 / p;
    a.push(12000 * p / C.us[i0]);
    b.push(parts * p);
  }
  return { i0, a, b };
}
