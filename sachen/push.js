/*
 * Mitteilungen in der Sachen-App (Sachen v26, 20.12.2026).
 *
 * Tobi: „Gut, dann lass ihr ne push Nachricht schicken dass alles eingebaut
 * ist“ – Marielles Liste hatte keine Push-Nachrichten, also: „Ja, bau Push für
 * ihre Sachen-App ein“.
 *
 * Boxenstopps eigene Push-Nachrichten (js/push.js) laufen über push.json im
 * Daten-Repo und GitHub Actions – an das kommt ein Gast mit seinem Schlüssel
 * nicht heran. Die Sachen-App meldet ihr Gerät darum bei Supabase an, ohne
 * GitHub: Abo beim Push-Dienst, für wen (der Name, klein) und die Farbe der
 * App gehen an sachen_push_melden; die Edge Function sachen-push (Repo
 * Finanzdienste/Amy) schickt, was dort für diese Person wartet – Nachrichten
 * schreibt nur der Betreiber (Tobi über Claude). Eine Nachricht wartet 14 Tage
 * auch auf ein Gerät, das sich erst später anmeldet.
 *
 * Auf dem Gerät (boxenstopp.sachen.push.v1): eine zufällige Kennung, an/aus,
 * der Schlüssel des Dienstes, die gemeldete Adresse, wann gemeldet, und ob
 * noch etwas nachzuschicken ist (offen). Ohne Netz: Einschalten braucht Netz
 * (der Push-Dienst), sagt das in einem Satz; Ausschalten geht und wird
 * nachgeschickt – beim Ereignis „online“ und beim nächsten Start. Beim Start
 * frischt die App die Anmeldung auf (neue Adresse, neuer Name, alle drei
 * Tage), und sind Mitteilungen inzwischen verboten, meldet sie sich ab.
 *
 * Einmal ein Hinweis „Neu: Mitteilungen“ (boxenstopp.sachen.push.hinweis.v1),
 * wenn das Gerät es kann – bei Marielle und seit Sachen v28 auch bei Amy
 * (Tobi, 21.12.2026: „Amy will übrigens alles ganz genauso. Deren beiden Apps
 * können ja einfach identisch sein“), nicht auf Tobis Handy.
 */
import { $, lese, schreibe, melde } from '../js/kern.js';
import { esc } from '../js/format.js';

const BASIS = 'https://vjyohppohmvhhxgwouti.supabase.co';
export const PUSH_FUNKTION = `${BASIS}/functions/v1/sachen-push`;
export const PUSH_MELDEN = `${BASIS}/rest/v1/rpc/sachen_push_melden`;
// Der öffentliche Schlüssel des Projekts (darf jeder sehen, wie in aktiv-melden.js)
const OEFFENTLICH = 'sb_publishable_wTUNShIKMFjCOmZzQuuN-A_vFHPkKUI';
export const PUSH_STAND = 'boxenstopp.sachen.push.v1';
export const PUSH_HINWEIS = 'boxenstopp.sachen.push.hinweis.v1';
const AUFFRISCHEN = 3 * 24 * 3600 * 1000;

const GLOCKE = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/></svg>';
const KREUZ = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>';

/** Wer, für die Nachrichten: der Name klein, nur Buchstaben („Marielle“ → „marielle“). */
export const werAus = (name) => String(name || '').trim().toLowerCase().normalize('NFC').replace(/[^a-zäöüß]/g, '').slice(0, 20);

let ich = { wer: '', farbe: '', gast: false };
let dlg = { neu: false, laeuft: false, fehler: '', meldung: '' };
let hinweisGeprueft = false;

