/*
 * Mitteilungen in der Sachen-App (sachen/push.js, Sachen v26).
 *
 * Tobi: „Ja, bau Push für ihre Sachen-App ein“ (für Marielle). Die App meldet
 * ihr Gerät bei Supabase an (sachen_push_melden), die Funktion sachen-push
 * (Repo Finanzdienste/Amy, dort getestet) schickt. Hier ist Supabase
 * nachgebaut, der Push-Dienst auch (Headless-Chromium hat keinen) – die
 * Mitteilung selbst stellen die DevTools dem Service Worker zu.
 *
 * Geprüft: der Hinweis einmal (bei Marielle, seit Sachen v28 auch bei Amy –
 * „Deren beiden Apps können ja einfach identisch sein“), Einschalten mit
 * Name, Farbe und Abo, Probe, die Mitteilung aus dem Service Worker (lila
 * Symbol), kein zweiter Hinweis, Auffrischen nach drei Tagen, ohne Netz
 * (Einschalten sagt es, Ausschalten kommt nach), Erlaubnis entzogen →
 * abgemeldet, Amy mit Hinweis wie Marielle, Tobi ohne, iPhone in Safari.
 */
import { pruefer, starteBrowser, handy, bis, githubAttrappe, SACHEN_URL, SCHLUESSEL } from './hilfe.mjs';

const { check, ende } = pruefer();
const M_KEY = 'github_pat_11MARIELLE000000000000_abcdefghijklmnopqrstuvwxyz';
const OEFF = `B${'A'.repeat(86)}`;
const T = '2026-12-20T10:00:00.000Z';
const alleFehler = [];

/** Supabase zum Nachbauen: sachen_push_melden und die Funktion (GET Schlüssel, POST Probe). aus: kein Netz dorthin. */
function supabase() {
  const z = { melden: [], proben: [], get: 0, aus: false };
  z.route = async (r) => {
    const req = r.request();
    const u = new URL(req.url());
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type, apikey', 'access-control-allow-methods': 'GET, POST, OPTIONS' };
    if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
    if (z.aus) return r.abort('internetdisconnected');
    if (u.pathname.endsWith('/rest/v1/rpc/sachen_push_melden')) {
      const b = JSON.parse(req.postData() || '{}');
      z.melden.push({ ...b, apikey: req.headers().apikey || '' });
      return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ an: !!b.p_an }) });
    }
    if (u.pathname.endsWith('/functions/v1/sachen-push')) {
      if (req.method() === 'GET') { z.get++; return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ oeffentlich: OEFF }) }); }
      z.proben.push(JSON.parse(req.postData() || '{}'));
      return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: '{"ok":true}' });
    }
    return r.fulfill({ status: 404, headers: cors, body: '' });
  };
  return z;
}

/** Ein nachgebauter Push-Dienst im Browser: subscribe gibt ein Abo bei „fcm“, unsubscribe beendet es. */
const fakePush = () => {
  if (!window.PushManager) return;
  const K = '__fakePushNr';
  window.PushManager.prototype.getSubscription = async function getSubscription() { return window.__abo || null; };
  window.PushManager.prototype.subscribe = async function subscribe(o) {
    const nr = Number(sessionStorage.getItem(K) || 0) + 1;
    sessionStorage.setItem(K, String(nr));
    window.__abo = {
      endpoint: `https://fcm.googleapis.com/fcm/send/test-${nr}`,
      options: { applicationServerKey: new Uint8Array(o.applicationServerKey).buffer },
      toJSON() { return { endpoint: this.endpoint, keys: { p256dh: 'BP'.padEnd(87, 'x'), auth: 'au'.padEnd(22, 'y') } }; },
      async unsubscribe() { window.__abo = null; sessionStorage.removeItem('__fakeAbo'); return true; },
    };
    sessionStorage.setItem('__fakeAbo', JSON.stringify({ endpoint: window.__abo.endpoint, k: Array.from(new Uint8Array(o.applicationServerKey)) }));
    return window.__abo;
  };
  // Über ein Neuladen hinweg bleibt das Abo (wie beim echten Dienst)
  try {
    const alt = JSON.parse(sessionStorage.getItem('__fakeAbo') || 'null');
    if (alt) {
      window.__abo = {
        endpoint: alt.endpoint,
        options: { applicationServerKey: new Uint8Array(alt.k).buffer },
        toJSON() { return { endpoint: this.endpoint, keys: { p256dh: 'BP'.padEnd(87, 'x'), auth: 'au'.padEnd(22, 'y') } }; },
        async unsubscribe() { window.__abo = null; sessionStorage.removeItem('__fakeAbo'); return true; },
      };
    }
  } catch { /* ohne */ }
};

