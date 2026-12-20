/*
 * Die Sachen-App nach Marielles Skizze (v114, 20.12.2026): Unterlisten
 * (Make-up › Lippen › Lipgloss), eine Sache als Blatt mit Marke, Farbe,
 * Liste als Weg, Sternen, Tags, Verbrauch, „Passt dazu“ und „Erhältlich bei“
 * – Marke, Tags, Läden, Listen und passende Sachen zum Antippen –, das
 * Formular mit dem × für Felder, die eine Liste nicht braucht, und „Zurück“
 * den Weg zurück. Dazu mehr Bildchen für die Listen.
 *
 * Ohne Browser: die neuen Felder in inventar.js (bereinigen, Unterlisten,
 * Kreise, passendeZu in beide Richtungen, Filter, Suche), die KI liest die
 * Farbe mit. Im Browser gegen die nachgebaute GitHub-API mit erfundenen
 * Sachen – auch ohne Netz: Der Verbrauch zählt weiter und kommt nach.
 */
import { deflateSync, crc32 } from 'node:zlib';
import { pruefer, starteBrowser, handy, bis, githubAttrappe, SACHEN_URL, SCHLUESSEL } from './hilfe.mjs';
import {
  inventarBereinigen, inventarAnwenden, opDing, opInvListe, elternVon, unterlisten, listenPfad, listenBaum, nachfahren, dingeUnter,
  opInvListeWeg, passendeZu, mitMarke, mitLaden, laedenVon, suchen, dingLeer, ausVon, FOTO_PFAD, fotoPfad, MAX_LISTEN, MAX_LAEDEN, MAX_VERBRAUCH,
} from '../js/inventar.js';
import { erkanntBereinigen, erkennenSystem, ERKENNEN_SCHEMA } from '../js/inventar-ki.js';
import { gesuchtBereinigen, nachschlagenSystem } from '../js/inventar-netz.js';
import { INVENTAR_BILDER } from '../js/bilder.js';
import { einzelheiten } from '../js/einzelheiten.js';
import { inhaltVon } from '../js/dashboard.js';
import { sachenBereinigen, sachenAnwenden, sachenNachtrag, ART_SACHEN } from '../js/sachen.js';

const { check, ende } = pruefer();
const zeit = (n) => new Date(Date.UTC(2026, 11, 20, 8, n)).toISOString();

/* ------------------------------------------------------------ Ohne Browser */

const L = (id, name, eltern = null, mehr = {}) => ({ id, name, bild: 'lipstick', eltern, reihe: 1, at: zeit(0), geaendert: zeit(0), by: 'Marielle', ...mehr });
const D = (id, liste, name, mehr = {}) => ({ id, liste, name, marke: '', notiz: '', tags: [], code: '', foto: null, reihe: 1, at: zeit(1), geaendert: zeit(1), by: 'Marielle', ...mehr });

