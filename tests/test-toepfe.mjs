/*
 * Eure Töpfe (js/toepfe.js): in Node Bereinigen, Ops, Erkennen am Gewicht und
 * das letzte Gewogene (topfZuletzt); im Browser zwei Handys an einer Liste –
 * Tobi trägt ein Leergewicht ein und merkt den Topf, Amy sieht beide und tippt
 * ihn an; ohne Netz gemerkt, kommt es danach an. Alles mit erfundenen Daten.
 */
import { pruefer, APP_URL, starteBrowser, handy, bis, githubAttrappe, SCHLUESSEL } from './hilfe.mjs';
import { leer, anwenden, bereinigen, beschreibung, opZusammen } from '../js/liste.js';
import { toepfeBereinigen, opTopf, opTopfWeg, opTopfGewogen, topfZuGewicht, toepfeSortiert, zuletztBereinigen, MAX_TOEPFE } from '../js/toepfe.js';

const { check, ende } = pruefer();

/* ---------------------------------------------------------------- Node */

const roh = {
  't-gross1': { name: '  Großer   Topf ', g: 2150.4, at: '2026-12-01T10:00:00Z', by: 'Tobi' },
  't-klein1': { name: 'Kleiner Topf', g: 980, at: '2026-12-02T10:00:00Z' },
  'kaputt': { name: 'X', g: 500 },
  't-ohnename': { name: '', g: 500 },
  't-zuleicht': { name: 'Löffel', g: 5 },
};
const tb = toepfeBereinigen(roh);
check(Object.keys(tb).join() === 't-gross1,t-klein1' && tb['t-gross1'].name === 'Großer Topf' && tb['t-gross1'].g === 2150, 'Bereinigen: Name gekürzt, Gramm ganz, Kaputtes raus');
check(JSON.stringify(leer().toepfe) === '{}' && JSON.stringify(bereinigen({ ...leer(), toepfe: roh }).toepfe) === JSON.stringify(tb), 'liste.json: unter toepfe, leer am Anfang');
const viele = Object.fromEntries(Array.from({ length: MAX_TOEPFE + 3 }, (_, i) => [`t-v${String(i).padStart(4, '0')}`, { name: `T${i}`, g: 100 + i, at: `2026-12-${String(1 + i).padStart(2, '0')}` }]));
check(Object.keys(toepfeBereinigen(viele)).length === MAX_TOEPFE && !toepfeBereinigen(viele)['t-v0000'], `höchstens ${MAX_TOEPFE}, die ältesten fallen weg`);

let s = anwenden(leer(), opTopf('t-bräter', 'Bräter', 3400, 'Amy'));
check(!Object.keys(s.toepfe).length, 'Eine kaputte id wird nicht gemerkt');
s = anwenden(leer(), [opTopf('t-gross1', 'Großer Topf', 2150, 'Tobi'), opTopf('t-braet1', 'Bräter', 3400, 'Amy')]);
check(Object.keys(s.toepfe).length === 2 && s.toepfe['t-braet1'].by === 'Amy', 'opTopf: gemerkt, mit wem');
check(beschreibung(leer(), s).includes('Töpfe'), `Im Commit steht „Töpfe“ (${beschreibung(leer(), s)})`);
check(topfZuGewicht(s.toepfe, 2163)?.id === 't-gross1' && topfZuGewicht(s.toepfe, 3380)?.id === 't-braet1', 'Am Gewicht erkannt (± 1,5 %, mindestens ± 15 g)');
check(topfZuGewicht(s.toepfe, 2250) === null && topfZuGewicht(s.toepfe, NaN) === null, 'Zu weit weg: kein Topf');
check(toepfeSortiert(s.toepfe).map((t) => t.name).join() === 'Großer Topf,Bräter', 'Im Rechner: leichteste zuerst');
const ohne = anwenden(s, opTopfWeg('t-braet1'));
check(Object.keys(ohne.toepfe).join() === 't-gross1', 'opTopfWeg: vergessen');
// Eine ältere Fassung hat toepfe weggelassen: Was dieses Handy kannte, kommt zurück – Vorhandenes bleibt
const zurueck = anwenden({ ...leer(), toepfe: { 't-gross1': { ...s.toepfe['t-gross1'], g: 2140 } } }, opZusammen({}, {}, { toepfe: s.toepfe }));
check(zurueck.toepfe['t-gross1'].g === 2140 && zurueck.toepfe['t-braet1']?.g === 3400, 'opZusammen: Fehlendes kommt dazu, Vorhandenes bleibt');