const browser = await starteBrowser({ voll: true });
const offen = (page) => page.evaluate(() => !!document.querySelector('#s-push-dlg')?.open);
const dlgText = (page) => page.locator('#s-push-dlg').innerText().catch(() => '');
const knopf = (page) => page.locator('#s-push-knopf').innerText().catch(() => '');
const stand = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('boxenstopp.sachen.push.v1') || 'null'));

// --- Marielle: eigene Liste, über ihren Link
const mar = githubAttrappe({ schluessel: M_KEY, repo: 'Boxenstopp-Marielle' });
mar.zustand.datei = `${JSON.stringify({ version: 1, rev: 3, items: {}, profil: { person: 'Marielle', farbe: 'lila' }, leute: { marielle: 'Marielle' } }, null, 1)}\n`;
mar.zustand.version = 1;
mar.zustand.sha = 'sha1';
mar.zustand.dateien['sachen.json'] = `${JSON.stringify({ version: 1, rev: 1, weg: {}, inventar: { listen: { 'sl-make0001': { id: 'sl-make0001', name: 'Make-up', bild: 'lipstick', eltern: null, aus: [], reihe: 1, at: T, geaendert: T, by: 'Marielle' } }, dinge: {} } }, null, 1)}\n`;
const sb = supabase();
const link = `${SACHEN_URL}#zugang=${M_KEY}&daten=${encodeURIComponent('Finanzdienste/Boxenstopp-Marielle')}&fuer=Marielle&farbe=lila`;
const h = await handy(browser, { attrappe: mar, adresse: link, ohneWorker: false, skript: fakePush, rechte: ['notifications'], hinweise: true, push: sb });
alleFehler.push(h.fehler);
const p = h.page;
check(await bis(() => offen(p), 12000), 'Marielle: einmal „Neu: Mitteilungen“');
check((await dlgText(p)).includes('Neu: Mitteilungen') && (await dlgText(p)).includes('Tobi kann dir hier Bescheid geben') && (await p.locator('#s-push-dlg [data-act="s-push-an"]').count()) === 1, `mit „Einschalten“ und „Nicht jetzt“ (${(await dlgText(p)).replace(/\s+/g, ' ').slice(0, 90)})`);
check(sb.melden.length === 0 && sb.get === 0, 'bis dahin geht nichts an Supabase');
await p.click('#s-push-dlg [data-act="s-push-an"]');
check(await bis(() => sb.melden.length === 1, 10000), 'Einschalten: das Gerät meldet sich an');
const m = sb.melden[0] || {};
check(m.p_an === true && m.p_wer === 'marielle' && m.p_farbe === 'lila' && /^[a-z0-9]{24}$/.test(m.p_kennung || '') && m.p_abo?.endpoint === 'https://fcm.googleapis.com/fcm/send/test-1' && m.p_abo?.keys?.auth && m.apikey.startsWith('sb_publishable_') && sb.get === 1, `mit Kennung, „marielle“, Lila und dem Abo – den Schlüssel holte sie von der Funktion (${JSON.stringify({ ...m, p_abo: m.p_abo?.endpoint })})`);
check(await bis(async () => (await dlgText(p)).includes('Eingeschaltet ✓')) && (await knopf(p)) === 'Mitteilungen an', 'im Fenster „Eingeschaltet ✓“, unten „Mitteilungen an“');
await p.click('#s-push-dlg [data-act="s-push-probe"]');
check(await bis(() => sb.proben.length === 1) && sb.proben[0].art === 'probe' && sb.proben[0].kennung === m.p_kennung && await bis(async () => (await dlgText(p)).includes('Die Probe ist unterwegs')), 'Probe: an die Funktion, nur für dieses Gerät');
await p.click('#s-push-dlg [data-act="s-push-zu"]');