const roh = {
  listen: {
    'sl-make0001': L('sl-make0001', 'Make-up'),
    'sl-lipp0001': L('sl-lipp0001', 'Lippen', 'sl-make0001', { reihe: 1 }),
    'sl-glos0001': L('sl-glos0001', 'Lipgloss', 'sl-lipp0001'),
    'sl-tee00001': L('sl-tee00001', 'Tee', null, { reihe: 2, aus: ['farbe', 'quatsch', 'farbe'] }),
    'sl-selb0001': L('sl-selb0001', 'Selbst', 'sl-selb0001', { reihe: 3 }),
    'sl-krei0001': L('sl-krei0001', 'Kreis A', 'sl-krei0002', { reihe: 4 }),
    'sl-krei0002': L('sl-krei0002', 'Kreis B', 'sl-krei0001', { reihe: 5 }),
  },
  dinge: {
    'sd-glos0001': D('sd-glos0001', 'sl-glos0001', 'Glanz Lipgloss', { marke: 'Glitzerwerk', farbe: '07 Rosa Nebel', laeden: ['Rossmann', 'rossmann', ' dm ', ''], passt: ['sd-lini0001', 'sd-glos0001', 'sd-lini0001', 'kaputt'], verbrauch: 3.5, tags: ['Winter'] }),
    'sd-lini0001': D('sd-lini0001', 'sl-lipp0001', 'Konturstift Braun', { marke: 'Farbhaus', verbrauch: MAX_VERBRAUCH + 10 }),
    'sd-roug0001': D('sd-roug0001', 'sl-make0001', 'Pfirsich Rouge', { marke: 'glitzerwerk ', laeden: ['DM'] }),
  },
};
const inv = inventarBereinigen(roh);
const gl = inv.dinge['sd-glos0001'];
check(gl.farbe === '07 Rosa Nebel' && JSON.stringify(gl.laeden) === '["Rossmann","dm"]' && JSON.stringify(gl.passt) === '["sd-lini0001"]' && gl.verbrauch === 0 && inv.dinge['sd-lini0001'].verbrauch === MAX_VERBRAUCH, 'Bereinigen: Farbe, Läden ohne Doppelte, „Passt dazu“ ohne sich selbst und Kaputtes, Verbrauch nur ganze Zahlen bis zur Grenze');
check(JSON.stringify(inv.listen['sl-tee00001'].aus) === '["farbe"]' && inv.listen['sl-selb0001'].eltern === null && inv.listen['sl-lipp0001'].eltern === 'sl-make0001', 'Listen: aus nur bekannte Felder, eltern nie sie selbst');
check(elternVon(inv, inv.listen['sl-krei0001']) === null && elternVon(inv, inv.listen['sl-krei0002']) === null && unterlisten(inv, null).map((l) => l.name).join() === 'Make-up,Tee,Selbst,Kreis A,Kreis B', 'Im Kreis (zwei Geräte gleichzeitig verschoben): beide stehen oben, keine verschwindet');
check(listenPfad(inv, 'sl-glos0001').map((l) => l.name).join(' › ') === 'Make-up › Lippen › Lipgloss' && listenBaum(inv).slice(0, 3).map(({ l, tiefe }) => `${tiefe}${l.name}`).join() === '0Make-up,1Lippen,2Lipgloss', 'Der Weg zur Liste und der Baum für die Auswahl');
check(JSON.stringify(nachfahren(inv, 'sl-make0001')) === '["sl-lipp0001","sl-glos0001"]' && dingeUnter(inv, 'sl-make0001').length === 3 && dingeUnter(inv, 'sl-lipp0001').length === 2, 'Alles unter Make-up: zwei Unterlisten, drei Sachen');
check(passendeZu(inv, 'sd-lini0001').map((d) => d.name).join() === 'Glanz Lipgloss' && passendeZu(inv, 'sd-glos0001').map((d) => d.name).join() === 'Konturstift Braun', '„Passt dazu“ gilt in beide Richtungen');
const alle = Object.values(inv.dinge);
check(mitMarke(alle, 'GLITZERWERK').map((d) => d.name).join() === 'Glanz Lipgloss,Pfirsich Rouge' && mitLaden(alle, 'DM').length === 2 && laedenVon(alle)[0][0] === 'dm', 'Marke und Laden antippen: groß/klein und Leerzeichen egal');
check(suchen(inv, 'rosa nebel').length === 1 && suchen(inv, 'rossmann').length === 1, 'Die Suche findet auch Farbe und Läden');
check(!dingLeer({ verbrauch: 2 }) && !dingLeer({ farbe: 'Rot' }) && !dingLeer({ laeden: ['dm'] }) && dingLeer({ verbrauch: 0, laeden: [] }), 'Eine Sache mit nur Verbrauch, Farbe oder Laden ist nicht leer');
check(ausVon(inv, 'sl-tee00001').join() === 'farbe' && ausVon(inv, null).length === 0, 'Ausgeblendete Felder je Liste (ohne Liste: keine)');
check(laedenVon([{ laeden: Array.from({ length: 30 }, (_, i) => `L${i}`) }]).length === 30 && inventarBereinigen({ dinge: { 'sd-viel0001': { laeden: Array.from({ length: 30 }, (_, i) => `L${i}`) } } }).dinge['sd-viel0001'].laeden.length === MAX_LAEDEN, `Höchstens ${MAX_LAEDEN} Läden je Sache`);
// Ändern: die neuen Felder gehen mit
const s = { inventar: inventarBereinigen({}) };
inventarAnwenden(s, opInvListe({ id: 'sl-unte0001', name: 'Unter', bild: 'tulip', eltern: 'sl-make0001', aus: ['verbrauch'] }, 'Marielle', zeit(5)));
inventarAnwenden(s, opDing({ ...gl, verbrauch: 4, laeden: ['Müller'] }, 'Marielle', zeit(6)));
check(s.inventar.listen['sl-unte0001'].eltern === 'sl-make0001' && s.inventar.listen['sl-unte0001'].aus.join() === 'verbrauch' && s.inventar.listen['sl-unte0001'].bild === 'tulip' && s.inventar.dinge['sd-glos0001'].verbrauch === 4 && s.inventar.dinge['sd-glos0001'].farbe === '07 Rosa Nebel' && s.inventar.dinge['sd-glos0001'].passt.join() === 'sd-lini0001', 'opInvListe und opDing tragen eltern, aus, Farbe, Verbrauch, Läden und „Passt dazu“');
check(FOTO_PFAD.test(fotoPfad('sd-glos0001', 'png')) && FOTO_PFAD.test(fotoPfad('sd-glos0001')) && fotoPfad('sd-glos0001').endsWith('.jpg') && !FOTO_PFAD.test('sachen/sd-glos0001-abc.gif'), 'Fotos als JPEG, freigestellte als PNG');
check(MAX_LISTEN >= 100 && INVENTAR_BILDER.length >= 60 && ['teacup-without-handle', 'kiss-mark', 'cup-with-straw', 'scarf'].every((b) => INVENTAR_BILDER.includes(b)), `Mehr Listen (${MAX_LISTEN}) und mehr Bildchen (${INVENTAR_BILDER.length}), auch für Tee und Lipgloss`);
// Die KI liest die Farbe mit und kennt die Unterlisten
const kiListen = [{ id: 'sl-glos0001', name: 'Make-up › Lippen › Lipgloss' }];
check(ERKENNEN_SCHEMA.required.includes('farbe') && erkanntBereinigen({ name: 'Lipgloss', farbe: '  19 Frosted Fairy ', liste: 'make-up › lippen › lipgloss' }, kiListen).farbe === '19 Frosted Fairy' && erkanntBereinigen({ liste: 'Make-up › Lippen › Lipgloss' }, kiListen).liste === 'sl-glos0001', 'KI vom Foto: Farbe und die Unterliste als Weg');
check(erkennenSystem({ listen: ['Make-up › Lippen › Lipgloss'] }).includes('genaueste') && nachschlagenSystem({ listen: ['A › B'] }).includes('farbe'), 'Der Auftrag an die KI erklärt › und fragt nach der Farbe');
const gesucht = gesuchtBereinigen({ gefunden: true, name: 'Lipgloss', marke: 'X', farbe: '102 Nude', url: 'https://shop.example/p' }, { quellen: [{ url: 'https://shop.example/p' }] });
check(gesucht?.farbe === '102 Nude', 'Nachschlagen im Netz bringt die Farbe mit');

