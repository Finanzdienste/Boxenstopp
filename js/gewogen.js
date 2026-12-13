/*
 * Was die Waage beim Kochen gemessen hat – je Rezept die Gramm je Zutat und
 * die Boxen –, für die ganze Liste (Tobi, 13.12.2026: „dass meine
 * Nährstoffziele trotzdem möglichst eingehalten werden“, auch wenn Amy kocht).
 * Bis v104 lag es nur im Handy, das gewogen hat (boxenstopp.gewogen.v1). Ohne
 * DOM, tests/test-genau.mjs prüft es in Node.
 *
 * In liste.json unter `gewogen`: { <rid>: { zutaten: { <k>: g }, boxen: [g…], at, by } }
 *
 * Dazu genauZutaten: die paar Zutaten eines Rezepts, die die Nährwerte
 * bestimmen – die sollte man abwiegen, der Rest geht nach Gefühl.
 */

export const MAX_GEWOGEN = 30;
const RID = /^[a-z0-9][a-z0-9-]{0,60}$/;
const SCHL = /^[a-z0-9:][a-z0-9:äöüß_-]{0,80}$/i;
const istObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const gramm = (g) => { const x = Math.round(Number(g)); return Number.isFinite(x) && x >= 0 && x <= 30000 ? x : null; };

export function eintragBereinigen(e) {
  if (!istObj(e)) return null;
  const zutaten = {};
  if (istObj(e.zutaten)) for (const [k, g] of Object.entries(e.zutaten).slice(0, 60)) { const x = gramm(g); if (SCHL.test(k) && x !== null) zutaten[k] = x; }
  const boxen = Array.isArray(e.boxen) ? e.boxen.slice(0, 20).map(gramm).filter((x) => x !== null) : [];
  return { zutaten, boxen, at: typeof e.at === 'string' ? e.at.slice(0, 40) : '', by: typeof e.by === 'string' ? e.by.slice(0, 40) : null };
}

function beschneiden(s) {
  const ids = Object.keys(s);
  if (ids.length > MAX_GEWOGEN) for (const id of ids.sort((a, b) => String(s[a].at).localeCompare(String(s[b].at))).slice(0, ids.length - MAX_GEWOGEN)) delete s[id];
  return s;
}

export function gewogenBereinigen(x) {
  const s = {};
  if (!istObj(x)) return s;
  for (const [rid, e] of Object.entries(x)) {
    const b = RID.test(rid) ? eintragBereinigen(e) : null;
    if (b) s[rid] = b;
  }
  return beschneiden(s);
}

/**
 * Gemessen: zutaten kommen zu den schon gewogenen dazu, boxen ersetzen die
 * alten; neu (der Topf wird leer gewogen, ein neuer Durchgang) vergisst die Boxen.
 */
export const opGewogen = (rid, { zutaten = null, boxen = null, neu = false } = {}, by = null, at = new Date().toISOString()) => ({ typ: 'gewogen', rid, zutaten, boxen, neu: !!neu, by: by || null, at });
export const opGewogenWeg = (rid) => ({ typ: 'gewogenWeg', rid });

export function gewogenAnwenden(s, op) {
  if (!istObj(s.gewogen)) s.gewogen = {};
  if (!RID.test(String(op.rid || ''))) return;
  if (op.typ === 'gewogenWeg') { delete s.gewogen[op.rid]; return; }
  const alt = s.gewogen[op.rid] || { zutaten: {}, boxen: [] };
  const neu = eintragBereinigen({
    zutaten: { ...(alt.zutaten || {}), ...(istObj(op.zutaten) ? op.zutaten : {}) },
    boxen: Array.isArray(op.boxen) ? op.boxen : (op.neu ? [] : alt.boxen),
    at: op.at, by: op.by,
  });
  if (neu) s.gewogen[op.rid] = neu;
  beschneiden(s.gewogen);
}

/** Was eine ältere App-Fassung weggelassen hat (oder nur ein Handy kannte), kommt dazu – Vorhandenes bleibt. */
export function gewogenZusammen(s, x) {
  if (!istObj(s.gewogen)) s.gewogen = {};
  for (const [rid, e] of Object.entries(gewogenBereinigen(x))) if (!s.gewogen[rid]) s.gewogen[rid] = e;
  beschneiden(s.gewogen);
}

/* ------------------------------------------------------------ Hier genau */

const ANTEIL = 0.15;
const ARTEN = ['kcal', 'p', 'kh', 'f'];
/**
 * Die Zutaten (Schlüssel k), die mindestens 15 % der Kalorien, des Eiweißes,
 * der Kohlenhydrate oder des Fetts im Rezept bringen – meist 3 bis 5: Fleisch,
 * Reis oder Nudeln, Sahne, Butter, Käse. Gewürze und Gemüse sind fast nie dabei.
 */
export function genauZutaten(r, anteil = ANTEIL) {
  const its = (r?.items || []).filter((it) => it.k && it.pro100 && Number.isFinite(it.g) && it.g > 0);
  const summe = ARTEN.map((a) => its.reduce((s, it) => s + (it.g * (it.pro100[a] || 0)) / 100, 0));
  const aus = new Set();
  for (const it of its) {
    if (ARTEN.some((a, j) => summe[j] > 0 && (it.g * (it.pro100[a] || 0)) / 100 / summe[j] >= anteil)) aus.add(it.k);
  }
  return aus;
}
