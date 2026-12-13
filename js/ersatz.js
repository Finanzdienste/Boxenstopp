/*
 * „Stattdessen genommen“ (Tobi, 13.12.2026: Amy macht vieles ungefähr, nimmt
 * mehr vom einen, wenn das andere fehlt, und immer Knoblauchgranulat statt
 * Knoblauch – „dass meine Nährstoffziele trotzdem möglichst eingehalten
 * werden“). Je Rezept und Zutat, was diesmal stattdessen drin ist; und je
 * Zutat, was ihr immer stattdessen nehmt. Die App rechnet die Nährwerte pro
 * Box neu und sagt, wie man ausgleicht. Ohne DOM, tests/test-ersatz.mjs.
 *
 * In liste.json:
 *   ersatz: { <rid>: { <k>: { zeile: '200 g Skyr' | '', at, by } } }   diesmal ('' = weggelassen)
 *   immer:  { <k>: { name: 'Knoblauchgranulat', at, by } }              bei euch immer so
 */
import { zutatLesen, gramm } from './amy.js';

export const MAX_ERSATZ_REZEPTE = 30;
export const MAX_IMMER = 40;
const RID = /^[a-z0-9][a-z0-9-]{0,60}$/;
const SCHL = /^[a-z0-9:][a-z0-9:äöüß_-]{0,80}$/i;
const istObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const txt = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const wer = (e) => ({ at: txt(e.at, 40), by: txt(e.by, 40) || null });

function kuerzen(s, max) {
  const ids = Object.keys(s);
  if (ids.length > max) for (const id of ids.sort((a, b) => String(s[a].at).localeCompare(String(s[b].at))).slice(0, ids.length - max)) delete s[id];
  return s;
}

export function ersatzBereinigen(x) {
  const s = {};
  if (!istObj(x)) return s;
  for (const [rid, je] of Object.entries(x)) {
    if (!RID.test(rid) || !istObj(je)) continue;
    const r = {};
    for (const [k, e] of Object.entries(je).slice(0, 60)) if (SCHL.test(k) && istObj(e) && typeof e.zeile === 'string') r[k] = { zeile: txt(e.zeile, 80), ...wer(e) };
    if (Object.keys(r).length) s[rid] = r;
  }
  return kuerzen(s, MAX_ERSATZ_REZEPTE);
}

export function immerBereinigen(x) {
  const s = {};
  if (!istObj(x)) return s;
  for (const [k, e] of Object.entries(x)) {
    const name = istObj(e) ? txt(e.name, 60) : '';
    if (SCHL.test(k) && name) s[k] = { name, ...wer(e) };
  }
  return kuerzen(s, MAX_IMMER);
}

/** zeile: was stattdessen drin ist ('' = weggelassen); null nimmt den Ersatz zurück. */
export const opErsatz = (rid, k, zeile, by, at = new Date().toISOString()) => ({ typ: 'ersatz', rid, k, zeile, by: by || null, at });
/** name: was ihr immer stattdessen nehmt; null: wieder wie im Rezept. */
export const opImmer = (k, name, by, at = new Date().toISOString()) => ({ typ: 'immer', k, name, by: by || null, at });

export function ersatzAnwenden(s, op) {
  if (op.typ === 'immer') {
    if (!istObj(s.immer)) s.immer = {};
    if (!SCHL.test(String(op.k || ''))) return;
    const name = txt(op.name, 60);
    if (op.name === null || !name) delete s.immer[op.k];
    else s.immer[op.k] = { name, ...wer(op) };
    kuerzen(s.immer, MAX_IMMER);
    return;
  }
  if (!istObj(s.ersatz)) s.ersatz = {};
  if (!RID.test(String(op.rid || '')) || !SCHL.test(String(op.k || ''))) return;
  if (op.zeile === null || typeof op.zeile !== 'string') {
    if (s.ersatz[op.rid]) { delete s.ersatz[op.rid][op.k]; if (!Object.keys(s.ersatz[op.rid]).length) delete s.ersatz[op.rid]; }
    return;
  }
  s.ersatz[op.rid] = { ...(s.ersatz[op.rid] || {}), [op.k]: { zeile: txt(op.zeile, 80), ...wer(op) } };
  kuerzen(s.ersatz, MAX_ERSATZ_REZEPTE);
}