// Tobis Aktivität: was sich an Unterlisten und den neuen Feldern geändert hat
const invV = inventarBereinigen({ listen: { 'sl-make0001': roh.listen['sl-make0001'], 'sl-tee00001': L('sl-tee00001', 'Tee', null, { reihe: 2 }) }, dinge: { 'sd-glos0001': D('sd-glos0001', 'sl-make0001', 'Glanz Lipgloss') } });
const invN = inventarBereinigen({ listen: { ...invV.listen, 'sl-lipp0001': roh.listen['sl-lipp0001'], 'sl-tee00001': { ...invV.listen['sl-tee00001'], aus: ['farbe'] } }, dinge: { 'sd-glos0001': { ...invV.dinge['sd-glos0001'], farbe: 'Rot', verbrauch: 2, laeden: ['dm'], passt: ['sd-lini0001'] }, 'sd-lini0001': D('sd-lini0001', 'sl-lipp0001', 'Konturstift Braun') } });
const ez = einzelheiten({ inventar: invV }, { inventar: invN }).filter((e) => e.b === 'Sachen').map((e) => `${e.a}: ${e.x.join(' | ')}`);
check(ez.includes('Liste angelegt: Lippen in Make-up') && ez.includes('Ausgeblendet: Tee: Farbe') && ez.some((z) => z === 'Geändert: Glanz Lipgloss: Farbe, Verbrauch, Passt dazu, Erhältlich bei'), `Aktivität: Unterliste, ausgeblendetes Feld und die neuen Felder (${ez.join(' / ')})`);
check(!einzelheiten({ inventar: { listen: {}, dinge: { x: D('x', null, 'Alt') } } }, { inventar: { listen: {}, dinge: { x: { ...D('x', null, 'Alt'), farbe: '', laeden: [], passt: [], verbrauch: 0 } } } }).some((e) => e.b === 'Sachen'), 'eine Sache aus einer älteren Fassung (ohne die neuen Felder) gilt nicht als geändert');
// Tobis Dashboard: Unterlisten unter ihrer Liste, mit dem Weg als Namen
const dash = inhaltVon({ inventar: inv });
check(dash.sachen.listen.slice(0, 3).map((l) => l.name).join(' / ') === 'Make-up / Make-up › Lippen / Make-up › Lippen › Lipgloss' && dash.sachen.listen[2].dinge[0].farbe === '07 Rosa Nebel', `Dashboard: Unterlisten mit Weg, Sachen mit Farbe (${dash.sachen.listen.map((l) => l.name).join(' / ')})`);

// Eine ältere Fassung der App (vor v114) kennt Unterlisten, Farbe, Läden, „Passt dazu“, Verbrauch und PNG-Fotos
// nicht: Sie schreibt sachen.json ohne diese Felder. Das nächste Gerät mit der neuen Fassung holt sie aus dem
// Stand zurück, den es kannte (sachenNachtrag) – Änderungen der alten Fassung (hier ein neuer Name) bleiben.
const PNG_FOTO = { pfad: 'sachen/sd-glos0001-abcd.png', sha: 'f00' };
const bekanntS = sachenBereinigen({ version: 1, rev: 5, weg: {}, inventar: {
  listen: { ...roh.listen, 'sl-glos0001': { ...roh.listen['sl-glos0001'], aus: ['verbrauch'] } },
  dinge: { ...roh.dinge, 'sd-glos0001': { ...roh.dinge['sd-glos0001'], foto: PNG_FOTO } },
} });
const alt = (x, keys) => Object.fromEntries(Object.entries(x).filter(([k]) => !keys.includes(k)));
const rohAlt = { version: 1, rev: 6, weg: { 'sl-krei0002': zeit(20) }, inventar: {
  listen: Object.fromEntries(Object.entries(bekanntS.inventar.listen)
    .filter(([id]) => !['sl-tee00001', 'sl-krei0002'].includes(id)) // Tee ließ sie weg, Kreis B hat jemand gelöscht
    .map(([id, l]) => [id, alt(l, ['eltern', 'aus'])])),
  dinge: Object.fromEntries(Object.entries(bekanntS.inventar.dinge).map(([id, d]) => [id, {
    ...alt(d, ['farbe', 'laeden', 'passt', 'verbrauch']),
    foto: null,
    ...(id === 'sd-glos0001' ? { name: 'Glanz Lipgloss Neu', geaendert: zeit(30), by: 'Marielle' } : {}),
  }])),
} };
const standAlt = sachenBereinigen(rohAlt);
check(standAlt.inventar.listen['sl-glos0001'].eltern === null && standAlt.inventar.dinge['sd-glos0001'].farbe === '', 'Vorbedingung: Was die ältere Fassung schrieb, hat keine Unterlisten und keine Farbe mehr');
const nach = sachenAnwenden(standAlt, sachenNachtrag(rohAlt, standAlt, bekanntS));
const ng = nach.inventar.dinge['sd-glos0001'];
check(nach.inventar.listen['sl-glos0001'].eltern === 'sl-lipp0001' && nach.inventar.listen['sl-lipp0001'].eltern === 'sl-make0001' && nach.inventar.listen['sl-glos0001'].aus.join() === 'verbrauch', 'Nachtrag: Unterlisten und ausgeblendete Felder kommen zurück');
check(ng.name === 'Glanz Lipgloss Neu' && ng.farbe === '07 Rosa Nebel' && ng.laeden.join() === 'Rossmann,dm' && ng.passt.join() === 'sd-lini0001' && ng.foto?.pfad === PNG_FOTO.pfad && ng.geaendert === zeit(30), 'Nachtrag: Farbe, Läden, „Passt dazu“ und das freigestellte Foto kommen zurück, der neue Name von der älteren Fassung bleibt');
check(nach.inventar.dinge['sd-roug0001'].laeden.join() === 'DM' && nach.inventar.dinge['sd-lini0001'].verbrauch === MAX_VERBRAUCH, 'Nachtrag: auch bei den anderen Sachen');
check(!!nach.inventar.listen['sl-tee00001'] && nach.inventar.listen['sl-tee00001'].aus.join() === 'farbe' && !nach.inventar.listen['sl-krei0002'], 'Nachtrag: Eine weggelassene Liste kommt zurück, eine gelöschte nicht');
check(ART_SACHEN.nachtrag === sachenNachtrag, 'sachen.json benutzt den Nachtrag beim Lesen (speicher.js)');
// Schreibt die neue Fassung selbst Leeres (Farbe gelöscht, Liste nach oben verschoben), bleibt es leer
const rohNeu = JSON.parse(JSON.stringify(sachenAnwenden(bekanntS, [
  opDing({ ...bekanntS.inventar.dinge['sd-glos0001'], farbe: '', laeden: [], passt: [], verbrauch: 0 }, 'Marielle', zeit(40)),
  opInvListe({ ...bekanntS.inventar.listen['sl-glos0001'], eltern: null, aus: [] }, 'Marielle', zeit(40)),
])));
check(sachenNachtrag(rohNeu, sachenBereinigen(rohNeu), bekanntS).length === 0, 'Kein Nachtrag, wenn die neue Fassung geschrieben hat – auch wenn sie Felder geleert hat');
// Eine Liste löschen, die ein anderes Gerät danach noch geändert hat: Sie bleibt, und ihre Sachen bleiben auch
const spaeter = sachenAnwenden(bekanntS, opInvListe({ ...bekanntS.inventar.listen['sl-lipp0001'], name: 'Lippen neu' }, 'Amy', zeit(50)));
const geloeschtVorher = sachenAnwenden(spaeter, opInvListeWeg('sl-lipp0001', zeit(45)));
check(geloeschtVorher.inventar.listen['sl-lipp0001']?.name === 'Lippen neu' && !!geloeschtVorher.inventar.dinge['sd-lini0001'] && !geloeschtVorher.weg['sd-lini0001'], 'Liste gelöscht, aber danach woanders geändert: Liste und ihre Sachen bleiben');
const geloeschtDanach = sachenAnwenden(spaeter, opInvListeWeg('sl-lipp0001', zeit(55)));
check(!geloeschtDanach.inventar.listen['sl-lipp0001'] && !geloeschtDanach.inventar.dinge['sd-lini0001'] && !!geloeschtDanach.weg['sd-lini0001'], 'Liste danach gelöscht: Sie geht, ihre Sachen mit');

