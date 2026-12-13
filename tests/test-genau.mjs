/*
 * „⚖ genau“ und das Gewogene für alle (js/gewogen.js): in Node welche
 * Zutaten die Nährwerte bestimmen, Bereinigen und die Ops; im Browser die
 * Markierung im Rezept, und was ein Handy gewogen hat, sieht das andere –
 * auch was vor v105 nur in einem Handy lag. Alles mit erfundenen Daten.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pruefer, ROOT, APP_URL, starteBrowser, handy, bis, githubAttrappe, SCHLUESSEL } from './hilfe.mjs';
import { leer, anwenden, bereinigen, opZusammen } from '../js/liste.js';
import { genauZutaten, gewogenBereinigen, opGewogen, opGewogenWeg, MAX_GEWOGEN } from '../js/gewogen.js';

const { check, ende } = pruefer();
const daten = JSON.parse(readFileSync(path.join(ROOT, 'daten', 'rezepte.json'), 'utf8'));
const rz = (id) => daten.rezepte.find((r) => r.id === id);

/* ---------------------------------------------------------------- Node */

const chili = genauZutaten(rz('chili'));
check(chili.has('rinderhack') && chili.has('kidney') && !chili.has('zwiebeln') && !chili.has('tomaten-stueckig'), `Chili: Hack und Bohnen genau, Zwiebeln und Tomaten nach Gefühl (${[...chili].join(', ')})`);
const bc = genauZutaten(rz('butter-chicken'));
check(bc.has('butter') && [...bc].some((k) => /sahne/.test(k)) && [...bc].some((k) => /reis/.test(k)), `Butter Chicken: Butter, Sahne, Reis genau (${[...bc].join(', ')})`);
const anzahl = daten.rezepte.map((r) => genauZutaten(r).size);
check(anzahl.every((n) => n >= 2 && n <= 6), `jedes Rezept: 2 bis 6 Zutaten genau (${Math.min(...anzahl)}–${Math.max(...anzahl)})`);
check(daten.rezepte.every((r) => [...genauZutaten(r)].every((k) => !/knoblauch|salz|pfeffer|paprikapulver|kreuzkuemmel/.test(k))), 'Gewürze und Knoblauch sind nie „genau“');
check(genauZutaten({}).size === 0 && genauZutaten({ items: [{ k: 'x' }] }).size === 0, 'ohne Nährwerte: nichts');

let s = anwenden(leer(), opGewogen('chili', { zutaten: { zwiebeln: 290 } }, 'Amy', '2026-12-13T18:00:00Z'));
s = anwenden(s, opGewogen('chili', { zutaten: { tomatenmark: 81 }, boxen: [400, 410] }, 'Amy'));
check(s.gewogen.chili.zutaten.zwiebeln === 290 && s.gewogen.chili.zutaten.tomatenmark === 81 && s.gewogen.chili.boxen.join() === '400,410' && s.gewogen.chili.by === 'Amy', 'opGewogen: Zutaten kommen dazu, Boxen, mit wem');
s = anwenden(s, opGewogen('chili', { neu: true }, 'Amy'));
check(s.gewogen.chili.boxen.length === 0 && s.gewogen.chili.zutaten.zwiebeln === 290, 'Neuer Durchgang (Topf leer): die Boxen vom letzten Mal sind weg');
check(!anwenden(s, opGewogenWeg('chili')).gewogen.chili, 'opGewogenWeg: vergessen');
check(JSON.stringify(leer().gewogen) === '{}' && bereinigen({ ...leer(), gewogen: s.gewogen }).gewogen.chili.zutaten.zwiebeln === 290, 'liste.json: unter gewogen');
check(JSON.stringify(gewogenBereinigen({ 'Böse!': { zutaten: { a: 1 } }, x: { zutaten: { zwiebeln: 'viel', reis: -5 } } }).x.zutaten) === '{}' && !gewogenBereinigen({ 'Böse!': {} })['Böse!'], 'Bereinigen: Unsinn fällt weg');
const viele = Object.fromEntries(Array.from({ length: MAX_GEWOGEN + 4 }, (_, i) => [`r${i}`, { zutaten: { a: i }, at: `2026-11-${String(1 + i).padStart(2, '0')}` }]));
check(Object.keys(gewogenBereinigen(viele)).length === MAX_GEWOGEN && !gewogenBereinigen(viele).r0, `höchstens ${MAX_GEWOGEN} Rezepte, die ältesten fallen weg`);
const zurueck = anwenden({ ...leer(), gewogen: { chili: { zutaten: { reis: 1 }, boxen: [], at: 'b' } } }, opZusammen({}, {}, { gewogen: { chili: { zutaten: { reis: 2 } }, frikassee: { zutaten: { butter: 60 } } } }));
check(zurueck.gewogen.chili.zutaten.reis === 1 && zurueck.gewogen.frikassee.zutaten.butter === 60, 'opZusammen: Fehlendes kommt dazu, Vorhandenes bleibt');