// Das letzte Gewogene
let z = anwenden(leer(), opTopfGewogen('leer', 2151.6, { by: 'Amy', at: '2026-12-10T18:00:00Z' }));
check(z.topfZuletzt.leer.g === 2152 && z.topfZuletzt.leer.by === 'Amy', 'topfZuletzt: das letzte Leergewicht, mit wem');
z = anwenden(z, opTopfGewogen('leer', 999, { at: '2026-12-09T18:00:00Z' }));
check(z.topfZuletzt.leer.g === 2152, 'Eine ältere Messung (offline gemerkt) überschreibt keine neuere');
z = anwenden(z, opTopfGewogen('voll', 5450, { rid: 'chili', by: 'Amy', at: '2026-12-10T19:00:00Z' }));
check(z.topfZuletzt.voll.rid === 'chili' && z.topfZuletzt.voll.g === 5450, 'und „Mit Essen“ mit dem Rezept');
check(!anwenden(leer(), opTopfGewogen('voll', 5450)).topfZuletzt.voll, '„Mit Essen“ ohne Rezept zählt nicht');
check(JSON.stringify(zuletztBereinigen({ leer: { g: 'x' }, voll: { g: 10, rid: 'chili' } })) === '{}', 'Bereinigen: Unsinn fällt weg');
check(bereinigen({ ...leer(), topfZuletzt: z.topfZuletzt }).topfZuletzt.voll.g === 5450, 'liste.json: unter topfZuletzt');

/* ------------------------------------------------------------- Browser */

const browser = await starteBrowser();
const gh = githubAttrappe();
const tobi = await handy(browser, { attrappe: gh });
const t = tobi.page;
const liste = () => gh.liste() || {};
await t.click('.tab[data-tab="einkauf"]');
await t.click('[data-act="z-oeffnen"]');
await t.fill('#z-name', 'Tobi');
await t.fill('#z-token', SCHLUESSEL);
await t.click('#z-los');
check(await bis(async () => (await t.locator('#sync-text').innerText()) === 'Geteilt'), 'Tobi: an der gemeinsamen Liste');
await t.click('.tab[data-tab="rezepte"]');
await t.click('#grid [data-open="chili"]');
check(await t.locator('#d-toepfe .topf-chips').count() === 0 && await t.locator('#d-toepfe form').count() === 0, 'Noch keine Töpfe: im Rechner nichts dazu');
await t.fill('#pot-empty', '2150');
await t.dispatchEvent('#pot-empty', 'change');
check(await bis(() => liste().topfZuletzt?.leer?.g === 2150), 'Von Hand eingetragen: das Leergewicht steht in der Liste (liest jedes Handy, auch Claude)');
check(await t.locator('#d-toepfe form[data-topf]').count() === 1, 'Unbekanntes Leergewicht: „Als Topf merken“');
await t.fill('#topf-name', 'Großer Topf');
await t.click('#d-toepfe form[data-topf] button[type="submit"]');
check(await bis(() => Object.values(liste().toepfe || {}).some((x) => x.name === 'Großer Topf' && x.g === 2150 && x.by === 'Tobi')), 'Gemerkt – in der Liste, mit Gewicht und wem');
check(await t.locator('#d-toepfe .topf-chip.is-on').count() === 1 && await t.locator('#d-toepfe form').count() === 0, 'Der Topf ist markiert, das Merken verschwindet');
await t.fill('#pot-full', '5450');
await t.dispatchEvent('#pot-full', 'change');
check(await bis(() => liste().topfZuletzt?.voll?.g === 5450 && liste().topfZuletzt.voll.rid === 'chili'), '„Mit Essen“ steht auch in der Liste, mit dem Rezept');