/** Was eine ältere App-Fassung weggelassen hat, kommt dazu – Vorhandenes bleibt. */
export function ersatzZusammen(s, x) {
  if (!istObj(s.ersatz)) s.ersatz = {};
  for (const [rid, je] of Object.entries(ersatzBereinigen(x))) s.ersatz[rid] = { ...je, ...(s.ersatz[rid] || {}) };
  kuerzen(s.ersatz, MAX_ERSATZ_REZEPTE);
}
export function immerZusammen(s, x) {
  if (!istObj(s.immer)) s.immer = {};
  for (const [k, e] of Object.entries(immerBereinigen(x))) if (!s.immer[k]) s.immer[k] = e;
  kuerzen(s.immer, MAX_IMMER);
}

/* ------------------------------------------------------------ Umrechnen */

// Bekannte Tauschpaare: wie viel vom Ersatz einer Einheit vom Original entspricht
const UMRECHNEN = [
  { von: /knoblauch/i, nach: /granulat|pulver|getrocknet/i, text: '1 Zehe ≈ ¼ TL', je: { Zehe: 0.25, Stk: 0.25 }, u: 'TL' },
  { von: /zwiebel/i, nach: /granulat|pulver/i, text: '1 Zwiebel ≈ 1 TL', je: { Stk: 1 }, u: 'TL' },
  { von: /ingwer/i, nach: /gemahlen|pulver/i, text: '1 cm frisch ≈ ¼ TL gemahlen', je: { cm: 0.25 }, u: 'TL' },
  { von: /petersilie|schnittlauch|basilikum|koriander|dill|thymian|rosmarin|oregano/i, nach: /getrocknet|tk|tiefk/i, text: 'getrocknet: etwa ⅓ der Menge' },
  { von: /zitrone|limette/i, nach: /saft/i, text: '1 Frucht ≈ 3 EL Saft' },
];

/** Der Hinweis zum Umrechnen („1 Zehe ≈ ¼ TL“) – und die Menge für dieses Rezept, wenn sie sich rechnen lässt. */
export function umrechnung(it, name) {
  const u = UMRECHNEN.find((x) => x.von.test(`${it?.k || ''} ${it?.n || ''}`) && x.nach.test(String(name || '')));
  if (!u) return null;
  const f = u.je?.[it?.u];
  const menge = f && typeof it.q === 'number' ? bruch(it.q * f) : '';
  return { text: u.text, menge: menge ? `${menge} ${u.u}` : '' };
}
function bruch(x) {
  const ganz = Math.floor(x + 1e-9);
  const rest = x - ganz;
  const b = [[0.125, '⅛'], [0.25, '¼'], [0.5, '½'], [0.75, '¾']].reduce((best, [w, z]) => (Math.abs(rest - w) < Math.abs(rest - best[0]) ? [w, z] : best), [0, '']);
  if (rest > 0.875) return String(ganz + 1);
  return `${ganz || ''}${b[1]}` || '0';
}

/* ------------------------------------------------------------- Rechnen */

const ARTEN = ['kcal', 'p', 'kh', 'f'];
const mal = (pro100, g) => Object.fromEntries(ARTEN.map((a) => [a, ((pro100?.[a] || 0) * g) / 100]));

/**
 * Die Nährwerte des Rezepts mit dem Ersatz: total [kcal, p, kh, f] fürs ganze
 * Rezept, pro Box, und je geänderter Zutat, was sich ändert. Unbekannte
 * Ersatz-Zutaten (keine Nährwerte, keine Gramm) zählen wie das Original –
 * sie stehen in `unbekannt`. Gewürze und Kräuter ohne Nährwerte ändern nichts.
 * daten = { katalog, naehrwerte, boxen }
 */
