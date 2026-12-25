/*
 * Was in der Sachen-App passiert – für Tobis Übersicht „Meine Apps“ (Sachen v29, 25.12.2026).
 *
 * Tobi, mit einem Bild von „Uhrzeiten von Marielle“: „Kann man nicht machen
 * dass ich genau sehen kann was sie so macht?“ Wann die App offen ist, meldet
 * ./lebenszeichen.js (seit v27). Was darin passiert, schickt die App erst,
 * wenn die Person einmal „Okay“ gesagt hat – das Fenster „Darf Tobi sehen,
 * was du hier machst?“ kommt einmal von selbst, später unten unter „Was Tobi
 * sieht“; „Lieber nicht“ löscht auch, was schon bei Tobi liegt.
 *
 * Was hinausgeht (an sachen_tun_melden, SQL im Repo Apps,
 * tools/apps-uebersicht.sql): wohin sie geht – alle Listen, eine Liste, eine
 * Sache, eine Marke, ein Tag oder ein Laden – und was sie anlegt, ändert (nur
 * welche Felder: „Foto, Notiz“) oder löscht, jeweils mit dem Namen. Nie, was
 * in einer Notiz steht, und nie, wonach sie sucht. Tobi selbst fragt die App
 * nicht und schickt für ihn nichts.
 *
 * Ohne Netz bleibt es auf dem Gerät (boxenstopp.sachen.tun.v1, höchstens 300)
 * und geht beim Ereignis „online“, beim Zurückkommen und beim nächsten Start
 * hinaus. Jede Zeile hat eine zufällige Nummer – doppelt kommt nichts an.
 */
import { $, lese, schreibe } from '../js/kern.js';
import { echt, kennung } from './lebenszeichen.js';
import { werAus } from './push.js';

const BASIS = 'https://vjyohppohmvhhxgwouti.supabase.co/rest/v1/rpc/';
export const TUN = `${BASIS}sachen_tun_melden`;
export const TUN_WEG = `${BASIS}sachen_tun_loeschen`;
// Der öffentliche Schlüssel des Projekts (darf jeder sehen, wie in push.js)
const OEFFENTLICH = 'sb_publishable_wTUNShIKMFjCOmZzQuuN-A_vFHPkKUI';
/** { antwort: 'ja' | 'nein' | '', at, offen: [Zeile], loeschen: true, wenn „Lieber nicht“ noch zum Server muss } */
export const TUN_STAND = 'boxenstopp.sachen.tun.v1';
/** Wo man in den Sachen gerade ist – schreibt ../js/ansicht-inventar.js. */
const ANSICHT = 'boxenstopp.inventar.ansicht.v1';
const OHNE = 'ohne';
const MAX = 300;
/** Ändert man dieselbe Sache weiter, wird es eine Zeile – bis so lange danach (solange noch nicht geschickt). */
const ZUSAMMEN_MS = 10 * 60 * 1000;
/**
 * So lange nach dem letzten Schritt geht es hinaus (beim Weggehen sofort) –
 * die App speichert beim Tippen alle 0,7 Sekunden, und „neu: „Blau““ und dann
 * „„Blaue Jacke“ geändert“ sollen eine Zeile sein. Gemerkt ist es vorher schon.
 */
const WARTEN = 20 * 1000;

const KREUZ = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>';
const AUGE = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';

/** Die Felder einer Sache, wie sie in „geändert“ heißen (Inhalte gehen nie mit). */
const FELDER = [
  ['name', 'Name'], ['marke', 'Marke'], ['farbe', 'Farbe'], ['preis', 'Preis'], ['notiz', 'Notiz'], ['code', 'Strichcode'],
  ['liste', 'Liste'], ['tags', 'Tags'], ['laeden', 'Läden'], ['passt', 'Passt dazu'], ['foto', 'Foto'], ['wertung', 'Sterne'],
  ['verbrauch', 'Verbrauch'], ['reihe', 'Reihenfolge'],
];
const LISTEN_FELDER = [['name', 'Name'], ['bild', 'Bild'], ['eltern', 'verschoben'], ['aus', 'Felder'], ['reihe', 'Reihenfolge']];

let wer = '';
let laeuft = null;
let zuletzt = null;
let fenster = { neu: false };
let warteUhr = null;

