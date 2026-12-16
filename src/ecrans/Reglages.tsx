import { useRef, useState } from 'preact/hooks';
import { Choix, Pied, Reglages as Choisis, Retour } from '../app/composants';
import { Confirmation } from '../app/Dialogue';
import { changer, cours, effacer, etat } from '../app/etat';
import { RechercheMaj } from '../app/MiseAJour';
import { CLE_THEME, appliquerTheme, enregistrerTheme, lireTheme, type Theme } from '../app/theme';
import { exporterEtat, importerEtat, type Etat } from '../domaine/sauvegarde.ts';
import { SOURCES } from '../donnees/sources.ts';

function ChoixTheme() {
  const [theme, setTheme] = useState<Theme>(() => lireTheme());
  return (
    <Choix
      nom="Thème"
      options={[
        { id: 'systeme', nom: 'Système' },
        { id: 'light', nom: 'Clair' },
        { id: 'dark', nom: 'Sombre' },
      ]}
      valeur={theme ?? 'systeme'}
      onChange={(v) => {
        const t: Theme = v === 'light' || v === 'dark' ? v : null;
        enregistrerTheme(t);
        appliquerTheme(t);
        setTheme(t);
        // Le bouton de l’en-tête écoute cet événement, envoyé d’habitude par les autres onglets.
        dispatchEvent(new StorageEvent('storage', { key: CLE_THEME }));
      }}
    />
  );
}