const stand = () => { const s = lese(PUSH_STAND, null); return s && typeof s === 'object' ? s : {}; };
const merke = (aenderung) => schreibe(PUSH_STAND, { ...stand(), ...aenderung });
const neueKennung = () => Array.from(window.crypto.getRandomValues(new Uint8Array(24)), (b) => '0123456789abcdefghijklmnopqrstuvwxyz'[b % 36]).join('');
const istApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const vomHomeBildschirm = () => navigator.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches === true;
const geraet = () => (/iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'iPad' : /iPhone/.test(navigator.userAgent) ? 'iPhone' : /Android/.test(navigator.userAgent) ? 'Android' : 'Browser');
const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function ausB64url(s) {
  const t = String(s || '').replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(t + '='.repeat((4 - (t.length % 4)) % 4)), (c) => c.charCodeAt(0));
}
function mitFrist(p, ms, text) {
  let t;
  const frist = new Promise((_, nein) => { t = setTimeout(() => nein(new Error(text)), ms); });
  return Promise.race([p, frist]).finally(() => clearTimeout(t));
}

/** Was dieses Gerät kann, ohne Netz: geht-nicht, home (iPhone in Safari), verboten – oder '' (geht). */
export function geraetArt() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return istApple() && !vomHomeBildschirm() ? 'home' : 'geht-nicht';
  if (Notification.permission === 'denied') return 'verboten';
  return '';
}
export const pushAn = () => !!stand().an;

/** Wie man Mitteilungen wieder erlaubt – so konkret wie möglich. */
function erlaubenHilfe() {
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) {
    return vomHomeBildschirm()
      ? 'So geht’s auf Android: das Sachen-Symbol auf dem Startbildschirm lange drücken → App-Info → Benachrichtigungen → einschalten.'
      : 'So geht’s in Chrome: links neben der Adresse auf das Symbol tippen → Berechtigungen → Benachrichtigungen → Zulassen.';
  }
  if (istApple()) return 'So geht’s auf iPhone und iPad: Einstellungen → Mitteilungen → Sachen → Mitteilungen erlauben.';
  return 'So geht’s im Browser: links neben der Adresse auf das Schloss- oder Regler-Symbol → Benachrichtigungen → Zulassen.';
}

/** An Supabase: an (mit Abo) oder aus. Wirft, wenn es nicht ankommt – dann bleibt es offen und kommt nach. */
async function melden(an, abo = null) {
  const s = stand();
  const body = an
    ? { p_kennung: s.kennung, p_an: true, p_wer: ich.wer, p_abo: abo, p_geraet: geraet(), p_farbe: ich.farbe === 'lila' ? 'lila' : '' }
    : { p_kennung: s.kennung, p_an: false };
  const r = await mitFrist(fetch(PUSH_MELDEN, { method: 'POST', headers: { 'content-type': 'application/json', apikey: OEFFENTLICH }, body: JSON.stringify(body) }), 15000, 'Zeit abgelaufen');
  if (!r.ok) throw new Error(`melden: ${r.status}`);
}

const aboAus = (abo) => { const j = abo.toJSON(); return { endpoint: j.endpoint, keys: { p256dh: j.keys?.p256dh, auth: j.keys?.auth } }; };

/** Das Abo beim Push-Dienst – ein vorhandenes mit anderem Schlüssel geht nicht mehr und wird ersetzt. */
async function aboHolen(reg, schluessel, { neu = true } = {}) {
  let abo = await reg.pushManager.getSubscription();
  const k = abo?.options?.applicationServerKey;
  if (abo && k && b64url(k) !== schluessel) { await abo.unsubscribe().catch(() => {}); abo = null; }
  if (!abo && neu) abo = await mitFrist(reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: ausB64url(schluessel) }), 20000, 'Das Gerät kommt gerade nicht an seinen Push-Dienst – später noch einmal einschalten.');
  return abo;
}

