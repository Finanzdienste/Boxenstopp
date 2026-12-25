/*
 * Sachen: eigene Listen für alles, was sie hat – Kleidung, Make-up, Schmuck,
 * Bücher … (inventar.js rechnet, hier wird gezeichnet). Die Ansicht läuft an
 * zwei Stellen: in Amys eigener App Sachen (sachen/, seit v83 – ihre Sachen
 * liegen in sachen.json im Daten-Repo, Tobi sieht sie auch) und in Boxenstopp
 * nur noch in der eigenen Liste eines Gasts (Marielle, „Marielles Bereich“ →
 * Sachen, in ihrer liste.json). Was hier steht, liest app.stand.inventar und
 * schreibt mit app.aendern – welche Datei das ist, entscheidet die App drumherum.
 *
 * Die Ansichten: alle Listen (mit Suche und „Hab ich das schon?“), eine
 * Liste (ihre Unterlisten, dann ihre Sachen – sortiert, nach Tags gefiltert,
 * in eigener Reihenfolge), alles einer Marke, eines Tags oder eines Ladens
 * (filterHTML) und eine Sache. Eine Sache zeigt sich zuerst als Blatt
 * (dingAnsichtHTML, seit v114 nach Marielles Skizze vom 20.12.2026): Foto,
 * Name, Marke, Farbe, Liste als Weg (Make-up › Lippen › Lipgloss), Sterne,
 * Tags, Verbrauch zum Hochzählen, was dazu passt, wo es sie gibt, Notizen.
 * Marke, Tags, Läden, Listen und passende Sachen sind zum Antippen – „wie so
 * ein Tag auf TikTok“. „Bearbeiten“ öffnet das Formular (dingHTML); eine
 * neue Sache kommt gleich dort an. Gespeichert wird beim Tippen wie bei den
 * Notizen; eine neue, leere Sache verschwindet wieder, wenn man sie
 * verlässt. Felder, die eine Liste nicht braucht (Farbe beim Tee), blendet
 * das × im Formular für diese Liste aus. „Zurück“ geht den Weg zurück, den
 * man gekommen ist (verlauf, nur im Speicher), sonst eine Ebene nach oben.
 *
 * Fotos kommen auf 1200 px verkleinert als eigene Datei ins Daten-Repo der
 * Liste (sachen/sd-…-….jpg, speicher.js dateiHochladen) – in liste.json steht
 * nur der Pfad. Geholt werden sie mit dem Schlüssel und liegen dann im Vorrat
 * FOTOS des Geräts, auch ohne Netz. Ein Foto, das keine Sache mehr braucht
 * (gelöscht, ersetzt), räumt die App weg, wenn die Zeit für „Rückgängig“ um
 * ist (WEG).
 *
 * Strichcode: Scannen öffnet den Scanner in der App (scanner.js: Live-Bild,
 * Rahmen, Taschenlampe, wo das Handy sie hergibt). Chrome auf Android liest
 * ihn selbst (BarcodeDetector) im Live-Bild, sonst – Safari auf iPhone und
 * iPad kann das nicht – liest ihn die KI vom ausgelösten Bild
 * (inventar-ki.js), oder man tippt die Ziffern ab. Mit dem Code sagt die App,
 * ob es die Sache schon gibt („Hab ich das schon?“). Ein Foto füllt mit der KI
 * auch Name, Marke, Liste und Tags aus – nur, was noch leer ist.
 *
 * Nachschlagen (inventar-netz.js): „Scannen“ in einer Liste liest den Code,
 * schlägt ihn in Open Beauty Facts und den verwandten Datenbanken nach und
 * legt die Sache gleich an – mit Name, Marke, deren Bild als Foto, Tags
 * (Kategorie, Siegel) und in der Notiz Menge, Haltbarkeit und
 * Inhaltsstoffe. Kennen sie ihn nicht, sucht mit einem Schlüssel von
 * Anthropic Claude im Internet und liest die Produktseite; ihr Hauptbild holt
 * die Supabase-Funktion produkt-bild (shopBild in inventar-netz.js). Ebenso
 * nach dem Scannen in einer Sache, der noch etwas fehlt, und bei „Eintragen“
 * nach „Hab ich das schon?“; „Im Netz nachschlagen“ fragt beide, für alles,
 * was es gibt. Name, Marke und Liste nur, wenn sie noch leer sind; Tags und
 * Notiz kommen dazu. Die Sache zeigt, wo es herkommt.
 *
 * Den Preis (seit v118) sucht die App danach von selbst, wenn das Feld noch
 * leer ist – auch nach „Mit KI ausfüllen“ und nach dem Scannen in einer
 * Sache (preisFuer): erst Open Prices zur Nummer, sonst mit dem KI-Schlüssel
 * eine kurze Websuche nur nach dem Preis. „Suchen“ am Feld sucht von Hand
 * (und ersetzt, was dasteht). Blendet eine Liste den Preis aus, sucht sie
 * ihn nicht.
 */
import { app, $, $$, melde, lese, schreibe } from './kern.js';
import { esc } from './format.js';
import { istEigen } from './profil.js';
import { opZusammen } from './liste.js';
import { bildPfad, INVENTAR_BILDER } from './bilder.js';
import { tagsBereinigen, tagFarbe, MAX_TAGS } from './amy.js';
import { dateiHochladen, dateiHolen, dateiLoeschen } from './speicher.js';
import { ortVon, ladeKi } from './zugang.js';
import { kiAnfragen, anbieterVon, ersatzSchluessel } from './ki.js';
import { mitWebsuche } from './web.js';
import { fotoVorbereiten } from './foto.js';
import { jsonAus } from './amy-import.js';
import { rumpfErkennen, erkanntBereinigen } from './inventar-ki.js';
import { nachschlagen, rumpfNachschlagen, gesuchtBereinigen, shopBild, preisNachschlagen, rumpfPreis, preisBereinigen, preisSuche, preisSuchbar } from './inventar-netz.js';
import { scannen } from './scanner.js';
import { bildZoomen } from './bildzoom.js';
import { freistellen } from './freistellen.js';
import {
  FOTO_PFAD, LISTEN_VORSCHLAEGE, SORTEN, MAX_NAME, MAX_MARKE, MAX_NOTIZ, MAX_LISTEN, MAX_DINGE, WERTUNG_MAX, wertungBereinigen,
  MAX_TIEFE, MAX_FARBE, MAX_PASST, MAX_LAEDEN, MAX_LADEN, MAX_PREIS, FELDER_AUS, LADEN_VORSCHLAEGE,
  neueListeId, neueDingId, fotoPfad, codeBereinigen, opInvListe, opInvListeWeg, opDing, opDingWeg,
  listenVon, dingeIn, naechsteReihe, sortiert, tagsVon, mitTag, suchen, mitCode, dingLeer, dingName, verschieben,
  elternVon, unterlisten, listenPfad, nachfahren, listenBaum, tiefeVon, dingeUnter, ausVon, ausBereinigen,
  mitMarke, mitLaden, laedenVon, passendeZu, laedenBereinigen, verbrauchBereinigen,
} from './inventar.js';

const ANSICHT = 'boxenstopp.inventar.ansicht.v1'; // { liste, ding, tag, filter, sort: { <sl-…>: 'name' } } – nur auf diesem Gerät
const WEG = 'boxenstopp.inventar.weg.v1'; // Fotos zum Wegräumen: [{ pfad, sha, at }]
const FOTOS = 'boxenstopp-sachen-v1'; // der Vorrat der Fotos (sw.js lässt ihn bei Updates stehen) – Boxenstopp und die Sachen-App teilen ihn
const OHNE = 'ohne'; // „Ohne Liste“: Sachen, deren Liste es nicht mehr gibt
const SPEICHERN_NACH = 700;
const KANTE = 1200; // Fotos der Sachen
const KANTE_CODE = 1600; // Fotos vom Strichcode – größer, damit die KI die Ziffern lesen kann
const RUECKGAENGIG = 9000; // so lange wartet ein Foto, bevor es wegkommt (die Meldung mit „Rückgängig“ steht 6 s)
const TAG_VORSCHLAEGE = ['Lieblingsstück', 'Sommer', 'Winter', 'Arbeit', 'Ausgehen', 'schwarz', 'weiß', 'neu'];

