/*
 * Was in der Sachen-App passiert – für Tobis „Meine Apps“ (sachen/tun.js, Sachen v29).
 *
 * Tobi, mit einem Bild von „Uhrzeiten von Marielle“: „Kann man nicht machen
 * dass ich genau sehen kann was sie so macht?“ Die App fragt einmal „Darf
 * Tobi sehen, was du hier machst?“ und schickt erst nach „Okay“: wohin es
 * geht (alle Listen, Liste, Sache) und was angelegt, geändert (nur welche
 * Felder) oder gelöscht wird. Supabase ist hier nachgebaut, die Daten sind
 * erfunden.
 *
 * Geprüft: vor der Antwort nichts; nach „Okay“ die Wege und Änderungen mit
 * Namen, aber nie der Text einer Notiz; Tippen in dieselbe Sache wird eine
 * Zeile; ohne Netz gemerkt und mit „online“ nachgeschickt, nichts doppelt;
 * „Was Tobi sieht“ unten, „Lieber nicht“ löscht beim Server und schickt
 * danach nichts mehr; der Satz über den Listen; Amy sagt „Lieber nicht“ –
 * nichts geht hinaus; Tobi wird nicht gefragt; ohne Schalter kein Fenster.
 */
import { pruefer, starteBrowser, handy, bis, githubAttrappe, SACHEN_URL, SCHLUESSEL } from './hilfe.mjs';

const { check, ende } = pruefer();
const M_KEY = 'github_pat_11MARIELLE000000000000_abcdefghijklmnopqrstuvwxyz';
const T = '2026-12-24T09:00:00.000Z';
const TUN = 'boxenstopp.sachen.tun.v1';
const NOTIZ = 'Erfundene Notiz 4711, die nie hinausgeht';
const alleFehler = [];

/** Supabase zum Nachbauen: sachen_tun_melden und sachen_tun_loeschen (und das Lebenszeichen). aus: kein Netz dorthin. */
function supabase() {
  const z = { tun: [], weg: [], lz: 0, aus: false, roh: [] };
  z.route = async (r) => {
    const req = r.request();
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type, apikey', 'access-control-allow-methods': 'POST, OPTIONS' };
    if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
    if (z.aus) return r.abort('internetdisconnected');
    const roh = req.postData() || '{}';
    z.roh.push(roh);
    const b = JSON.parse(roh);
    if (req.url().endsWith('/sachen_tun_melden')) z.tun.push({ ...b, apikey: req.headers().apikey || '' });
    else if (req.url().endsWith('/sachen_tun_loeschen')) z.weg.push(b);
    else z.lz += 1;
    return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: '1' });
  };
  z.zeilen = () => z.tun.flatMap((x) => x.p_tun || []);
  z.texte = () => z.zeilen().map((x) => `${x.was}|${x.name}${x.mehr ? `|${x.mehr}` : ''}`);
  return z;
}

const einschalten = () => {
  localStorage.setItem('__lebenszeichen', 'true');
  localStorage.setItem('__lebenszeichenTakt', '600000');
  localStorage.setItem('__tunWarten', '1500');
};

const browser = await starteBrowser();
const stand = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), TUN);
const offen = (page) => page.evaluate(() => !!document.querySelector('#s-tun-dlg')?.open);
const dlgText = (page) => page.locator('#s-tun-dlg').innerText().catch(() => '');