/** Einschalten – direkt aus dem Tipp heraus (Erlaubnis zuerst). 'an', 'offen' (Anmeldung kommt nach) oder wirft mit einem Satz. */
async function einschalten() {
  const art = geraetArt();
  if (art) throw new Error(art === 'verboten' ? 'Mitteilungen sind für diese App ausgeschaltet.' : 'Auf diesem Gerät gehen keine Mitteilungen.');
  if (!ich.wer) throw new Error('Erst mit deiner Liste verbinden.');
  const erlaubnis = await Notification.requestPermission();
  if (erlaubnis !== 'granted') throw new Error(erlaubnis === 'denied' ? 'Mitteilungen sind für diese App ausgeschaltet.' : 'Ohne Erlaubnis geht es nicht – einfach noch einmal tippen und „Erlauben“.');
  let schluessel = '';
  try {
    const r = await mitFrist(fetch(PUSH_FUNKTION), 10000, 'Zeit abgelaufen');
    schluessel = r.ok ? String((await r.json())?.oeffentlich || '') : '';
  } catch { /* unten */ }
  if (!/^B[A-Za-z0-9_-]{80,100}$/.test(schluessel)) throw new Error(navigator.onLine === false ? 'Zum Einschalten braucht es Netz – sobald das Handy online ist, noch einmal tippen.' : 'Gerade nicht erreichbar – gleich noch einmal versuchen.');
  const reg = await mitFrist(navigator.serviceWorker.ready, 10000, 'Die App ist auf diesem Gerät noch nicht fertig eingerichtet – einmal neu öffnen, dann noch einmal einschalten.');
  const abo = aboAus(await aboHolen(reg, schluessel));
  merke({ kennung: stand().kennung || neueKennung(), an: true, wer: ich.wer, farbe: ich.farbe, schluessel, endpoint: abo.endpoint, offen: true });
  try {
    await melden(true, abo);
    merke({ offen: false, gemeldet: Date.now() });
    return 'an';
  } catch {
    return 'offen';
  }
}

/** Ausschalten: Abo beenden und abmelden – ohne Netz kommt die Abmeldung nach. */
async function ausschalten() {
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    const abo = await reg?.pushManager.getSubscription();
    await abo?.unsubscribe();
  } catch { /* das Abo verfällt dann beim Dienst */ }
  merke({ an: false, offen: true, endpoint: '' });
  try { await melden(false); merke({ offen: false }); } catch { /* kommt nach */ }
}

/**
 * Beim Start und bei „online“: Offenes nachschicken; ist es an, die Anmeldung
 * auffrischen (neue Adresse beim Dienst, anderer Name oder Farbe, alle drei
 * Tage); sind Mitteilungen inzwischen verboten, abmelden.
 */
let auffrischen = null;
let nochmal = false;
export function pushAuffrischen() {
  // Nie zwei zugleich (Start, Abgleich und „online“ kommen gern zusammen) – sonst meldete sich das Gerät doppelt;
  // kommt währenddessen ein Anstoß (etwa ein neuer Name), läuft es danach noch einmal
  if (auffrischen) { nochmal = true; return auffrischen; }
  auffrischen = (async () => {
    do { nochmal = false; await auffrischenEinmal(); } while (nochmal);
  })().finally(() => { auffrischen = null; });
  return auffrischen;
}

async function auffrischenEinmal() {
  const s = stand();
  if (!s.kennung || navigator.onLine === false) return;
  try {
    if (!s.an) {
      if (s.offen) { await melden(false); merke({ offen: false }); }
      return;
    }
    if (geraetArt() || Notification.permission !== 'granted') {
      merke({ an: false, offen: true, endpoint: '' });
      knopfZeichnen();
      await melden(false);
      merke({ offen: false });
      return;
    }
    if (!ich.wer) return;
    const reg = await mitFrist(navigator.serviceWorker.ready, 8000, 'kein Worker');
    const abo = await aboHolen(reg, s.schluessel, { neu: !!s.schluessel });
    if (!abo) return;
    const a = aboAus(abo);
    if (s.offen || a.endpoint !== s.endpoint || s.wer !== ich.wer || s.farbe !== ich.farbe || !s.gemeldet || Date.now() - s.gemeldet > AUFFRISCHEN) {
      merke({ endpoint: a.endpoint, wer: ich.wer, farbe: ich.farbe, offen: true });
      await melden(true, a);
      merke({ offen: false, gemeldet: Date.now() });
    }
  } catch { /* beim nächsten Mal */ }
}