const PLUS = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const ZURUECK = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const KAMERA = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2l1.4-2h5.8l1.4 2h2.2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.4"/></svg>';
const STRICHCODE = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6v12M7 6v12M10.5 6v12M13 6v12M16.5 6v12M20 6v12"/></svg>';
const LUPE = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M10.5 8v5M8 10.5h5"/></svg>';
/** Ein Strich-Symbol wie die übrigen (24 × 24). */
const ic = (pfad) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pfad}</svg>`;
/** Vor jedem Feld ein Symbol – Marielle: „Mehr Icons“. */
const FELD_IC = {
  marke: ic('<path d="M3.5 12.2V5A1.5 1.5 0 0 1 5 3.5h7.2l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.1 6.1a1.5 1.5 0 0 1-2.1 0z"/><circle cx="8" cy="8" r="1.4"/>'),
  farbe: ic('<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.3-1-1.6-1-2.6 0-.9.7-1.5 1.6-1.5h2.2A3.9 3.9 0 0 0 20.5 11 7.9 7.9 0 0 0 12 3.5z"/><circle cx="7.6" cy="11" r="1.1"/><circle cx="10" cy="7.3" r="1.1"/><circle cx="14.4" cy="7.4" r="1.1"/>'),
  liste: ic('<path d="M3.5 7A1.5 1.5 0 0 1 5 5.5h4.3l2 2.2H19a1.5 1.5 0 0 1 1.5 1.5v8.3A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z"/>'),
  wertung: ic('<path d="M12 4l2.4 5 5.4.7-4 3.7 1 5.4L12 16.2l-4.8 2.6 1-5.4-4-3.7 5.4-.7z"/>'),
  tags: ic('<path d="M9.5 4l-2 16M16.5 4l-2 16M4.5 9h16M3.5 15h16"/>'),
  verbrauch: ic('<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.8 4.5v3.8H16"/><path d="M12 8.5V12l2.3 1.6"/>'),
  passt: ic('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>'),
  laeden: ic('<path d="M5.5 8.5h13l-1 11a1.5 1.5 0 0 1-1.5 1.4H8a1.5 1.5 0 0 1-1.5-1.4z"/><path d="M9 10.5V7a3 3 0 0 1 6 0v3.5"/>'),
  preis: ic('<circle cx="12" cy="12" r="8.5"/><path d="M15.4 8.7a4 4 0 1 0 0 6.6M7.6 10.9h5.6M7.6 13.1h5.6"/>'),
  notiz: ic('<path d="M6 3.5h8.5L18 7v13.5H6z"/><path d="M14.5 3.5V7H18M8.8 11.5h6.4M8.8 15h6.4"/>'),
  code: ic('<path d="M4 6v12M7 6v12M10.5 6v12M13 6v12M16.5 6v12M20 6v12"/>'),
  name: ic('<path d="M4 7V5h16v2M12 5v14M9 19h6"/>'),
};
const STIFT = ic('<path d="M4.5 19.5l1-4L15.8 5.2a2 2 0 0 1 2.9 0l.1.1a2 2 0 0 1 0 2.9L8.5 18.5z"/><path d="M13.8 7.2l3 3"/>');
const FREI = ic('<path d="M5 9V6.5A1.5 1.5 0 0 1 6.5 5H9M15 5h2.5A1.5 1.5 0 0 1 19 6.5V9M19 15v2.5a1.5 1.5 0 0 1-1.5 1.5H15M9 19H6.5A1.5 1.5 0 0 1 5 17.5V15"/><path d="M12 8.5l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z"/>');
const FELD_NAME = Object.fromEntries(FELDER_AUS);
/** Unterlisten zum Antippen – je nach Name der Liste („Ich gehe auf die Liste Make-up und dann gibt es noch Foundation, Concealer, Lippen“). */
const UNTER_VORSCHLAEGE = {
  'make-up': [['Foundation', 'droplet'], ['Concealer', 'sparkles'], ['Puder', 'sparkles'], ['Rouge', 'pink-heart'], ['Augen', 'eye'], ['Lippen', 'kiss-mark'], ['Nägel', 'nail-polish']],
  lippen: [['Lipgloss', 'kiss-mark'], ['Lipliner', 'lipstick'], ['Lippenstift', 'lipstick'], ['Lippenpflege', 'lotion-bottle']],
  augen: [['Mascara', 'eye'], ['Lidschatten', 'artist-palette'], ['Eyeliner', 'eye'], ['Augenbrauen', 'eye']],
  kleidung: [['Oberteile', 't-shirt'], ['Hosen', 'jeans'], ['Kleider', 'dress'], ['Jacken', 'coat'], ['Schals & Mützen', 'scarf'], ['Bademode', 'bikini']],
  schuhe: [['Sneaker', 'running-shoe'], ['Stiefel', 'womans-boot'], ['Sandalen', 'womans-sandal'], ['Pumps', 'high-heeled-shoe']],
  pflege: [['Gesicht', 'lotion-bottle'], ['Körper', 'soap'], ['Haare', 'scissors'], ['Zähne', 'toothbrush']],
  schmuck: [['Ringe', 'ring'], ['Ketten', 'prayer-beads'], ['Ohrringe', 'gem-stone'], ['Uhren', 'watch']],
  getränke: [['Tee', 'teacup-without-handle'], ['Wasser mit Geschmack', 'cup-with-straw'], ['Kaffee', 'hot-beverage']],
};
UNTER_VORSCHLAEGE.makeup = UNTER_VORSCHLAEGE['make-up'];
const FUNKEN = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9L12 16.5l-1.9-4.6L5.5 10l4.6-1.9z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>';

const istObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/** Ein Filter über alle Listen: { art: 'marke' | 'tag' | 'laden', wert } – sonst null. */
function filterBereinigen(f) {
  if (!istObj(f) || !['marke', 'tag', 'laden'].includes(f.art)) return null;
  const wert = typeof f.wert === 'string' ? f.wert.trim().slice(0, 80) : '';
  return wert ? { art: f.art, wert } : null;
}
const gleich = (a, b) => String(a).toLocaleLowerCase('de') === String(b).toLocaleLowerCase('de');

let zustand = (() => {
  const z = lese(ANSICHT, null) || {};
  return {
    liste: typeof z.liste === 'string' ? z.liste : null,
    ding: typeof z.ding === 'string' ? z.ding : null,
    tag: typeof z.tag === 'string' ? z.tag : '',
    filter: filterBereinigen(z.filter),
    sort: istObj(z.sort) ? z.sort : {},
    suche: '',
    ordnen: false,
    neu: false,
    bearbeiten: false,
    aendern: false, // die offene Sache als Formular statt als Blatt
  };
})();
/** Wo man vorher war – „Zurück“ geht dorthin (nur im Speicher, nach dem Neuladen eine Ebene nach oben). */
let verlauf = [];
/** Was im Feld „Passt dazu“ gesucht wird. */
let passtSuche = '';
let timer = null;
let formBild = 'womans-clothes';
/**
 * Was gerade beim Scannen passiert – oben in „Sachen“, bis das Ergebnis da
 * ist (eine Meldung unten steht nur ein paar Sekunden, die KI braucht auf dem
 * iPhone oft länger): { text, laeuft, knopf, aktion } oder null.
 */
let scan = null;
const merken = () => schreibe(ANSICHT, { liste: zustand.liste, ding: zustand.ding, tag: zustand.tag, filter: zustand.filter, sort: zustand.sort });
const inv = () => app.stand.inventar || { listen: {}, dinge: {} };
const liste = (id) => (id && inv().listen[id]) || null;
const ding = (id) => (id && inv().dinge[id]) || null;
const listenName = (l) => (l ? String(l.name || '').trim() || 'Ohne Namen' : 'Ohne Liste');
/** Der Weg zu einer Liste: „Make-up › Lippen › Lipgloss“. */
const pfadName = (id) => { const p = listenPfad(inv(), id); return p.length ? p.map(listenName).join(' › ') : 'Ohne Liste'; };
/** Die Felder, die die Liste dieser Sache weglässt. */
const ausFuer = (d) => new Set(ausVon(inv(), d?.liste));
/** Jeden Namen einmal, groß/klein egal – der erste gewinnt. */
const einmal = (xs) => { const g = new Set(); return xs.filter((x) => { const k = String(x).toLocaleLowerCase('de'); if (g.has(k)) return false; g.add(k); return true; }); };
/** Was man selbst antippt, zeichnet neu – auch wenn der Fokus in einem Formular steht (nur ein Abgleich von außen lässt es stehen). */
let erzwingen = false;
const neuZeichnen = () => {
  erzwingen = true;
  try { app.amyNeuZeichnen?.(); } finally { erzwingen = false; }
};
const ort = () => ortVon(app.zugang);

/* --------------------------------------------------------------- Wege */

/** Wo man gerade ist. */
const stelle = () => ({ liste: zustand.liste, ding: zustand.ding, filter: zustand.filter });
const gleicheStelle = (a, b) => (a.liste || null) === (b.liste || null) && (a.ding || null) === (b.ding || null) && JSON.stringify(a.filter || null) === JSON.stringify(b.filter || null);
/** Gibt es noch, wohin es geht (auf einem anderen Gerät gelöscht)? */
const gueltig = (x) => (!x.ding || !!ding(x.ding)) && (!x.liste || x.liste === OHNE || !!liste(x.liste));

/** Eine Ebene nach oben: von der Sache in ihre Liste (oder zurück zum Filter), von einer Unterliste in die darüber. */
function oben() {
  if (zustand.ding) {
    if (zustand.filter) return { filter: zustand.filter };
    const d = ding(zustand.ding);
    return { liste: d && liste(d.liste) ? d.liste : OHNE };
  }
  if (zustand.filter) return {};
  const e = elternVon(inv(), liste(zustand.liste));
  return e ? { liste: e.id } : {};
}

/** Wohin „Zurück“ führt – nehmen: auch aus dem Verlauf streichen. */
function zielZurueck(nehmen = false) {
  for (let i = verlauf.length - 1; i >= 0; i -= 1) {
    const v = verlauf[i];
    if (gueltig(v) && !gleicheStelle(v, stelle())) {
      if (nehmen) verlauf = verlauf.slice(0, i);
      return v;
    }
  }
  if (nehmen) verlauf = [];
  return oben();
}

function stelleText(x) {
  if (x.ding) return dingName(ding(x.ding));
  if (x.filter) return x.filter.art === 'laden' ? `Erhältlich bei ${x.filter.wert}` : x.filter.wert;
  if (x.liste === OHNE) return 'Ohne Liste';
  if (x.liste) return listenName(liste(x.liste));
  return 'Alle Listen';
}

/** Der Knopf „Zurück“ – mit dem Namen dessen, wohin er führt (act nur, damit man ihn in den Tests unterscheidet). */
const zurueckHTML = (act = 'inv-zurueck') => `<button type="button" class="back" data-act="${act}">${ZURUECK}${esc(stelleText(zielZurueck()))}</button>`;

/** Hingehen, ohne sich den Weg zu merken. */
function setzen(ziel) {
  zustand = { ...zustand, liste: ziel.liste || null, ding: ziel.ding || null, filter: filterBereinigen(ziel.filter), aendern: !!ziel.aendern, tag: '', ordnen: false, bearbeiten: false, neu: false };
  passtSuche = '';
  merken();
  neuZeichnen();
  window.scrollTo(0, 0);
}

/** Merken, wo man ist – „Zurück“ kommt wieder hierher. */
const merkeStelle = () => { verlauf = [...verlauf, stelle()].slice(-40); };

/** Woandershin (Liste, Sache, Marke …): Getipptes speichern, eine leere neue Sache verschwindet. */
function gehen(ziel) {
  if (zustand.ding && ziel.ding !== zustand.ding) verlassen(); else inventarJetztSpeichern();
  if (!gleicheStelle(stelle(), ziel)) merkeStelle();
  setzen(ziel);
}

function zurueck() {
  // Das Ziel vorher: Verschwindet eine leere neue Sache, zeichnet die App neu (ohne sie) – danach sähe die Liste aus wie „schon da“
  const z = zielZurueck(true);
  if (zustand.ding) verlassen(); else inventarJetztSpeichern();
  setzen(gueltig(z) ? z : oben());
}

/** Wie viele Sachen es gibt (für den Schalter oben). */
export const inventarZahl = () => Object.keys(app.stand.inventar?.dinge || {}).length;

/* ------------------------------------------------------------------ Fotos */

const urls = new Map(); // pfad → Objekt-URL des Fotos
const laedt = new Set();
const vorschau = new Map(); // ding-id → Objekt-URL des Fotos, das gerade hochlädt
const letztes = new Map(); // ding-id → das zuletzt aufgenommene Foto als base64 (für die KI, ohne es neu zu holen)
const laeuft = new Map(); // ding-id → 'foto' | 'ki' | 'code' | 'netz' | 'suche' | 'bild'
// Der Schlüssel im Vorrat hängt nicht an der Adresse der Seite: Boxenstopp (/Boxenstopp/) und die Sachen-App
// (/Boxenstopp/sachen/) finden dieselben Einträge – /Boxenstopp/__sachen/…, wie bisher bei Boxenstopp
const fotoSchluessel = (pfad) => new URL(`../__sachen/${pfad}`, import.meta.url).href;

async function ausVorrat(pfad) {
  try {
    const r = await (await caches.open(FOTOS)).match(fotoSchluessel(pfad));
    return r ? await r.blob() : null;
  } catch { return null; }
}
/** Freigestellte Fotos sind PNG (durchsichtig), alle anderen JPEG. */
const fotoTyp = (pfad) => (/\.png$/.test(String(pfad)) ? 'image/png' : 'image/jpeg');
async function inVorrat(pfad, blob) {
  try { await (await caches.open(FOTOS)).put(fotoSchluessel(pfad), new Response(blob, { headers: { 'content-type': fotoTyp(pfad) } })); } catch { /* ohne Vorrat geht es auch */ }
}
async function ausDemVorratWeg(pfad) {
  try { await (await caches.open(FOTOS)).delete(fotoSchluessel(pfad)); } catch { /* egal */ }
  const u = urls.get(pfad);
  if (u) { URL.revokeObjectURL(u); urls.delete(pfad); }
}

/** Ein Foto holen: aus dem Vorrat des Geräts, sonst mit dem Schlüssel aus dem Daten-Repo. */
async function fotoLaden(pfad) {
  if (urls.has(pfad) || laedt.has(pfad) || !FOTO_PFAD.test(String(pfad))) return;
  laedt.add(pfad);
  try {
    let blob = await ausVorrat(pfad);
    if (!blob && app.zugang) {
      const roh = await dateiHolen(pfad, { token: app.zugang.token, ort: ort() });
      if (roh) { blob = new window.Blob([roh], { type: fotoTyp(pfad) }); inVorrat(pfad, blob); }
    }
    if (blob) { urls.set(pfad, URL.createObjectURL(blob)); fotosEinsetzen(); }
  } finally {
    laedt.delete(pfad);
  }
}

/** Fotos, die jetzt da sind, in die Seite – die fehlenden holen. */
function fotosEinsetzen(wurzel = document) {
  for (const img of wurzel.querySelectorAll('img[data-inv-foto]')) {
    const u = urls.get(img.dataset.invFoto);
    if (!u) { fotoLaden(img.dataset.invFoto); continue; }
    if (img.getAttribute('src') !== u) img.src = u;
    img.closest('.inv-bild')?.classList.add('hat-foto');
  }
}

/** Fürs Dashboard (ansicht-gaeste.js): die Fotos der Sachen eurer Liste auch dort einsetzen. */
export const sachenFotosEinsetzen = (wurzel) => fotosEinsetzen(wurzel);

/** Das Foto einer Sache als base64 (für die KI) – das eben aufgenommene oder das gespeicherte. */
async function fotoB64(d) {
  if (letztes.has(d.id)) return letztes.get(d.id);
  const pfad = d.foto?.pfad;
  if (!pfad) return '';
  await fotoLaden(pfad);
  const u = urls.get(pfad);
  if (!u) return '';
  const blob = await (await fetch(u)).blob();
  const f = await fotoVorbereiten(blob, KANTE);
  URL.revokeObjectURL(f.url);
  return f.b64;
}

/* -------------------------------------------- Wegräumen, was keiner braucht */

function wegMerken(foto) {
  if (!foto?.pfad) return;
  const w = (lese(WEG, []) || []).filter((x) => x?.pfad !== foto.pfad);
  w.push({ pfad: foto.pfad, sha: foto.sha || '', at: Date.now() });
  schreibe(WEG, w.slice(-200));
}
let raeumtAuf = false;
let aufraeumTimer = null;
const aufraeumenBald = () => { clearTimeout(aufraeumTimer); aufraeumTimer = setTimeout(aufraeumen, RUECKGAENGIG); };

/** Fotos aus WEG löschen, die keine Sache mehr braucht – erst, wenn die Zeit für „Rückgängig“ um ist. */
async function aufraeumen() {
  if (raeumtAuf || !app.zugang || !app.listeDa) return;
  const w = lese(WEG, []) || [];
  if (!w.length) return;
  raeumtAuf = true;
  try {
    const gebraucht = new Set(Object.values(inv().dinge).map((d) => d.foto?.pfad).filter(Boolean));
    const bleibt = [];
    for (const x of w) {
      if (!x?.pfad || gebraucht.has(x.pfad)) continue; // wieder da (Rückgängig) – vergessen
      if (Date.now() - Number(x.at || 0) < RUECKGAENGIG - 1000) { bleibt.push(x); continue; }
      const ok = await dateiLoeschen(x.pfad, x.sha, { token: app.zugang.token, ort: ort(), nachricht: `${app.name()}: altes Foto der Sachen weg` });
      if (ok) await ausDemVorratWeg(x.pfad); else bleibt.push(x);
    }
    schreibe(WEG, bleibt);
    if (bleibt.length) aufraeumenBald();
  } finally {
    raeumtAuf = false;
  }
}

/* --------------------------------------------------------------- Zeichnen */

const tagPille = (t, extra = '') => `<span class="amy-tag tf${tagFarbe(t)}${extra}">${esc(t)}</span>`;
const wann = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const uhr = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  if (d.toDateString() === new Date().toDateString()) return `heute ${uhr}`;
  return d.toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric', year: '2-digit' });
};
const standText = (d) => (d ? `Gespeichert · ${wann(d.geaendert)}${d.by && d.by !== app.name() ? ` · zuletzt von ${d.by}` : ''}` : '');

/** Foto der Sache – oder das Bildchen ihrer Liste. */
function bildHTML(d, gross = false) {
  const pfad = d.foto?.pfad || '';
  const src = vorschau.get(d.id) || (pfad && urls.get(pfad)) || '';
  const foto = src || pfad ? `<img class="inv-foto-img"${pfad && !vorschau.has(d.id) ? ` data-inv-foto="${esc(pfad)}"` : ''}${src ? ` src="${esc(src)}"` : ''} alt="">` : '';
  // Freigestellt (PNG ohne Hintergrund, freistellen.js): ganz zeigen, auf der Farbe der App
  return `<span class="inv-bild${gross ? ' gross' : ''}${src ? ' hat-foto' : ''}${/\.png$/.test(pfad) && !vorschau.has(d.id) ? ' frei' : ''}"><img class="inv-ersatz" src="${bildPfad(liste(d.liste)?.bild || 'package')}" alt="" aria-hidden="true">${foto}</span>`;
}

const pfeileHTML = (art, id, i, n) => `<span class="inv-pfeile"><button type="button" class="inv-pfeil" data-inv-hoch="${art}:${esc(id)}" aria-label="Nach oben"${i === 0 ? ' disabled' : ''}>↑</button><button type="button" class="inv-pfeil" data-inv-runter="${art}:${esc(id)}" aria-label="Nach unten"${i === n - 1 ? ' disabled' : ''}>↓</button></span>`;

/** Die Sterne einer Sache – auf der Karte klein: „★ 8/10“. */
const sterneKurz = (d) => { const w = wertungBereinigen(d.wertung); return w ? `<span class="inv-sterne-k" aria-label="${w} von ${WERTUNG_MAX} Sternen">★ ${w}/${WERTUNG_MAX}</span>` : ''; };

/** Im Formular: WERTUNG_MAX Sterne zum Antippen; derselbe noch einmal nimmt die Bewertung weg. */
function sterneHTML(d) {
  const w = wertungBereinigen(d.wertung);
  return `<div class="inv-sterne" role="group" aria-label="Bewertung">${Array.from({ length: WERTUNG_MAX }, (_, i) => `<button type="button" class="inv-stern${i < w ? ' an' : ''}" data-inv-wertung="${i + 1}" aria-pressed="${i + 1 === w}" aria-label="${i + 1} von ${WERTUNG_MAX} Sternen">★</button>`).join('')}</div><small class="inv-sterne-t">${w ? `${w} von ${WERTUNG_MAX} Sternen` : 'Noch nicht bewertet'}</small>`;
}

function dingKarte(d, { extra = '', mitListe = false } = {}) {
  const unter = [d.name.trim() && d.marke.trim() ? d.marke : '', mitListe ? pfadName(d.liste) : ''].filter(Boolean);
  return `<li class="inv-ding-z"><button type="button" class="inv-ding-k" data-inv-ding="${esc(d.id)}">${bildHTML(d)}<span class="inv-ding-t"><b>${esc(dingName(d))}</b>${unter.length || sterneKurz(d) ? `<small>${[sterneKurz(d), esc(unter.join(' · '))].filter(Boolean).join(' · ')}</small>` : ''}${(d.tags || []).length ? `<span class="inv-ding-tags">${d.tags.slice(0, 3).map((t) => tagPille(t, ' klein')).join('')}</span>` : ''}</span></button>${extra}</li>`;
}

/** Wie tief es unter einer Liste noch hinuntergeht (0: keine Unterlisten). */
const hoeheVon = (id) => Math.max(0, ...nachfahren(inv(), id).map((x) => tiefeVon(inv(), x) - tiefeVon(inv(), id)));
/** Darf l (null: eine neue Liste) unter eltern? Nicht in sich selbst oder eine darunter, nicht tiefer als MAX_TIEFE. */
const elternErlaubt = (l, eltern) => !eltern || (!!liste(eltern) && (!l || (eltern !== l.id && !nachfahren(inv(), l.id).includes(eltern))) && tiefeVon(inv(), eltern) + 1 + (l ? hoeheVon(l.id) : 0) < MAX_TIEFE);

/** „Gehört zu“: ganz oben oder in eine andere Liste – nicht in sich selbst oder eine darunter, nicht tiefer als MAX_TIEFE. */
function elternWahlHTML(l, eltern) {
  const sperre = l ? new Set([l.id, ...nachfahren(inv(), l.id)]) : new Set();
  const hoehe = l ? hoeheVon(l.id) : 0;
  // Die Liste, in der sie jetzt steckt, steht immer zur Wahl – sonst verschöbe ein bloßes Umbenennen sie nach oben
  const moeglich = listenBaum(inv()).filter(({ l: x, tiefe }) => (!sperre.has(x.id) && tiefe + 1 + hoehe < MAX_TIEFE) || x.id === eltern);
  if (!moeglich.length) return '';
  return `<label class="inv-feld"><span>${FELD_IC.liste}Gehört zu</span><select id="inv-liste-eltern"><option value="">Ganz oben (eigene Liste)</option>${moeglich.map(({ l: x }) => `<option value="${esc(x.id)}"${x.id === eltern ? ' selected' : ''}>${esc(pfadName(x.id))}</option>`).join('')}</select></label>`;
}

function listeFormHTML(l) {
  const eltern = l ? elternVon(inv(), l)?.id || '' : (liste(zustand.liste) ? zustand.liste : '');
  return `<form class="inv-form" id="inv-liste-form" data-id="${l ? esc(l.id) : ''}">