// Die Mitteilung aus dem Service Worker (über die DevTools zugestellt)
const ursprung = new URL(SACHEN_URL).origin;
const cdp = await h.ctx.newCDPSession(p);
const regs = [];
cdp.on('ServiceWorker.workerRegistrationUpdated', (e) => regs.push(...e.registrations));
await cdp.send('ServiceWorker.enable');
const reg = await bis(() => regs.find((x) => x.scopeURL.endsWith('/sachen/') && !x.isDeleted), 8000);
if (reg) {
  await cdp.send('ServiceWorker.deliverPushMessage', { origin: ursprung, registrationId: reg.registrationId, data: JSON.stringify({ titel: 'Neu in Sachen', text: 'Alles aus deiner Skizze ist eingebaut ✨', tag: 'sachen-1', farbe: 'lila' }) });
  const n = await bis(() => p.evaluate(async () => { const r = await navigator.serviceWorker.ready; const ns = await r.getNotifications(); return ns.length ? ns.map((x) => [x.title, x.body, x.tag, x.icon]) : null; }), 8000);
  check(JSON.stringify(n?.[0]?.slice(0, 3)) === JSON.stringify(['Neu in Sachen', 'Alles aus deiner Skizze ist eingebaut ✨', 'sachen-1']) && /\/sachen\/icon-lila-192\.png$/.test(n?.[0]?.[3] || ''), `Der Service Worker der Sachen-App zeigt sie – mit dem lila Symbol (${JSON.stringify(n)})`);
} else check(false, 'Service Worker der Sachen-App angemeldet');
await cdp.detach();

// Neu geladen: kein zweiter Hinweis, keine neue Anmeldung (frisch)
await p.reload({ waitUntil: 'load' });
await p.waitForSelector('#inv');
await p.waitForTimeout(2500);
check(!(await offen(p)) && sb.melden.length === 1 && (await knopf(p)) === 'Mitteilungen an', 'neu geladen: kein zweiter Hinweis, keine neue Anmeldung');
// Drei Tage später: Die App frischt die Anmeldung auf
await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('boxenstopp.sachen.push.v1')); s.gemeldet = Date.now() - 4 * 24 * 3600 * 1000; localStorage.setItem('boxenstopp.sachen.push.v1', JSON.stringify(s)); });
await p.reload({ waitUntil: 'load' });
check(await bis(() => sb.melden.length === 2, 15000) && await p.waitForTimeout(2000).then(() => sb.melden.length === 2) && sb.melden[1].p_an === true && sb.melden[1].p_kennung === m.p_kennung, `nach drei Tagen: dieselbe Kennung meldet sich noch einmal – genau einmal (${sb.melden.length}, ${JSON.stringify({ ...(await stand(p)), schluessel: undefined })}, ${await knopf(p)})`);

// Ohne Netz: Ausschalten geht und kommt nach
sb.aus = true;
await p.click('#s-push-knopf');
await p.click('#s-push-dlg [data-act="s-push-aus"]');
check(await bis(async () => (await knopf(p)) === 'Mitteilungen') && (await stand(p))?.offen === true && sb.melden.length === 2, 'ohne Netz ausgeschaltet: unten „Mitteilungen“, die Abmeldung wartet');
sb.aus = false;
await p.evaluate(() => window.dispatchEvent(new window.Event('online')));
check(await bis(() => sb.melden.length === 3, 8000) && sb.melden[2].p_an === false && sb.melden[2].p_kennung === m.p_kennung && await bis(async () => (await stand(p))?.offen === false), 'wieder Netz: die Abmeldung kommt nach');
// Ohne Netz einschalten: sagt in einem Satz, dass es Netz braucht (setOffline allein hält die Regeln von
// Playwright nicht auf – die Anfragen an Supabase bricht der Nachbau ab)
sb.aus = true;
await h.ctx.setOffline(true);
await p.click('#s-push-dlg [data-act="s-push-an"]');
check(await bis(async () => (await dlgText(p)).includes('braucht es Netz')) && sb.melden.length === 3, 'ohne Netz einschalten: „Zum Einschalten braucht es Netz …“');
await h.ctx.setOffline(false);
sb.aus = false;
await p.click('#s-push-dlg [data-act="s-push-an"]');
check(await bis(() => sb.melden.length === 4 && sb.melden[3].p_an === true, 8000) && await bis(async () => (await dlgText(p)).includes('Eingeschaltet ✓')), 'mit Netz: wieder an');
await p.click('#s-push-dlg [data-act="s-push-zu"]');
// Mitteilungen in den Einstellungen entzogen: Beim nächsten Start meldet sich das Gerät ab
await h.ctx.clearPermissions();
await p.reload({ waitUntil: 'load' });
check(await bis(() => sb.melden.length === 5, 8000) && sb.melden[4].p_an === false && await bis(async () => (await knopf(p)) === 'Mitteilungen'), 'Erlaubnis entzogen: abgemeldet, unten „Mitteilungen“');
await h.ctx.close();