// --- Marielle: eigene Liste mit einer erfundenen Sache
const mar = githubAttrappe({ schluessel: M_KEY, repo: 'Boxenstopp-Marielle' });
mar.zustand.datei = `${JSON.stringify({ version: 1, rev: 3, items: {}, profil: { person: 'Marielle', farbe: 'lila' }, leute: { marielle: 'Marielle' } }, null, 1)}\n`;
mar.zustand.version = 1;
mar.zustand.sha = 'sha1';
const kleid = { id: 'sd-test0001', liste: 'sl-test0001', name: 'Rotes Kleid', marke: '', farbe: '', notiz: '', tags: [], laeden: [], passt: [], code: '', foto: null, reihe: 1, at: T, geaendert: T, by: 'Marielle' };
mar.zustand.dateien['sachen.json'] = `${JSON.stringify({ version: 1, rev: 1, weg: {}, inventar: { listen: { 'sl-test0001': { id: 'sl-test0001', name: 'Testliste', bild: 'lipstick', eltern: null, aus: [], reihe: 1, at: T, geaendert: T, by: 'Marielle' } }, dinge: { 'sd-test0001': kleid } } }, null, 1)}\n`;
const sb = supabase();
const link = `${SACHEN_URL}#zugang=${M_KEY}&daten=${encodeURIComponent('Finanzdienste/Boxenstopp-Marielle')}&fuer=Marielle&farbe=lila`;
const h = await handy(browser, { attrappe: mar, adresse: link, skript: `(${einschalten})()`, lebenszeichen: sb, tun: sb });
alleFehler.push(h.fehler);
const p = h.page;
check(await bis(() => offen(p), 10000), 'Marielle: einmal „Darf Tobi sehen, was du hier machst?“');
const frage = await dlgText(p);
check(frage.includes('Darf Tobi sehen, was du hier machst?') && frage.includes('welche Listen und Sachen du öffnest') && frage.includes('Nicht, was in deinen Notizen steht, und nicht, wonach du suchst') && frage.includes('unter „Was Tobi sieht“'),
  `sagt, was er sieht und was nicht (${frage.replace(/\s+/g, ' ').slice(0, 160)})`);
check(sb.tun.length === 0 && (await stand(p)) === null, 'vor der Antwort geht nichts hinaus und nichts wird gemerkt');
check(await p.locator('#s-tun-knopf').isVisible(), 'unten „Was Tobi sieht“');
await p.click('#s-tun-dlg [data-act="s-tun-ja"]');
check(await bis(() => sb.tun.length >= 1, 8000) && !(await offen(p)), '„Okay“: das Fenster geht zu, die erste Zeile geht hinaus');
const erste = sb.tun[0] || {};
check(erste.p_wer === 'marielle' && /^[a-z0-9]{24}$/.test(erste.p_geraet || '') && erste.apikey.startsWith('sb_publishable_')
  && Object.keys(erste.p_tun?.[0] || {}).sort().join() === 'mehr,name,nr,was,zeit' && sb.texte()[0] === 'alle|',
  `mit „marielle“, der Kennung des Geräts und „alle Listen“ (${JSON.stringify(erste.p_tun)})`);
const kennung = await p.evaluate(() => JSON.parse(localStorage.getItem('boxenstopp.sachen.lebenszeichen.v1') || '{}').id);
check(erste.p_geraet === kennung, 'dieselbe Kennung wie das Lebenszeichen');

