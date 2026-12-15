/*
 * Nachrichten als Pop-up (js/nachrichten.js, js/ansicht-nachricht.js): in Node
 * Bereinigen, Ops, gelesen, die älteste ungelesene je Person, der Text als
 * HTML; im Browser erscheint sie nur bei der Person, an die sie geht, „Zu
 * Verträglich“ führt hin und markiert sie gelesen – ohne Netz gemerkt, kommt
 * es danach an –, beim nächsten Start nicht wieder. Alles mit erfundenen Daten.
 */
import { pruefer, APP_URL, starteBrowser, handy, bis, githubAttrappe, SCHLUESSEL } from './hilfe.mjs';
import { leer, anwenden, bereinigen, beschreibung, opZusammen } from '../js/liste.js';
import { opNachricht, opNachrichtGelesen, offeneNachricht, nachrichtenBereinigen, nachrichtHTML, MAX_NACHRICHTEN } from '../js/nachrichten.js';
import { esc } from '../js/format.js';

const { check, ende } = pruefer();

/* ---------------------------------------------------------------- Node */
const TEXT = 'Kannst du bei Verträglich etwas nachtragen?\n- **Testgemüse** eintragen\n- <b>kein HTML</b>\nDanke ♡';
let s = anwenden(leer(), opNachricht('na-test01', { an: 'Amy', titel: 'Kurz was für dich', text: TEXT, knopf: 'vertraeglich' }, 'Tobi', '2026-12-15T10:00:00Z'));
s = anwenden(s, opNachricht('na-test02', { an: 'Tobi', text: 'Für Tobi' }, 'Amy', '2026-12-15T09:00:00Z'));
check(s.nachrichten['na-test01'].an === 'Amy' && s.nachrichten['na-test01'].knopf === 'vertraeglich' && s.nachrichten['na-test01'].by === 'Tobi' && !s.nachrichten['na-test01'].gelesen, 'eine Nachricht an Amy, von Tobi, ungelesen');
check(offeneNachricht(s, 'amy')?.id === 'na-test01' && offeneNachricht(s, 'Tobi')?.id === 'na-test02' && offeneNachricht(s, 'Marielle') === null && offeneNachricht(s, '') === null, 'je Person die eigene (ohne Groß und klein)');
check(beschreibung(leer(), s).includes('Nachricht'), `im Commit: „Nachricht“ (${beschreibung(leer(), s)})`);
const h = nachrichtHTML(TEXT, esc);
check(h.includes('<li><b>Testgemüse</b> eintragen</li>') && h.includes('&lt;b&gt;kein HTML&lt;/b&gt;') && (h.match(/<p /g) || []).length === 2, 'Text als HTML: Absätze, Punkte, **fett** – eigenes HTML nur als Text');
s = anwenden(s, opNachrichtGelesen('na-test01', 'Amy', '2026-12-15T11:00:00Z'));
check(s.nachrichten['na-test01'].gelesen === '2026-12-15T11:00:00Z' && offeneNachricht(s, 'Amy') === null, 'gelesen: erscheint nicht wieder');
s = anwenden(s, opNachricht('na-test01', { an: 'Amy', text: 'geändert' }, 'Tobi'));
check(s.nachrichten['na-test01'].gelesen && s.nachrichten['na-test01'].text === 'geändert', 'geändert bleibt sie gelesen');
check(JSON.stringify(bereinigen(JSON.parse(JSON.stringify(s))).nachrichten) === JSON.stringify(s.nachrichten), 'übersteht das Bereinigen beim Laden');
const alt = anwenden(bereinigen({ ...leer(), nachrichten: undefined }), opZusammen({}, {}, { nachrichten: s.nachrichten }));
check(Object.keys(alt.nachrichten).length === 2, 'eine ältere Fassung lässt sie weg – opZusammen bringt sie wieder');
check(Object.keys(nachrichtenBereinigen({ 'na-boese!': { an: 'Amy', text: 'x' }, 'na-leer01': { an: 'Amy', text: '' }, 'na-ohne01': { text: 'x' } })).length === 0, 'Unsinn fällt weg');
const viele = Object.fromEntries(Array.from({ length: MAX_NACHRICHTEN + 3 }, (_, i) => [`na-v${String(i).padStart(4, '0')}`, { an: 'Amy', text: 'x', at: `2026-12-${String(1 + i).padStart(2, '0')}` }]));
check(Object.keys(nachrichtenBereinigen(viele)).length === MAX_NACHRICHTEN && !nachrichtenBereinigen(viele)['na-v0000'], `höchstens ${MAX_NACHRICHTEN}, die neuesten`);