// Amy: ein anderes Handy – Leergewicht und Topf sind schon da
const amy = await handy(browser, { attrappe: gh, adresse: `${APP_URL}#zugang=${encodeURIComponent(SCHLUESSEL)}` });
const a = amy.page;
await a.fill('#z-name', 'Amy');
await a.click('#z-los');
check(await bis(async () => (await a.locator('#sync-text').innerText()) === 'Geteilt'), 'Amy: an derselben Liste');
await a.click('.tab[data-tab="rezepte"]');
await a.click('#grid [data-open="chili"]');
check(await bis(async () => (await a.inputValue('#pot-empty')) === '2150' && (await a.inputValue('#pot-full')) === '5450'), 'Amy hat nie gewogen – Leergewicht und „Mit Essen“ kommen aus der Liste');
check((await a.locator('#d-toepfe .chip').innerText()).replace(/\s+/g, ' ').trim() === 'Großer Topf 2.150 g', 'Amy sieht „Großer Topf 2.150 g“');
// Ohne Netz: einen zweiten Topf merken – er kommt an, sobald das Netz zurück ist
await a.fill('#pot-empty', '3400');
await a.dispatchEvent('#pot-empty', 'change');
gh.zustand.netzWeg = true;
await a.fill('#topf-name', 'Bräter');
await a.click('#d-toepfe form[data-topf] button[type="submit"]');
check(await bis(async () => (await a.locator('#d-toepfe .chip').count()) === 2), 'Ohne Netz: der Bräter steht schon im Rechner');
check(!Object.values(liste().toepfe || {}).some((x) => x.name === 'Bräter'), '… aber noch nicht in der Liste');
gh.zustand.netzWeg = false;
await a.evaluate(() => window.dispatchEvent(new window.Event('online')));
check(await bis(() => Object.values(liste().toepfe || {}).some((x) => x.name === 'Bräter' && x.g === 3400), 12000), 'Netz wieder da: der Bräter kommt nach');
// Antippen statt Wiegen
await a.click('#d-toepfe .chip:has-text("Großer Topf")');
check(await a.inputValue('#pot-empty') === '2150' && (await a.locator('#per-box b').innerText()) !== '– g', 'Antippen: das Leergewicht steht im Rechner, „Pro Box“ rechnet');
// Vergessen, mit Rückgängig
await a.click('#d-toepfe [data-act="topf-weg"][aria-label^="Bräter"]');
check(await bis(() => !Object.values(liste().toepfe || {}).some((x) => x.name === 'Bräter')), '×: der Bräter ist vergessen');
await a.click('#toast button');
check(await bis(() => Object.values(liste().toepfe || {}).some((x) => x.name === 'Bräter')), 'Rückgängig: wieder da');
// Tobi, 21.12.2026: „Amy hat Gewichte eingetragen aber ich kann sie nicht sehen“ – Tobi hat das Chili die
// ganze Zeit offen, Amy tippt, ohne das Feld zu verlassen (kein „change“)
await t.locator('#pot-full').blur();
await a.fill('#pot-empty', '1456');
await a.fill('#pot-full', '4980');
check(await bis(() => liste().topfZuletzt?.leer?.g === 1456 && liste().topfZuletzt.leer.by === 'Amy' && liste().topfZuletzt.voll?.g === 4980 && liste().topfZuletzt.voll.rid === 'chili', 8000), 'Nur getippt: nach einer kurzen Pause stehen Amys Gewichte in der Liste');
check(await bis(async () => (await t.inputValue('#pot-empty')) === '1456' && (await t.inputValue('#pot-full')) === '4980', 8000), 'Bei Tobi ist das Chili offen: Amys Gewichte rücken nach, ohne das Rezept neu zu öffnen');
check((await t.locator('#per-box b').innerText()) !== '– g', '… und „Pro Box“ rechnet damit');
// Ohne Netz, und die App geht gleich in den Hintergrund: vorgemerkt, sobald Netz da ist, in der Liste
gh.zustand.netzWeg = true;
await a.fill('#pot-full', '5010');
await a.evaluate(() => window.dispatchEvent(new window.PageTransitionEvent('pagehide')));
const offenOps = await a.evaluate(() => JSON.parse(localStorage.getItem('boxenstopp.offen.v1') || '[]'));
check(offenOps.some((o) => o?.typ === 'topfGewogen' && o.art === 'voll' && o.g === 5010), 'In den Hintergrund: „Mit Essen“ ist sofort vorgemerkt, nicht erst nach der Pause');
await a.waitForTimeout(2000);
check(liste().topfZuletzt?.voll?.g === 4980, 'Ohne Netz: noch nicht in der Liste');
gh.zustand.netzWeg = false;
await a.evaluate(() => window.dispatchEvent(new window.Event('online')));
check(await bis(() => liste().topfZuletzt?.voll?.g === 5010, 12000), 'Netz wieder da: „Mit Essen“ kommt nach');
check(await bis(async () => (await t.inputValue('#pot-full')) === '5010', 8000), '… und rückt bei Tobi nach');
check(gh.zustand.nachrichten.some((x) => /Töpfe/.test(x)), 'Im Commit steht „Töpfe“');
check(tobi.fehler.length === 0 && amy.fehler.length === 0, `keine Fehler im Browser (${[...tobi.fehler, ...amy.fehler].join(' | ')})`);

// Bis v116 lag ein nur getipptes „Mit Essen“ allein auf dem Handy: beim nächsten Start zieht es in die Liste
const gh2 = githubAttrappe();
const alt = await handy(browser, { attrappe: gh2, skript: () => { if (!localStorage.getItem('__topfAlt')) { localStorage.setItem('boxenstopp.topf-voll.v1', JSON.stringify({ rid: 'chili', g: 5600 })); localStorage.setItem('__topfAlt', '1'); } } });
const p = alt.page;
await p.click('.tab[data-tab="einkauf"]');
await p.click('[data-act="z-oeffnen"]');
await p.fill('#z-name', 'Amy');
await p.fill('#z-token', SCHLUESSEL);
await p.click('#z-los');
check(await bis(async () => (await p.locator('#sync-text').innerText()) === 'Geteilt'), 'Ein Handy mit altem „Mit Essen“: an einer neuen Liste');
check(await bis(() => gh2.liste()?.topfZuletzt?.voll?.g === 5600 && gh2.liste().topfZuletzt.voll.by === 'Amy' && gh2.liste().topfZuletzt.voll.rid === 'chili'), 'Gleich nach dem Start ist es in der Liste, mit wem – ohne das Rezept zu öffnen');
await p.click('.tab[data-tab="rezepte"]');
await p.click('#grid [data-open="chili"]');
check(await p.inputValue('#pot-full') === '5600', '… und steht im Rechner');
check(alt.fehler.length === 0, `keine Fehler im Browser (${alt.fehler.join(' | ')})`);

await browser.close();
ende();