/* ------------------------------------------------------------- Browser */

const browser = await starteBrowser();
const gh = githubAttrappe();
// Amys Handy hat vor v105 gewogen – das lag nur bei ihr
const ALT = `localStorage.setItem('boxenstopp.gewogen.v1', JSON.stringify({ chili: { zutaten: { zwiebeln: 290, rinderhack: 520 }, boxen: [], at: '2026-12-10' } }));`;
const amy = await handy(browser, { attrappe: gh, skript: ALT, adresse: `${APP_URL}#zugang=${encodeURIComponent(SCHLUESSEL)}` });
const a = amy.page;
await a.fill('#z-name', 'Amy');
await a.click('#z-los');
check(await bis(async () => (await a.locator('#sync-text').innerText()) === 'Geteilt'), 'Amy: an der gemeinsamen Liste');
await a.click('.tab[data-tab="rezepte"]');
await a.click('#grid [data-open="chili"]');
const genauZeilen = await a.locator('#detail .ing.is-genau .ing-name').allInnerTexts();
check(genauZeilen.some((x) => /Rinderhack/.test(x)) && !genauZeilen.some((x) => /Zwiebel|Knoblauch/.test(x)) && (await a.locator('#detail .genau-hinweis').count()) === 1, `Im Rezept: „⚖ genau“ an Hack und Co., nicht an Zwiebeln oder Knoblauch (${genauZeilen.length} Zeilen)`);
check(await bis(() => gh.liste()?.gewogen?.chili?.zutaten?.rinderhack === 520), 'Was vor v105 nur in Amys Handy lag, zieht in die Liste');
check(await a.evaluate(() => !JSON.parse(localStorage.getItem('boxenstopp.gewogen.v1') || '{}').chili), '… und ist im Handy aufgeräumt');
check(await bis(async () => (await a.locator('#d-gewogen').innerText()).includes('Rinderhackfleisch 520 g')), 'Amy sieht es unter dem Rechner');

// Tobi: ein anderes Handy – sieht, was Amy gewogen hat
const tobi = await handy(browser, { attrappe: gh, adresse: `${APP_URL}#zugang=${encodeURIComponent(SCHLUESSEL)}` });
const t = tobi.page;
await t.fill('#z-name', 'Tobi');
await t.click('#z-los');
check(await bis(async () => (await t.locator('#sync-text').innerText()) === 'Geteilt'), 'Tobi: an derselben Liste');
await t.click('.tab[data-tab="rezepte"]');
await t.click('#grid [data-open="chili"]');
const gt = async () => t.locator('#d-gewogen').innerText();
check(await bis(async () => (await gt()).includes('Rinderhackfleisch 520 g') && (await gt()).includes('pro Box ≈') && (await gt()).includes('(Amy)')), 'Tobi sieht, was Amy gewogen hat – mit den Nährwerten pro Box');
await t.click('#detail [data-act="gewogen-weg"]');
check(await bis(() => !gh.liste()?.gewogen?.chili), '„Vergessen“: für alle weg');
check(amy.fehler.length === 0 && tobi.fehler.length === 0, `keine Fehler im Browser (${[...amy.fehler, ...tobi.fehler].join(' | ')})`);

await browser.close();
ende();
