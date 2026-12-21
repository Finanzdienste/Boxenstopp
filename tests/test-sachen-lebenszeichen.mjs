/*
 * Wann die Sachen-App offen ist – für Tobis „Meine Apps“ (sachen/lebenszeichen.js, Sachen v27).
 *
 * Tobi: „Marielle war drin aber hier wirds nicht angezeigt“ – bis dahin kam
 * auf die Karte Sachen nur, was Boxenstopp auf Tobis Handy aus den Commits
 * meldet. Jetzt meldet die Sachen-App selbst, wann sie offen ist. Supabase
 * (sachen_lebenszeichen, SQL im Repo Apps) ist hier nachgebaut; die Daten sind
 * erfunden.
 *
 * Geprüft: Marielle (eigene Liste) meldet „marielle“ mit einer Kennung und
 * der Zeit; solange die App vorn ist, je Takt eine Zeit; ohne Netz gemerkt und
 * mit „online“ nachgeschickt, nichts doppelt; neu geladen dieselbe Kennung;
 * lehnt der Server ab (400), bleibt nichts liegen; der Satz über den Listen
 * sagt es; Amy in der gemeinsamen Liste meldet „amy“; ohne Schalter (jeder
 * Testbrowser) geht nichts hinaus.
 */
import { pruefer, starteBrowser, handy, bis, githubAttrappe, SACHEN_URL, SCHLUESSEL } from './hilfe.mjs';

const { check, ende } = pruefer();
const M_KEY = 'github_pat_11MARIELLE000000000000_abcdefghijklmnopqrstuvwxyz';
const T = '2026-12-21T09:00:00.000Z';
const TAKT = 1500;
const LZ = 'boxenstopp.sachen.lebenszeichen.v1';
const alleFehler = [];

/** Supabase zum Nachbauen: sachen_lebenszeichen. aus: kein Netz dorthin; status: was der Server antwortet. */
function supabase() {
  const z = { an: [], aus: false, status: 200 };
  z.route = async (r) => {
    const req = r.request();
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type, apikey', 'access-control-allow-methods': 'POST, OPTIONS' };
    if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
    if (z.aus) return r.abort('internetdisconnected');
    const b = JSON.parse(req.postData() || '{}');
    z.an.push({ ...b, apikey: req.headers().apikey || '', status: z.status });
    return r.fulfill({ status: z.status, headers: cors, contentType: 'application/json', body: z.status === 200 ? String((b.p_zeiten || []).length) : '{"message":"wer"}' });
  };
  // Alle angekommenen Zeiten (nur die, die der Server genommen hat)
  z.zeiten = () => z.an.filter((x) => x.status === 200).flatMap((x) => x.p_zeiten || []);
  return z;
}

/** Schaltet die Meldung im Testbrowser ein (sonst nur auf GitHub Pages ohne webdriver), mit kurzem Takt. */
const einschalten = (takt) => {
  localStorage.setItem('__lebenszeichen', 'true');
  localStorage.setItem('__lebenszeichenTakt', String(takt));
};

const browser = await starteBrowser();
const stand = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), LZ);
const iso = (z) => /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(z);

// --- Marielle: eigene Liste, über ihren Link
const mar = githubAttrappe({ schluessel: M_KEY, repo: 'Boxenstopp-Marielle' });
mar.zustand.datei = `${JSON.stringify({ version: 1, rev: 3, items: {}, profil: { person: 'Marielle', farbe: 'lila' }, leute: { marielle: 'Marielle' } }, null, 1)}\n`;
mar.zustand.version = 1;
mar.zustand.sha = 'sha1';
mar.zustand.dateien['sachen.json'] = `${JSON.stringify({ version: 1, rev: 1, weg: {}, inventar: { listen: { 'sl-test0001': { id: 'sl-test0001', name: 'Testliste', bild: 'lipstick', eltern: null, aus: [], reihe: 1, at: T, geaendert: T, by: 'Marielle' } }, dinge: {} } }, null, 1)}\n`;
const sb = supabase();
const link = `${SACHEN_URL}#zugang=${M_KEY}&daten=${encodeURIComponent('Finanzdienste/Boxenstopp-Marielle')}&fuer=Marielle&farbe=lila`;
const h = await handy(browser, { attrappe: mar, adresse: link, skript: `(${einschalten})(${TAKT})`, lebenszeichen: sb });
alleFehler.push(h.fehler);
const p = h.page;
check(await bis(() => sb.an.length >= 1, 10000), 'Marielle: beim Öffnen geht ein Lebenszeichen hinaus');
const erste = sb.an[0] || {};
check(erste.p_wer === 'marielle' && /^[a-z0-9]{24}$/.test(erste.p_geraet || '') && Array.isArray(erste.p_zeiten) && erste.p_zeiten.length === 1 && iso(erste.p_zeiten[0]) && erste.apikey.startsWith('sb_publishable_'), `mit „marielle“, einer Kennung und der Zeit (${JSON.stringify({ ...erste, p_geraet: (erste.p_geraet || '').length })})`);
check(Object.keys(erste).sort().join() === 'apikey,p_geraet,p_wer,p_zeiten,status', 'sonst nichts – kein Listeninhalt');
check(await bis(() => new Set(sb.zeiten()).size >= 3, 8000), `solange die App vorn ist: je Takt eine Zeit (${sb.zeiten().length})`);
check(await bis(async () => ((await stand(p))?.offen || []).length === 0), 'was angekommen ist, ist nicht mehr gemerkt');
const text = await p.locator('#inv').innerText();
check(text.includes('wann die Sachen-App offen ist'), `über den Listen steht, dass Tobi sieht, wann die App offen ist (${(text.match(/Tobi sieht[^.]*\./) || [''])[0]})`);