/* ------------------------------------------------------------ Im Browser */

const browser = await starteBrowser();
const alleFehler = [];
const sachenJson = (x) => JSON.stringify({ version: 1, rev: 3, inventar: x, weg: {} });
const stand = (a) => JSON.parse(a.zustand.dateien['sachen.json'] || 'null');

async function geraet(a, { datenbank = null } = {}) {
  const h = await handy(browser, { attrappe: a, adresse: SACHEN_URL, takt: 400, datenbank });
  await h.ctx.route('https://api.anthropic.com/**', (r) => r.abort('blockedbyclient'));
  await h.ctx.route('https://generativelanguage.googleapis.com/**', (r) => r.abort('blockedbyclient'));
  await h.page.evaluate((z) => localStorage.setItem('boxenstopp.zugang.v1', JSON.stringify(z)), { token: SCHLUESSEL, name: 'Amy' });
  await h.page.reload();
  await h.page.waitForSelector('#inv');
  alleFehler.push(h.fehler);
  return h;
}

const a = githubAttrappe();
a.zustand.dateien['sachen.json'] = sachenJson({
  listen: { ...Object.fromEntries(['sl-make0001', 'sl-lipp0001', 'sl-glos0001', 'sl-tee00001'].map((id) => [id, roh.listen[id]])) },
  dinge: {
    'sd-glos0001': D('sd-glos0001', 'sl-glos0001', 'Glanz Lipgloss', { marke: 'Glitzerwerk', farbe: '07 Rosa Nebel', laeden: ['Rossmann', 'dm'], passt: ['sd-lini0001'], verbrauch: 3, tags: ['Winter'], wertung: 8, notiz: 'Riecht nach Vanille.\nZweite Zeile.' }),
    'sd-lini0001': D('sd-lini0001', 'sl-lipp0001', 'Konturstift Braun', { marke: 'Farbhaus' }),
    'sd-roug0001': D('sd-roug0001', 'sl-make0001', 'Pfirsich Rouge', { marke: 'Glitzerwerk', tags: ['winter'] }),
    'sd-tee00001': D('sd-tee00001', 'sl-tee00001', 'Kräutertee', { farbe: 'grün', laeden: ['Rossmann'] }),
  },
});
const { ctx, page: p } = await geraet(a);
const zurueckText = () => p.locator('#inv .back').first().innerText();

// Übersicht: nur die obersten Listen, mit allem darin
await p.waitForSelector('.inv-liste-k');
const kacheln = await p.locator('#inv .inv-listen .inv-liste-k').allInnerTexts();
check(kacheln.length === 2 && kacheln[0].includes('Make-up') && kacheln[0].includes('3 Sachen') && kacheln[0].includes('1 Unterliste') && kacheln[1].includes('Tee'), `Alle Listen: nur Make-up und Tee oben – Make-up mit 3 Sachen und 1 Unterliste (${kacheln.map((k) => k.replace(/\s+/g, ' ')).join(' | ')})`);

// Make-up: die Unterliste Lippen, das Rouge, Unterlisten zum Antippen
await p.click('[data-inv-liste="sl-make0001"]');
await p.waitForSelector('#inv .inv-listen.unter');
check((await p.locator('.inv-listen.unter .inv-liste-k').allInnerTexts()).join().includes('Lippen') && (await p.locator('#inv .inv-ding-k b').allInnerTexts()).join() === 'Pfirsich Rouge' && (await zurueckText()).includes('Alle Listen'), 'Make-up: oben die Unterliste Lippen, darunter das Rouge – zurück zu „Alle Listen“');
check(await p.locator('[data-inv-vorschlag="Foundation"][data-eltern="sl-make0001"]').count() === 1 && await p.locator('[data-inv-vorschlag="Lippen"]').count() === 0, 'Unterlisten zum Antippen (Foundation …), nicht die schon da ist');
await p.click('.inv-listen.unter [data-inv-liste="sl-lipp0001"]');
await p.click('.inv-listen.unter [data-inv-liste="sl-glos0001"]');
await p.waitForSelector('#inv-titel:has-text("Lipgloss")');
check((await p.locator('.inv-weg-oben').innerText()).replace(/\s+/g, ' ').includes('Make-up › Lippen'), 'In Lipgloss steht oben der Weg: Make-up › Lippen');

