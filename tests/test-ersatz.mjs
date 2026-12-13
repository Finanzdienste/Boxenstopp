/*
 * „Stattdessen genommen“ (js/ersatz.js): in Node Bereinigen, Ops, Umrechnen
 * (Knoblauchgranulat), die Nährwerte mit dem Ersatz und der Tipp zum
 * Ausgleichen; im Browser ⇄ an der Zutat – diesmal, immer so, weggelassen –,
 * das andere Handy sieht es, und ohne Netz gemerkt kommt es nach. Alles mit
 * erfundenen Daten.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pruefer, ROOT, APP_URL, starteBrowser, handy, bis, githubAttrappe, SCHLUESSEL } from './hilfe.mjs';
import { leer, anwenden, bereinigen, beschreibung, opZusammen } from '../js/liste.js';
import { ersatzBereinigen, immerBereinigen, opErsatz, opImmer, umrechnung, mitErsatz, ausgleich, MAX_IMMER } from '../js/ersatz.js';

const { check, ende } = pruefer();
const daten = JSON.parse(readFileSync(path.join(ROOT, 'daten', 'rezepte.json'), 'utf8'));
const rz = (id) => daten.rezepte.find((r) => r.id === id);
const mehr = { katalog: daten.katalog, naehrwerte: daten.naehrwerte, boxen: 8 };

/* ---------------------------------------------------------------- Node */

let s = anwenden(leer(), opErsatz('butter-chicken', 'schlagsahne', '400 g Skyr', 'Amy'));
s = anwenden(s, opErsatz('chili', 'mais', '', 'Amy'));
s = anwenden(s, opImmer('knoblauch', 'Knoblauchgranulat', 'Amy'));
check(s.ersatz['butter-chicken'].schlagsahne.zeile === '400 g Skyr' && s.ersatz.chili.mais.zeile === '' && s.immer.knoblauch.name === 'Knoblauchgranulat' && s.immer.knoblauch.by === 'Amy', 'Ops: diesmal, weggelassen, immer – mit wem');
check(beschreibung(leer(), s).includes('Ersatz'), `Im Commit steht „Ersatz“ (${beschreibung(leer(), s)})`);
const zurueck = anwenden(anwenden(s, opErsatz('chili', 'mais', null)), opImmer('knoblauch', null));
check(!zurueck.ersatz.chili && !zurueck.immer.knoblauch && zurueck.ersatz['butter-chicken'], 'null nimmt es zurück (leeres Rezept fällt weg)');
check(JSON.stringify(bereinigen({ ...leer(), ersatz: s.ersatz, immer: s.immer }).immer) === JSON.stringify(s.immer) && JSON.stringify(leer().ersatz) === '{}', 'liste.json: unter ersatz und immer');
check(Object.keys(ersatzBereinigen({ 'Böse!': { a: { zeile: 'x' } }, chili: { mais: { zeile: 5 } } })).length === 0, 'Bereinigen: Unsinn fällt weg');
const viele = Object.fromEntries(Array.from({ length: MAX_IMMER + 3 }, (_, i) => [`z${i}`, { name: `N${i}`, at: `2026-11-${String(1 + i).padStart(2, '0')}` }]));
check(Object.keys(immerBereinigen(viele)).length === MAX_IMMER, `höchstens ${MAX_IMMER} „immer so“`);
const zus = anwenden({ ...leer(), immer: { knoblauch: { name: 'Knoblauchpulver', at: 'b' } } }, opZusammen({}, {}, { immer: s.immer, ersatz: s.ersatz }));
check(zus.immer.knoblauch.name === 'Knoblauchpulver' && zus.ersatz.chili.mais, 'opZusammen: Fehlendes kommt dazu, Vorhandenes bleibt');

// Umrechnen
check(umrechnung({ k: 'knoblauch', n: 'Knoblauch', q: 4, u: 'Zehe' }, 'Knoblauchgranulat')?.menge === '1 TL', 'Knoblauch → Granulat: 4 Zehen ≈ 1 TL');
check(umrechnung({ k: 'knoblauch', n: 'Knoblauch', q: 2, u: 'Zehe' }, 'Knoblauchgranulat')?.menge === '½ TL', '2 Zehen ≈ ½ TL');
check(umrechnung({ k: 'zwiebeln', n: 'Zwiebeln', q: 2, u: 'Stk' }, 'Zwiebelgranulat')?.menge === '2 TL' && umrechnung({ k: 'mais', n: 'Mais' }, 'Erbsen') === null, 'Zwiebeln → Granulat; Mais → Erbsen: nichts umzurechnen');