// --- Amy (gemeinsame Liste): genauso wie Marielle – einmal der Hinweis (seit Sachen v28)
const amy = githubAttrappe();
const sbA = supabase();
const ha = await handy(browser, { attrappe: amy, adresse: SACHEN_URL, ohneWorker: false, skript: fakePush, rechte: ['notifications'], hinweise: true, push: sbA });
alleFehler.push(ha.fehler);
await ha.page.evaluate((k) => localStorage.setItem('boxenstopp.zugang.v1', JSON.stringify({ token: k, name: 'Amy' })), SCHLUESSEL);
await ha.page.reload({ waitUntil: 'load' });
await ha.page.waitForSelector('#inv');
check(await bis(() => offen(ha.page), 8000) && (await ha.page.locator('#s-push-dlg').innerText()).includes('Neu') && sbA.melden.length === 0, 'Amy: der Hinweis kommt von selbst, wie bei Marielle');
await ha.page.click('#s-push-dlg [data-act="s-push-an"]');
check(await bis(() => sbA.melden.length === 1, 8000) && sbA.melden[0].p_wer === 'amy' && sbA.melden[0].p_farbe === '', 'Amy schaltet sie ein („amy“, ohne Lila)');
await ha.page.reload({ waitUntil: 'load' });
await ha.page.waitForSelector('#inv');
await ha.page.waitForTimeout(3000);
check(!(await offen(ha.page)) && (await knopf(ha.page)) === 'Mitteilungen an', 'Amy, neu geladen: kein zweiter Hinweis, unten „Mitteilungen an“');
await ha.ctx.close();

// --- Tobi (gemeinsame Liste, sein Handy): kein Hinweis von selbst – er schreibt die Nachrichten; der Knopf unten ist da
const sbT = supabase();
const ht = await handy(browser, { attrappe: githubAttrappe(), adresse: SACHEN_URL, ohneWorker: false, skript: fakePush, rechte: ['notifications'], hinweise: true, push: sbT });
alleFehler.push(ht.fehler);
await ht.page.evaluate((k) => localStorage.setItem('boxenstopp.zugang.v1', JSON.stringify({ token: k, name: 'Tobi' })), SCHLUESSEL);
await ht.page.reload({ waitUntil: 'load' });
await ht.page.waitForSelector('#inv');
await ht.page.waitForTimeout(3000);
check(!(await offen(ht.page)) && (await knopf(ht.page)) === 'Mitteilungen' && sbT.melden.length === 0, 'Tobi: kein Hinweis von selbst, unten „Mitteilungen“');
await ht.ctx.close();

// --- iPhone in Safari (ohne Home-Bildschirm): kein Hinweis, das Fenster sagt, wo es geht
const ios = await handy(browser, {
  attrappe: githubAttrappe({ schluessel: M_KEY, repo: 'Boxenstopp-Marielle' }),
  adresse: SACHEN_URL,
  hinweise: true,
  push: supabase(),
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',
  skript: () => { delete window.PushManager; },
});
alleFehler.push(ios.fehler);
await ios.page.evaluate((k) => localStorage.setItem('boxenstopp.zugang.v1', JSON.stringify({ token: k, name: 'Marielle', daten: 'Finanzdienste/Boxenstopp-Marielle' })), M_KEY);
await ios.page.reload({ waitUntil: 'load' });
await ios.page.waitForSelector('#inv');
await ios.page.waitForTimeout(2500);
check(!(await offen(ios.page)), 'iPhone in Safari: kein Hinweis (geht dort nicht)');
await ios.page.click('#s-push-knopf');
check((await dlgText(ios.page)).includes('nur in der App vom Home-Bildschirm') && (await ios.page.locator('#s-push-dlg [data-act="s-push-an"]').count()) === 0, 'das Fenster sagt: nur in der App vom Home-Bildschirm');
await ios.ctx.close();

const fehler = alleFehler.flat();
check(fehler.length === 0, `Keine Fehler in der Konsole${fehler.length ? `: ${fehler.join(' | ')}` : ''}`);
await browser.close();
ende();