const stand = () => { const s = lese(TUN_STAND, null); return s && typeof s === 'object' ? s : {}; };
const offenVon = (s) => (Array.isArray(s.offen) ? s.offen.filter((x) => x && typeof x.nr === 'string' && typeof x.zeit === 'string' && typeof x.was === 'string') : []);
const nummer = () => Array.from(window.crypto.getRandomValues(new Uint8Array(12)), (b) => '0123456789abcdefghijklmnopqrstuvwxyz'[b % 36]).join('');
const text = (x) => String(x ?? '').replace(/\s+/g, ' ').trim();
const gleich = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const fuerTobi = () => !!wer && wer !== 'tobi' && echt();
/** Darf gerade etwas aufgeschrieben werden? */
export const tunAn = () => fuerTobi() && stand().antwort === 'ja';

/**
 * Beim Start, sobald die Sachen da sind (app.js ruft es nach jeder Änderung
 * wieder): wer die App benutzt. Nur beim ersten Mal (oder für jemand anderen)
 * schickt es Offenes nach und fragt, wenn noch keine Antwort da ist.
 */
export function tunStart(name) {
  const neu = werAus(name);
  const erstes = neu !== wer;
  wer = neu;
  knopfZeichnen();
  if (!erstes || !fuerTobi()) return;
  schicken();
  if (!stand().antwort) setTimeout(() => hinweisWennFrei(), 1500);
}

/**
 * Eine Zeile merken; hinaus geht sie kurz danach (bald()). `ref` (die id der
 * Sache) bleibt auf dem Gerät: Damit wird weiteres Ändern derselben Sache,
 * solange es nicht geschickt ist, Teil der Zeile davor – „neu“ bekommt den
 * fertigen Namen, „geändert“ sammelt die Felder.
 */
function merke(was, name = '', mehr = '', ref = '', jetzt = Date.now()) {
  const s = stand();
  const offen = offenVon(s);
  const z = { nr: nummer(), wer, zeit: new Date(jetzt).toISOString(), was, name: text(name).slice(0, 80), mehr: text(mehr).slice(0, 120), ref };
  const letzte = offen.at(-1);
  const dieselbe = was === 'geaendert' && ref && letzte && letzte.ref === ref && letzte.wer === wer && jetzt - Date.parse(letzte.zeit) < ZUSAMMEN_MS;
  if (dieselbe && letzte.was === 'neu') {
    offen[offen.length - 1] = { ...letzte, name: z.name };
  } else if (dieselbe && letzte.was === 'geaendert') {
    const felder = [...new Set([...letzte.mehr.split(', '), ...z.mehr.split(', ')].filter(Boolean))];
    offen[offen.length - 1] = { ...letzte, name: z.name, mehr: felder.join(', ').slice(0, 120) };
  } else offen.push(z);
  schreibe(TUN_STAND, { ...s, offen: offen.slice(-MAX) });
  bald();
}

/** Schicken, wenn eine Weile nichts mehr dazukam (die Tests stellen es mit __tunWarten kürzer). */
function bald() {
  clearTimeout(warteUhr);
  warteUhr = setTimeout(() => { warteUhr = null; schicken(); }, Number(lese('__tunWarten', 0)) || WARTEN);
}

/**
 * Nach jedem Zeichnen: Ist man woanders als vorher (alle Listen, eine Liste,
 * eine Sache, Marke/Tag/Laden), wird das eine Zeile. Eine leere neue Sache
 * zählt erst, wenn sie einen Namen hat (dann als „neu“).
 */
export function ansichtGesehen(inv) {
  if (!tunAn()) { zuletzt = null; return; }
  const a = lese(ANSICHT, null) || {};
  const schluessel = JSON.stringify([a.liste || null, a.ding || null, a.filter || null]);
  if (schluessel === zuletzt) return;
  zuletzt = schluessel;
  const listen = inv?.listen || {};
  const dinge = inv?.dinge || {};
  if (a.ding) {
    const d = dinge[a.ding];
    if (d && text(d.name)) merke('sache', d.name, listenName(listen, d.liste), d.id);
    return;
  }
  if (a.filter && typeof a.filter.wert === 'string') { merke('filter', a.filter.wert, { marke: 'Marke', tag: 'Tag', laden: 'Laden' }[a.filter.art] || ''); return; }
  if (a.liste) { merke('liste', a.liste === OHNE ? 'Ohne Liste' : listenName(listen, a.liste)); return; }
  merke('alle');
}