// Wege: Liste, Sache
await p.click('[data-inv-liste="sl-test0001"]');
await p.click('[data-inv-ding="sd-test0001"]');
await p.waitForSelector('#inv-blatt');
check(await bis(() => sb.texte().includes('sache|Rotes Kleid|Testliste')) && sb.texte().includes('liste|Testliste'), `Liste und Sache mit Namen (${sb.texte().join(' ; ')})`);
// Ändern: Notiz und Marke – geschickt wird nur, welche Felder
await p.click('[data-act="inv-aendern"]');
await p.fill('#inv-notiz', NOTIZ);
await p.click('[data-act="inv-fertig"]');
await p.waitForSelector('#inv-blatt');
check(await bis(() => sb.texte().some((t) => t.startsWith('geaendert|Rotes Kleid|') && t.includes('Notiz'))), `geändert: „Rotes Kleid“, Notiz (${sb.texte().filter((t) => t.startsWith('geaendert')).join(' ; ')})`);
check(!sb.roh.some((x) => x.includes('4711')), 'der Text der Notiz geht nie hinaus');
// Eine neue Sache: die leere zählt nicht, erst mit Namen als „neu“ – mit einer Pause beim Tippen
// (die App speichert dazwischen) bleibt es eine Zeile mit dem fertigen Namen
await p.click('#inv .back');
await p.click('[data-act="inv-ding-neu"]');
await p.waitForSelector('#inv-ding #inv-name');
await p.fill('#inv-name', 'Blau');
await p.waitForTimeout(1000);
await p.fill('#inv-name', 'Blaue Jacke');
await p.click('[data-act="inv-fertig"]');
await p.waitForSelector('.inv-blatt-name:has-text("Blaue Jacke")');
check(await bis(() => sb.texte().includes('neu|Blaue Jacke|Testliste')), `neu: „Blaue Jacke“ in Testliste (${sb.texte().slice(-3).join(' ; ')})`);
check(!sb.texte().some((t) => t === 'sache|' || t.startsWith('geaendert|Blau') || t.startsWith('neu|Blau|')), `die leere neue Sache und das Tippen ihres Namens sind keine eigenen Zeilen (${sb.texte().slice(-3).join(' ; ')})`);
// Löschen
await p.click('[data-act="inv-aendern"]');
await p.click('[data-act="inv-ding-weg"]');
check(await bis(() => sb.texte().includes('weg|Blaue Jacke|Testliste')), 'gelöscht: „Blaue Jacke“');

// Ohne Netz: gemerkt, mit „online“ nachgeschickt, nichts doppelt
sb.aus = true;
const vorher = sb.zeilen().length;
await p.click('#inv .back');
await p.click('[data-inv-liste="sl-test0001"]');
await p.waitForTimeout(800);
const gemerkt = ((await stand(p))?.offen || []).length;
check(gemerkt >= 2 && sb.zeilen().length === vorher, `ohne Netz: ${gemerkt} Zeilen gemerkt, nichts angekommen`);
sb.aus = false;
await p.evaluate(() => window.dispatchEvent(new window.Event('online')));
check(await bis(async () => ((await stand(p))?.offen || []).length === 0 && sb.zeilen().length === vorher + gemerkt, 8000), 'wieder Netz: alles nachgeschickt');
const nrn = sb.zeilen().map((x) => x.nr);
check(new Set(nrn).size === nrn.length, `keine Zeile kam doppelt an (${nrn.length})`);
// Es wartet, bis eine Weile nichts dazukommt – beim Weggehen geht es sofort hinaus
await p.evaluate(() => localStorage.setItem('__tunWarten', '600000'));
const vorWeg = sb.zeilen().length;
await p.click('#inv .back');
await p.waitForTimeout(1200);
check(sb.zeilen().length === vorWeg && ((await stand(p))?.offen || []).length === 1, 'gemerkt, aber noch nicht geschickt, solange sie weitermacht');
await p.evaluate(() => {
  Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
  document.dispatchEvent(new window.Event('visibilitychange'));
});
check(await bis(() => sb.zeilen().length === vorWeg + 1, 5000) && sb.texte().at(-1) === 'alle|', 'App weggelegt: gleich geschickt');
await p.evaluate(() => { delete document.visibilityState; localStorage.setItem('__tunWarten', '1500'); });

// Neu geladen: nicht noch einmal gefragt
await p.reload({ waitUntil: 'load' });
await p.waitForSelector('#inv');
await p.waitForTimeout(2500);
check(!(await offen(p)), 'neu geladen: kein zweites Fenster');
// Der Satz steht auf der Übersicht (alle Listen – dort war sie zuletzt)
await p.waitForSelector('[data-inv-liste="sl-test0001"]');
const text = await p.locator('#inv').innerText();
check(text.includes('wenn du dort „Okay“ gesagt hast, was du darin öffnest und änderst'), 'über den Listen steht es auch');

