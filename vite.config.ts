import { readFileSync } from 'node:fs';
import preact from '@preact/preset-vite';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// Publié sous https://gharel.github.io/boussole/ : même chemin pour le build et son aperçu (tests e2e).
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/boussole/' : '/',
  define: { __VERSION_BOUSSOLE__: JSON.stringify((JSON.parse(readFileSync('package.json', 'utf8')) as { version: string }).version) },
  plugins: [
    preact(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      pwaAssets: { config: true, overrideManifestIcons: true, injectThemeColor: false },
      manifest: {
        name: 'Boussole',
        short_name: 'Boussole',
        description: 'Comprendre les placements avec 20 ans de vrais cours : leçons faciles à lire, marchés, comparaisons, lexique.',
        lang: 'fr',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#ffffff',
        shortcuts: [
          { name: 'Marchés', url: './#marches' },
          { name: 'Comparer', url: './#comparer' },
          { name: 'Rejouer', url: './#rejouer' },
          { name: 'Conseils', url: './#conseils' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        // Les cours (donnees/*.json) sont gardés par src/app/etat.ts : leur mise à jour quotidienne ne demande aucun accord.
        globIgnores: ['**/*vietnamese*', '**/*cyrillic*', '**/*greek*'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
      },
    }),
  ],
}));