export function mitErsatz(r, { diesmal = {}, immer = {} } = {}, daten = {}) {
  const t = Array.isArray(r?.total) ? r.total : [0, 0, 0, 0];
  const summe = { kcal: t[0], p: t[1], kh: t[2], f: t[3] };
  const aenderungen = [];
  const unbekannt = [];
  for (const it of r?.items || []) {
    if (!it.k) continue;
    const d = diesmal[it.k];
    const im = immer[it.k];
    if (!d && !im) continue;
    const alt = it.pro100 && Number.isFinite(it.g) ? mal(it.pro100, it.g) : null;
    let neu = null;
    let zeile = '';
    if (d) {
      zeile = d.zeile;
      if (!zeile) neu = mal({}, 0); // weggelassen
      else {
        const z = zutatLesen(zeile, daten.katalog || {});
        const g = gramm(z, daten);
        const p100 = daten.naehrwerte?.[z.k]?.pro100;
        if (p100 && g !== null) neu = mal(p100, g);
        else if (z.gewuerz) neu = mal({}, 0);
      }
    } else {
      zeile = im.name;
      // Immer so: dieselbe Menge vom Ersatz, wenn die App seine Nährwerte kennt (Gewürze, Granulat: fast nichts)
      const z = zutatLesen(im.name, daten.katalog || {});
      const p100 = daten.naehrwerte?.[z.k]?.pro100;
      if (umrechnung(it, im.name) || z.gewuerz) neu = mal({}, 0);
      else if (p100 && Number.isFinite(it.g)) neu = mal(p100, it.g);
    }
    if (!alt) continue;
    if (!neu) { unbekannt.push(zeile); continue; }
    const diff = Object.fromEntries(ARTEN.map((a) => [a, neu[a] - alt[a]]));
    for (const a of ARTEN) summe[a] += diff[a];
    aenderungen.push({ k: it.k, n: it.n, zeile, immer: !d, diff });
  }
  const n = Math.max(1, Number(daten.boxen) || 8);
  const proBox = Object.fromEntries(ARTEN.map((a) => [a, summe[a] / n]));
  return { summe, proBox, aenderungen, unbekannt, n };
}

/**
 * Wie man ausgleicht, was der Ersatz am Ziel pro Box verschiebt – höchstens
 * zwei Sätze, nur wenn es sich lohnt (Eiweiß mehr als 3 g unter dem Ziel,
 * mehr als 40 kcal darüber). ziel = { kcal, p, kh, f } pro Box.
 */
export function ausgleich(proBox, ziel, n = 8) {
  const tipps = [];
  const pFehlt = (ziel?.p || 0) - proBox.p;
  if (pFehlt > 3) {
    // Skyr: 11 g Eiweiß, 63 kcal je 100 g – in die Sauce oder als Dip
    const g = Math.ceil((pFehlt * n) / 0.11 / 50) * 50;
    tipps.push({ art: 'p', text: `Eiweiß ${nf(pFehlt)} g pro Box unter dem Ziel: ${g} g Skyr oder Magerquark dazu (in die Sauce oder als Dip)` });
  }
  const kcalZuViel = proBox.kcal - (ziel?.kcal || 0);
  if (kcalZuViel > 40) {
    const fettZuViel = proBox.f - (ziel?.f || 0);
    if (fettZuViel > 3) {
      const g = Math.round((Math.min(kcalZuViel, fettZuViel * 9) * n) / 9 / 5) * 5;
      tipps.push({ art: 'f', text: `${Math.round(kcalZuViel)} kcal pro Box über dem Ziel, vor allem Fett: beim nächsten Mal etwa ${g} g weniger Öl, Butter oder Sahne` });
    } else {
      const g = Math.round((kcalZuViel * n) / 3.5 / 10) * 10;
      tipps.push({ art: 'kh', text: `${Math.round(kcalZuViel)} kcal pro Box über dem Ziel: etwa ${g} g weniger Reis, Nudeln oder Kartoffeln (roh gewogen)` });
    }
  }
  return tipps;
}
const nf = (x) => String(Math.round(x * 10) / 10).replace('.', ',');