/* ------------------------------------------------------------- Browser */
const browser = await starteBrowser();
const gh = githubAttrappe();
gh.zustand.datei = JSON.stringify({ ...anwenden(leer(), opNachricht('na-amy001', { an: 'Amy', titel: 'Kurz was für dich', text: TEXT, knopf: 'vertraeglich' }, 'Tobi')), rev: 1 });
gh.zustand.sha = 'sha0';
const verbunden = async (wer) => {
  const x = await handy(browser, { attrappe: gh, adresse: `${APP_URL}#zugang=${encodeURIComponent(SCHLUESSEL)}` });
  await x.page.evaluate(() => localStorage.setItem('__nachricht', '200'));
  await x.page.fill('#z-name', wer);
  await x.page.click('#z-los');
  check(await bis(async () => (await x.page.locator('#sync-text').innerText()) === 'Geteilt'), `${wer}: an der Liste`);
  return x;
};
const tobi = await verbunden('Tobi');
const t = tobi.page;
await t.waitForTimeout(800);
check(!(await t.evaluate(() => document.querySelector('#nachricht-dlg').open)), 'Bei Tobi kein Pop-up – die Nachricht geht an Amy');
const amy = await verbunden('Amy');
const a = amy.page;
check(await bis(() => a.evaluate(() => document.querySelector('#nachricht-dlg').open)), 'Bei Amy kommt das Pop-up');
const dlg = await a.locator('#nachricht-dlg').innerText();
check(dlg.includes('Kurz was für dich') && dlg.includes('Testgemüse eintragen') && dlg.includes('von Tobi') && await a.locator('#nachricht-dlg [data-act="nachricht-knopf"]').innerText() === 'Zu „Verträglich“', 'mit Titel, Text, von wem und „Zu ‚Verträglich‘“');
// × schließt nur – beim nächsten Start kommt es wieder
await a.click('#nachricht-dlg [data-act="nachricht-zu"]');
check(!gh.liste().nachrichten['na-amy001'].gelesen, '× schließt nur, gelesen ist sie nicht');
await a.reload({ waitUntil: 'load' });
check(await bis(() => a.evaluate(() => document.querySelector('#nachricht-dlg').open)), 'nach dem Neustart wieder da');
// Ohne Netz „Zu Verträglich“: gleich dort, gelesen kommt nach
gh.zustand.netzWeg = true;
await a.click('#nachricht-dlg [data-act="nachricht-knopf"]');
check(await bis(async () => (await a.locator('.amy-teil[data-amy-teil="vertraeglich"][aria-selected="true"]').count()) === 1) && !(await a.evaluate(() => document.querySelector('#nachricht-dlg').open)), '„Zu Verträglich“: zu, und Amys Verträglich ist offen');
check(!gh.liste().nachrichten['na-amy001'].gelesen, 'ohne Netz: noch nicht in GitHub');
gh.zustand.netzWeg = false;
await a.evaluate(() => window.dispatchEvent(new window.Event('online')));
check(await bis(() => !!gh.liste().nachrichten['na-amy001'].gelesen, 12000), 'Netz wieder da: gelesen kommt in GitHub an');
await a.reload({ waitUntil: 'load' });
await a.waitForTimeout(800);
check(!(await a.evaluate(() => document.querySelector('#nachricht-dlg').open)), 'gelesen: kommt nicht wieder');
check(amy.fehler.length === 0 && tobi.fehler.length === 0, `keine Fehler im Browser (${[...amy.fehler, ...tobi.fehler].join(' | ')})`);
await browser.close();
ende();