// Die Sache als Blatt
await p.click('[data-inv-ding="sd-glos0001"]');
await p.waitForSelector('#inv-blatt');
const feld = (f) => p.locator(`#inv-blatt .inv-eig[data-feld="${f}"] dd`);
check((await p.locator('.inv-blatt-name').innerText()) === 'Glanz Lipgloss' && (await feld('marke').innerText()) === 'Glitzerwerk' && (await feld('farbe').innerText()) === '07 Rosa Nebel', 'Das Blatt: Name, Marke, Farbe');
check((await feld('liste').locator('button').allInnerTexts()).join(' › ') === 'Make-up › Lippen › Lipgloss' && (await p.locator('#inv-blatt .inv-stern.an').count()) === 8, 'Liste als Weg zum Antippen, 8 Sterne');
check((await feld('tags').innerText()).includes('Winter') && (await feld('verbrauch').locator('.inv-zaehler-n').innerText()) === '3' && (await feld('passt').innerText()).includes('Konturstift Braun') && (await feld('laeden').locator('button').allInnerTexts()).join() === 'Rossmann,dm', 'Tags, Verbrauch 3, „Passt dazu“ und „Erhältlich bei“');
check((await p.locator('.inv-notiz-t').innerText()).includes('Zweite Zeile') && await p.locator('#inv-blatt input, #inv-blatt textarea').count() === 0 && await p.locator('#inv-blatt .inv-eig dt svg').count() >= 8, 'Notizen darunter, kein Eingabefeld, vor jedem Feld ein Symbol');
check((await zurueckText()).includes('Lipgloss'), 'Zurück führt in die Liste Lipgloss');

// Marke antippen: alles von Glitzerwerk, über alle Listen
await feld('marke').locator('button').click();
await p.waitForSelector('.inv-filter-kopf');
check((await p.locator('#inv-titel').innerText()) === 'Glitzerwerk' && (await p.locator('#inv .inv-ding-k b').allInnerTexts()).join() === 'Glanz Lipgloss,Pfirsich Rouge' && (await p.locator('#inv .inv-ding-k').first().innerText()).includes('Make-up › Lippen › Lipgloss'), 'Marke antippen: alles von Glitzerwerk – auch das Rouge aus einer anderen Liste, mit dem Weg');
check((await zurueckText()).includes('Glanz Lipgloss'), '… und „Zurück“ geht zur Sache, von der man kam');
await p.click('#inv .back');
await p.waitForSelector('#inv-blatt');
// Tag und Laden
await feld('tags').locator('button').click();
await p.waitForSelector('.inv-filter-kopf');
check((await p.locator('#inv .inv-ding-k b').allInnerTexts()).join() === 'Glanz Lipgloss,Pfirsich Rouge', 'Tag „Winter“ antippen: beide (groß/klein egal)');
await p.click('#inv .back');
await feld('laeden').locator('button', { hasText: 'Rossmann' }).click();
await p.waitForSelector('.inv-filter-kopf');
const imLaden = `${await p.locator('.inv-filter-t small').textContent()} | ${(await p.locator('#inv .inv-ding-k b').allInnerTexts()).join()}`;
check(imLaden.includes('Erhältlich bei') && imLaden.endsWith('Glanz Lipgloss,Kräutertee'), `Laden „Rossmann“ antippen: alles, was es dort gibt (${imLaden})`);
await p.click('#inv .back');
// Ein Stück des Wegs antippen: Make-up
await feld('liste').locator('button', { hasText: 'Make-up' }).click();
await p.waitForSelector('#inv-titel:has-text("Make-up")');
check((await zurueckText()).includes('Glanz Lipgloss'), 'Kategorie antippen: „Make-up“ ist offen, zurück geht es zur Sache');
await p.click('#inv .back');
await p.waitForSelector('#inv-blatt');

// Verbrauch hochzählen – gleich in sachen.json
await feld('verbrauch').locator('[data-schritt="1"]').click();
await feld('verbrauch').locator('[data-schritt="1"]').click();
await feld('verbrauch').locator('[data-schritt="-1"]').click();
check(await bis(async () => (await feld('verbrauch').locator('.inv-zaehler-n').innerText()) === '4') && await bis(() => stand(a)?.inventar.dinge['sd-glos0001'].verbrauch === 4), 'Verbrauch: zweimal +, einmal − → 4, auch in sachen.json');
check(stand(a).inventar.dinge['sd-glos0001'].farbe === '07 Rosa Nebel' && stand(a).inventar.dinge['sd-glos0001'].passt.join() === 'sd-lini0001', 'Dabei bleibt alles andere, wie es war');

// „Passt dazu“ antippen: der Lipliner – und dort steht der Lipgloss (andersherum)
await feld('passt').locator('button').click();
await p.waitForSelector('.inv-blatt-name:has-text("Konturstift Braun")');
check((await feld('passt').innerText()).includes('Glanz Lipgloss') && (await zurueckText()).includes('Glanz Lipgloss'), 'Passende Sache antippen: der Lipliner zeigt „Passt dazu: Glanz Lipgloss“, zurück zum Lipgloss');
await p.click('#inv .back');
await p.waitForSelector('.inv-blatt-name:has-text("Glanz Lipgloss")');

// Bearbeiten: Farbe, Laden, „Passt dazu“, Fertig
await p.click('[data-act="inv-aendern"]');
await p.waitForSelector('#inv-ding #inv-farbe');
check((await p.inputValue('#inv-farbe')) === '07 Rosa Nebel' && (await p.locator('#inv-liste option:checked').innerText()) === 'Make-up › Lippen › Lipgloss', 'Bearbeiten: das Formular mit Farbe und der Liste als Weg');
await p.fill('#inv-farbe', '19 Frosted Fairy');
await p.fill('#inv-laden-text', 'Müller');
await p.press('#inv-laden-text', 'Enter');
await p.fill('#inv-passt-text', 'rouge');
await p.waitForSelector('[data-inv-passt-dazu="sd-roug0001"]');
await p.click('[data-inv-passt-dazu="sd-roug0001"]');
check(await bis(async () => (await p.locator('#inv-passt-teil .inv-chip.passt').count()) === 2) && await bis(() => JSON.stringify(stand(a)?.inventar.dinge['sd-glos0001'].laeden) === '["Rossmann","dm","Müller"]'), '„Müller“ dazu, das Rouge verbunden');
await p.click('[data-act="inv-fertig"]');
await p.waitForSelector('#inv-blatt');
check((await feld('farbe').innerText()) === '19 Frosted Fairy' && (await feld('passt').innerText()).includes('Pfirsich Rouge') && (await feld('laeden').innerText()).includes('Müller') && await bis(() => stand(a)?.inventar.dinge['sd-glos0001'].farbe === '19 Frosted Fairy'), 'Fertig: das Blatt zeigt die neue Farbe, das Rouge und Müller – gespeichert');

