/** Événements datés. Un repère situe l’époque : il n’explique pas un mouvement de prix. */
export const REPERES = [
  { annee: 2008, mois: 8, texte: 'Septembre 2008 : la banque américaine Lehman Brothers fait faillite.', source: 'Banque des règlements internationaux', url: 'https://www.bis.org/publ/qtrpdf/r_qt0812x_fr.htm' },
  { annee: 2020, mois: 2, texte: 'Mars 2020 : l’Organisation mondiale de la santé parle de pandémie de Covid-19.', source: 'OMS, en anglais', url: 'https://www.who.int/news-room/speeches/item/who-director-general-s-opening-remarks-at-the-media-briefing-on-covid-19---11-march-2020' },
  { annee: 2022, mois: 6, texte: 'Juillet 2022 : la Banque centrale européenne augmente ses taux de 0,5 point.', source: 'BCE, en anglais', url: 'https://www.ecb.europa.eu/press/pr/date/2022/html/ecb.mp220721~53e5bdd317.en.html' },
] as const;