<label class="inv-feld"><span>Name der ${l || !eltern ? 'Liste' : 'Unterliste'}</span><input id="inv-liste-name" type="text" maxlength="${MAX_NAME}" value="${esc(l?.name || '')}" placeholder="${eltern && !l ? 'z. B. Lipgloss, Lipliner, Lippenstift' : 'z. B. Kleidung, Make-up, Schmuck'}" autocomplete="off"></label>
${elternWahlHTML(l, eltern)}
<div class="inv-bilder" role="radiogroup" aria-label="Bildchen der Liste">${INVENTAR_BILDER.map((b) => `<button type="button" class="inv-bild-wahl" role="radio" data-inv-bild="${b}" aria-checked="${b === formBild}"><img src="${bildPfad(b)}" alt="" width="30" height="30"></button>`).join('')}</div>
<div class="inv-form-knoepfe"><button type="submit" class="amy-btn">${l ? 'Speichern' : 'Anlegen'}</button><button type="button" class="btn btn-quiet" data-act="inv-form-zu">Abbrechen</button>${l ? '<button type="button" class="btn btn-quiet inv-weg" data-act="inv-liste-weg">Liste löschen</button>' : ''}</div>
</form>`;
}

const vorschlaegeHTML = (welche, eltern = '') => welche.map(([n, b]) => `<button type="button" class="amy-chip" data-inv-vorschlag="${esc(n)}" data-bild="${b}"${eltern ? ` data-eltern="${esc(eltern)}"` : ''}><img src="${bildPfad(b)}" alt="" width="18" height="18">${esc(n)}</button>`).join('');

/** Eine Liste zum Antippen – mit allem, was darin steckt. */
function listeZeile(l, i, n) {
  const sachen = dingeUnter(inv(), l.id).length;
  const unter = unterlisten(inv(), l.id).length;
  const zahl = [sachen === 1 ? '1 Sache' : `${sachen} Sachen`, unter ? (unter === 1 ? '1 Unterliste' : `${unter} Unterlisten`) : ''].filter(Boolean).join(' · ');
  return `<li class="inv-liste-z"><button type="button" class="inv-liste-k" data-inv-liste="${esc(l.id)}"><img src="${bildPfad(l.bild)}" alt="" width="40" height="40"><b>${esc(listenName(l))}</b><small>${zahl}</small></button>${zustand.ordnen ? pfeileHTML('liste', l.id, i, n) : ''}</li>`;
}

function listenHTML() {
  const ls = unterlisten(inv(), null);
  const ohne = dingeIn(inv(), null);
  if (!ls.length && !ohne.length) {
    return `<div class="amy-leer inv-leer"><img src="${bildPfad('womans-clothes')}" alt="" width="44" height="44"><p><b>Noch keine Listen.</b></p><p>Leg Listen für deine Sachen an – Kleidung, Make-up, was du willst –, mit Fotos, Notizen und dem Strichcode. Zum Anfangen antippen:</p><div class="inv-vorschlaege">${vorschlaegeHTML(LISTEN_VORSCHLAEGE)}</div></div>`;
  }
  const zeilen = ls.map((l, i) => listeZeile(l, i, ls.length));
  if (ohne.length) zeilen.push(`<li class="inv-liste-z"><button type="button" class="inv-liste-k" data-inv-liste=""><img src="${bildPfad('package')}" alt="" width="40" height="40"><b>Ohne Liste</b><small>${ohne.length === 1 ? '1 Sache' : `${ohne.length} Sachen`}</small></button></li>`);
  const fehlend = LISTEN_VORSCHLAEGE.filter(([n]) => !ls.some((l) => gleich(String(l.name).trim(), n)));
  return `<ul class="inv-listen">${zeilen.join('')}</ul>
${ls.length > 1 ? `<button type="button" class="linkbtn inv-ordnen" data-act="inv-ordnen" aria-pressed="${zustand.ordnen}">${zustand.ordnen ? 'Fertig' : 'Reihenfolge ändern'}</button>` : ''}
${fehlend.length && listenVon(inv()).length < MAX_LISTEN ? `<div class="inv-vorschlaege mehr"><span class="fine">Noch eine Liste:</span>${vorschlaegeHTML(fehlend)}</div>` : ''}`;
}

function trefferHTML(q) {
  const t = suchen(inv(), q);
  return t.length ? `<p class="fine inv-zahl">${t.length === 1 ? '1 Sache' : `${t.length} Sachen`}</p><ul class="inv-dinge">${t.map((d) => dingKarte(d, { mitListe: true })).join('')}</ul>` : '<p class="nb-nichts">Nichts gefunden.</p>';
}

function hinweisHTML() {
  // Seit Sachen v27 auch, dass Tobi sieht, wann die Sachen-App offen ist (sachen/lebenszeichen.js), seit v29, was
  // darin passiert – nur nach „Okay“ (sachen/tun.js, unten auf der Seite „Was Tobi sieht“)
  const uebersicht = 'in seiner Übersicht, wann die Sachen-App offen ist – und, wenn du dort „Okay“ gesagt hast, was du darin öffnest und änderst (unten unter „Was Tobi sieht“)';
  const wem = istEigen() ? `Die Fotos liegen in deinem Daten-Repo bei GitHub, wie deine Liste. Tobi sieht deine Sachen in seinem Dashboard – nur zum Ansehen – und ${uebersicht}.` : `Deine Sachen liegen in einer eigenen Datei im Daten-Repo bei GitHub (sachen.json), die Fotos daneben – Tobi sieht sie auch, in dieser App und in seinem Dashboard, und ${uebersicht}.`;
  const netz = `Zur Nummer schlägt die App Name, Marke und Bild in Open Beauty Facts und den verwandten offenen Datenbanken nach${anbieterVon(ladeKi()) === 'anthropic' ? ' – kennen die sie nicht, sucht Claude im Internet' : ''}.`;
  return `<p class="fine inv-fein">${wem} Zum Scannen öffnet die App die Kamera – mit Taschenlampe, wo das Handy sie hergibt. Den Strichcode liest ${'BarcodeDetector' in window ? 'dein Handy selbst' : ladeKi() ? 'die KI vom Bild' : 'die KI vom Bild, wenn ein KI-Schlüssel eingetragen ist – sonst tippst du die Ziffern ab'}. ${netz}</p>`;
}

function uebersichtHTML() {
  const da = app.listeDa;
  const voll = Object.keys(inv().dinge).length >= MAX_DINGE;
  return `<div class="inv-werkzeug">
<button type="button" class="amy-btn" data-act="inv-liste-neu"${da && listenVon(inv()).length < MAX_LISTEN ? '' : ' disabled'}>${PLUS}Neue Liste</button>
<button type="button" class="amy-btn" data-act="inv-scannen" data-zweck="finden"${da ? '' : ' disabled'}>${STRICHCODE}Hab ich das schon?</button>
</div>
${zustand.neu ? listeFormHTML(null) : ''}
<label class="inv-suche-feld"><span class="vh">In deinen Sachen suchen</span><input type="search" id="inv-suche" value="${esc(zustand.suche)}" placeholder="Suchen – Name, Marke, Tag, Nummer" autocomplete="off" enterkeyhint="search"></label>
<div id="inv-inhalt">${zustand.suche.trim() ? trefferHTML(zustand.suche) : listenHTML()}</div>
${voll ? `<p class="fine">Höchstens ${MAX_DINGE} Sachen – für neue erst alte löschen.</p>` : ''}${hinweisHTML()}`;
}

function nachTagsHTML(xs) {
  const abschnitt = (titel, n, inhalt) => `<section class="inv-abschnitt"><h3>${titel}<span class="n">${n}</span></h3><ul class="inv-dinge">${inhalt.map((d) => dingKarte(d)).join('')}</ul></section>`;
  const ohne = xs.filter((d) => !(d.tags || []).length);
  return tagsVon(xs).map(([t, n]) => abschnitt(tagPille(t), n, mitTag(xs, t))).join('') + (ohne.length ? abschnitt('<span class="amy-tag ohne">ohne Tag</span>', ohne.length, ohne) : '');
}

function listeHTML(l) {
  const schluessel = l ? l.id : OHNE;
  const alle = dingeIn(inv(), l ? l.id : null);
  const unter = l ? unterlisten(inv(), l.id) : [];
  const weg = l ? listenPfad(inv(), l.id).slice(0, -1) : [];
  const tiefer = !!l && tiefeVon(inv(), l.id) < MAX_TIEFE - 1 && listenVon(inv()).length < MAX_LISTEN;
  const vorschlag = l ? (UNTER_VORSCHLAEGE[String(l.name || '').trim().toLocaleLowerCase('de')] || []).filter(([n]) => !unter.some((u) => gleich(String(u.name).trim(), n))) : [];
  const sort = SORTEN.some(([k]) => k === zustand.sort[schluessel]) ? zustand.sort[schluessel] : 'eigen';
  const tags = tagsVon(alle);
  const tag = tags.some(([t]) => gleich(t, zustand.tag)) ? zustand.tag : '';
  const zeigen = sortiert(mitTag(alle, tag), sort);
  const ordnen = zustand.ordnen && sort === 'eigen' && !tag;
  const ordnenKnopf = (alle.length > 1 && sort === 'eigen' && !tag) || unter.length > 1;
  const ki = ladeKi();
  const voll = Object.keys(inv().dinge).length >= MAX_DINGE;
  let inhalt;
  if (!alle.length && unter.length) inhalt = '';
  else if (!alle.length) inhalt = `<div class="amy-leer inv-leer"><p><b>Noch nichts in dieser Liste.</b></p><p>„Scannen“ liest den Strichcode und schlägt die Sache nach – mit Bild, wenn es eins gibt. „Mit Foto“ fotografiert sie${ki ? ' – die KI trägt Name, Marke und Tags gleich ein' : ''}. Oder „Neue Sache“ und von Hand.</p></div>`;
  else if (!zeigen.length) inhalt = '<p class="nb-nichts">Nichts mit diesem Tag.</p>';
  else if (sort === 'tags') inhalt = nachTagsHTML(zeigen);
  else inhalt = `<ul class="inv-dinge">${zeigen.map((d, i) => dingKarte(d, { extra: ordnen ? pfeileHTML('ding', d.id, i, zeigen.length) : '' })).join('')}</ul>`;
  return `${zurueckHTML('inv-zu')}
${weg.length ? `<p class="inv-weg-oben">${weg.map((x) => `<button type="button" class="linkbtn" data-inv-liste="${esc(x.id)}">${esc(listenName(x))}</button>`).join('<span aria-hidden="true">›</span>')}</p>` : ''}
<header class="inv-kopf"><img src="${bildPfad(l?.bild || 'package')}" alt="" width="44" height="44"><h2 id="inv-titel">${esc(listenName(l))}</h2>${l ? '<button type="button" class="linkbtn" data-act="inv-liste-bearbeiten">Bearbeiten</button>' : ''}</header>
${zustand.bearbeiten && l ? listeFormHTML(l) : ''}
${l ? `<div class="inv-werkzeug"><button type="button" class="amy-btn" data-act="inv-ding-neu"${voll ? ' disabled' : ''}>${PLUS}Neue Sache</button><button type="button" class="amy-btn" data-act="inv-scannen" data-zweck="neu"${voll ? ' disabled' : ''}>${STRICHCODE}Scannen</button><label class="amy-btn inv-datei-btn${voll ? ' aus' : ''}" for="inv-neu-foto">${KAMERA}Mit Foto</label><input class="vh" id="inv-neu-foto" type="file" accept="image/*"${voll ? ' disabled' : ''}>${tiefer ? `<button type="button" class="amy-btn inv-unter-btn" data-act="inv-liste-neu">${FELD_IC.liste}Unterliste</button>` : ''}</div>` : ''}
${zustand.neu && l ? listeFormHTML(null) : ''}
${unter.length ? `<ul class="inv-listen unter" aria-label="Unterlisten">${unter.map((u, i) => listeZeile(u, i, unter.length)).join('')}</ul>` : ''}
${tiefer && vorschlag.length ? `<div class="inv-vorschlaege mehr"><span class="fine">${unter.length ? 'Noch eine Unterliste:' : 'Unterlisten zum Antippen:'}</span>${vorschlaegeHTML(vorschlag, l.id)}</div>` : ''}
${alle.length > 1 || ordnenKnopf ? `<div class="inv-leiste">${alle.length > 1 ? `<label class="inv-sort"><span>Sortieren</span><select id="inv-sort">${SORTEN.map(([k, n]) => `<option value="${k}"${k === sort ? ' selected' : ''}>${n}</option>`).join('')}</select></label>` : ''}${ordnenKnopf ? `<button type="button" class="linkbtn inv-ordnen" data-act="inv-ordnen" aria-pressed="${zustand.ordnen}">${zustand.ordnen ? 'Fertig' : 'Reihenfolge ändern'}</button>` : ''}</div>` : ''}
${tags.length ? `<div class="amy-filter" role="group" aria-label="Nach Tags filtern"><button type="button" class="amy-chip" data-inv-tag="" aria-pressed="${!tag}">Alle</button>${tags.map(([t, n]) => `<button type="button" class="amy-chip tf${tagFarbe(t)}" data-inv-tag="${esc(t)}" aria-pressed="${gleich(t, tag)}">${esc(t)}<span class="n">${n}</span></button>`).join('')}</div>` : ''}
${inhalt}`;
}

/** Alles einer Marke, eines Tags oder eines Ladens – über alle Listen. */
function filterHTML(f) {
  const alle = Object.values(inv().dinge);
  const xs = f.art === 'marke' ? mitMarke(alle, f.wert) : f.art === 'laden' ? mitLaden(alle, f.wert) : sortiert(mitTag(alle, f.wert), 'name');
  const was = { marke: ['marke', 'Marke'], tag: ['tags', 'Tag'], laden: ['laeden', 'Erhältlich bei'] }[f.art];
  return `${zurueckHTML()}