// Rechnen
const bc = rz('butter-chicken');
const e = mitErsatz(bc, { diesmal: { schlagsahne: { zeile: '400 g Skyr' } } }, mehr);
check(e.proBox.f < bc.m.f - 5 && e.proBox.p > bc.m.p + 3 && e.aenderungen.length === 1, `Sahne → Skyr: weniger Fett, mehr Eiweiß (${Math.round(e.proBox.f)} g F, ${Math.round(e.proBox.p)} g P)`);
const ohneHack = mitErsatz(rz('chili'), { diesmal: { 'rinderhack-mager': { zeile: '' } } }, mehr);
const tipps = ausgleich(ohneHack.proBox, daten.ziel, 8);
check(ohneHack.proBox.p < 25 && tipps.some((t) => t.art === 'p' && /Skyr/.test(t.text)), `Hack weggelassen: Eiweiß fehlt – Tipp Skyr (${tipps.map((t) => t.text).join(' | ')})`);
const mitOel = mitErsatz(rz('chili'), { diesmal: { 'rinderhack-mager': { zeile: '400 g Rinderhackfleisch' } } }, mehr);
check(ausgleich(mitOel.proBox, daten.ziel, 8).some((t) => t.art === 'f'), 'Fetteres Hack statt magerem: Tipp weniger Fett');
const granulat = mitErsatz(rz('chili'), { immer: { knoblauch: { name: 'Knoblauchgranulat' } } }, mehr);
check(Math.abs(granulat.proBox.kcal - rz('chili').m.kcal) < 3 && !ausgleich(granulat.proBox, daten.ziel, 8).length, 'Knoblauchgranulat statt Zehen: macht nichts aus, kein Tipp');
const unbekannt = mitErsatz(bc, { diesmal: { schlagsahne: { zeile: 'ein Schluck Hafercuisine' } } }, mehr);
check(unbekannt.unbekannt.length === 1 && Math.abs(unbekannt.proBox.kcal - bc.total[0] / 8) < 0.01, 'Unbekannter Ersatz: wie das Original gerechnet, steht in „unbekannt“');

/* ------------------------------------------------------------- Browser */

const browser = await starteBrowser();
const gh = githubAttrappe();
const amy = await handy(browser, { attrappe: gh, adresse: `${APP_URL}#zugang=${encodeURIComponent(SCHLUESSEL)}` });
const a = amy.page;
await a.fill('#z-name', 'Amy');
await a.click('#z-los');
check(await bis(async () => (await a.locator('#sync-text').innerText()) === 'Geteilt'), 'Amy: an der gemeinsamen Liste');
await a.click('.tab[data-tab="rezepte"]');
await a.click('#grid [data-open="butter-chicken"]');
const zeile = (k) => a.locator(`#detail .ing[data-ing-k="${k}"]`);
await zeile('schlagsahne').locator('[data-act="ersatz-auf"]').click();
await a.fill('#ersatz-feld', '400 g Skyr');
await a.press('#ersatz-feld', 'Enter');
check(await bis(() => gh.liste()?.ersatz?.['butter-chicken']?.schlagsahne?.zeile === '400 g Skyr'), '⇄ Sahne → „400 g Skyr“, diesmal: in der Liste');
check(await bis(async () => /Diesmal:\s*400 g Skyr/.test(await zeile('schlagsahne').locator('.ing-ersatz').innerText())), 'an der Zutat: „Diesmal: 400 g Skyr“');
const summe = async () => a.locator('#d-ersatz').innerText();
check(await bis(async () => /Mit euren Änderungen pro Box/.test(await summe())), `oben: die Nährwerte mit dem Ersatz (${(await summe()).replace(/\s+/g, ' ').slice(0, 120)})`);
// Immer so: Knoblauchgranulat
if (await zeile('knoblauch').count()) {
  await zeile('knoblauch').locator('[data-act="ersatz-auf"]').click();
  await a.fill('#ersatz-feld', 'Knoblauchgranulat');
  await a.click('#detail [data-act="ersatz-immer"]');
  check(await bis(() => gh.liste()?.immer?.knoblauch?.name === 'Knoblauchgranulat'), '„Immer so“: Knoblauchgranulat für alle Rezepte');
  check(await bis(async () => /Bei euch immer:\s*Knoblauchgranulat – 1 Zehe ≈ ¼ TL/.test(await zeile('knoblauch').locator('.ing-ersatz').innerText())), 'an der Zutat: mit Umrechnung');
}
// Ohne Netz: Mais weggelassen – kommt nach
gh.zustand.netzWeg = true;
const ersteMitK = await a.locator('#detail .ing.mit-anders').first().getAttribute('data-ing-k');
await zeile(ersteMitK).locator('[data-act="ersatz-auf"]').click();
await a.click('#detail [data-act="ersatz-ohne"]');
check(await bis(async () => /weggelassen/.test(await zeile(ersteMitK).locator('.ing-ersatz').innerText())), 'Ohne Netz: „weggelassen“ steht schon da');
gh.zustand.netzWeg = false;
await a.evaluate(() => window.dispatchEvent(new window.Event('online')));
check(await bis(() => gh.liste()?.ersatz?.['butter-chicken']?.[ersteMitK]?.zeile === '', 12000), 'Netz wieder da: kommt nach');