// Lösen in die andere Richtung: im Lipliner den Lipgloss lösen (eingetragen ist es beim Lipgloss)
await feld('passt').locator('button', { hasText: 'Konturstift' }).click();
await p.waitForSelector('.inv-blatt-name:has-text("Konturstift Braun")');
await p.click('[data-act="inv-aendern"]');
await p.click('[data-inv-passt-weg="sd-glos0001"]');
check(await bis(() => !stand(a)?.inventar.dinge['sd-glos0001'].passt.includes('sd-lini0001')), 'Im Lipliner gelöst: steht auch beim Lipgloss nicht mehr');
await p.click('[data-act="inv-fertig"]');
await p.click('#inv .back');
await p.waitForSelector('.inv-blatt-name:has-text("Glanz Lipgloss")');

// Ein Feld in dieser Liste ausblenden (×) – und wieder holen
await p.click('[data-act="inv-aendern"]');
await p.click('[data-inv-feld-aus="verbrauch"]');
check(await bis(() => (stand(a)?.inventar.listen['sl-glos0001'].aus || []).includes('verbrauch')) && await p.locator('#inv-verbrauch').count() === 0 && await p.locator('[data-inv-feld-an="verbrauch"]').count() === 1, '× an „Verbrauch“: in Lipgloss ausgeblendet (sachen.json), unten „+ Verbrauch“');
await p.click('[data-act="inv-fertig"]');
check(await p.locator('#inv-blatt .inv-eig[data-feld="verbrauch"]').count() === 0, 'Im Blatt steht kein Verbrauch mehr');
await p.click('[data-act="inv-aendern"]');
await p.click('[data-inv-feld-an="verbrauch"]');
check(await bis(() => !(stand(a)?.inventar.listen['sl-glos0001'].aus || []).includes('verbrauch')) && await p.locator('#inv-verbrauch').count() === 1, '„+ Verbrauch“ holt es zurück');
await p.click('[data-act="inv-fertig"]');

// Tee: Farbe ist ausgeblendet – im Blatt und im Formular. Zurück geht den Weg, den man gekommen ist
await p.click('#inv .back');
await p.waitForSelector('#inv-titel:has-text("Lipgloss")');
await p.click('#inv .back');
await p.waitForSelector('#inv-titel:has-text("Lippen")');
await p.click('#inv .back');
await p.waitForSelector('#inv-titel:has-text("Make-up")');
await p.click('#inv .back');
await p.waitForSelector('#inv-suche');
check(true, 'Zurück: Lipgloss → Lippen → Make-up → Alle Listen');
await p.click('[data-inv-liste="sl-tee00001"]');
await p.click('[data-inv-ding="sd-tee00001"]');
await p.waitForSelector('#inv-blatt');
check(await p.locator('#inv-blatt .inv-eig[data-feld="farbe"]').count() === 0, 'Tee: keine Farbe im Blatt (in dieser Liste ausgeblendet)');
await p.click('[data-act="inv-aendern"]');
check(await p.locator('#inv-farbe').count() === 0 && await p.locator('[data-inv-feld-an="farbe"]').count() === 1, '… und keine im Formular, nur „+ Farbe“');
await p.click('[data-act="inv-fertig"]');
await p.click('#inv .back');

// Eine neue Sache: gleich das Formular, „Fertig“ zeigt das Blatt
await p.click('[data-act="inv-ding-neu"]');
await p.waitForSelector('#inv-ding #inv-name');
await p.fill('#inv-name', 'Pfefferminztee');
await p.click('[data-act="inv-fertig"]');
await p.waitForSelector('.inv-blatt-name:has-text("Pfefferminztee")');
check(await bis(() => Object.values(stand(a)?.inventar.dinge || {}).some((d) => d.name === 'Pfefferminztee' && d.liste === 'sl-tee00001')), 'Neue Sache: Formular, „Fertig“ → Blatt, gespeichert in Tee');
await p.click('#inv .back');
await p.click('#inv .back');

// Eine Unterliste anlegen: in Make-up „Unterliste“, und eine zum Antippen
await p.click('[data-inv-liste="sl-make0001"]');
await p.click('[data-act="inv-liste-neu"]');
await p.waitForSelector('#inv-liste-form');
check((await p.locator('#inv-liste-eltern option:checked').innerText()) === 'Make-up', 'Neue Unterliste: „Gehört zu“ steht auf Make-up');
await p.fill('#inv-liste-name', 'Augen');
await p.click('#inv-liste-form [type="submit"]');
await p.waitForSelector('#inv-titel:has-text("Augen")');
const augen = () => Object.values(stand(a)?.inventar.listen || {}).find((l) => l.name === 'Augen');
check(await bis(() => augen()?.eltern === 'sl-make0001'), 'Augen liegt unter Make-up (sachen.json)');
check(await p.locator('[data-inv-vorschlag="Mascara"]').count() === 1, 'In Augen: Mascara, Lidschatten … zum Antippen');
await p.click('[data-inv-vorschlag="Mascara"]');
await p.waitForSelector('#inv-titel:has-text("Mascara")');
check(await bis(() => Object.values(stand(a)?.inventar.listen || {}).find((l) => l.name === 'Mascara')?.eltern === augen()?.id), 'Mascara angetippt: liegt unter Augen');
check((await p.locator('.inv-weg-oben').innerText()).replace(/\s+/g, ' ').includes('Make-up › Augen'), 'Der Weg oben: Make-up › Augen');