<header class="inv-kopf inv-filter-kopf"><span class="inv-filter-ic">${FELD_IC[was[0]]}</span><div class="inv-filter-t"><small>${was[1]}</small><h2 id="inv-titel">${f.art === 'tag' ? tagPille(f.wert) : esc(f.wert)}</h2></div></header>
<p class="fine inv-zahl">${xs.length === 1 ? '1 Sache' : `${xs.length} Sachen`} in deinen Listen</p>
${xs.length ? `<ul class="inv-dinge">${xs.map((d) => dingKarte(d, { mitListe: true })).join('')}</ul>` : '<p class="nb-nichts">Nichts mehr da.</p>'}`;
}

/* ------------------------------------------------- Eine Sache als Blatt */

const filterKnopf = (art, wert, klasse = '') => `<button type="button" class="inv-chip ${klasse}" data-inv-filter="${art}" data-wert="${esc(wert)}">${esc(wert)}</button>`;

/** Verbrauch: − Zahl + („wenn ich den Lipgloss einmal benutzt habe, drücke ich einmal rauf“). */
function verbrauchHTML(d) {
  const n = verbrauchBereinigen(d.verbrauch);
  return `<span class="inv-zaehler" role="group" aria-label="Verbrauch"><button type="button" class="inv-zaehler-k" data-act="inv-verbrauch" data-schritt="-1" aria-label="Einmal weniger"${n ? '' : ' disabled'}>−</button><b class="inv-zaehler-n">${n}</b><button type="button" class="inv-zaehler-k" data-act="inv-verbrauch" data-schritt="1" aria-label="Einmal benutzt">+</button></span><small class="inv-zaehler-t" role="status">${n === 1 ? 'einmal benutzt' : n ? `${n}-mal benutzt` : 'noch nicht gezählt'}</small>`;
}

/** Die Liste als Weg zum Antippen: Make-up › Lippen › Lipgloss. */
function pfadHTML(d) {
  const p = listenPfad(inv(), d.liste);
  if (!p.length) return '<span class="inv-wert">Ohne Liste</span>';
  return `<span class="inv-pfad">${p.map((l) => `<button type="button" class="inv-chip pfad" data-inv-liste="${esc(l.id)}"><img src="${bildPfad(l.bild)}" alt="" width="18" height="18">${esc(listenName(l))}</button>`).join('<span class="inv-pfad-pfeil" aria-hidden="true">›</span>')}</span>`;
}

const eigHTML = (feld, titel, inhalt) => `<div class="inv-eig" data-feld="${feld}"><dt>${FELD_IC[feld]}<span>${titel}</span></dt><dd>${inhalt}</dd></div>`;

function dingAnsichtHTML(d) {
  const aus = ausFuer(d);
  const passend = passendeZu(inv(), d.id);
  const z = [];
  if (d.marke.trim()) z.push(eigHTML('marke', 'Marke', filterKnopf('marke', d.marke.trim(), 'marke')));
  if (!aus.has('farbe') && d.farbe.trim()) z.push(eigHTML('farbe', 'Farbe', `<span class="inv-wert">${esc(d.farbe)}</span>`));
  z.push(eigHTML('liste', 'Liste', pfadHTML(d)));
  if (!aus.has('wertung')) z.push(eigHTML('wertung', 'Bewertung', `<div id="inv-wertung">${sterneHTML(d)}</div>`));
  if (d.tags.length) z.push(eigHTML('tags', 'Tags', d.tags.map((t) => `<button type="button" class="amy-tag tf${tagFarbe(t)} inv-tag-k" data-inv-filter="tag" data-wert="${esc(t)}">${esc(t)}</button>`).join('')));
  if (!aus.has('verbrauch')) z.push(eigHTML('verbrauch', 'Verbrauch', `<div id="inv-verbrauch">${verbrauchHTML(d)}</div>`));
  if (!aus.has('passt') && passend.length) z.push(eigHTML('passt', 'Passt dazu', passend.map((x) => `<button type="button" class="inv-chip passt" data-inv-ding="${esc(x.id)}">${bildHTML(x)}<span>${esc(dingName(x))}</span></button>`).join('')));
  if (!aus.has('laeden') && d.laeden.length) z.push(eigHTML('laeden', 'Erhältlich bei', d.laeden.map((x) => filterKnopf('laden', x, 'laden')).join('')));
  if (!aus.has('preis') && String(d.preis || '').trim()) z.push(eigHTML('preis', 'Preis', `<span class="inv-wert inv-preis-t">${esc(d.preis)}</span>`));
  if (d.code) z.push(eigHTML('code', 'Strichcode', `<span class="inv-wert inv-code-t">${esc(d.code)}</span>`));
  return `<div class="inv-ding inv-blatt" id="inv-blatt" data-id="${esc(d.id)}">
${zurueckHTML('inv-ding-zu')}
<div class="inv-blatt-oben"><div class="inv-foto-teil" id="inv-foto-teil">${fotoTeilHTML(d, true)}</div>
<div class="inv-blatt-text"><h2 class="inv-blatt-name" id="inv-titel">${esc(dingName(d))}</h2><dl class="inv-eigenschaften">${z.join('')}</dl></div></div>
${d.notiz.trim() ? `<section class="inv-notiz-teil" aria-label="Notizen"><h3>${FELD_IC.notiz}Notizen</h3><p class="inv-notiz-t">${esc(d.notiz.trim())}</p></section>` : ''}
<div class="inv-blatt-fuss"><button type="button" class="amy-btn" data-act="inv-aendern">${STIFT}Bearbeiten</button><span class="nb-stand" id="inv-stand" role="status">${esc(standText(d))}</span></div>
</div>`;
}

/* --------------------------------------------- Eine Sache als Formular */

/** Das × an einem Feld: in dieser Liste ausblenden (nur in einer Liste). */
const feldX = (feld, d) => (liste(d.liste) ? `<button type="button" class="inv-feld-x" data-inv-feld-aus="${feld}" aria-label="${FELD_NAME[feld]} in „${esc(listenName(liste(d.liste)))}“ ausblenden" title="In dieser Liste ausblenden">×</button>` : '');
const feldKopf = (feld, titel, d) => `<span class="inv-feld-kopf">${FELD_IC[feld]}${titel}${FELD_NAME[feld] ? feldX(feld, d) : ''}</span>`;

/** Was dazu passt: die verbundenen Sachen (antippen öffnet, × löst) und eine Suche nach weiteren. */
function passtHTML(d) {
  const da = passendeZu(inv(), d.id);
  return `<div class="inv-chips">${da.map((x) => `<span class="inv-chip passt mit-x"><button type="button" class="inv-chip-k" data-inv-ding="${esc(x.id)}">${bildHTML(x)}<span>${esc(dingName(x))}</span></button><button type="button" class="inv-chip-x" data-inv-passt-weg="${esc(x.id)}" aria-label="„${esc(dingName(x))}“ lösen">×</button></span>`).join('')}</div>
${da.length < MAX_PASST ? `<input class="inv-passt-feld" id="inv-passt-text" type="search" value="${esc(passtSuche)}" placeholder="${da.length ? 'Noch etwas verbinden – suchen' : 'Andere Sache suchen, z. B. Lipliner'}" autocomplete="off" enterkeyhint="search" aria-label="Sache suchen, die dazu passt"><div id="inv-passt-treffer">${passtTrefferHTML(d)}</div>` : ''}`;
}

function passtTrefferHTML(d) {
  const q = passtSuche.trim();
  if (!q) return '';
  const da = new Set(passendeZu(inv(), d.id).map((x) => x.id));
  const t = suchen(inv(), q).filter((x) => x.id !== d.id && !da.has(x.id)).slice(0, 6);
  if (!t.length) return '<p class="fine inv-passt-nichts">Nichts gefunden – erst eintragen, dann verbinden.</p>';
  return `<ul class="inv-passt-treffer">${t.map((x) => `<li><button type="button" class="inv-passt-k" data-inv-passt-dazu="${esc(x.id)}">${bildHTML(x)}<span><b>${esc(dingName(x))}</b><small>${esc([x.name.trim() && x.marke.trim() ? x.marke : '', pfadName(x.liste)].filter(Boolean).join(' · '))}</small></span><span class="inv-passt-plus" aria-hidden="true">+</span></button></li>`).join('')}</ul>`;
}

/** Wo es das gibt: wie Tags, mit Läden zum Antippen. */
function laedenHTML(d) {
  const da = d.laeden || [];
  const bekannt = laedenVon(Object.values(inv().dinge)).map(([t]) => t);
  const vorschlaege = einmal([...bekannt, ...LADEN_VORSCHLAEGE]).filter((t) => !da.some((x) => gleich(x, t))).slice(0, 8);
  return `<div class="nb-tags inv-chips" role="group" aria-label="Erhältlich bei">${da.map((t, i) => `<span class="inv-chip laden mit-x"><span>${esc(t)}</span><button type="button" class="inv-chip-x" data-inv-laden-weg="${i}" aria-label="„${esc(t)}“ entfernen">×</button></span>`).join('')}${da.length < MAX_LAEDEN ? `<input class="nb-tag-feld" id="inv-laden-text" type="text" maxlength="${MAX_LADEN}" placeholder="${da.length ? 'Laden dazu' : 'z. B. Rossmann'}" enterkeyhint="done" autocomplete="off" aria-label="Laden dazu">` : ''}</div>
${da.length < MAX_LAEDEN && vorschlaege.length ? `<div class="nb-tag-vorschlaege">${vorschlaege.map((t) => `<button type="button" class="inv-chip laden vorschlag" data-inv-laden-dazu="${esc(t)}">+ ${esc(t)}</button>`).join('')}</div>` : ''}`;
}

/** Was in dieser Liste ausgeblendet ist – antippen holt es zurück. */
function ausgeblendetHTML(d) {
  const l = liste(d.liste);
  const aus = ausFuer(d);
  if (!l || !aus.size) return '';
  return `<div class="inv-ausgeblendet"><span class="fine">In „${esc(listenName(l))}“ ausgeblendet:</span>${[...aus].map((k) => `<button type="button" class="amy-chip" data-inv-feld-an="${k}">${FELD_IC[k]}+ ${FELD_NAME[k]}</button>`).join('')}</div>`;
}

function tagsHTML(d) {
  const da = d.tags || [];
  const bekannt = tagsVon(Object.values(inv().dinge)).map(([t]) => t);
  const vorschlaege = [...new Set([...bekannt, ...TAG_VORSCHLAEGE])].filter((t) => !da.some((x) => gleich(x, t))).slice(0, 6);
  return `<div class="nb-tags" role="group" aria-label="Tags dieser Sache">${da.map((t, i) => `<span class="amy-tag tf${tagFarbe(t)} mit-x">${esc(t)}<button type="button" data-inv-tag-weg="${i}" aria-label="Tag „${esc(t)}“ entfernen">×</button></span>`).join('')}${da.length < MAX_TAGS ? `<input class="nb-tag-feld" id="inv-tag-text" type="text" maxlength="24" placeholder="${da.length ? 'Tag dazu' : 'Tags, z. B. Sommer'}" enterkeyhint="done" autocomplete="off" aria-label="Tag dazu">` : ''}</div>
${da.length < MAX_TAGS && vorschlaege.length ? `<div class="nb-tag-vorschlaege">${vorschlaege.map((t) => `<button type="button" class="amy-tag tf${tagFarbe(t)} vorschlag" data-inv-tag-dazu="${esc(t)}">+ ${esc(t)}</button>`).join('')}</div>` : ''}`;
}

function fotoTeilHTML(d, blatt = false) {
  const lauf = laeuft.get(d.id);
  const hat = !!(d.foto || vorschau.has(d.id));
  const text = { foto: 'Foto wird gespeichert …', frei: 'Nimmt den Hintergrund weg …', ki: 'Die KI schaut es sich an …', code: 'Liest den Strichcode …', netz: 'Schlägt im Netz nach …', suche: 'Claude sucht im Internet …', bild: 'Holt das Bild vom Shop …', preis: 'Sucht den Preis …' }[lauf] || '';
  // Mit Foto: antippen zeigt es ganz und groß, zum Hineinzoomen (bildzoom.js)
  const gross = hat ? `<button type="button" class="inv-zoom-k" data-act="inv-zoom" aria-label="Foto groß ansehen und zoomen">${bildHTML(d, true)}<span class="inv-zoom-ic" aria-hidden="true">${LUPE}</span></button>` : bildHTML(d, true);
  if (blatt) return `<div class="inv-gross">${gross}${text ? `<span class="inv-lauf" role="status">${text}</span>` : ''}</div>${d.quelle ? `<p class="fine inv-quelle">Gefunden bei <a href="${esc(d.quelle.url)}" target="_blank" rel="noopener">${esc(d.quelle.name)}</a></p>` : ''}`;
  return `<div class="inv-gross">${gross}${text ? `<span class="inv-lauf" role="status">${text}</span>` : ''}</div>
<div class="inv-foto-knoepfe"><label class="amy-btn inv-datei-btn" for="inv-foto-datei">${KAMERA}${hat ? 'Anderes Foto' : 'Foto'}</label><input class="vh" id="inv-foto-datei" type="file" accept="image/*"${lauf === 'foto' || lauf === 'frei' ? ' disabled' : ''}>${d.foto && ladeKi() ? `<button type="button" class="btn btn-quiet" data-act="inv-ki"${lauf ? ' disabled' : ''}>${FUNKEN}Mit KI ausfüllen</button>` : ''}${d.foto && fotoTyp(d.foto.pfad) === 'image/jpeg' ? `<button type="button" class="btn btn-quiet" data-act="inv-freistellen"${lauf ? ' disabled' : ''}>${FREI}Hintergrund weg</button>` : ''}${d.foto ? `<button type="button" class="btn btn-quiet" data-act="inv-foto-weg"${lauf ? ' disabled' : ''}>Foto weg</button>` : ''}</div>
${d.quelle ? `<p class="fine inv-quelle">Gefunden bei <a href="${esc(d.quelle.url)}" target="_blank" rel="noopener">${esc(d.quelle.name)}</a></p>` : ''}`;
}

/** Eine Nummer, die sich nachschlagen lässt (8 bis 14 Ziffern). */
const nachschlagbar = (d) => /^\d{8,14}$/.test(String(d?.code || ''));
const fehltWas = (d) => !String(d.name || '').trim() || !String(d.marke || '').trim() || !d.foto || !String(d.notiz || '').trim();
/** Mit einem Schlüssel (Claude, Gemini oder ein Ersatz) sucht die App auch im Internet. */
const kiSuche = () => { const s = ladeKi(); return anbieterVon(s) === 'anthropic' || anbieterVon(s) === 'gemini' || !!ersatzSchluessel(); };
/** Lässt sich der Preis suchen? Mit einer Nummer (Open Prices) oder mit Schlüssel und Name oder Marke. */
const preisMoeglich = (d) => !!d && (nachschlagbar(d) || (kiSuche() && preisSuchbar(d)));

/** Der Knopf „Suchen“ am Preis – nur, wenn es etwas zu suchen gibt. */
function preisKnopfHTML(d) {
  if (!preisMoeglich(d)) return '';
  const lauf = laeuft.get(d.id);
  return `<button type="button" class="amy-btn" data-act="inv-preis-suchen"${lauf ? ' disabled' : ''}>${LUPE}${lauf === 'preis' ? 'Sucht …' : String(d.preis || '').trim() ? 'Neu suchen' : 'Suchen'}</button>`;
}

/** Unter dem Strichcode: welche Sachen ihn schon tragen – sonst „Im Netz nachschlagen“. */
function gleichHTML(d) {
  const andere = d.code ? mitCode(inv(), d.code).filter((x) => x.id !== d.id) : [];
  if (andere.length) return `<p class="inv-gleich">Gibt es schon: ${andere.map((x) => `<button type="button" class="linkbtn" data-inv-ding="${esc(x.id)}">${esc(dingName(x))} (${esc(listenName(liste(x.liste)))})</button>`).join(', ')}</p>`;
  return nachschlagbar(d) ? '<button type="button" class="linkbtn inv-nachschlagen" data-act="inv-nachschlagen">Im Netz nachschlagen</button>' : '';
}

const listenOptionen = (d) => listenBaum(inv()).map(({ l: x }) => `<option value="${esc(x.id)}"${x.id === d.liste ? ' selected' : ''}>${esc(pfadName(x.id))}</option>`).join('') + (liste(d.liste) ? '' : '<option value="" selected>Ohne Liste</option>');
/** Die Marken, die es schon gibt – zum Auswählen beim Tippen, damit „essence“ immer gleich heißt. */
const markenHTML = () => `<datalist id="inv-marken">${einmal(Object.values(inv().dinge).map((x) => String(x.marke || '').trim()).filter(Boolean)).sort((a, b) => a.localeCompare(b, 'de')).map((m) => `<option value="${esc(m)}"></option>`).join('')}</datalist>`;

function dingHTML(d) {
  const aus = ausFuer(d);
  return `<div class="inv-ding" id="inv-ding" data-id="${esc(d.id)}">
