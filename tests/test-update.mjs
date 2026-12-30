/*
 * Seite und Code kommen immer aus derselben Fassung (v120). Was geprüft wird
 * und warum, steht in update-probe.mjs; hier nur, was an dieser App besonders
 * ist. README „Seite und Code aus einer Fassung“. Die Rezepte, Fotos und das
 * Auffrischen prüft test-offline.mjs.
 */
import { chromium } from 'playwright';
import { ROOT, pruefer } from './hilfe.mjs';
import { starte } from './server.mjs';
import { OHNE_DRAUSSEN, updateProbe } from './update-probe.mjs';

const { check, ende } = pruefer();
const browser = await chromium.launch(OHNE_DRAUSSEN);
await updateProbe({
  browser, check, starte, port: 8176, projekt: ROOT,
  teile: ['index.html', 'sw.js', 'manifest.webmanifest', 'manifest-lila.webmanifest', 'js', 'css', 'schrift', 'daten', 'bilder/zutaten',
    ...['icon', 'icon-lila'].flatMap((n) => [`${n}.svg`, `${n}-192.png`, `${n}-512.png`, `${n}-maskable-512.png`])],
  vorrat: 'boxenstopp-v',
  // Das Raster der Rezepte: steht leer in der Seite, der Code füllt es beim Start.
  element: { id: 'grid', in: ['index.html', 'js/app.js', 'js/ansicht-rezepte.js'] },
  // Der Worker bis v119 legte neue Dateien nebenbei einzeln in seinen Vorrat.
  erneuern: true,
  eintragen: (s) => s.evaluate(() => localStorage.setItem('probe.bleibt', 'ja')),
  nochDa: (s) => s.evaluate(() => localStorage.getItem('probe.bleibt') === 'ja'),
});
await browser.close();
ende();