function listenName(listen, id) {
  const l = id && listen[id];
  return l ? text(l.name) || 'Ohne Namen' : '';
}

/**
 * Vor jeder eigenen Änderung (app.aendern in ./app.js): was angelegt, geändert
 * oder gelöscht wird – Listen und Sachen, mit Namen; bei „geändert“ nur,
 * welche Felder.
 */
export function aenderungGesehen(op, inv) {
  if (!tunAn()) return;
  if (Array.isArray(op)) { op.forEach((o) => aenderungGesehen(o, inv)); return; }
  if (!op || typeof op !== 'object') return;
  const listen = inv?.listen || {};
  const dinge = inv?.dinge || {};
  if (op.typ === 'ding' && op.d) {
    const alt = dinge[op.d.id];
    const name = text(op.d.name);
    if (!name) return;
    if (!alt || !text(alt.name)) { merke('neu', name, listenName(listen, op.d.liste), op.d.id); return; }
    const felder = FELDER.filter(([k]) => !gleich(alt[k] || (Array.isArray(op.d[k]) ? [] : ''), op.d[k] || (Array.isArray(alt[k]) ? [] : ''))).map(([, n]) => n);
    if (felder.length) merke('geaendert', name, felder.join(', '), op.d.id);
  } else if (op.typ === 'dingWeg') {
    const alt = dinge[op.id];
    if (alt && text(alt.name)) merke('weg', alt.name, listenName(listen, alt.liste), op.id);
  } else if (op.typ === 'invListe' && op.l) {
    const alt = listen[op.l.id];
    if (!alt) { merke('liste_neu', op.l.name); return; }
    const felder = LISTEN_FELDER.filter(([k]) => !gleich(alt[k] ?? null, op.l[k] ?? null)).map(([k, n]) => (k === 'name' ? `vorher „${text(alt.name)}“` : n));
    if (felder.length) merke('liste_geaendert', op.l.name, felder.join(', '));
  } else if (op.typ === 'invListeWeg') {
    const alt = listen[op.id];
    if (alt) merke('liste_weg', alt.name);
  }
}

/**
 * Schickt, was offen ist (und ein „Lieber nicht“). Wirft nie; läuft schon
 * eins, wartet es auf dieses. weg: die App geht gerade in den Hintergrund –
 * die Anfrage darf das Seitenende überleben (keepalive).
 */
export function schicken({ weg = false } = {}) {
  clearTimeout(warteUhr);
  warteUhr = null;
  if (!laeuft) laeuft = senden(weg).finally(() => { laeuft = null; });
  return laeuft;
}

let mitKeepalive = false;
const post = (url, body) => fetch(url, { method: 'POST', keepalive: mitKeepalive, headers: { 'content-type': 'application/json', apikey: OEFFENTLICH }, body: JSON.stringify(body) });