// „Was Tobi sieht“ → „Lieber nicht“: beim Server löschen, danach nichts mehr
await p.click('#s-tun-knopf');
check((await dlgText(p)).includes('Im Moment: Tobi sieht, was du hier machst.'), 'unten „Was Tobi sieht“ zeigt, was gerade gilt');
await p.click('#s-tun-dlg [data-act="s-tun-nein"]');
check(await bis(() => sb.weg.length === 1, 8000) && sb.weg[0].p_geraet === kennung, '„Lieber nicht“: der Server löscht, was von diesem Gerät da ist');
const nachNein = sb.zeilen().length;
await p.click('[data-inv-liste="sl-test0001"]');
await p.click('[data-inv-ding="sd-test0001"]');
await p.waitForTimeout(1500);
check(sb.zeilen().length === nachNein && ((await stand(p))?.offen || []).length === 0, 'danach geht nichts mehr hinaus');
await h.ctx.close();

// --- Amy (gemeinsame Liste): „Lieber nicht“ – nichts geht hinaus, nichts zu löschen
const sbA = supabase();
const ha = await handy(browser, { attrappe: githubAttrappe(), adresse: SACHEN_URL, skript: `(${einschalten})()`, lebenszeichen: sbA, tun: sbA });
alleFehler.push(ha.fehler);
await ha.page.evaluate((k) => localStorage.setItem('boxenstopp.zugang.v1', JSON.stringify({ token: k, name: 'Amy' })), SCHLUESSEL);
await ha.page.reload({ waitUntil: 'load' });
await ha.page.waitForSelector('#inv');
check(await bis(() => offen(ha.page), 10000), 'Amy wird auch gefragt');
await ha.page.click('#s-tun-dlg [data-act="s-tun-nein"]');
await ha.page.waitForTimeout(1500);
check(sbA.tun.length === 0 && sbA.weg.length === 0 && (await stand(ha.page))?.antwort === 'nein', 'Amy: „Lieber nicht“ – nichts geht hinaus');
await ha.ctx.close();

// --- Tobi in der gemeinsamen Liste: keine Frage, kein Knopf
const sbT = supabase();
const ht = await handy(browser, { attrappe: githubAttrappe(), adresse: SACHEN_URL, skript: `(${einschalten})()`, lebenszeichen: sbT, tun: sbT });
alleFehler.push(ht.fehler);
await ht.page.evaluate((k) => localStorage.setItem('boxenstopp.zugang.v1', JSON.stringify({ token: k, name: 'Tobi' })), SCHLUESSEL);
await ht.page.reload({ waitUntil: 'load' });
await ht.page.waitForSelector('#inv');
await ht.page.waitForTimeout(3000);
check(!(await offen(ht.page)) && !(await ht.page.locator('#s-tun-knopf').isVisible()) && sbT.tun.length === 0, 'Tobi: keine Frage, kein „Was Tobi sieht“');
await ht.ctx.close();

// --- Ohne Schalter (jeder Testbrowser, jede Seite außer GitHub Pages): kein Fenster
const hn = await handy(browser, { attrappe: githubAttrappe(), adresse: SACHEN_URL });
alleFehler.push(hn.fehler);
await hn.page.evaluate((k) => localStorage.setItem('boxenstopp.zugang.v1', JSON.stringify({ token: k, name: 'Amy' })), SCHLUESSEL);
await hn.page.reload({ waitUntil: 'load' });
await hn.page.waitForSelector('#inv');
await hn.page.waitForTimeout(3000);
check(!(await offen(hn.page)) && !(await hn.page.locator('#s-tun-knopf').isVisible()), 'ohne Schalter: kein Fenster, kein Knopf');
await hn.ctx.close();

const fehler = alleFehler.flat();
check(fehler.length === 0, `Keine Fehler in der Konsole${fehler.length ? `: ${fehler.join(' | ')}` : ''}`);
await browser.close();
ende();