${zurueckHTML('inv-ding-zu')}
<div class="inv-foto-teil" id="inv-foto-teil">${fotoTeilHTML(d)}</div>
<label class="inv-feld"><span>${FELD_IC.name}Name</span><input id="inv-name" type="text" maxlength="${MAX_NAME}" value="${esc(d.name)}" placeholder="z. B. Extreme Shine Volume Lipgloss" autocomplete="off"></label>
<label class="inv-feld"><span>${FELD_IC.marke}Marke</span><input id="inv-marke" type="text" maxlength="${MAX_MARKE}" value="${esc(d.marke)}" placeholder="z. B. essence" autocomplete="off" list="inv-marken">${markenHTML()}</label>
${aus.has('farbe') ? '' : `<div class="inv-feld">${feldKopf('farbe', 'Farbe', d)}<input id="inv-farbe" type="text" maxlength="${MAX_FARBE}" value="${esc(d.farbe)}" placeholder="z. B. 19 Frosted Fairy" autocomplete="off" aria-label="Farbe"></div>`}
<label class="inv-feld"><span>${FELD_IC.liste}Liste</span><select id="inv-liste">${listenOptionen(d)}</select></label>
${aus.has('wertung') ? '' : `<div class="inv-feld">${feldKopf('wertung', 'Bewertung', d)}<div id="inv-wertung">${sterneHTML(d)}</div></div>`}
<div class="inv-feld"><span>${FELD_IC.tags}Tags</span><div class="nb-tag-teil" id="inv-tag-teil">${tagsHTML(d)}</div></div>
${aus.has('verbrauch') ? '' : `<div class="inv-feld">${feldKopf('verbrauch', 'Verbrauch', d)}<div id="inv-verbrauch">${verbrauchHTML(d)}</div></div>`}
${aus.has('passt') ? '' : `<div class="inv-feld">${feldKopf('passt', 'Passt dazu', d)}<div class="inv-passt-teil" id="inv-passt-teil">${passtHTML(d)}</div></div>`}
${aus.has('laeden') ? '' : `<div class="inv-feld">${feldKopf('laeden', 'Erhältlich bei', d)}<div class="nb-tag-teil" id="inv-laden-teil">${laedenHTML(d)}</div></div>`}
${aus.has('preis') ? '' : `<div class="inv-feld">${feldKopf('preis', 'Preis', d)}<div class="inv-code inv-preis"><input id="inv-preis" type="text" maxlength="${MAX_PREIS}" value="${esc(d.preis || '')}" placeholder="z. B. 4,95 € bei dm" autocomplete="off" enterkeyhint="done" aria-label="Preis"><span id="inv-preis-knopf">${preisKnopfHTML(d)}</span></div></div>`}
<label class="inv-feld"><span>${FELD_IC.notiz}Notizen</span><textarea id="inv-notiz" maxlength="${MAX_NOTIZ}" placeholder="Größe, wann gekauft …">${esc(d.notiz)}</textarea></label>
<div class="inv-feld"><span>${FELD_IC.code}Strichcode</span><div class="inv-code"><input id="inv-code" type="text" inputmode="numeric" maxlength="40" value="${esc(d.code)}" placeholder="Nummer unter dem Strichcode" autocomplete="off" aria-label="Nummer unter dem Strichcode"><button type="button" class="amy-btn" data-act="inv-scannen" data-zweck="code">${STRICHCODE}Scannen</button></div><div id="inv-gleich">${gleichHTML(d)}</div></div>
<div id="inv-ausgeblendet">${ausgeblendetHTML(d)}</div>
<div class="nb-fuss"><span class="nb-stand" id="inv-stand" role="status">${esc(standText(d))}</span><button type="button" class="amy-btn inv-fertig" data-act="inv-fertig">Fertig</button><button type="button" class="btn btn-quiet" data-act="inv-ding-weg">Sache löschen</button></div>
</div>`;
}

/** Was nicht mehr da ist (auf dem anderen Gerät gelöscht), ist auch hier nicht mehr offen. */
function pruefen() {
  if (zustand.ding && !ding(zustand.ding)) { zustand.ding = null; zustand.aendern = false; }
  if (zustand.liste && zustand.liste !== OHNE && !liste(zustand.liste)) { zustand.liste = null; zustand.bearbeiten = false; }
  if (zustand.liste === OHNE && !dingeIn(inv(), null).length && !zustand.ding) zustand.liste = null;
}

/** Der Teil „Sachen“ im Bereich. */
/** Der Hinweis beim Scannen (leer, wenn gerade keiner da ist). */
function scanHTML() {
  if (!scan) return '';
  return `<div class="inv-scan${scan.laeuft ? ' laeuft' : ''}" role="status">${scan.laeuft ? '<span class="inv-scan-rad" aria-hidden="true"></span>' : ''}<span class="inv-scan-text">${esc(scan.text)}</span>${scan.knopf ? `<button type="button" class="amy-btn" data-act="inv-scan-knopf">${esc(scan.knopf)}</button>` : ''}${scan.laeuft ? '' : '<button type="button" class="inv-scan-zu" data-act="inv-scan-zu" aria-label="Schließen">×</button>'}</div>`;
}

/** Den Hinweis setzen (null: weg) – an Ort und Stelle, ohne den Rest neu zu bauen. */
function scanZeigen(neu) {
  scan = neu;
  const el = $('#inv-scan');
  if (el) el.innerHTML = scanHTML();
}

/**
 * Ein Feld für Fotos hört selbst auf „change“: Baut die App die Ansicht neu,
 * während die Kamera offen ist (etwa weil die Liste sich abgleicht), hängt das
 * alte Feld nicht mehr im Dokument – sein Foto käme sonst nirgends an.
 */
function dateiFelderAnbinden(wurzel = document) {
  for (const f of wurzel.querySelectorAll('#inv input[type="file"]')) {
    if (f.dataset.angebunden) continue;
    f.dataset.angebunden = '1';
    f.addEventListener('change', (ev) => { ev.stopPropagation(); aenderungInventar(f); });
  }
}

export function inventarHTML() {
  if (!app.listeDa) return '<section class="inv" id="inv" aria-label="Sachen"><p class="loading">Wird geladen…</p></section>';
  pruefen();
  const d = ding(zustand.ding);
  const inhalt = d ? (zustand.aendern ? dingHTML(d) : dingAnsichtHTML(d)) : zustand.filter ? filterHTML(zustand.filter) : zustand.liste ? listeHTML(zustand.liste === OHNE ? null : liste(zustand.liste)) : uebersichtHTML();
  setTimeout(() => { dateiFelderAnbinden(); fotosEinsetzen(); aufraeumen(); }, 0);
  return `<section class="inv" id="inv" aria-label="Sachen"><div id="inv-scan">${scanHTML()}</div>${inhalt}</section>`;
}

/**
 * Nach einer Änderung der Liste: Ist die Sache offen, die gerade bearbeitet
 * wird, bleibt das Formular stehen – nur, was sich woanders geändert hat,
 * zieht nach. Ebenso bleiben ein Suchfeld und ein Formular, in denen gerade
 * getippt wird. true, wenn so aktualisiert wurde (sonst baut ansicht-amy.js neu).
 */
export function inventarAktualisieren(el) {
  if (erzwingen) return false;
  const offen = el.querySelector('#inv-ding');
  const d = ding(zustand.ding);
  if (offen && d && offen.dataset.id === d.id) {
    if (!timer) {
      for (const [sel, k] of [['#inv-name', 'name'], ['#inv-marke', 'marke'], ['#inv-farbe', 'farbe'], ['#inv-preis', 'preis'], ['#inv-notiz', 'notiz'], ['#inv-code', 'code']]) {
        const f = el.querySelector(sel);
        if (f && document.activeElement !== f && f.value !== (d[k] || '')) f.value = d[k] || '';
      }
      const st = el.querySelector('#inv-stand');
      if (st) st.textContent = standText(d);
    }
    const wahl = el.querySelector('#inv-liste');
    if (wahl && document.activeElement !== wahl) wahl.innerHTML = listenOptionen(d);
    const zurueckK = el.querySelector('#inv-ding > .back');
    if (zurueckK) zurueckK.innerHTML = `${ZURUECK}${esc(stelleText(zielZurueck()))}`;
    const zaehler = el.querySelector('#inv-verbrauch');
    if (zaehler) zaehler.innerHTML = verbrauchHTML(d);
    const passt = el.querySelector('#inv-passt-teil');
    if (passt) {
      const fokus = document.activeElement?.id === 'inv-passt-text';
      passt.innerHTML = passtHTML(d);
      if (fokus) passt.querySelector('#inv-passt-text')?.focus({ preventScroll: true });
      fotosEinsetzen(passt);
    }
    const laeden = el.querySelector('#inv-laden-teil');
    if (laeden) {
      const f = el.querySelector('#inv-laden-text');
      const fokus = document.activeElement === f;
      const getippt = f?.value || '';
      laeden.innerHTML = laedenHTML(d);
      const neu = laeden.querySelector('#inv-laden-text');
      if (neu) { neu.value = getippt; if (fokus) neu.focus({ preventScroll: true }); }
    }
    const ausgeblendet = el.querySelector('#inv-ausgeblendet');
    if (ausgeblendet) ausgeblendet.innerHTML = ausgeblendetHTML(d);
    const sterne = el.querySelector('#inv-wertung');
    if (sterne) sterne.innerHTML = sterneHTML(d);
    const tags = el.querySelector('#inv-tag-teil');
    if (tags) {
      const fokus = document.activeElement?.id === 'inv-tag-text';
      tags.innerHTML = tagsHTML(d);
      if (fokus) tags.querySelector('#inv-tag-text')?.focus({ preventScroll: true });
    }
    fotoTeilNeu(d.id);
    const g = el.querySelector('#inv-gleich');
    if (g) g.innerHTML = gleichHTML(d);
    return true;
  }
  const suche = el.querySelector('#inv-suche');
  if (suche && document.activeElement === suche && !zustand.ding) {
    const i = el.querySelector('#inv-inhalt');
    if (i) { i.innerHTML = zustand.suche.trim() ? trefferHTML(zustand.suche) : listenHTML(); fotosEinsetzen(i); }
    return true;
  }
  const form = el.querySelector('#inv-liste-form');
  return !!(form && form.contains(document.activeElement));
}

function fotoTeilNeu(id) {
  preisKnopfNeu(id);
  const t = $('#inv-foto-teil');
  const d = ding(id);
  const offen = $('#inv-ding') || $('#inv-blatt');
  if (!t || !d || offen?.dataset.id !== id) return;
  const neu = fotoTeilHTML(d, offen.id === 'inv-blatt');
  if (t.dataset.html !== neu) { t.innerHTML = neu; t.dataset.html = neu; dateiFelderAnbinden(t); fotosEinsetzen(t); }
}

/** Der Knopf am Preis – wie das Foto bei jedem Wechsel dessen, was gerade läuft (laeuft). */
function preisKnopfNeu(id) {
  const k = $('#inv-preis-knopf');
  if (!k || $('#inv-ding')?.dataset.id !== id) return;
  const neu = preisKnopfHTML(aktuell(id) || {});
  if (k.innerHTML !== neu) k.innerHTML = neu;
}

/* -------------------------------------------------------------- Speichern */

/** Was im offenen Formular steht, als Sache – oder null. */
function ausFormular() {
  const el = $('#inv-ding');
  const alt = ding(el?.dataset.id);
  if (!el || !alt) return null;
  const wahl = $('#inv-liste')?.value;
  return {
    ...alt,
    name: $('#inv-name')?.value ?? alt.name,
    marke: $('#inv-marke')?.value ?? alt.marke,
    farbe: $('#inv-farbe')?.value ?? alt.farbe,
    preis: $('#inv-preis')?.value ?? alt.preis ?? '',
    notiz: $('#inv-notiz')?.value ?? alt.notiz,
    code: codeBereinigen($('#inv-code')?.value ?? alt.code),
    liste: wahl === undefined ? alt.liste : wahl || null,
  };
}

/** Die Sache, wie sie gerade ist – mit dem, was im Formular getippt ist. */
const aktuell = (id) => (($('#inv-ding')?.dataset.id === id && ausFormular()) || ding(id));
/**
 * Was im Hintergrund fertig wird (Foto, KI, Nachschlagen), speichert die Sache mit dem, was im Formular
 * steht (aktuell) – das geplante Speichern ist damit erledigt. Aber nur, wenn das Formular diese Sache
 * zeigt: Ist inzwischen eine andere offen, bleibt deren Speichern stehen.
 */
const timerFuer = (id) => {
  if ($('#inv-ding')?.dataset.id !== id) return;
  clearTimeout(timer);
  timer = null;
};

function speichern(d) {
  if (!d) return;
  const alt = ding(d.id);
  // In eine andere Liste: dort ans Ende
  const neu = alt && d.liste !== alt.liste ? { ...d, reihe: naechsteReihe(dingeIn(inv(), d.liste)) } : d;
  if (alt && ['name', 'marke', 'farbe', 'preis', 'notiz', 'code', 'liste', 'reihe', 'wertung', 'verbrauch'].every((k) => (alt[k] ?? '') === (neu[k] ?? '')) && JSON.stringify(alt.tags) === JSON.stringify(tagsBereinigen(neu.tags)) && JSON.stringify(alt.laeden || []) === JSON.stringify(laedenBereinigen(neu.laeden)) && JSON.stringify(alt.passt || []) === JSON.stringify(neu.passt || []) && JSON.stringify(alt.foto) === JSON.stringify(neu.foto || null) && JSON.stringify(alt.quelle || null) === JSON.stringify(neu.quelle || null)) return;
  app.aendern(opDing(neu, app.name()));
}

/** Gleich speichern, was getippt ist (vor dem Wechseln, beim Weggehen). */
export function inventarJetztSpeichern() {
  if (!timer) return;
  clearTimeout(timer);
  timer = null;
  speichern(ausFormular());
}

function spaeterSpeichern() {
  clearTimeout(timer);
  const st = $('#inv-stand');
  if (st) st.textContent = 'Speichert …';
  timer = setTimeout(() => { timer = null; speichern(ausFormular()); }, SPEICHERN_NACH);
}

document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') inventarJetztSpeichern(); });
window.addEventListener('pagehide', inventarJetztSpeichern);

/** Eine leere Sache, die man verlässt, verschwindet wieder – außer ihr Foto lädt gerade hoch. */
function verlassen() {
  inventarJetztSpeichern();
  const d = ding(zustand.ding);
  if (d && dingLeer(d) && !laeuft.has(d.id)) app.aendern(opDingWeg(d.id));
}

/* ----------------------------------------------------- Listen und Sachen */

/** Eine Liste anlegen – eltern: in dieser Liste (eine Unterliste); sie übernimmt deren ausgeblendete Felder. */
function listeAnlegen(name, bild, eltern = null) {
  const n = String(name || '').trim();
  if (!n || !app.listeDa) return;
  if (listenVon(inv()).length >= MAX_LISTEN) { melde(`Höchstens ${MAX_LISTEN} Listen.`); return; }
  const e = liste(eltern) ? eltern : null;
  if (e && tiefeVon(inv(), e) >= MAX_TIEFE - 1) { melde(`Höchstens ${MAX_TIEFE} Ebenen.`); return; }
  const geschwister = unterlisten(inv(), e);
  const da = geschwister.find((l) => gleich(String(l.name).trim(), n));
  if (da) { gehen({ liste: da.id }); return; }
  const id = neueListeId();
  app.aendern(opInvListe({ id, name: n, bild: INVENTAR_BILDER.includes(bild) ? bild : 'package', eltern: e, aus: ausVon(inv(), e), reihe: naechsteReihe(geschwister) }, app.name()));
  gehen({ liste: id });
}

/** Eine Liste löschen – mit allen Unterlisten und allem, was darin steckt (Rückgängig holt alles wieder). */
function listeLoeschen() {
  const l = liste(zustand.liste);
  if (!l) return;
  const oberhalb = elternVon(inv(), l)?.id || null;
  const listen = [l, ...nachfahren(inv(), l.id).map(liste).filter(Boolean)];
  const drin = dingeUnter(inv(), l.id);
  const ops = listen.slice().reverse().map((x) => opInvListeWeg(x.id));
  app.aendern(ops);
  for (const d of drin) wegMerken(d.foto);
  if (drin.some((d) => d.foto)) aufraeumenBald();
  const z = zielZurueck(true);
  setzen(z.ding || z.filter || z.liste ? z : { liste: oberhalb });
  const unter = listen.length - 1;
  const teile = [unter ? (unter === 1 ? 'einer Unterliste' : `${unter} Unterlisten`) : '', drin.length ? (drin.length === 1 ? 'einer Sache' : `${drin.length} Sachen`) : ''].filter(Boolean);
  melde(`„${listenName(l)}“${teile.length ? ` mit ${teile.join(' und ')}` : ''} gelöscht`, {
    knopf: 'Rückgängig',
    // at: die Zeit der Löschung – eine spätere von einem anderen Gerät nimmt das Rückgängig nicht zurück (sachen.js)
    beiKnopf: () => { app.aendern({ ...opZusammen({}, {}, { inventar: { listen: Object.fromEntries(listen.map((x) => [x.id, x])), dinge: Object.fromEntries(drin.map((d) => [d.id, d])) } }), at: ops[ops.length - 1].at }); setzen({ liste: l.id }); },
  });
}

/** Eine neue Sache in der offenen Liste – gleich offen. */
function dingNeu(mehr = {}) {
  if (!app.listeDa) return null;
  if (Object.keys(inv().dinge).length >= MAX_DINGE) { melde(`Höchstens ${MAX_DINGE} Sachen – für neue erst alte löschen.`); return null; }
  verlassen();
  const listeId = 'liste' in mehr ? mehr.liste : liste(zustand.liste) ? zustand.liste : null;
  const id = neueDingId();
  app.aendern(opDing({ id, liste: listeId, name: '', marke: '', notiz: '', tags: zustand.tag ? [zustand.tag] : [], code: '', foto: null, reihe: naechsteReihe(dingeIn(inv(), listeId)), ...mehr }, app.name()));
  merkeStelle();
  setzen({ ding: id, liste: listeId || OHNE, aendern: true });
  return id;
}

function dingLoeschen() {
  inventarJetztSpeichern();
  const d = ding(zustand.ding);
  if (!d) return;
  const weg = opDingWeg(d.id);
  // Das Ziel vorher: app.aendern zeichnet neu (ohne die Sache) – danach sähe die Liste aus wie „schon da“
  const z = zielZurueck(true);
  app.aendern(weg);
  if (d.foto) { wegMerken(d.foto); aufraeumenBald(); }
  setzen(gueltig(z) ? z : { liste: liste(d.liste) ? d.liste : null });
  if (!dingLeer(d)) {
    melde(`„${dingName(d)}“ gelöscht`, { knopf: 'Rückgängig', beiKnopf: () => { app.aendern({ ...opZusammen({}, {}, { inventar: { listen: {}, dinge: { [d.id]: d } } }), at: weg.at }); merkeStelle(); setzen({ ding: d.id, liste: liste(d.liste) ? d.liste : OHNE }); } });
  }
}

/** Eins nach oben oder unten – Listen oder Sachen in der eigenen Reihenfolge. */
function schieben(was, richtung) {
  const [art, id] = String(was).split(':');
  if (art === 'liste') {
    // Nur unter Geschwistern – Listen in derselben Liste
    const neu = verschieben(unterlisten(inv(), elternVon(inv(), liste(id))?.id || null), id, richtung);
    if (neu?.length) app.aendern(neu.map((l) => opInvListe(l, app.name())));
  } else {
    const l = liste(zustand.liste);
    const neu = verschieben(dingeIn(inv(), l ? l.id : null), id, richtung);
    if (neu?.length) app.aendern(neu.map((d) => opDing(d, app.name())));
  }
  window.requestAnimationFrame(() => $(`[data-inv-${richtung < 0 ? 'hoch' : 'runter'}="${window.CSS.escape(was)}"]`)?.focus({ preventScroll: true }));
}

/** Ein Feld in der Liste dieser Sache aus- oder wieder einblenden (für alle Sachen darin). */
function feldZeigen(feld, an) {
  const l = liste(aktuell(zustand.ding)?.liste);
  if (!l || !FELD_NAME[feld]) return;
  inventarJetztSpeichern();
  const aus = new Set(ausBereinigen(l.aus));
  if (an) aus.delete(feld); else aus.add(feld);
  app.aendern(opInvListe({ ...liste(l.id), aus: [...aus] }, app.name()));
  neuZeichnen();
  if (!an) {
    melde(`„${FELD_NAME[feld]}“ in „${listenName(l)}“ ausgeblendet`, {
      knopf: 'Rückgängig',
      beiKnopf: () => { const x = liste(l.id); if (x) { app.aendern(opInvListe({ ...x, aus: ausBereinigen(x.aus).filter((k) => k !== feld) }, app.name())); neuZeichnen(); } },
    });
  }
}

/**
 * Was dazu passt, verbinden oder lösen. Verbunden wird in dieser Sache;
 * lösen nimmt es aus beiden (es kann auch drüben eingetragen sein).
 */
function passtAendern(andere, dazu) {
  const x = ausFormular();
  if (!x || !ding(andere) || andere === x.id) return;
  clearTimeout(timer);
  timer = null;
  if (dazu) {
    if (passendeZu(inv(), x.id).length >= MAX_PASST) { melde(`Höchstens ${MAX_PASST} Sachen.`); return; }
    // Verweise auf gelöschte Sachen fallen dabei weg – sonst fiele bei 20 Einträgen der neue hinten heraus
    speichern({ ...x, passt: [...(x.passt || []).filter((id) => id !== andere && !!ding(id)), andere] });
    passtSuche = '';
  } else {
    if ((x.passt || []).includes(andere)) speichern({ ...x, passt: x.passt.filter((id) => id !== andere) });
    const y = ding(andere);
    if ((y.passt || []).includes(x.id)) app.aendern(opDing({ ...y, passt: y.passt.filter((id) => id !== x.id) }, app.name()));
  }
  const t = $('#inv-passt-teil');
  const d = ding(x.id);
  if (t && d) { t.innerHTML = passtHTML(d); fotosEinsetzen(t); if (dazu) t.querySelector('#inv-passt-text')?.focus({ preventScroll: true }); }
}

function ladenDazu(roh) {
  const d = ausFormular();
  if (!d) return;
  clearTimeout(timer);
  timer = null;
  speichern({ ...d, laeden: laedenBereinigen([...(d.laeden || []), ...String(roh).split(/[,;]/)]) });
  const f = $('#inv-laden-text');
  if (f) { f.value = ''; f.focus({ preventScroll: true }); }
}

function tagDazu(roh) {
  const d = ausFormular();
  if (!d) return;
  clearTimeout(timer);
  timer = null;
  speichern({ ...d, tags: tagsBereinigen([...(d.tags || []), ...String(roh).split(/[,;]/)]) });
  const f = $('#inv-tag-text');
  if (f) { f.value = ''; f.focus({ preventScroll: true }); }
}

/* ------------------------------------------------------- Foto und KI */

/** Ein Foto für eine Sache: verkleinern, gleich zeigen, ins Daten-Repo legen, dann in die Sache. still: ein Bild aus dem Netz, das sich nicht lesen lässt, ohne Meldung. */
/**
 * Ein Foto setzen – frei: erst versuchen, den Hintergrund wegzunehmen (Bilder
 * aus Shops und Datenbanken, meist auf Weiß; Marielle: „ich will nur das
 * Produkt haben“). Gelingt das nicht (unruhiger Grund), bleibt das Bild, wie es ist.
 */
async function fotoSetzen(id, datei, { ki = false, still = false, frei = false } = {}) {
  if (!app.zugang) { melde('Fotos gehen erst, wenn die Liste eingerichtet ist.'); return; }
  // Wird das Foto gerade hochgeladen oder freigestellt, kommt kein zweites dazwischen (das spätere gewänne, das andere wäre weg)
  if (['foto', 'frei'].includes(laeuft.get(id))) { if (!still) melde('Moment – das Foto wird gerade gespeichert.'); return; }
  let f;
  try { f = await fotoVorbereiten(datei, KANTE); } catch { if (!still) melde('Das Bild ließ sich nicht lesen.'); return; }
  let p = null;
  if (frei) {
    laeuft.set(id, 'frei');
    fotoTeilNeu(id);
    try { p = await freistellen(datei, { kante: KANTE }); } catch { p = null; } finally { laeuft.delete(id); }
    // Ein Bild aus dem Netz nur, solange die Sache noch keins hat – inzwischen könnte ein eigenes da sein
    if (still && (aktuell(id)?.foto || vorschau.has(id) || !aktuell(id))) {
      URL.revokeObjectURL(f.url);
      if (p) URL.revokeObjectURL(p.url);
      fotoTeilNeu(id);
      return;
    }
  }
  if (p) URL.revokeObjectURL(f.url);
  // Die KI bekommt immer das JPEG (das Original) – auch wenn ein PNG ins Repo geht
  await fotoHochladen(id, p ? { url: p.url, b64: p.b64, endung: 'png', ki: f.b64 } : { url: f.url, b64: f.b64, endung: 'jpg', ki: f.b64 }, { ki });
}

/** Hochladen, in die Sache, alte Datei zum Löschen vormerken – true, wenn es geklappt hat. */
async function fotoHochladen(id, f, { ki = false } = {}) {
  vorschau.set(id, f.url);
  if (f.ki) letztes.set(id, f.ki); else letztes.delete(id);
  laeuft.set(id, 'foto');
  fotoTeilNeu(id);
  const pfad = fotoPfad(id, f.endung);
  let fertig = false;
  try {
    const { sha } = await dateiHochladen(pfad, f.b64, { token: app.zugang.token, ort: ort(), nachricht: `${app.name()}: Foto für die Sachen` });
    inVorrat(pfad, await (await fetch(f.url)).blob());
    urls.set(pfad, f.url);
    const d = aktuell(id);
    if (!d) { wegMerken({ pfad, sha }); aufraeumenBald(); return false; } // inzwischen gelöscht
    timerFuer(id);
    if (d.foto?.pfad && d.foto.pfad !== pfad) { wegMerken(d.foto); aufraeumenBald(); }
    app.aendern(opDing({ ...d, foto: { pfad, sha } }, app.name()));
    fertig = true;
  } catch (e) {
    letztes.delete(id);
    URL.revokeObjectURL(f.url);
    melde(e?.message || 'Das Foto ist nicht gespeichert – nochmal versuchen.');
  } finally {
    vorschau.delete(id);
    laeuft.delete(id);
    fotoTeilNeu(id);
  }
  if (fertig && ki && ladeKi()) kiAusfuellen(id);
  return fertig;
}

/** „Hintergrund weg“ an einem eigenen Foto – mit Rückgängig (das alte Foto bleibt so lange im Repo). */
async function hintergrundWeg(id) {
  const d = aktuell(id);
  if (!d?.foto || laeuft.has(id) || !app.zugang) return;
  inventarJetztSpeichern();
  const alt = d.foto;
  laeuft.set(id, 'frei');
  fotoTeilNeu(id);
  let p = null;
  let fehler = '';
  try {
    // Lädt das Foto gerade (eben geöffnet), darauf warten
    await fotoLaden(alt.pfad);
    for (let i = 0; i < 80 && !urls.has(alt.pfad) && laedt.has(alt.pfad); i += 1) await new Promise((ok) => { setTimeout(ok, 100); });
    const u = urls.get(alt.pfad);
    if (u) p = await freistellen(await (await fetch(u)).blob(), { kante: KANTE });
    else fehler = 'Das Foto ist gerade nicht da – ohne Netz?';
  } catch { p = null; fehler = 'Das ging gerade nicht – nochmal versuchen.'; }
  // Inzwischen ein anderes Foto (anderes Gerät) oder die Sache weg: nichts überschreiben
  const jetzt = aktuell(id);
  if (!p || jetzt?.foto?.pfad !== alt.pfad) {
    laeuft.delete(id);
    fotoTeilNeu(id);
    if (p) URL.revokeObjectURL(p.url);
    if (fehler) melde(fehler);
    else if (!p) melde('Das geht nur auf einfarbigem Grund – etwa auf einem weißen Blatt oder Tuch. Hier ist der Hintergrund zu unruhig.');
    return;
  }
  // Für die KI bleibt das Original (letztes): das JPEG von vorher
  const ki = letztes.get(id) || '';
  if (!(await fotoHochladen(id, { url: p.url, b64: p.b64, endung: 'png', ki }))) return;
  const neu = aktuell(id)?.foto;
  melde('Hintergrund weg', {
    knopf: 'Rückgängig',
    beiKnopf: () => {
      const x = aktuell(id);
      // Nur, solange das freigestellte noch dran ist – ein neueres Foto bleibt
      if (!x || x.foto?.pfad !== neu?.pfad) return;
      app.aendern(opDing({ ...x, foto: alt }, app.name()));
      if (neu?.pfad) { wegMerken(neu); aufraeumenBald(); }
    },
  });
}

function fotoWeg() {
  const d = aktuell(zustand.ding);
  if (!d?.foto) return;
  clearTimeout(timer);
  timer = null;
  app.aendern(opDing({ ...d, foto: null }, app.name()));
  letztes.delete(d.id);
  wegMerken(d.foto);
  aufraeumenBald();
  melde('Foto weg', { knopf: 'Rückgängig', beiKnopf: () => { const x = aktuell(d.id); if (x) app.aendern(opDing({ ...x, foto: d.foto }, app.name())); } });
}

/** Das Foto der Sache groß, zum Zoomen – das eben aufgenommene oder das gespeicherte (aus dem Vorrat, sonst aus dem Repo). */
async function fotoGross(id) {
  const d = aktuell(id);
  if (!d) return;
  const pfad = d.foto?.pfad || '';
  let src = vorschau.get(id) || (pfad && urls.get(pfad)) || '';
  if (!src && pfad) { await fotoLaden(pfad); src = urls.get(pfad) || ''; }
  if (!src) { melde('Das Foto ist gerade nicht da – ohne Netz?'); return; }
  bildZoomen(src, { alt: dingName(d) });
}

/** Die KI schaut sich das Foto an und füllt aus, was noch leer ist. */
async function kiAusfuellen(id) {
  const schluessel = ladeKi();
  const d0 = ding(id);
  if (!d0) return;
  if (!schluessel) { melde('Dafür braucht es einen KI-Schlüssel (Einstellungen → KI-Schlüssel).'); return; }
  laeuft.set(id, 'ki');
  fotoTeilNeu(id);
  let erkannt = false;
  try {
    const b64 = await fotoB64(d0);
    if (!b64) throw new Error('Das Foto ist gerade nicht da – ohne Netz?');
    const listen = listenBaum(inv()).map(({ l }) => ({ id: l.id, name: pfadName(l.id) }));
    const antwort = await kiAnfragen(rumpfErkennen({ anbieter: anbieterVon(schluessel), b64, listen: listen.map((l) => l.name) }), { schluessel, roh: true, berater: false });
    const e = erkanntBereinigen(jsonAus(antwort.text), listen);
    const d = aktuell(id);
    if (!d) return;
    // Nur, was noch leer ist – was schon dasteht, bleibt
    const neu = { ...d, name: d.name.trim() ? d.name : e.name, marke: d.marke.trim() ? d.marke : e.marke, farbe: String(d.farbe || '').trim() ? d.farbe : e.farbe || '', tags: (d.tags || []).length ? d.tags : e.tags, code: d.code || e.code, liste: liste(d.liste) ? d.liste : e.liste || d.liste };
    timerFuer(id);
    speichern(neu);
    if ($('#inv-ding')?.dataset.id === id) {
      for (const [sel, k] of [['#inv-name', 'name'], ['#inv-marke', 'marke'], ['#inv-farbe', 'farbe'], ['#inv-code', 'code']]) { const f = $(sel); if (f) f.value = neu[k]; }
    }
    melde(e.name ? `Erkannt: ${e.name}${e.marke ? ` (${e.marke})` : ''}` : 'Die KI hat nichts Eindeutiges erkannt.');
    erkannt = !!(e.name || e.marke || e.code);
  } catch (err) {
    melde(err?.message || 'Die KI hat nicht geantwortet.');
  } finally {
    laeuft.delete(id);
    fotoTeilNeu(id);
  }
  if (erkannt) preisFuer(id, { auto: true });
}

/** Den Strichcode von einem Foto lesen: erst das Gerät (BarcodeDetector), sonst die KI. '' ohne Erfolg. Auch für die Speisekammer. */
export async function codeLesen(datei) {
  if ('BarcodeDetector' in window) {
    try {
      const da = await window.BarcodeDetector.getSupportedFormats?.() || [];
      const formate = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'itf', 'qr_code'].filter((x) => !da.length || da.includes(x));
      const bild = await createImageBitmap(datei);
      const treffer = await new window.BarcodeDetector(formate.length ? { formats: formate } : undefined).detect(bild);
      bild.close?.();
      const c = codeBereinigen(treffer?.[0]?.rawValue);
      if (c) return c;
    } catch { /* weiter mit der KI */ }
  }
  const schluessel = ladeKi();
  if (!schluessel) return '';
  try {
    const f = await fotoVorbereiten(datei, KANTE_CODE);
    URL.revokeObjectURL(f.url);
    const antwort = await kiAnfragen(rumpfErkennen({ anbieter: anbieterVon(schluessel), b64: f.b64, nurCode: true }), { schluessel, roh: true, berater: false });
    return erkanntBereinigen(jsonAus(antwort.text)).code;
  } catch { return ''; }
}

const keinCodeText = () => (ladeKi() || 'BarcodeDetector' in window ? 'Kein Strichcode erkannt – näher ran und gerade halten, oder die Ziffern darunter abtippen.' : 'Ohne KI-Schlüssel kann dieses Handy keinen Strichcode lesen – tipp die Ziffern darunter ab.');
const keinCode = () => melde(keinCodeText());
const liestText = () => ('BarcodeDetector' in window ? 'Liest den Strichcode …' : 'Liest den Strichcode … die KI schaut sich das Bild an, das dauert ein paar Sekunden.');

/** Das Bild aus der Datenbank: groß – im Datensparmodus das kleine, und das kleine, wenn das große nicht kommt. null ohne Bild. */
async function bildHolen(t) {
  const sparen = !!navigator.connection?.saveData;
  for (const u of [...new Set([sparen ? t.klein : t.bild, t.klein].filter(Boolean))]) {
    try {
      const res = await fetch(u);
      if (!res.ok) continue;
      const b = await res.blob();
      if (b.size && (!b.type || /^image\//.test(b.type))) return b;
    } catch { /* das nächste */ }
  }
  return null;
}

const gefundenText = (t) => `Gefunden: ${t.name || t.marke}${t.name && t.marke ? ` (${t.marke})` : ''}`;

/** Zwei Treffer zusammen (Datenbank und Claude): was der erste nicht hat, vom zweiten; Tags und Notiz von beiden. */
function zusammen(a, b) {
  if (!a || !b) return a || b;
  return { name: a.name || b.name, marke: a.marke || b.marke, farbe: a.farbe || b.farbe || '', liste: a.liste || b.liste, tags: tagsBereinigen([...(a.tags || []), ...(b.tags || [])]), notiz: [a.notiz, b.notiz].filter(Boolean).join('\n'), preis: a.preis || b.preis || '', bild: a.bild || b.bild, klein: a.klein || b.klein, seite: a.seite || b.seite, quelle: a.quelle || b.quelle };
}

/** Die Notiz mit dem, was dazukommt – nur Zeilen, die noch nicht drinstehen. */
function notizDazu(alt, neu) {
  const a = String(alt || '').trim();
  const zeilen = String(neu || '').split('\n').map((z) => z.trim()).filter((z) => z && !a.includes(z));
  if (!zeilen.length) return alt || '';
  return (a ? `${a}\n\n${zeilen.join('\n')}` : zeilen.join('\n')).slice(0, MAX_NOTIZ);
}

/**
 * Zur Nummer einer Sache nachschlagen (inventar-netz.js) und eintragen: Name,
 * Marke und Liste, wenn sie noch leer sind, dazu Tags, die Notiz (Menge,
 * Haltbarkeit, Inhaltsstoffe, Farbe, Größe …), der Preis, wenn er noch leer
 * ist, und die Quelle – und als Foto das Bild der Datenbank, wenn sie noch
 * keins hat. Bringt das keinen Preis, sucht preisFuer danach. vorher: der Treffer,
 * den „Hab ich das schon?“ schon hat; gefragt: die Datenbanken kennen die
 * Nummer nicht (nicht noch einmal fragen). Kennen sie sie nicht, sucht Claude
 * im Internet (nur mit Schlüssel von Anthropic; kostet ein paar Cent) – mit
 * alles auch dann, für noch mehr („Im Netz nachschlagen“). still: ohne
 * Meldung, wenn nichts gefunden ist.
 */
async function nachschlagenFuer(id, { vorher = null, gefragt = false, alles = false, still = false } = {}) {
  const code = aktuell(id)?.code;
  if (!code || laeuft.has(id)) return;
  laeuft.set(id, 'netz');
  fotoTeilNeu(id);
  let t = vorher;
  let fehler = '';
  let gesucht = false;
  try {
    if (!t && !gefragt) {
      try { t = await nachschlagen(code); } catch { fehler = 'Nachschlagen ging gerade nicht – ohne Netz?'; }
    }
    const schluessel = ladeKi();
    if ((!t || alles) && (anbieterVon(schluessel) === 'anthropic' || anbieterVon(schluessel) === 'gemini' || ersatzSchluessel())) {
      gesucht = true;
      laeuft.set(id, 'suche');
      fotoTeilNeu(id);
      const listen = listenBaum(inv()).map(({ l }) => ({ id: l.id, name: pfadName(l.id) }));
      try {
        // Mit Claude sucht Claude; sonst Tavily (rezept-web) und Gemini (web.js)
        const a = await mitWebsuche(rumpfNachschlagen({ code, listen: listen.map((l) => l.name) }), { schluessel, berater: false, suche: { q: code, max: 5, seiten: true } });
        t = zusammen(t, gesuchtBereinigen(jsonAus(a.text), { quellen: a.quellen, listen }));
        fehler = '';
      } catch (e) {
        // Geht nur die Suche ohne Claude nicht (rezept-web): dann eben nichts gefunden
        if (!t && e?.art !== 'web') fehler = e?.message || 'Die Suche im Internet hat nicht geklappt.';
      }
    }
  } finally {
    laeuft.delete(id);
    fotoTeilNeu(id);
  }
  const d = aktuell(id);
  if (!d) return;
  if (!t) {
    if (!still) melde(fehler || `Zu ${code} nichts gefunden – ${d.foto ? 'trag es von Hand ein' : `mach ein Foto${ladeKi() ? ', die KI erkennt es' : ''}`}.`);
    return;
  }
  // Name, Marke, Farbe, Preis und Liste nur, wenn sie noch leer sind; Tags und Notiz kommen dazu
  const neu = { ...d, name: d.name.trim() ? d.name : t.name, marke: d.marke.trim() ? d.marke : t.marke, farbe: String(d.farbe || '').trim() ? d.farbe : t.farbe || '', preis: String(d.preis || '').trim() ? d.preis : t.preis || '', tags: tagsBereinigen([...(d.tags || []), ...(t.tags || [])]), notiz: notizDazu(d.notiz, t.notiz), liste: liste(d.liste) ? d.liste : t.liste || d.liste, quelle: d.quelle || t.quelle };
  timerFuer(id);
  speichern(neu);
  if (liste(neu.liste) && neu.liste !== d.liste && zustand.ding === id) { zustand.liste = neu.liste; merken(); }
  if ($('#inv-ding')?.dataset.id === id) {
    for (const [sel, k] of [['#inv-name', 'name'], ['#inv-marke', 'marke'], ['#inv-farbe', 'farbe'], ['#inv-preis', 'preis'], ['#inv-notiz', 'notiz']]) { const f = $(sel); if (f) f.value = neu[k]; }
  }
  melde(gefundenText(t));
  if (!d.foto && !vorschau.has(id)) {
    // Das Bild: aus der Datenbank, sonst – hat Claude eine Shopseite gefunden – deren Hauptbild
    let blob = t.bild || t.klein ? await bildHolen(t) : null;
    const schluessel = ladeKi();
    if (!blob && t.seite && anbieterVon(schluessel) === 'anthropic' && !laeuft.has(id)) {
      laeuft.set(id, 'bild');
      fotoTeilNeu(id);
      try { blob = await shopBild(t.seite, { schluessel }); } finally { laeuft.delete(id); fotoTeilNeu(id); }
    }
    if (blob && aktuell(id) && !aktuell(id).foto && !vorschau.has(id)) await fotoSetzen(id, blob, { still: true, frei: true });
  }
  // Kein Preis dabei: danach suchen – hat Claude eben schon gesucht (und keinen gefunden), nur noch in Open Prices
  if (!String(neu.preis || '').trim()) preisFuer(id, { auto: true, ohneKi: gesucht });
}

/**
 * Den Preis suchen (inventar-netz.js): erst Open Prices zur Nummer, sonst –
 * mit einem KI-Schlüssel – die kurze Websuche nur nach dem Preis (ohneKi:
 * nicht, Claude hat eben schon gesucht). Von selbst (auto) nur, wenn das Feld
 * leer ist und die Liste den Preis nicht ausgeblendet hat, und ohne Meldung,
 * wenn nichts kommt; von Hand („Suchen“ am Feld) ersetzt er, was dasteht. Die
 * Suche braucht Netz – ohne sagt die App das, statt sie vorzumerken.
 */
async function preisFuer(id, { auto = false, ohneKi = false } = {}) {
  const d0 = aktuell(id);
  if (!d0 || laeuft.has(id)) return;
  if (auto && (String(d0.preis || '').trim() || ausFuer(d0).has('preis'))) return;
  if (!preisMoeglich(d0)) { if (!auto) melde('Für den Preis braucht es einen Strichcode – oder Name oder Marke und einen KI-Schlüssel.'); return; }
  if (navigator.onLine === false) { if (!auto) melde('Den Preis sucht die App nur mit Netz.'); return; }
  laeuft.set(id, 'preis');
  fotoTeilNeu(id);
  let preis = '';
  let fehler = '';
  try {
    if (nachschlagbar(d0)) {
      try { preis = await preisNachschlagen(d0.code); } catch { fehler = 'Den Preis sucht die App nur mit Netz.'; }
    }
    if (!preis && !ohneKi && kiSuche() && preisSuchbar(d0)) {
      try {
        // Mit Claude sucht Claude; sonst Tavily (rezept-web) und Gemini (web.js)
        const a = await mitWebsuche(rumpfPreis(d0), { schluessel: ladeKi(), berater: false, suche: preisSuche(d0) });
        preis = preisBereinigen(jsonAus(a.text), { quellen: a.quellen });
        fehler = '';
      } catch (e) {
        if (e?.art !== 'web') fehler = e?.message || 'Die Preissuche hat nicht geklappt.';
      }
    }
  } finally {
    laeuft.delete(id);
    fotoTeilNeu(id);
  }
  const d = aktuell(id);
  if (!d) return;
  if (!preis) { if (!auto) melde(fehler || 'Keinen Preis gefunden – trag ihn gern selbst ein.'); return; }
  // Von selbst nur in ein leeres Feld – inzwischen könnte jemand selbst einen eingetragen haben
  if (auto && String(d.preis || '').trim()) return;
  timerFuer(id);
  speichern({ ...d, preis });
  const f = $('#inv-preis');
  if (f && $('#inv-ding')?.dataset.id === id) f.value = preis;
  preisKnopfNeu(id);
  melde(`Preis: ${preis}`);
}

/** Was der Scanner gebracht hat: den Code, den das Gerät im Live-Bild gelesen hat, sonst den vom Foto. */
async function codeAus(quelle) {
  if (quelle?.code) return codeBereinigen(quelle.code);
  return quelle?.datei ? codeLesen(quelle.datei) : '';
}

/** Den Scanner öffnen – was er bringt, geht an „Hab ich das schon?“, an „Scannen“ in der Liste oder in die offene Sache. */
async function scannerOeffnen(zweck) {
  const id = zustand.ding;
  const quelle = await scannen({ titel: zweck === 'finden' ? 'Hab ich das schon?' : 'Strichcode scannen' });
  if (!quelle) return;
  if (zweck === 'finden') finden(quelle);
  else if (zweck === 'neu') scannenUndAnlegen(quelle);
  else if (zweck === 'code' && id && ding(id)) codeFuerDing(id, quelle);
}

/** Scannen in einer Sache: der Code kommt ins Feld – und fehlt der Sache noch etwas, schlägt die App nach. */
async function codeFuerDing(id, quelle) {
  laeuft.set(id, 'code');
  fotoTeilNeu(id);
  let code = '';
  try { code = await codeAus(quelle); } finally { laeuft.delete(id); fotoTeilNeu(id); }
  if (!code) { keinCode(); $('#inv-code')?.focus(); return; }
  const d = aktuell(id);
  if (!d) return;
  timerFuer(id);
  speichern({ ...d, code });
  const f = $('#inv-code');
  if (f) f.value = code;
  const andere = mitCode(inv(), code).filter((x) => x.id !== id);
  melde(andere.length ? `${code} – das gibt es schon: ${dingName(andere[0])}` : `Strichcode ${code}`);
  if (!andere.length && fehltWas(d)) nachschlagenFuer(id, { still: !!d.name.trim() });
  else if (!andere.length) preisFuer(id, { auto: true });
}

/** Eine Sache öffnen (aus „Hab ich das schon?“ oder dem Scannen in einer Liste). */
function oeffnen(d) {
  zustand.suche = '';
  gehen({ ding: d.id, liste: liste(d.liste) ? d.liste : OHNE });
}

/** „Scannen“ in einer Liste: Gibt es die Sache schon, ist sie gleich offen – sonst legt die App sie an und schlägt nach. */
async function scannenUndAnlegen(quelle) {
  const listeId = liste(zustand.liste) ? zustand.liste : null;
  scanZeigen({ text: liestText(), laeuft: true });
  const code = await codeAus(quelle);
  if (!code) { scanZeigen({ text: keinCodeText() }); return; }
  scanZeigen(null);
  const da = mitCode(inv(), code);
  if (da.length) {
    oeffnen(da[0]);
    melde(`Hast du schon: ${dingName(da[0])} (${listenName(liste(da[0].liste))})`);
    return;
  }
  const id = dingNeu({ code, liste: listeId });
  if (!id) return;
  melde(`Strichcode ${code} – schlägt nach …`);
  nachschlagenFuer(id);
}

/** „Hab ich das schon?“ – scannen und nachsehen; was es nicht gibt, schlägt die App gleich nach (nur in den Datenbanken). */
async function finden(quelle) {
  scanZeigen({ text: liestText(), laeuft: true });
  const code = await codeAus(quelle);
  if (!code) { scanZeigen({ text: keinCodeText() }); return; }
  const da = mitCode(inv(), code);
  if (da.length === 1) {
    const d = da[0];
    scanZeigen(null);
    oeffnen(d);
    melde(`Hast du schon: ${dingName(d)} (${listenName(liste(d.liste))})`);
    return;
  }
  if (da.length > 1) {
    scanZeigen({ text: `Hast du schon – ${da.length}-mal (siehe unten)` });
    zustand = { ...zustand, suche: code };
    neuZeichnen();
    return;
  }
  let t = null;
  let gefragt = false;
  if (/^\d{8,14}$/.test(code)) {
    scanZeigen({ text: `${code}: noch nicht in deinen Listen – schlägt nach …`, laeuft: true });
    try { t = await nachschlagen(code); gefragt = true; } catch { /* ohne Netz: nur die Nummer */ }
  }
  const was = t ? `${t.name || t.marke}${t.name && t.marke ? ` (${t.marke})` : ''}` : code;
  scanZeigen({
    text: `${was}: noch nicht in deinen Listen`,
    knopf: 'Eintragen',
    aktion: () => {
      const id = dingNeu({ code, liste: liste(zustand.liste) ? zustand.liste : null });
      if (id) nachschlagenFuer(id, { vorher: t, gefragt });
    },
  });
}

/* ------------------------------------------------------------------ Klicks */

/** true, wenn der Klick hierher gehörte. */
export function klickInventar(el) {
  const d = el.dataset;
  if ('invListe' in d) { gehen({ liste: d.invListe || OHNE }); return true; }
  if ('invDing' in d) {
    if (d.invDing === zustand.ding) return true;
    const x = ding(d.invDing);
    if (x) gehen({ ding: x.id, liste: liste(x.liste) ? x.liste : OHNE, filter: zustand.filter });
    return true;
  }
  // Marke, Tag oder Laden antippen: alles damit, über alle Listen
  if ('invFilter' in d) { gehen({ filter: { art: d.invFilter, wert: d.wert } }); return true; }
  if ('invVorschlag' in d) { listeAnlegen(d.invVorschlag, d.bild, d.eltern || null); return true; }
  if ('invFeldAus' in d) { feldZeigen(d.invFeldAus, false); return true; }
  if ('invFeldAn' in d) { feldZeigen(d.invFeldAn, true); return true; }
  if ('invPasstDazu' in d) { passtAendern(d.invPasstDazu, true); return true; }
  if ('invPasstWeg' in d) { passtAendern(d.invPasstWeg, false); return true; }
  if ('invLadenDazu' in d) { ladenDazu(d.invLadenDazu); return true; }
  if ('invLadenWeg' in d) {
    const x = ausFormular();
    if (x) { clearTimeout(timer); timer = null; speichern({ ...x, laeden: (x.laeden || []).filter((_, i) => i !== Number(d.invLadenWeg)) }); $('#inv-laden-text')?.focus({ preventScroll: true }); }
    return true;
  }
  if ('invBild' in d) {
    formBild = d.invBild;
    for (const b of $$('#inv-liste-form [data-inv-bild]')) b.setAttribute('aria-checked', String(b.dataset.invBild === formBild));
    return true;
  }
  if ('invTag' in d) { zustand.tag = d.invTag; merken(); neuZeichnen(); return true; }
  if ('invHoch' in d) { schieben(d.invHoch, -1); return true; }
  if ('invRunter' in d) { schieben(d.invRunter, 1); return true; }
  if ('invTagWeg' in d) {
    const x = ausFormular();
    if (x) { clearTimeout(timer); timer = null; speichern({ ...x, tags: (x.tags || []).filter((_, i) => i !== Number(d.invTagWeg)) }); $('#inv-tag-text')?.focus({ preventScroll: true }); }
    return true;
  }
  if ('invTagDazu' in d) { tagDazu(d.invTagDazu); return true; }
  if ('invWertung' in d) {
    // Auch im Blatt: die Sterne gleich antippen
    const x = ausFormular() || ding(zustand.ding);
    if (!x) return true;
    const n = wertungBereinigen(d.invWertung);
    const w = n === wertungBereinigen(x.wertung) ? 0 : n;
    clearTimeout(timer);
    timer = null;
    speichern({ ...x, wertung: w });
    const t = $('#inv-wertung');
    if (t) t.innerHTML = sterneHTML({ ...x, wertung: w });
    return true;
  }
  switch (d.act) {
    case 'inv-liste-neu':
      zustand.neu = !zustand.neu;
      formBild = liste(zustand.liste) ? liste(zustand.liste).bild : 'womans-clothes';
      neuZeichnen();
      if (zustand.neu) window.requestAnimationFrame(() => $('#inv-liste-name')?.focus());
      return true;
    case 'inv-form-zu': zustand.neu = false; zustand.bearbeiten = false; neuZeichnen(); return true;
    case 'inv-liste-bearbeiten':
      zustand.bearbeiten = !zustand.bearbeiten;
      formBild = liste(zustand.liste)?.bild || 'package';
      neuZeichnen();
      return true;
    case 'inv-liste-weg': listeLoeschen(); return true;
    case 'inv-ordnen': zustand.ordnen = !zustand.ordnen; neuZeichnen(); return true;
    case 'inv-zu':
    case 'inv-ding-zu':
    case 'inv-zurueck': zurueck(); return true;
    case 'inv-aendern': zustand.aendern = true; passtSuche = ''; neuZeichnen(); return true;
    case 'inv-fertig': {
      // Fertig: speichern und das Blatt zeigen – eine leere neue Sache verschwindet wie beim Zurück
      const x = aktuell(zustand.ding);
      if (x && dingLeer(x) && !laeuft.has(x.id)) { zurueck(); return true; }
      inventarJetztSpeichern();
      zustand.aendern = false;
      neuZeichnen();
      window.scrollTo(0, 0);
      return true;
    }
    case 'inv-verbrauch': {
      const x = ausFormular() || ding(zustand.ding);
      if (!x) return true;
      clearTimeout(timer);
      timer = null;
      const n = Math.max(0, verbrauchBereinigen(x.verbrauch) + (Number(d.schritt) || 0));
      speichern({ ...x, verbrauch: n });
      const t = $('#inv-verbrauch');
      if (t) t.innerHTML = verbrauchHTML({ ...x, verbrauch: n });
      return true;
    }
    case 'inv-ding-neu': dingNeu(); window.requestAnimationFrame(() => $('#inv-name')?.focus()); return true;
    case 'inv-ding-weg': dingLoeschen(); return true;
    case 'inv-foto-weg': fotoWeg(); return true;
    case 'inv-freistellen': hintergrundWeg(zustand.ding); return true;
    case 'inv-zoom': fotoGross(zustand.ding); return true;
    case 'inv-ki': inventarJetztSpeichern(); kiAusfuellen(zustand.ding); return true;
    case 'inv-nachschlagen': inventarJetztSpeichern(); nachschlagenFuer(zustand.ding, { alles: true }); return true;
    case 'inv-preis-suchen': inventarJetztSpeichern(); preisFuer(zustand.ding); return true;
    case 'inv-scan-zu': scanZeigen(null); return true;
    case 'inv-scannen': inventarJetztSpeichern(); scannerOeffnen(d.zweck); return true;
    case 'inv-scan-knopf': { const aktion = scan?.aktion; scanZeigen(null); aktion?.(); return true; }
    default: return false;
  }
}

/** Tippen: in der Sache später speichern, im Tag-Feld macht ein Komma den Tag fertig, die Suche sucht. */
export function eingabeInventar(ziel) {
  if (['inv-name', 'inv-marke', 'inv-farbe', 'inv-preis', 'inv-notiz', 'inv-code'].includes(ziel.id)) {
    spaeterSpeichern();
    if (ziel.id === 'inv-code') { const g = $('#inv-gleich'); const x = ausFormular(); if (g && x) g.innerHTML = gleichHTML(x); }
    if (['inv-name', 'inv-marke', 'inv-code', 'inv-preis'].includes(ziel.id) && zustand.ding) preisKnopfNeu(zustand.ding);
    return true;
  }
  if (ziel.id === 'inv-tag-text') {
    if (/[,;]/.test(ziel.value)) {
      const teile = ziel.value.split(/[,;]/);
      const rest = teile.pop();
      tagDazu(teile.join(','));
      const f = $('#inv-tag-text');
      if (f) f.value = rest.trimStart();
    }
    return true;
  }
  if (ziel.id === 'inv-laden-text') {
    if (/[,;]/.test(ziel.value)) {
      const teile = ziel.value.split(/[,;]/);
      const rest = teile.pop();
      for (const t of teile) ladenDazu(t);
      const f = $('#inv-laden-text');
      if (f) f.value = rest.trimStart();
    }
    return true;
  }
  if (ziel.id === 'inv-passt-text') {
    passtSuche = ziel.value;
    const x = ding(zustand.ding);
    const t = $('#inv-passt-treffer');
    if (t && x) { t.innerHTML = passtTrefferHTML(x); fotosEinsetzen(t); }
    return true;
  }
  if (ziel.id === 'inv-suche') {
    zustand.suche = ziel.value;
    const i = $('#inv-inhalt');
    if (i) { i.innerHTML = zustand.suche.trim() ? trefferHTML(zustand.suche) : listenHTML(); fotosEinsetzen(i); }
    return true;
  }
  return ziel.id === 'inv-liste-name';
}

/** Fotos, Liste und Sortieren (change). true, wenn es hierher gehörte. */
export function aenderungInventar(ziel) {
  const datei = ziel.files?.[0];
  if (ziel.id === 'inv-foto-datei') { if (datei && zustand.ding) fotoSetzen(zustand.ding, datei); ziel.value = ''; return true; }
  if (ziel.id === 'inv-neu-foto') {
    ziel.value = '';
    if (!datei) return true;
    const id = dingNeu();
    if (id) fotoSetzen(id, datei, { ki: true });
    return true;
  }
  if (ziel.id === 'inv-liste') {
    clearTimeout(timer);
    timer = null;
    const x = ausFormular();
    speichern(x);
    if (x) { zustand.liste = liste(x.liste) ? x.liste : OHNE; merken(); }
    return true;
  }
  if (ziel.id === 'inv-sort') {
    const l = liste(zustand.liste);
    zustand.sort = { ...zustand.sort, [l ? l.id : OHNE]: SORTEN.some(([k]) => k === ziel.value) ? ziel.value : 'eigen' };
    zustand.ordnen = false;
    merken();
    neuZeichnen();
    $('#inv-sort')?.focus({ preventScroll: true });
    return true;
  }
  return false;
}

/** Enter: im Tag-Feld den Tag anlegen, im Namen weiter zur Marke. true, wenn es hierher gehörte. */
export function tasteInventar(ziel) {
  if (ziel?.id === 'inv-tag-text') { if (ziel.value.trim()) tagDazu(ziel.value); return true; }
  if (ziel?.id === 'inv-name') { $('#inv-marke')?.focus(); return true; }
  if (ziel?.id === 'inv-marke') { ($('#inv-farbe') || ziel).focus(); if (!$('#inv-farbe')) ziel.blur(); return true; }
  if (ziel?.id === 'inv-farbe' || ziel?.id === 'inv-preis') { ziel.blur(); return true; }
  if (ziel?.id === 'inv-laden-text') { if (ziel.value.trim()) ladenDazu(ziel.value); return true; }
  if (ziel?.id === 'inv-passt-text') {
    // Enter: den ersten Treffer verbinden
    const erster = $('#inv-passt-treffer [data-inv-passt-dazu]');
    if (erster) passtAendern(erster.dataset.invPasstDazu, true);
    return true;
  }
  if (ziel?.id === 'inv-code') { ziel.blur(); inventarJetztSpeichern(); return true; }
  return false;
}

/** Eine Liste anlegen oder ändern (das Formular). true, wenn es hierher gehörte. */
export function absendenInventar(ev) {
  if (ev.target.id !== 'inv-liste-form') return false;
  ev.preventDefault();
  const name = String($('#inv-liste-name')?.value || '').trim();
  if (!name) { $('#inv-liste-name')?.focus(); return true; }
  const l = liste(ev.target.dataset.id);
  const wahl = $('#inv-liste-eltern');
  let eltern = wahl ? (liste(wahl.value) ? wahl.value : null) : (l ? elternVon(inv(), l)?.id || null : (liste(zustand.liste) ? zustand.liste : null));
  if (!l) { listeAnlegen(name, formBild, eltern); return true; }
  const vorher = elternVon(inv(), l)?.id || null;
  // Inzwischen (anderes Gerät) in sich selbst oder zu tief geraten: bleibt, wo sie ist
  if (eltern !== vorher && !elternErlaubt(l, eltern)) { melde('Dorthin geht die Liste nicht – sie bleibt, wo sie ist.'); eltern = vorher; }
  // In eine andere Liste verschoben: dort ans Ende
  app.aendern(opInvListe({ ...l, name, bild: formBild, eltern, reihe: eltern === vorher ? l.reihe : naechsteReihe(unterlisten(inv(), eltern)) }, app.name()));
  zustand.bearbeiten = false;
  neuZeichnen();
  return true;
}
