/*
 * Wann die Sachen-App offen ist – für Tobis Übersicht „Meine Apps“
 * (https://finanzdienste.github.io/Apps/, Karte Sachen; Sachen v27, 21.12.2026).
 *
 * Tobi: „Marielle war drin aber hier wirds nicht angezeigt“. Bis dahin kam
 * auf die Karte nur, was Boxenstopp auf Tobis Handy aus den Commits meldet
 * (js/aktiv-melden.js) – nur Ändern, und nur, wenn Boxenstopp dort offen ist.
 * Jetzt meldet die Sachen-App selbst: beim Öffnen, beim Zurückkommen und alle
 * zwei Minuten, solange sie vorn ist. An Supabase (sachen_lebenszeichen, SQL im
 * Repo Apps: tools/apps-uebersicht.sql) gehen nur eine zufällige Kennung des
 * Geräts, der Name (klein, wie bei den Mitteilungen) und die Zeiten – nie, was
 * in den Listen steht. Über den Listen sagt die App, dass Tobi das sieht
 * (js/ansicht-inventar.js hinweisHTML).
 *
 * Ohne Netz merkt sich das Gerät die Zeiten (boxenstopp.sachen.lebenszeichen.v1,
 * höchstens 300) und schickt sie nach – beim Ereignis „online“, beim nächsten
 * Zurückkommen und beim nächsten Start. Doppelt kommt nichts an: Der Server
 * nimmt je Gerät und zwei Minuten höchstens eine Zeile.
 *
 * Nur auf echten Geräten (GitHub Pages, kein Testbrowser) – wie Mahlzeit
 * echtesGeraet(); die Tests schalten es mit localStorage __lebenszeichen ein.
 */
import { lese, schreibe } from '../js/kern.js';
import { werAus } from './push.js';

export const LEBENSZEICHEN = 'https://vjyohppohmvhhxgwouti.supabase.co/rest/v1/rpc/sachen_lebenszeichen';
// Der öffentliche Schlüssel des Projekts (darf jeder sehen, wie in push.js)
const OEFFENTLICH = 'sb_publishable_wTUNShIKMFjCOmZzQuuN-A_vFHPkKUI';
export const LZ_STAND = 'boxenstopp.sachen.lebenszeichen.v1';
export const TAKT = 2 * 60 * 1000;
const MAX = 300;

let wer = '';
let uhr = null;
let laeuft = null;

/** Nur auf echten Geräten (auch für ./tun.js). */
export const echt = () => lese('__lebenszeichen', false) === true || (location.hostname === 'finanzdienste.github.io' && !navigator.webdriver);
const takt = () => Number(lese('__lebenszeichenTakt', 0)) || TAKT;
const stand = () => { const s = lese(LZ_STAND, null); return s && typeof s === 'object' ? s : {}; };
const offenVon = (s) => (Array.isArray(s.offen) ? s.offen.filter((x) => x && typeof x.zeit === 'string' && typeof x.wer === 'string') : []);
const neueKennung = () => Array.from(window.crypto.getRandomValues(new Uint8Array(24)), (b) => '0123456789abcdefghijklmnopqrstuvwxyz'[b % 36]).join('');

/** Die zufällige Kennung dieses Geräts – legt sie an, wenn es noch keine gibt (auch für ./tun.js). */
export function kennung() {
  const s = stand();
  if (/^[a-z0-9]{24}$/.test(s.id || '')) return s.id;
  const id = neueKennung();
  schreibe(LZ_STAND, { ...s, id });
  return id;
}

/** Beim Start, sobald die Sachen da sind: wer die App gerade benutzt (der Name wie bei den Mitteilungen). */
export function lebenszeichenStart(name) {
  wer = werAus(name);
  if (!wer || !echt()) return;
  merken();
  if (!uhr) uhr = setInterval(() => { if (document.visibilityState === 'visible') merken(); }, takt());
}

/** Diesen Moment merken (je Takt einmal) und schicken, was offen ist. */
function merken(jetzt = Date.now()) {
  const s = stand();
  const eimer = Math.floor(jetzt / takt());
  if (s.eimer !== eimer || s.wer !== wer) {
    const offen = [...offenVon(s), { wer, zeit: new Date(jetzt).toISOString() }].slice(-MAX);
    schreibe(LZ_STAND, { ...s, id: kennung(), eimer, wer, offen });
  }
  schicken();
}

/** Schickt die gemerkten Zeiten. Wirft nie; läuft schon eins, wartet es auf dieses. */
export function schicken() {
  if (!laeuft) laeuft = senden().finally(() => { laeuft = null; });
  return laeuft;
}

async function senden() {
  try {
    const s = stand();
    const offen = offenVon(s);
    if (!offen.length || !s.id || !navigator.onLine) return false;
    const gruppen = new Map();
    offen.forEach((x) => { if (!gruppen.has(x.wer)) gruppen.set(x.wer, []); gruppen.get(x.wer).push(x.zeit); });
    const geschickt = new Set();
    for (const [w, zeiten] of gruppen) {
      const res = await fetch(LEBENSZEICHEN, {
        method: 'POST',
        headers: { 'content-type': 'application/json', apikey: OEFFENTLICH },
        body: JSON.stringify({ p_geraet: s.id, p_wer: w, p_zeiten: zeiten }),
      });
      // Nimmt der Server sie nicht (400: ein Name, den er nicht kennt), bleiben sie nicht ewig liegen
      if (res.ok || res.status === 400) zeiten.forEach((z) => geschickt.add(`${w}|${z}`));
    }
    // Was inzwischen dazukam, bleibt
    const jetzt = stand();
    schreibe(LZ_STAND, { ...jetzt, offen: offenVon(jetzt).filter((x) => !geschickt.has(`${x.wer}|${x.zeit}`)) });
    return geschickt.size > 0;
  } catch {
    return false;
  }
}

// Zurück nach vorn: diesen Moment merken; wieder Netz: nachschicken
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && wer && echt()) merken(); });
window.addEventListener('online', () => { if (wer && echt()) schicken(); });