// Ohne Netz: gemerkt, nicht verloren; mit „online“ nachgeschickt, nichts doppelt
sb.aus = true;
const vorher = sb.zeiten().length;
await p.waitForTimeout(TAKT * 2.5);
const gemerkt = ((await stand(p))?.offen || []).length;
check(gemerkt >= 2 && sb.zeiten().length === vorher, `ohne Netz: ${gemerkt} Zeiten gemerkt, nichts angekommen`);
sb.aus = false;
await p.evaluate(() => window.dispatchEvent(new window.Event('online')));
check(await bis(async () => ((await stand(p))?.offen || []).length === 0 && sb.zeiten().length >= vorher + gemerkt, 8000), `wieder Netz: alles nachgeschickt (${sb.zeiten().length - vorher} von ${gemerkt})`);
const alle = sb.zeiten();
check(new Set(alle).size === alle.length, `keine Zeit kam doppelt an (${alle.length})`);
check(new Set(sb.an.map((x) => x.p_geraet)).size === 1, 'immer dieselbe Kennung');

// Neu geladen: dieselbe Kennung
const kennung = erste.p_geraet;
const nachLaden = sb.an.length;
await p.reload({ waitUntil: 'load' });
await p.waitForSelector('#inv');
check(await bis(() => sb.an.length > nachLaden, 8000) && sb.an[sb.an.length - 1].p_geraet === kennung, 'neu geladen: dieselbe Kennung meldet sich');

// Lehnt der Server ab, bleibt nichts ewig liegen
sb.status = 400;
const vor400 = sb.an.length;
check(await bis(() => sb.an.length > vor400, 6000) && await bis(async () => ((await stand(p))?.offen || []).length === 0, 4000), 'Server lehnt ab (400): die Zeit wird nicht ewig weiter geschickt');
await h.ctx.close();

// --- Amy (gemeinsame Liste): meldet „amy“
const sbA = supabase();
const ha = await handy(browser, { attrappe: githubAttrappe(), adresse: SACHEN_URL, skript: `(${einschalten})(${TAKT})`, lebenszeichen: sbA });
alleFehler.push(ha.fehler);
await ha.page.evaluate((k) => localStorage.setItem('boxenstopp.zugang.v1', JSON.stringify({ token: k, name: 'Amy' })), SCHLUESSEL);
await ha.page.reload({ waitUntil: 'load' });
await ha.page.waitForSelector('#inv');
check(await bis(() => sbA.an.length >= 1, 8000) && sbA.an.every((x) => x.p_wer === 'amy'), `Amy: „amy“ (${sbA.an.map((x) => x.p_wer).join()})`);
await ha.ctx.close();

// --- Tobi schaut in die gemeinsame Liste: zählt als Tobi, nicht als Amy
const sbT = supabase();
const ht = await handy(browser, { attrappe: githubAttrappe(), adresse: SACHEN_URL, skript: `(${einschalten})(${TAKT})`, lebenszeichen: sbT });
alleFehler.push(ht.fehler);
await ht.page.evaluate((k) => localStorage.setItem('boxenstopp.zugang.v1', JSON.stringify({ token: k, name: 'Tobi' })), SCHLUESSEL);
await ht.page.reload({ waitUntil: 'load' });
await ht.page.waitForSelector('#inv');
check(await bis(() => sbT.an.length >= 1, 8000) && sbT.an.every((x) => x.p_wer === 'tobi'), `Tobi in der gemeinsamen Liste: „tobi“ (${sbT.an.map((x) => x.p_wer).join()})`);
await ht.ctx.close();

// --- Ohne Schalter (jeder Testbrowser, jede Seite außer GitHub Pages): nichts geht hinaus
const sbN = supabase();
const hn = await handy(browser, { attrappe: githubAttrappe(), adresse: SACHEN_URL, lebenszeichen: sbN });
alleFehler.push(hn.fehler);
await hn.page.evaluate((k) => localStorage.setItem('boxenstopp.zugang.v1', JSON.stringify({ token: k, name: 'Amy' })), SCHLUESSEL);
await hn.page.reload({ waitUntil: 'load' });
await hn.page.waitForSelector('#inv');
await hn.page.waitForTimeout(3000);
check(sbN.an.length === 0 && (await stand(hn.page)) === null, 'ohne Schalter: kein Lebenszeichen, nichts gemerkt');
await hn.ctx.close();

const fehler = alleFehler.flat();
check(fehler.length === 0, `Keine Fehler in der Konsole${fehler.length ? `: ${fehler.join(' | ')}` : ''}`);
await browser.close();
ende();