async function senden(weg = false) {
  mitKeepalive = weg;
  try {
    if (!fuerTobi() || !navigator.onLine) return false;
    const s = stand();
    if (s.loeschen) {
      const res = await post(TUN_WEG, { p_geraet: kennung() });
      if (res.ok || res.status === 400) schreibe(TUN_STAND, { ...stand(), loeschen: false });
    }
    if (stand().antwort !== 'ja') return false;
    const offen = offenVon(stand());
    if (!offen.length) return false;
    const gruppen = new Map();
    offen.forEach((x) => { if (!gruppen.has(x.wer)) gruppen.set(x.wer, []); gruppen.get(x.wer).push(x); });
    const geschickt = new Set();
    for (const [w, zeilen] of gruppen) {
      const res = await post(TUN, { p_geraet: kennung(), p_wer: w, p_tun: zeilen.map(({ nr, zeit, was, name, mehr }) => ({ nr, zeit, was, name, mehr })) });
      // Nimmt der Server sie nicht (400), bleiben sie nicht ewig liegen
      if (res.ok || res.status === 400) zeilen.forEach((z) => geschickt.add(z.nr));
    }
    // Was inzwischen dazukam, bleibt
    const jetzt = stand();
    schreibe(TUN_STAND, { ...jetzt, offen: offenVon(jetzt).filter((x) => !geschickt.has(x.nr)) });
    return geschickt.size > 0;
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------- Das Fenster */

function knopfZeichnen() {
  const k = $('#s-tun-knopf');
  if (k) k.hidden = !fuerTobi();
}

function fensterHTML() {
  const a = stand().antwort;
  const jetzt = a === 'ja' ? '<p class="tablet-fein s-tun-jetzt">Im Moment: Tobi sieht, was du hier machst.</p>'
    : a === 'nein' ? '<p class="tablet-fein s-tun-jetzt">Im Moment: Tobi sieht nur, wann die App offen ist.</p>' : '';
  return `<button type="button" class="tablet-zu" data-act="s-tun-zu" aria-label="Schließen">${KREUZ}</button>
<p class="push-dlg-ic" aria-hidden="true">${AUGE}</p>
<h2 class="push-dlg-titel" id="s-tun-titel">Darf Tobi sehen, was du hier machst?</h2>
<p class="tablet-lead">Dann sieht er in seiner Übersicht, welche Listen und Sachen du öffnest und was du anlegst, änderst oder löschst – mit Uhrzeit.</p>
<p class="tablet-fein">Nicht, was in deinen Notizen steht, und nicht, wonach du suchst. Wann die App offen ist, sieht er so oder so.</p>
${jetzt}<div class="tablet-knoepfe"><button type="button" class="btn btn-primary" data-act="s-tun-ja">Okay</button><button type="button" class="btn btn-quiet" data-act="s-tun-nein">Lieber nicht</button></div>
<p class="tablet-fein">${fenster.neu ? 'Ändern kannst du das jederzeit unten auf der Seite unter „Was Tobi sieht“.' : '„Lieber nicht“ löscht auch, was er davon schon hat.'}</p>`;
}

function fensterAuf({ neu = false } = {}) {
  const el = $('#s-tun-dlg');
  if (!el || el.open) return;
  fenster = { neu };
  el.innerHTML = fensterHTML();
  if (typeof el.showModal === 'function') el.showModal(); else el.setAttribute('open', '');
  el.querySelector('.btn-primary')?.focus();
}

function fensterZu() {
  const el = $('#s-tun-dlg');
  if (el?.open) { if (typeof el.close === 'function') el.close(); else el.removeAttribute('open'); }
}

/** Einmal von selbst – erst, wenn kein anderes Fenster offen ist (etwa der Hinweis auf Mitteilungen). */
function hinweisWennFrei(n = 0) {
  if (!fuerTobi() || stand().antwort) return;
  if (document.querySelector('dialog[open]')) { if (n < 30) setTimeout(() => hinweisWennFrei(n + 1), 4000); return; }
  fensterAuf({ neu: true });
}

/** „Okay“ oder „Lieber nicht“ – „nein“ nach „ja“ löscht auch, was schon bei Tobi liegt. */
function antworten(ja, inv) {
  const s = stand();
  if (ja) {
    schreibe(TUN_STAND, { ...s, antwort: 'ja', at: new Date().toISOString(), loeschen: false });
    zuletzt = null;
    ansichtGesehen(inv);
  } else {
    schreibe(TUN_STAND, { ...s, antwort: 'nein', at: new Date().toISOString(), offen: [], loeschen: s.loeschen || s.antwort === 'ja' });
    zuletzt = null;
  }
  fensterZu();
  schicken();
}

/** Klicks, die hierher gehören (true), sonst false. inv: die Sachen (für die erste Zeile nach „Okay“). */
export function klickTun(el, inv) {
  switch (el.dataset.act) {
    case 's-tun': fensterAuf(); return true;
    case 's-tun-zu': fensterZu(); return true;
    case 's-tun-ja': antworten(true, inv); return true;
    case 's-tun-nein': antworten(false, inv); return true;
    default: return false;
  }
}

// Zurück nach vorn oder wieder Netz: nachschicken
// Weggehen: gleich schicken, was wartet (sonst kommt es beim nächsten Öffnen)
document.addEventListener('visibilitychange', () => { if (fuerTobi()) schicken({ weg: document.visibilityState === 'hidden' }); });
window.addEventListener('online', () => { if (fuerTobi()) schicken(); });