/** Eine Probe an dieses Gerät – der Satz dazu für die Anzeige. */
async function probe() {
  if (navigator.onLine === false) return 'Für eine Probe braucht es Netz.';
  try {
    const r = await mitFrist(fetch(PUSH_FUNKTION, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ art: 'probe', kennung: stand().kennung }) }), 15000, 'Zeit abgelaufen');
    if (r.ok) return 'Die Probe ist unterwegs – gleich kommt eine Mitteilung.';
    if (r.status === 429) return 'Heute schon fünf Proben – morgen wieder.';
    if (r.status === 404) return 'Dieses Gerät ist gerade nicht angemeldet – einmal aus- und wieder einschalten.';
  } catch { /* unten */ }
  return 'Gerade nicht erreichbar – gleich noch einmal versuchen.';
}

/* ---------------------------------------------------------------- Ansicht */

/** Der Knopf unten („Mitteilungen“ / „Mitteilungen an“) – nur mit Zugang. */
export function knopfZeichnen() {
  const k = $('#s-push-knopf');
  if (!k) return;
  k.hidden = !ich.wer;
  k.innerHTML = `${GLOCKE}<span>${pushAn() ? 'Mitteilungen an' : 'Mitteilungen'}</span>`;
  k.dataset.an = pushAn() ? '1' : '0';
}

function fensterHTML() {
  const art = geraetArt();
  const an = pushAn();
  const s = stand();
  const lead = ich.wer === 'tobi'
    ? 'Mitteilungen für dieses Gerät – zum Beispiel, wenn in der App etwas Neues dazukommt.'
    : 'Tobi kann dir hier Bescheid geben – zum Beispiel, wenn in deiner App etwas Neues dazukommt. Sonst kommt nichts.';
  let mitte = '';
  let knoepfe = '<button type="button" class="btn" data-act="s-push-zu">Schließen</button>';
  if (an && !art) {
    mitte = `<p class="push-dlg-ok" role="status">Eingeschaltet ✓</p>${s.offen ? '<p class="tablet-fein">Meldet sich an, sobald das Handy online ist.</p>' : ''}`;
    knoepfe = `<button type="button" class="btn btn-primary" data-act="s-push-probe"${dlg.laeuft ? ' disabled' : ''}>Probe schicken</button><button type="button" class="btn btn-quiet" data-act="s-push-aus"${dlg.laeuft ? ' disabled' : ''}>Ausschalten</button><button type="button" class="btn btn-quiet" data-act="s-push-zu">Fertig</button>`;
  } else if (art === 'home') {
    mitte = '<p class="tablet-fein">Auf iPhone und iPad gehen Mitteilungen nur in der App vom Home-Bildschirm – dort hier einschalten.</p>';
  } else if (art === 'verboten') {
    mitte = `<p class="zugang-fehler" role="alert">Mitteilungen sind für diese App ausgeschaltet.</p><p class="tablet-fein">${esc(erlaubenHilfe())}</p>`;
  } else if (art) {
    mitte = '<p class="tablet-fein">Auf diesem Gerät gehen keine Mitteilungen.</p>';
  } else {
    knoepfe = `<button type="button" class="btn btn-primary" data-act="s-push-an"${dlg.laeuft ? ' disabled' : ''}>${dlg.laeuft ? 'Wird eingeschaltet …' : 'Einschalten'}</button><button type="button" class="btn btn-quiet" data-act="s-push-zu"${dlg.laeuft ? ' disabled' : ''}>${dlg.neu ? 'Nicht jetzt' : 'Schließen'}</button>`;
  }
  return `<button type="button" class="tablet-zu" data-act="s-push-zu" aria-label="Schließen">${KREUZ}</button>
<p class="push-dlg-ic" aria-hidden="true">${GLOCKE}</p>
<h2 class="push-dlg-titel" id="s-push-titel">${dlg.neu ? 'Neu: Mitteilungen' : 'Mitteilungen'}</h2>
<p class="tablet-lead">${esc(lead)}</p>
${mitte}${dlg.fehler ? `<p class="zugang-fehler" role="alert">${esc(dlg.fehler)}</p>` : ''}${dlg.meldung ? `<p class="tablet-fein s-push-meldung" role="status">${esc(dlg.meldung)}</p>` : ''}
<div class="tablet-knoepfe">${knoepfe}</div>
${dlg.neu && !an ? '<p class="tablet-fein">Später unten auf der Seite unter „Mitteilungen“ – dort geht es auch wieder aus.</p>' : ''}`;
}

