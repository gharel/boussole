import { useRef, useState } from 'preact/hooks';
import { Choix } from '../app/composants';
import { Confirmation, Dialogue } from '../app/Dialogue';
import { changer, etat } from '../app/etat';
import { lireCours, lireTableau, TAILLE_MAX, type Tableau } from '../domaine/fichier.ts';
import { DEVISE, nomMois, nombre, somme } from '../domaine/format.ts';
import { DEVISES, type Devise } from '../domaine/types.ts';

const date = (m: string) => `${nomMois(Number(m.slice(5, 7)) - 1)} ${m.slice(0, 4)}`;

/** Réglages, « Votre fichier de cours » (spec 007). */
export function ImportCours() {
  const champ = useRef<HTMLInputElement>(null);
  const [lu, setLu] = useState<{ nom: string; tableau: Tableau } | null>(null);
  const [retirer, setRetirer] = useState(false);
  const [message, setMessage] = useState('');
  const f = etat.value.fichier;

  const lire = async (x: File | undefined) => {
    if (!x) return;
    if (x.size > TAILLE_MAX) {
      setMessage('Ce fichier est trop gros : 5 Mo au plus.');
      return;
    }
    const tableau = lireTableau(await x.text());
    if (tableau) {
      setMessage('');
      setLu({ nom: x.name.replace(/\.[^.]+$/, '').slice(0, 40), tableau });
    } else setMessage('Boussole ne trouve pas de dates et de prix dans ce fichier. Il faut un fichier CSV avec une date et un prix par ligne.');
  };

  return (
    <section class="pile">
      <h2>Votre fichier de cours</h2>
      <p>Ajoutez un placement absent de Boussole, avec un fichier CSV : une date et un prix par ligne. Le fichier reste sur cet appareil.</p>
      {f && (
        <p>
          <b>{f.nom}</b> : {nombre(f.valeurs.length)} mois depuis {date(f.debut)}, {DEVISE[f.devise].enToutesLettres.toLowerCase().replace('pacifique', 'Pacifique')}.{' '}
          <a href="#fiche/me">Voir sa fiche</a>
        </p>
      )}
      <div class="rang">
        <button type="button" class="ui-btn ui-btn--outline" onClick={() => champ.current?.click()}>
          {f ? 'Changer de fichier' : 'Choisir un fichier CSV'}
        </button>
        {f && (
          <button type="button" class="ui-btn ui-btn--ghost" onClick={() => setRetirer(true)}>
            Retirer
          </button>
        )}
        <input
          ref={champ}
          id="fichier-cours"
          type="file"
          accept=".csv,.txt,text/csv,text/plain"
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
      {lu && (
        <Reglage
          nom={lu.nom}
          tableau={lu.tableau}
          onFermer={() => setLu(null)}
          onAjoute={(n) => {
            setLu(null);
            setMessage(`« ${n} » est ajouté aux Marchés, à Comparer et à Rejouer.`);
          }}
        />
      )}
      {retirer && (
        <Confirmation
          titre="Retirer ce fichier ?"
          texte="Ses cours seront effacés de cet appareil. Votre fichier d’origine ne change pas."
          action="Retirer"
          onNon={() => setRetirer(false)}
          onOui={() => {
            changer({ fichier: null });
            setRetirer(false);
            setMessage('Fichier retiré.');
          }}
        />
      )}
    </section>
  );
}

function Reglage({ nom: nomDepart, tableau, onFermer, onAjoute }: { nom: string; tableau: Tableau; onFermer: () => void; onAjoute: (nom: string) => void }) {
  const [nom, setNom] = useState(nomDepart);
  const [colonne, setColonne] = useState(tableau.proposee);
  const [devise, setDevise] = useState<Devise>('eur');
  const r = lireCours(tableau, colonne, new Date().toISOString());
  const bon = !('erreur' in r);
  return (
    <Dialogue
      id="titre-import"
      titre="Ajouter ce fichier"
      onFermer={onFermer}
      pied={
        <>
          <button type="button" class="ui-btn ui-btn--outline" onClick={onFermer}>
            Annuler
          </button>
          <button
            type="button"
            class="ui-btn"
            disabled={!bon}
            onClick={() => {
              if ('erreur' in r) return;
              const n = nom.trim() || 'Mon fichier';
              changer({ fichier: { nom: n, devise, debut: r.debut, valeurs: r.valeurs.map((v) => Number(v.toPrecision(7))) } });
              onAjoute(n);
            }}
          >
            Ajouter
          </button>
        </>
      }
    >
      <div class="ui-field">
        <label class="ui-label" for="import-nom">
          Nom du placement
        </label>
        <input class="ui-input" id="import-nom" maxLength={40} autocomplete="off" value={nom} onInput={(e) => setNom(e.currentTarget.value)} />
      </div>
      {tableau.colonnes.length > 1 && (
        <div class="ui-field">
          <label class="ui-label" for="import-colonne">
            Colonne du prix
          </label>
          <select class="ui-select" id="import-colonne" value={colonne} onChange={(e) => setColonne(Number(e.currentTarget.value))}>
            {tableau.colonnes.map((x) => (
              <option key={x.rang} value={x.rang}>
                {x.nom}
              </option>
            ))}
          </select>
        </div>
      )}
      <div class="pile">
        <span class="pt">Monnaie des prix</span>
        <Choix nom="Monnaie des prix" options={DEVISES.map((d) => ({ id: d, nom: DEVISE[d].nom }))} valeur={devise} onChange={setDevise} />
      </div>
      <p role="status">
        {'erreur' in r ? (
          <b>{r.erreur}</b>
        ) : (
          <>
            {nombre(r.valeurs.length)} mois, de {date(r.debut)} à {date(r.fin)}. Premier prix moyen : {somme(r.valeurs[0] ?? 0, devise)}. Dernier : {somme(r.valeurs.at(-1) ?? 0, devise)}.
          </>
        )}
      </p>
      {tableau.ambigu && <p class="att pt">Les dates sont lues dans cet ordre : jour, mois, année.</p>}
    </Dialogue>
  );
}