export function Reglages() {
  const fichier = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');
  const [aImporter, setAImporter] = useState<Etat | null>(null);
  const [aEffacer, setAEffacer] = useState(false);

  const exporter = () => {
    const date = new Date().toISOString().slice(0, 10);
    const url = URL.createObjectURL(new Blob([exporterEtat(etat.value, date)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `boussole-${date}.json` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setMessage('Fichier enregistré.');
  };
  const lire = async (f: File | undefined) => {
    if (!f) return;
    const e = f.size < 1e6 ? importerEtat(await f.text()) : null;
    if (e) setAImporter(e);
    else setMessage('Ce fichier ne vient pas de Boussole.');
  };

  return (
    <>
      <h1 tabIndex={-1}>Réglages</h1>
      <section class="pile">
        <h2>Affichage des sommes</h2>
        <Choisis reglages={['devise', 'reel']} />
        {etat.value.devise === 'usd' && <p class="att pt">L’inflation suivie est celle de la France : elle ne s’applique pas aux dollars.</p>}
      </section>
      <section class="pile">
        <h2>Thème</h2>
        <ChoixTheme />
      </section>
      <section class="pile">
        <h2>Cours du jour</h2>
        <label class="inter">
          <input class="ui-switch" type="checkbox" role="switch" checked={etat.value.direct} onChange={(e) => changer({ direct: e.currentTarget.checked })} />
          <span>Cours du jour en direct</span>
        </label>
        <p class="att pt">Votre appareil demande les prix à Coin Metrics et à gold-api.com, toutes les 5 minutes. Les actions et les ETF viennent de TradingView, quand vous ouvrez Marchés. Ces services voient votre adresse Internet, comme tout site visité.</p>
      </section>
      <section class="pile">
        <h2>Vos données</h2>
        <p>Vos réglages, vos leçons faites et vos scénarios restent sur cet appareil.</p>
        <div class="rang">
          <button type="button" class="ui-btn ui-btn--outline" onClick={exporter}>
            Exporter
          </button>
          <button type="button" class="ui-btn ui-btn--outline" onClick={() => fichier.current?.click()}>
            Importer
          </button>
          <button type="button" class="ui-btn ui-btn--destructive" onClick={() => setAEffacer(true)}>
            Tout effacer
          </button>
          <input
            ref={fichier}
            id="fichier-import"
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const i = e.currentTarget;
              void lire(i.files?.[0]).then(() => (i.value = ''));
            }}
          />
        </div>
        <p class="att pt" role="status">
          {message}
        </p>
      </section>
      <section class="pile">
        <h2>Application</h2>
        <p>Version {__VERSION_BOUSSOLE__}</p>
        <RechercheMaj />
        <a class="lien" href="#sources">
          Sources et méthode
        </a>
      </section>
      {aImporter && (
        <Confirmation
          titre="Importer ce fichier ?"
          texte="Vos réglages, vos leçons faites et vos scénarios seront remplacés par ceux du fichier."
          action="Remplacer"
          destructive={false}
          onNon={() => setAImporter(null)}
          onOui={() => {
            changer(aImporter);
            setAImporter(null);
            setMessage('Données importées.');
          }}
        />
      )}
      {aEffacer && (
        <Confirmation
          titre="Tout effacer ?"
          texte="Vos réglages, vos leçons faites et vos scénarios seront effacés de cet appareil."
          action="Effacer"
          onNon={() => setAEffacer(false)}
          onOui={() => {
            effacer();
            setAEffacer(false);
            setMessage('Données effacées.');
          }}
        />
      )}
      <Pied />
    </>
  );
}

export function Sources() {
  const c = cours.value;
  if (!c) return null;
  return (
    <>
      <Retour href="#reglages">Réglages</Retour>
      <div class="tete">
        <h1 tabIndex={-1}>Sources et méthode</h1>
        <p class="att">D’où viennent les chiffres, et comment ils sont calculés.</p>
      </div>
      <section class="pile">
        <h2>Sources</h2>
        <dl class="lex">
          {SOURCES.filter((s) => c.premier(s.cle) >= 0).map((s) => (
            <div key={s.cle}>
              <dt>{s.donnee}</dt>
              <dd>
                <a href={s.url} rel="noopener">
                  {s.source}
                </a>
                . {s.licence} Dernier mois : {c.date(c.dernier(s.cle))}.
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <section class="pile">
        <h2>Méthode</h2>
        <ul class="puces-texte">
          <li>Chaque point est la moyenne d’un mois terminé. Les pics d’une seule journée n’apparaissent pas.</li>
          <li>Cours du jour : Coin Metrics donne les cryptos et l’euro, gold-api.com donne l’or et l’argent. Les courbes s’arrêtent au dernier mois terminé.</li>
          <li>« En 24 h » compare le prix à celui de la veille, à la même heure. La source de l’or et de l’argent ne le permet pas.</li>
          <li>« Et si je le garde… » : Boussole essaie tous les mois de départ depuis 20 ans. Ces périodes se recouvrent, elles ne sont donc pas indépendantes.</li>
          <li>Les prix en dollars sont convertis en euros avec le taux moyen du mois. 1 000 XPF valent toujours 8,38 €.</li>
          <li>« Après inflation » veut dire : aux prix du dernier mois connu, en France.</li>
          <li>Actions États-Unis : les dividendes sont réinvestis chaque mois. Si le dernier dividende n’est pas encore publié, le précédent est repris.</li>
          <li>Obligations : la BCE et la Réserve fédérale publient un taux, pas un prix. Boussole calcule la valeur d’un prêt à 10 ans, renouvelé chaque mois.</li>
          <li>Épargne au taux de la BCE : l’argent est placé au taux de dépôt de la BCE. Un épargnant n’a pas accès à ce taux. Ce n’est pas le Livret A.</li>
          <li>Rejouer : chaque mois, le cours change, les frais sont retirés, puis le versement est placé. La répartition est rétablie en janvier.</li>
          <li>Les bougies des cryptos utilisent les prix de chaque jour. Celles des autres placements utilisent les moyennes des mois.</li>
        </ul>
      </section>
      <section class="pile">
        <h2>Limites</h2>
        <ul class="puces-texte">
          <li>Les impôts ne sont pas comptés. Les frais le sont seulement dans Rejouer.</li>
          <li>Le prix du jour est un repère. Votre courtier ou votre plateforme affiche un autre prix.</li>
          <li>Les actions et les ETF du jour sont affichés par TradingView, avec du retard. Ils ne servent à aucun calcul.</li>
          <li>Les taux n’ont pas de direct. Le taux américain change chaque jour ouvré, le taux français chaque mois.</li>
          <li>Vingt ans, c’est une seule histoire. La suite peut être très différente.</li>
        </ul>
      </section>
      <Pied />
    </>
  );
}