function fensterZeichnen() {
  const el = $('#s-push-dlg');
  if (!el?.open) return;
  el.innerHTML = fensterHTML();
}

function fensterAuf({ neu = false } = {}) {
  const el = $('#s-push-dlg');
  if (!el || el.open) return;
  dlg = { neu, laeuft: false, fehler: '', meldung: '' };
  el.innerHTML = fensterHTML();
  if (typeof el.showModal === 'function') el.showModal(); else el.setAttribute('open', '');
  el.querySelector('.btn-primary:not([disabled]), .btn:not([disabled])')?.focus();
}

function fensterZu() {
  const el = $('#s-push-dlg');
  if (el?.open) { if (typeof el.close === 'function') el.close(); else el.removeAttribute('open'); }
}

/** Einmal, wenn das Gerät es kann – erst, wenn kein anderes Fenster offen ist. */
function hinweisWennFrei(n = 0) {
  if (pushAn() || lese(PUSH_HINWEIS, false)) return;
  if (document.querySelector('dialog[open]')) { if (n < 30) setTimeout(() => hinweisWennFrei(n + 1), 4000); return; }
  schreibe(PUSH_HINWEIS, true);
  fensterAuf({ neu: true });
}

/**
 * Von app.js, sobald die Sachen da sind (und nach einem neuen Zugang): wer
 * (Name), Farbe, ob eigene Liste. Frischt auf und zeigt einmal den Hinweis.
 */
export function pushBereit({ name, farbe = '', gast = false }) {
  ich = { wer: werAus(name), farbe: farbe === 'lila' ? 'lila' : '', gast };
  knopfZeichnen();
  pushAuffrischen();
  // Bei Amy wie bei Marielle (seit Sachen v28) – Tobi schreibt die Nachrichten, ihm zeigt die App den Hinweis nicht
  if (hinweisGeprueft || !ich.wer || ich.wer === 'tobi') return;
  hinweisGeprueft = true;
  if (!geraetArt() && !pushAn() && !lese(PUSH_HINWEIS, false)) setTimeout(() => hinweisWennFrei(), 1200);
}

/** Klicks, die hierher gehören (true), sonst false. */
export function klickPush(el) {
  switch (el.dataset.act) {
    case 's-push': fensterAuf(); return true;
    case 's-push-zu': fensterZu(); return true;
    case 's-push-an':
      dlg = { ...dlg, laeuft: true, fehler: '', meldung: '' };
      fensterZeichnen();
      einschalten().then((r) => {
        dlg = { ...dlg, laeuft: false };
        if (r === 'an') melde('Mitteilungen sind an ✓');
      }, (e) => {
        dlg = { ...dlg, laeuft: false, fehler: e?.message || 'Das ging gerade nicht.' };
      }).finally(() => { fensterZeichnen(); knopfZeichnen(); });
      return true;
    case 's-push-aus':
      dlg = { ...dlg, laeuft: true, fehler: '', meldung: '' };
      fensterZeichnen();
      ausschalten().finally(() => { dlg = { ...dlg, laeuft: false }; fensterZeichnen(); knopfZeichnen(); melde('Mitteilungen sind aus.'); });
      return true;
    case 's-push-probe':
      dlg = { ...dlg, laeuft: true, fehler: '', meldung: '' };
      fensterZeichnen();
      probe().then((t) => { dlg = { ...dlg, laeuft: false, meldung: t }; fensterZeichnen(); });
      return true;
    default: return false;
  }
}

// Wieder Netz: was offen ist, nachschicken
window.addEventListener('online', () => { pushAuffrischen(); });
