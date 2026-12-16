// Actions et ETF par le widget officiel TradingView (spec 009, partie C) : aucune source gratuite et sans compte
// n’autorise à rediffuser ces cours. Le cadre isole TradingView : il ne lit ni les réglages ni les leçons.
import { useEffect, useState } from 'preact/hooks';
import { etat } from './etat';

const ACTIONS = { 'NASDAQ:GOOGL': 'Alphabet (Google)', 'NASDAQ:AAPL': 'Apple', 'NASDAQ:META': 'Meta (Facebook)', 'NASDAQ:AMZN': 'Amazon', 'NASDAQ:MSFT': 'Microsoft', 'NASDAQ:NVDA': 'Nvidia' };
const ETF = { 'AMEX:SPY': 'S&P 500', 'NASDAQ:QQQ': 'Nasdaq 100', 'EURONEXT:CAC': 'CAC 40' };
const HAUTEUR = 720;

const onglet = (title: string, o: Record<string, string>) => ({ title, symbols: Object.entries(o).map(([s, d]) => ({ s, d })) });
const adresse = (colorTheme: 'light' | 'dark') =>
  `https://www.tradingview-widget.com/embed-widget/market-overview/?locale=fr#${encodeURIComponent(
    JSON.stringify({ width: '100%', height: HAUTEUR, colorTheme, isTransparent: true, dateRange: '12M', showChart: true, showSymbolLogo: true, tabs: [onglet('Actions', ACTIONS), onglet('ETF', ETF)] }),
  )}`;

const SOMBRE = '(prefers-color-scheme: dark)';
const themeActuel = (): 'light' | 'dark' => {
  const choisi = document.documentElement.dataset.theme;
  return choisi === 'light' || choisi === 'dark' ? choisi : matchMedia(SOMBRE).matches ? 'dark' : 'light';
};

export function ActionsEtf() {
  const [theme, setTheme] = useState(themeActuel);
  const [enLigne, setEnLigne] = useState(navigator.onLine);
  useEffect(() => {
    const relire = () => {
      setTheme(themeActuel());
      setEnLigne(navigator.onLine);
    };
    const m = matchMedia(SOMBRE);
    const o = new MutationObserver(relire);
    o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    m.addEventListener('change', relire);
    addEventListener('online', relire);
    addEventListener('offline', relire);
    return () => {
      o.disconnect();
      m.removeEventListener('change', relire);
      removeEventListener('online', relire);
      removeEventListener('offline', relire);
    };
  }, []);
  return (
    <section class="pile">
      <h2>Actions et ETF</h2>
      {!etat.value.direct ? (
        <p class="att pt">Le direct est coupé dans les Réglages : ces cours ne sont pas affichés.</p>
      ) : !enLigne ? (
        <p class="att pt">Ces cours ont besoin d’Internet.</p>
      ) : (
        <>
          <p class="att pt">Cours en retard d’au moins 15 minutes, en dollars. Le CAC 40 est en euros. Touchez une ligne pour voir sa courbe.</p>
          <iframe key={theme} class="cadre-tv" title="Cours des actions et des ETF, par TradingView" src={adresse(theme)} height={HAUTEUR} loading="lazy" />
          <p class="att pt">
            Les ETF montrés : SPY, QQQ et Amundi CAC 40. Ce sont des repères, pas des conseils d’achat. Cours fournis par{' '}
            <a href="https://fr.tradingview.com/" rel="noopener" target="_blank">
              TradingView
            </a>
            .
          </p>
        </>
      )}
    </section>
  );
}