// Verschieben: Lipgloss nach ganz oben
await p.click('#inv .back');
await p.waitForSelector('#inv-titel:has-text("Augen")');
await p.click('#inv .back');
await p.waitForSelector('#inv-titel:has-text("Make-up")');
await p.click('[data-inv-liste="sl-lipp0001"]');
await p.click('[data-inv-liste="sl-glos0001"]');
await p.click('[data-act="inv-liste-bearbeiten"]');
await p.selectOption('#inv-liste-eltern', '');
await p.click('#inv-liste-form [type="submit"]');
check(await bis(() => stand(a)?.inventar.listen['sl-glos0001'].eltern === null), 'Lipgloss nach ganz oben verschoben');
check(!(await p.locator('#inv-liste-eltern').count()) && await p.locator('.inv-weg-oben').count() === 0, 'Oben kein Weg mehr');

// Make-up löschen: mit Unterlisten und Sachen – Rückgängig holt alles wieder
await p.click('#inv .back');
await p.click('#inv .back');
await p.click('#inv .back');
await p.waitForSelector('#inv-suche');
await p.click('[data-inv-liste="sl-make0001"]');
await p.click('[data-act="inv-liste-bearbeiten"]');
await p.click('[data-act="inv-liste-weg"]');
const meldung = await p.locator('#toast, .toast').first().innerText().catch(() => '');
check(/Make-up.*3 Unterlisten.*2 Sachen/.test(meldung.replace(/\s+/g, ' ')), `Löschen nennt Unterlisten und Sachen („${meldung.replace(/\s+/g, ' ').slice(0, 80)}“)`);
check(await bis(() => !stand(a)?.inventar.listen['sl-make0001'] && !stand(a)?.inventar.listen['sl-lipp0001'] && !stand(a)?.inventar.dinge['sd-lini0001'] && !!stand(a)?.inventar.dinge['sd-glos0001']), 'Weg: Make-up, Lippen, Augen, Mascara, Rouge und Lipliner – der Lipgloss (jetzt oben) bleibt');
await p.locator('#toast button, .toast button').first().click();
check(await bis(() => !!stand(a)?.inventar.listen['sl-make0001'] && !!stand(a)?.inventar.listen['sl-lipp0001'] && !!stand(a)?.inventar.dinge['sd-lini0001'] && !!augen()), 'Rückgängig: alles wieder da');

// Ohne Netz: Verbrauch zählt weiter und kommt nach
await p.click('#inv .back').catch(() => {});
await p.waitForSelector('#inv-suche');
await p.click('[data-inv-liste="sl-glos0001"]');
await p.click('[data-inv-ding="sd-glos0001"]');
await p.waitForSelector('#inv-blatt');
a.zustand.netzWeg = true;
await feld('verbrauch').locator('[data-schritt="1"]').click();
check(await bis(async () => (await feld('verbrauch').locator('.inv-zaehler-n').innerText()) === '5') && stand(a).inventar.dinge['sd-glos0001'].verbrauch === 4, 'Ohne Netz: der Zähler zeigt 5, drüben steht noch 4');
await p.waitForTimeout(1500);
a.zustand.netzWeg = false;
await p.evaluate(() => window.dispatchEvent(new window.Event('online')));
check(await bis(() => stand(a)?.inventar.dinge['sd-glos0001'].verbrauch === 5, 15000), 'Wieder Netz: die 5 kommt nach');

// Ein zweites Gerät sieht alles
const { ctx: ctx2, page: p2 } = await geraet(a);
await p2.click('[data-inv-liste="sl-glos0001"]');
await p2.click('[data-inv-ding="sd-glos0001"]');
await p2.waitForSelector('#inv-blatt');
check((await p2.locator('.inv-eig[data-feld="verbrauch"] .inv-zaehler-n').innerText()) === '5' && (await p2.locator('.inv-eig[data-feld="farbe"] dd').innerText()) === '19 Frosted Fairy', '2. Gerät: Verbrauch 5, neue Farbe');
await p2.screenshot({ path: process.env.SCREENSHOT || '/dev/null' }).catch(() => {});
await ctx2.close();

await ctx.close();

/* ------------------------------------------------ Produkt ohne Hintergrund */

/** Ein PNG aus Pixeln (ohne Bibliothek): farbe(x, y) → [r, g, b]. */
function png(b, h, farbe) {
  const zeilen = Buffer.alloc((b * 3 + 1) * h);
  for (let y = 0; y < h; y += 1) {
    zeilen[y * (b * 3 + 1)] = 0;
    for (let x = 0; x < b; x += 1) zeilen.set(farbe(x, y), y * (b * 3 + 1) + 1 + x * 3);
  }
  const stueck = (art, daten) => {
    const kopf = Buffer.alloc(8);
    kopf.writeUInt32BE(daten.length, 0);
    kopf.write(art, 4, 'latin1');
    const pruef = Buffer.alloc(4);
    pruef.writeUInt32BE(crc32(Buffer.concat([kopf.subarray(4), daten])) >>> 0, 0);
    return Buffer.concat([kopf, daten, pruef]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(b, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), stueck('IHDR', ihdr), stueck('IDAT', deflateSync(zeilen)), stueck('IEND', Buffer.alloc(0))]);
}
// Erfunden: ein Lipgloss (rosa Flasche, dunkler Deckel) auf Weiß – wie ein Bild aus dem Shop
const AUF_WEISS = png(300, 300, (x, y) => (x > 120 && x < 180 && y > 40 && y < 110 ? [40, 30, 35] : x > 115 && x < 185 && y >= 110 && y < 265 ? [235, 120, 160] : [255, 255, 255]));
// und ein Foto auf dem Teppich: lauter bunte Streifen, kein einfarbiger Grund
const UNRUHIG = png(300, 300, (x, y) => [(x * 37 + y * 11) % 256, (x * 13 + y * 41) % 256, ((x ^ y) * 7) % 256]);
const istPng = (buf) => buf?.subarray(0, 4).toString('hex') === '89504e47';
const istJpeg = (buf) => buf?.subarray(0, 3).toString('hex') === 'ffd8ff';