// Tobi sieht es
const tobi = await handy(browser, { attrappe: gh, adresse: `${APP_URL}#zugang=${encodeURIComponent(SCHLUESSEL)}` });
const t = tobi.page;
await t.fill('#z-name', 'Tobi');
await t.click('#z-los');
check(await bis(async () => (await t.locator('#sync-text').innerText()) === 'Geteilt'), 'Tobi: an derselben Liste');
await t.click('.tab[data-tab="rezepte"]');
await t.click('#grid [data-open="butter-chicken"]');
check(await bis(async () => /Diesmal:\s*400 g Skyr\s*\(Amy\)/.test(await t.locator('#detail .ing[data-ing-k="schlagsahne"] .ing-ersatz').innerText()) && /Mit euren Änderungen/.test(await t.locator('#d-ersatz').innerText())), 'Tobi sieht, was Amy anders gemacht hat – und die Werte pro Box');
await t.click('#detail .ing[data-ing-k="schlagsahne"] [data-act="ersatz-weg"]');
check(await bis(() => !gh.liste()?.ersatz?.['butter-chicken']?.schlagsahne), '„zurück“: wieder wie im Rezept');
// Der Hinweis für Amy beim ersten Rezept – einmal je Gerät, mit „Knoblauch: immer Granulat“
const amy2 = await handy(browser, { attrappe: gh, hinweise: true, adresse: `${APP_URL}#zugang=${encodeURIComponent(SCHLUESSEL)}` });
const a2 = amy2.page;
await a2.evaluate(() => { localStorage.setItem('__kochhinweis', '100'); localStorage.setItem('boxenstopp.dashboard.hinweis.v1', 'true'); localStorage.setItem('boxenstopp.sachen.hinweis.v1', 'true'); });
await a2.fill('#z-name', 'Amy');
await a2.click('#z-los');
check(await bis(async () => (await a2.locator('#sync-text').innerText()) === 'Geteilt'), 'Amy, zweites Handy: an der Liste');
await t.click('#detail [data-act="zurueck"]');
await a2.click('.tab[data-tab="rezepte"]');
check(!(await a2.evaluate(() => document.querySelector('#koch-hinweis-dlg').open)), 'Kein Hinweis, solange sie kein Rezept öffnet');
await a2.click('#grid [data-open="chili"]');
check(await bis(() => a2.evaluate(() => document.querySelector('#koch-hinweis-dlg').open)), 'Rezept geöffnet: der Hinweis kommt');
const kh = await a2.locator('#koch-hinweis-dlg').innerText();
check(/⚖ genau/.test(kh) && /⇄ an jeder Zutat/.test(kh) && /Gewogenes sehen jetzt alle/.test(kh), 'Er erklärt ⚖ genau, ⇄ und das Gewogene');
// Knoblauch ist schon „immer“ (oben) – dann steht es nur da; vorher wieder wie im Rezept, damit der Knopf kommt
await a2.click('#koch-hinweis-dlg [data-act="koch-hinweis-zu"]');
check(await a2.evaluate(() => !document.querySelector('#koch-hinweis-dlg').open && JSON.parse(localStorage.getItem('boxenstopp.kochhinweis.v1')) === true), '„Verstanden“: zu, gemerkt');
await a2.click('#detail [data-act="zurueck"]');
await a2.click('#grid [data-open="butter-chicken"]');
await a2.waitForTimeout(400);
check(!(await a2.evaluate(() => document.querySelector('#koch-hinweis-dlg').open)), 'Beim nächsten Rezept nicht noch einmal');
await a2.click('#detail .ing[data-ing-k="knoblauch"] [data-act="immer-weg"]');
check(await bis(() => !gh.liste()?.immer?.knoblauch), '(Knoblauch wieder wie im Rezept)');
await a2.evaluate(() => localStorage.removeItem('boxenstopp.kochhinweis.v1'));
await a2.click('#detail [data-act="zurueck"]');
await a2.click('#grid [data-open="chili"]');
check(await bis(() => a2.evaluate(() => document.querySelector('#koch-hinweis-dlg').open)) && await a2.locator('#koch-hinweis-dlg [data-act="koch-hinweis-granulat"]').count() === 1, 'Ohne Granulat-Gewohnheit: der Knopf „Knoblauch: immer Granulat“');
await a2.click('#koch-hinweis-dlg [data-act="koch-hinweis-granulat"]');
check(await bis(() => gh.liste()?.immer?.knoblauch?.name === 'Knoblauchgranulat') && await bis(async () => /Bei euch immer:\s*Knoblauchgranulat/.test(await a2.locator('#detail .ing[data-ing-k="knoblauch"] .ing-ersatz').innerText())), 'Ein Tipp: Knoblauch immer Granulat – gleich im Rezept');
check(amy2.fehler.length === 0, `Amy (2): keine Fehler (${amy2.fehler.join(' | ')})`);
check(amy.fehler.length === 0 && tobi.fehler.length === 0, `keine Fehler im Browser (${[...amy.fehler, ...tobi.fehler].join(' | ')})`);

await browser.close();
ende();
