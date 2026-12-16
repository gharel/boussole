import '@fontsource-variable/inter';
import './styles/socle-shadcn.css';
import './styles/boussole.css';
import { effect } from '@preact/signals';
import { render } from 'preact';
import { Coque } from './app/Coque';
import { chargerCours, cours, echec, route } from './app/etat';
import { demarrerDirect } from './app/direct';
import { demarrerInstallation } from './app/installation';
import { demarrerMaj } from './app/maj';
import { lireAncre } from './app/routage';
import { demarrerTypographie } from './app/typographie-dom';

const montage = document.getElementById('app');
if (!montage) throw new Error('Point de montage #app introuvable');

demarrerInstallation();
addEventListener('hashchange', () => {
  route.value = lireAncre(location.hash);
});
render(<Coque />, montage);
demarrerTypographie(montage);

// Écran de lancement (index.html) : retiré en fondu quand les cours sont là, 1,2 s au moins pour ne pas clignoter.
const lancement = document.getElementById('lancement');
const DUREE_MINIMUM = navigator.webdriver ? 0 : 1200;
function retirerLancement() {
  if (!lancement?.isConnected || lancement.dataset['fin']) return;
  const reste = DUREE_MINIMUM - performance.now();
  if (reste > 0) {
    setTimeout(retirerLancement, reste);
    return;
  }
  lancement.dataset['fin'] = '1';
  lancement.setAttribute('aria-hidden', 'true');
  lancement.classList.add('fini');
  setTimeout(() => lancement.remove(), 300);
}
effect(() => {
  if (cours.value || echec.value) retirerLancement();
});
setTimeout(retirerLancement, 10_000);

void chargerCours();
demarrerDirect();

// Hors ligne : l’appli est en cache. Une nouvelle version attend l’accord de l’utilisateur.
if (import.meta.env.PROD) demarrerMaj({ url: `${import.meta.env.BASE_URL}sw.js`, cle: 'boussole:maj' });