const GLOSS = '4000000000075';
const db = { bilder: 0 };
const dbRoute = async (r) => {
  const x = new URL(r.request().url());
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'X-User-Agent', 'access-control-allow-methods': 'GET, OPTIONS' };
  if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
  if (x.hostname.startsWith('images.')) { db.bilder += 1; return r.fulfill({ status: 200, headers: { ...cors, 'content-type': 'image/png' }, body: AUF_WEISS }); }
  const code = x.pathname.split('/').pop();
  const json = (status, body) => r.fulfill({ status, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (x.hostname !== 'world.openbeautyfacts.org' || code !== GLOSS) return json(404, { code, status: 'failure', result: { id: 'product_not_found' } });
  return json(200, { code, status: 'success', result: { id: 'product_found' }, product: { code, product_name: 'Glanz Probe', brands: 'Glitzerwerk', product_type: 'beauty', image_front_url: `https://images.openbeautyfacts.org/images/products/${code}/front_de.3.400.jpg` } });
};
const f = await geraet(a, { datenbank: { route: dbRoute } });
const fp = f.page;
const sache = (name) => Object.values(stand(a)?.inventar.dinge || {}).find((d) => d.name === name);
await fp.click('[data-inv-liste="sl-glos0001"]');
await fp.click('[data-act="inv-ding-neu"]');
await fp.fill('#inv-code', GLOSS);
await fp.press('#inv-code', 'Enter');
await fp.click('[data-act="inv-nachschlagen"]');
check(await bis(() => /\.png$/.test(sache('Glanz Probe')?.foto?.pfad || ''), 10000) && db.bilder === 1, 'Bild aus der Datenbank auf Weiß: ohne Hintergrund gespeichert – als PNG (sachen/sd-…png)');
const glanz = sache('Glanz Probe');
check(istPng(a.zustand.roh[glanz.foto.pfad]) && a.zustand.roh[glanz.foto.pfad].length < AUF_WEISS.length * 4, 'im Daten-Repo liegt wirklich ein PNG');
check(await bis(async () => (await fp.locator('#inv-ding .inv-bild.frei img.inv-foto-img[src^="blob:"]').count()) === 1) && (await fp.locator('[data-act="inv-freistellen"]').count()) === 0, 'im Formular: das Bild steht frei (auf der Farbe der App) – „Hintergrund weg“ braucht es nicht mehr');
const pngIn = await fp.evaluate(async () => { const i = document.querySelector('#inv-ding img.inv-foto-img'); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return { ecke: x.getImageData(1, 1, 1, 1).data[3], mitte: x.getImageData(Math.floor(c.width / 2), Math.floor(c.height / 2), 1, 1).data[3], b: c.width, h: c.height }; });
check(pngIn.ecke === 0 && pngIn.mitte === 255 && pngIn.b < 300 && pngIn.h < 300, `die Ecken sind durchsichtig, die Flasche deckt, zugeschnitten aufs Produkt (${pngIn.b} × ${pngIn.h})`);
await fp.click('[data-act="inv-fertig"]');
check(await bis(async () => (await fp.locator('#inv-blatt .inv-bild.frei').count()) === 1), 'auch im Blatt');

// Ein eigenes Foto auf Weiß: „Hintergrund weg“, mit Rückgängig
await fp.click('[data-act="inv-aendern"]');
await fp.click('[data-act="inv-foto-weg"]');
await bis(() => !sache('Glanz Probe')?.foto);
await fp.setInputFiles('#inv-foto-datei', { name: 'foto.png', mimeType: 'image/png', buffer: AUF_WEISS });
check(await bis(() => /\.jpg$/.test(sache('Glanz Probe')?.foto?.pfad || ''), 8000) && istJpeg(a.zustand.roh[sache('Glanz Probe').foto.pfad]), 'Ein eigenes Foto bleibt, wie es ist (JPEG) – von selbst nimmt die App nichts weg');
const eigenes = sache('Glanz Probe').foto.pfad;
await fp.click('[data-act="inv-freistellen"]');
check(await bis(() => /\.png$/.test(sache('Glanz Probe')?.foto?.pfad || ''), 8000) && istPng(a.zustand.roh[sache('Glanz Probe').foto.pfad]) && await bis(async () => (await fp.locator('#toast').innerText()).includes('Hintergrund weg')), '„Hintergrund weg“: das Foto ohne Hintergrund (PNG), mit Rückgängig');
const freiPfad = sache('Glanz Probe').foto.pfad;
await fp.click('#toast button');
check(await bis(() => sache('Glanz Probe')?.foto?.pfad === eigenes) && await bis(() => a.zustand.geloescht.includes(freiPfad), 20000) && !a.zustand.geloescht.includes(eigenes) && !!a.zustand.roh[eigenes], 'Rückgängig: das eigene Foto ist wieder da, das freigestellte kommt aus dem Repo');

// Auf unruhigem Grund geht es nicht – das Foto bleibt
await fp.setInputFiles('#inv-foto-datei', { name: 'teppich.png', mimeType: 'image/png', buffer: UNRUHIG });
await bis(() => { const pf = sache('Glanz Probe')?.foto?.pfad || ''; return pf !== eigenes && /\.jpg$/.test(pf); }, 8000);
const teppich = sache('Glanz Probe').foto.pfad;
await fp.click('[data-act="inv-freistellen"]');
check(await bis(async () => (await fp.locator('#toast').innerText()).includes('zu unruhig')) && sache('Glanz Probe').foto.pfad === teppich, 'Unruhiger Grund: „zu unruhig“ – das Foto bleibt, wie es ist');
await f.ctx.close();

await browser.close();
const fehler = alleFehler.flat();
check(!fehler.length, `Keine Fehler in der Konsole${fehler.length ? `: ${fehler.slice(0, 3).join(' | ')}` : ''}`);
ende();
