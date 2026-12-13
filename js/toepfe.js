/*
 * Eure Töpfe (Tobi, 13.12.2026: „damit man die Töpfe vorher nicht jedes Mal
 * neu wiegen muss“): Jeder Topf, jede Schüssel einmal mit Namen und
 * Leergewicht – für die ganze Liste, also auf allen Handys. Im Rechner tippt
 * man ihn an statt zu wiegen; wiegt die Waage doch leer, erkennt die App ihn
 * am Gewicht. Ohne DOM, tests/test-toepfe.mjs prüft es in Node.
 *
 * In liste.json unter `toepfe`: { <t-…>: { id, name, g, at, by } }
 */

export const MAX_TOEPFE = 20;
const ID = /^t-[a-z0-9]{4,24}$/;
const istObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/** Ein Topf, wie er gespeichert wird – oder null, wenn er unbrauchbar ist. */
export function topfBereinigen(t, id = t?.id) {
  if (!istObj(t) || !ID.test(String(id || ''))) return null;
  const name = typeof t.name === 'string' ? t.name.replace(/\s+/g, ' ').trim().slice(0, 40) : '';
  const g = Math.round(Number(t.g));
  if (!name || !Number.isFinite(g) || g < 20 || g > 20000) return null;
  return { id, name, g, at: typeof t.at === 'string' ? t.at.slice(0, 40) : '', by: typeof t.by === 'string' ? t.by.slice(0, 40) : null };
}

export function toepfeBereinigen(x) {
  const s = {};
  if (!istObj(x)) return s;
  for (const [id, t] of Object.entries(x)) {
    const b = topfBereinigen(t, id);
    if (b) s[id] = b;
  }
  return beschneiden(s);
}

function beschneiden(s) {
  const ids = Object.keys(s);
  if (ids.length > MAX_TOEPFE) for (const id of ids.sort((a, b) => String(s[a].at).localeCompare(String(s[b].at))).slice(0, ids.length - MAX_TOEPFE)) delete s[id];
  return s;
}

export const neueTopfId = () => `t-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** Merken oder umbenennen/neu wiegen (dieselbe id). */
export const opTopf = (id, name, g, by, at = new Date().toISOString()) => ({ typ: 'topf', id, name, g, by: by || null, at });
export const opTopfWeg = (id) => ({ typ: 'topfWeg', id });

/** Die beiden Ops auf den Stand s anwenden (aus liste.js aendere). */
export function topfAnwenden(s, op) {
  if (!istObj(s.toepfe)) s.toepfe = {};
  if (op.typ === 'topfWeg') { delete s.toepfe[op.id]; return; }
  const t = topfBereinigen(op, op.id);
  if (!t) return;
  s.toepfe[t.id] = t;
  beschneiden(s.toepfe);
}

/** Was eine ältere App-Fassung weggelassen hat, kommt dazu – Vorhandenes bleibt. */
export function toepfeZusammen(s, x) {
  if (!istObj(s.toepfe)) s.toepfe = {};
  for (const [id, t] of Object.entries(toepfeBereinigen(x))) if (!s.toepfe[id]) s.toepfe[id] = t;
  beschneiden(s.toepfe);
}

/** Wie nah ein Gewicht an einem Topf sein muss: ± 1,5 %, mindestens ± 15 g. */
export const toleranz = (g) => Math.max(15, Math.round(g * 0.015));

/** Der Topf, der zu diesem Leergewicht passt (der nächste in der Toleranz) – oder null. */
export function topfZuGewicht(toepfe, g) {
  if (!Number.isFinite(g)) return null;
  let best = null;
  for (const t of Object.values(toepfe || {})) {
    const d = Math.abs(t.g - g);
    if (d <= toleranz(t.g) && (!best || d < Math.abs(best.g - g))) best = t;
  }
  return best;
}

/** Leichteste zuerst – so stehen sie im Rechner. */
export const toepfeSortiert = (toepfe) => Object.values(toepfe || {}).sort((a, b) => a.g - b.g || a.name.localeCompare(b.name, 'de'));

/*
 * Was die Waage zuletzt gezeigt hat (Tobi, 13.12.2026: „dass du auch Zugriff
 * auf solche Infos hast, wie viel der Topf in Amys App gewogen hat“): das
 * letzte Leergewicht und das letzte „Mit Essen“, für die ganze Liste – so
 * steht es in liste.json und nicht nur im Handy, das gewogen hat.
 *
 * In liste.json unter `topfZuletzt`: { leer: { g, at, by }, voll: { g, rid, at, by } }
 */
const RID = /^[a-z0-9][a-z0-9-]{0,60}$/;
function messungBereinigen(m, mitRid) {
  if (!istObj(m)) return null;
  const g = Math.round(Number(m.g));
  if (!Number.isFinite(g) || g < 20 || g > 30000) return null;
  const b = { g, at: typeof m.at === 'string' ? m.at.slice(0, 40) : '', by: typeof m.by === 'string' ? m.by.slice(0, 40) : null };
  if (mitRid) { if (!RID.test(String(m.rid || ''))) return null; b.rid = m.rid; }
  return b;
}
export function zuletztBereinigen(x) {
  const s = {};
  if (!istObj(x)) return s;
  const leer = messungBereinigen(x.leer, false);
  const voll = messungBereinigen(x.voll, true);
  if (leer) s.leer = leer;
  if (voll) s.voll = voll;
  return s;
}
/** art: 'leer' | 'voll'; rid nur bei voll. */
export const opTopfGewogen = (art, g, { rid = null, by = null, at = new Date().toISOString() } = {}) => ({ typ: 'topfGewogen', art, g, rid, by, at });
export function gewogenAnwenden(s, op) {
  if (op.art !== 'leer' && op.art !== 'voll') return;
  const m = messungBereinigen(op, op.art === 'voll');
  if (!m) return;
  if (!istObj(s.topfZuletzt)) s.topfZuletzt = {};
  // Die neuere Messung gewinnt (zwei Handys, eins offline)
  const alt = s.topfZuletzt[op.art];
  if (alt && String(alt.at) > String(m.at)) return;
  s.topfZuletzt[op.art] = m;
}
