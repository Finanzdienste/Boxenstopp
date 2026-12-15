/*
 * Amys Rezepte – ohne DOM, damit die Tests alles hier direkt in Node prüfen.
 *
 * Amy schreibt ihre Rezepte selbst: eine Zutat je Zeile („500 g
 * Hähnchenbrust“, „2 Zwiebeln“, „1 Dose Kokosmilch“, „Salz“), ein Schritt je
 * Zeile („Zwiebeln würfeln“, „20 Min. backen“). Gespeichert wird genau das,
 * was sie getippt hat – in liste.json unter `amy`, für beide Handys –, und
 * die App liest es bei jedem Zeichnen neu:
 *
 *   Zutaten   Menge, Einheit, Name. Über den Namen der Katalog-Schlüssel
 *             (angebote.js schluesselRaten): Dann teilt sich die Zutat auf
 *             der Einkaufsliste eine Zeile mit den festen Rezepten, und die
 *             App kennt Nährwerte und Richtpreis. Unbekanntes bekommt einen
 *             eigenen Schlüssel (amyz-…) und eine geratene Abteilung. Was
 *             auf der Liste zusammengelegt wurde („leckere Dino nuggies“ ist
 *             dasselbe wie „Dino nuggets“) oder in eine andere Abteilung
 *             verschoben, gilt hier auch (stand.gleich, stand.abteilungen).
 *   Tags      die sie selbst vergibt („bauchfreundlich“, „gesund“) – sie
 *             stehen in liste.json unter `amyTags`, nicht im Rezept.
 *   Schritte  Zeiten im Text werden zum Timer (zeiten.js timerPlan); eine
 *             kurze Zeile mit Doppelpunkt am Ende („Soße:“) beginnt einen
 *             neuen Abschnitt.
 *   Zeit      was sie angibt – sonst geschätzt (Garzeiten plus ein paar
 *             Minuten je Arbeitsschritt). Hat sie es einmal gekocht und dabei
 *             abgehakt, gilt die gemessene Zeit (tempo.js).
 *
 * Ein Rezept im Stand:
 *
 *   { id: 'amy-pancakes-x7k2', name, bild, portionen, zeit, zutaten: [Zeile],
 *     schritte: [Zeile], notiz, by, at, geaendert }
 */
import { schluesselRaten } from './angebote.js';
import { abteilung, nameSchluessel, umleiten } from './format.js';
import { kostenMenge } from './kosten.js';
import { textMinuten } from './zeiten.js';
import { AMY_BILDER } from './bilder.js';

export const AMY_ID = /^amy-[a-z0-9-]{1,60}$/;
export const MAX_AMY = 60;
const MAX_ZEILEN = 40;

const istObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const text = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const zeilen = (v, max) => (Array.isArray(v) ? v : typeof v === 'string' ? v.split('\n') : [])
  .map((z) => text(z, max)).filter(Boolean).slice(0, MAX_ZEILEN);

/** „Omas Pfannkuchen!“ → „omas-pfannkuchen“ */
export function slug(t) {
  return String(t || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'rezept';
}
export const neueAmyId = (name) => `amy-${slug(name).slice(0, 30)}-${Math.random().toString(36).slice(2, 6)}`;

/* ------------------------------------------------------------------ Tags */

export const MAX_TAGS = 8;
const TAG_LAENGE = 24;
/** Was die App vorschlägt, solange Amy noch keine eigenen Tags hat. */
export const TAG_VORSCHLAEGE = ['gesund', 'bauchfreundlich', 'schnell', 'vegetarisch', 'süß', 'Lieblingsrezept', 'Meal Prep', 'günstig'];

/** Tags aus beliebigem JSON: höchstens acht, je 24 Zeichen, ohne Doppelte (groß/klein egal). */
export function tagsBereinigen(roh) {
  const aus = [];
  const gesehen = new Set();
  for (const t of Array.isArray(roh) ? roh : []) {
    const x = typeof t === 'string' ? t.replace(/^[#\s]+/, '').replace(/[\p{Cc}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, TAG_LAENGE).trim() : '';
    if (!x || gesehen.has(x.toLowerCase())) continue;
    gesehen.add(x.toLowerCase());
    aus.push(x);
    if (aus.length >= MAX_TAGS) break;
  }
  return aus;
}
/** „gesund, schnell“ → ['gesund', 'schnell'] */
export const tagsAusText = (t) => String(t || '').split(/[,;\n]+/).map((x) => x.trim()).filter(Boolean);

/** Alle vergebenen Tags mit ihrer Anzahl, die häufigsten zuerst: [['gesund', 3], …] – nur für ids, wenn angegeben. */
export function alleTags(amyTags = {}, ids = null) {
  const je = new Map();
  for (const [id, liste] of Object.entries(amyTags || {})) {
    if (ids && !ids.has(id)) continue;
    for (const t of Array.isArray(liste) ? liste : []) {
      const e = je.get(t.toLowerCase()) || [t, 0];
      e[1] += 1;
      je.set(t.toLowerCase(), e);
    }
  }
  return [...je.values()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'de'));
}

/** Hat ein Rezept alle gewählten Tags? (groß/klein egal) */
export const hatTags = (tags, gewaehlt) => (gewaehlt || []).every((g) => (tags || []).some((t) => t.toLowerCase() === String(g).toLowerCase()));

/** Eine von sechs Pastellfarben je Tag – derselbe Tag hat immer dieselbe. */
export function tagFarbe(t) {
  let h = 0;
  for (const c of String(t).toLowerCase()) h = (h * 31 + c.codePointAt(0)) % 997;
  return h % 6;
}

/** Ein Rezept aus beliebigem JSON – oder null. */
export function amyBereinigen(roh) {
  if (!istObj(roh) || !AMY_ID.test(String(roh.id || ''))) return null;
  const name = text(roh.name, 80);
  if (!name) return null;
  const portionen = Math.round(Number(roh.portionen));
  const zeit = Math.round(Number(roh.zeit));
  return {
    id: roh.id,
    name,
    bild: AMY_BILDER.includes(roh.bild) ? roh.bild : AMY_BILDER[0],
    portionen: portionen >= 1 && portionen <= 30 ? portionen : 4,
    zeit: zeit > 0 && zeit <= 1440 ? zeit : 0,
    zutaten: zeilen(roh.zutaten, 120),
    schritte: zeilen(roh.schritte, 300),
    notiz: typeof roh.notiz === 'string' ? roh.notiz.trim().slice(0, 600) : '',
    by: text(roh.by, 40) || null,
    at: text(roh.at, 40),
    geaendert: text(roh.geaendert, 40),
  };
}

/* --------------------------------------------------------------- Zutaten */

const BRUCH = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125 };
// [Muster, Einheit auf der Liste, Faktor dorthin]
const EINHEITEN = [
  [/^(kg|kilo|kilogramm)$/, 'g', 1000], [/^(g|gr|gramm)$/, 'g', 1],
  [/^(l|liter|ltr)$/, 'ml', 1000], [/^(ml|milliliter)$/, 'ml', 1], [/^cl$/, 'ml', 10],
  [/^(el|essl(ö|oe)ffel)$/, 'EL', 1], [/^(tl|teel(ö|oe)ffel)$/, 'TL', 1],
  [/^(dosen?|ds)$/, 'Dose', 1], [/^(gl(ä|a)s(er)?)$/, 'Glas', 1], [/^(pck|pkg|p(ä|a)ckchen|packung(en)?|pack|pkt)$/, 'Pck', 1],
  [/^(bund|bd)$/, 'Bund', 1], [/^(zehen?)$/, 'Zehe', 1], [/^(st(ü|u)ck|stk|st)$/, 'Stk', 1],
  [/^becher$/, 'Becher', 1], [/^(prisen?)$/, 'Prise', 1], [/^(scheiben?)$/, 'Scheibe', 1], [/^(tassen?)$/, 'Tasse', 1],
  [/^handvoll$/, 'Handvoll', 1], [/^msp$/, 'Msp', 1], [/^(stangen?)$/, 'Stange', 1], [/^(knollen?)$/, 'Knolle', 1], [/^(k(ö|o)pfe?|kopf)$/, 'Kopf', 1],
  [/^(beutel|btl)$/, 'Beutel', 1], [/^(flaschen?|fl)$/, 'Flasche', 1], [/^(netz)$/, 'Netz', 1],
];
/* Was ein Stück ungefähr wiegt – für Nährwerte und damit „2 Zwiebeln“ zu den 300 g eines anderen Rezepts passt. */
const STUECK_G = { zwiebeln: 100, 'rote-zwiebeln': 100, moehren: 100, tomaten: 100, aepfel: 150, kartoffeln: 150, suesskartoffel: 300, zucchini: 300, gurke: 400, aubergine: 300, champignons: 20, brokkoli: 400, blumenkohl: 600, eier: 60 };
/* Löffel in Gramm, ungefähr – für Nährwerte und Kosten. */
const LOEFFEL_G = { EL: 12, TL: 4 };
/** „1 kleine Flasche …“, „1 großen Wrap“: Die Größe ist ein Zusatz, nicht Teil des Namens. */
const GROESSE = /^(?:sehr\s+)?(gro(?:ß|ss)|klein|mittelgro(?:ß|ss))(?:e[nrsm]?)?\s+/i;
/** Was man nicht einkauft: Wasser, Salz, Pfeffer. */
const NIE_KAUFEN = /^(?:(?:kaltes |warmes |heißes )?wasser|leitungswasser|eiswasser|salz|pfeffer|salz (?:und|&) pfeffer|salz, pfeffer|meersalz|jodsalz)$/i;

const zahlAus = (t) => Number(String(t).replace(',', '.'));
const gross = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);

/**
 * Eine Zeile lesen: „1½ EL Sojasauce“, „2–3 Zwiebeln, gewürfelt“, „1 Dose Kokosmilch (400 ml)“, „Salz“.
 * → { roh, name, q, u, a, h, k, kat, gewuerz, kaufen, zusammen }
 *   q/u  Menge und Einheit, wie sie auf die Liste kommen (q null, wenn keine dasteht)
 *   a    die Menge, wie sie im Rezept steht („1½ EL“), h ein Zusatz („gewürfelt“)
 *   k    Katalog-Schlüssel oder amyz-…; kat { n, c } für die Liste
 *   zusammen  true, wenn k von der Liste kommt (zusammengelegt mit einer anderen Zeile)
 * mehr = { gleich, abteilungen } aus dem Stand: Zusammengelegtes und Verschobenes.
 */
export function zutatLesen(zeile, katalog = {}, mehr = {}) {
  const roh = text(zeile, 120);
  let t = roh.replace(/^[-•*·]\s*/, '').replace(/^(?:ca\.|circa|etwa)\s+/i, '');
  // „150g+ 75g Cheddar“, „75 g + 35 g Gouda“, „2 + 1 Eier“: zwei Mengen (derselben Einheit) – zusammen, die Aufteilung als Zusatz
  let teile = '';
  const plus = t.match(/^(\d+(?:[.,]\d+)?)\s?(kg|g|ml|l|el|tl)?\.?\s*\+\s*(\d+(?:[.,]\d+)?)\s?(kg|g|ml|l|el|tl)?\.?(?=\s|$)/i);
  if (plus && (plus[4] ? !plus[2] || plus[2].toLowerCase() === plus[4].toLowerCase() : !plus[2])) {
    const e = plus[4] || '';
    const summe = Math.round((zahlAus(plus[1]) + zahlAus(plus[3])) * 100) / 100;
    teile = e ? `${plus[1]} ${e} + ${plus[3]} ${e}` : `${plus[1]} + ${plus[3]}`;
    t = `${String(summe).replace('.', ',')}${e ? ` ${e}` : ''}${t.slice(plus[0].length)}`;
  }
  let q = null;
  let menge = '';
  const m = t.match(/^(\d+(?:[.,]\d+)?)?(?:\s*\/\s*(\d+))?\s?([½¼¾⅓⅔⅛])?(?:\s*[-–]\s*(\d+(?:[.,]\d+)?))?(?=\s|[a-zA-ZäöüÄÖÜ]|$)/);
  if (m && (m[1] || m[3])) {
    let x = m[1] ? zahlAus(m[1]) : 0;
    if (m[2] && m[1]) x /= Number(m[2]) || 1;
    if (m[3]) x += BRUCH[m[3]];
    if (m[4]) x = Math.max(x, zahlAus(m[4])); // „2–3 Zwiebeln“: für den Einkauf die größere Zahl
    if (x > 0 && x < 100000) { q = x; menge = m[0].trim(); t = t.slice(m[0].length).trim(); }
  }
  let u = '';
  let faktor = 1;
  let groesse = '';
  const ohneGroesse = (mitMenge) => {
    const g = t.match(GROESSE);
    if (!g || groesse || g[0].length >= t.length) return;
    groesse = g[1].toLowerCase().replace(/ss$/, 'ß');
    if (mitMenge) menge = `${menge} ${g[0].trim()}`;
    t = t.slice(g[0].length).trim();
  };
  if (q !== null) {
    ohneGroesse(true);
    const w = t.match(/^([A-Za-zÄÖÜäöüß]+)\.?(?=\s|$)/);
    const e = w && EINHEITEN.find(([re]) => re.test(w[1].toLowerCase()));
    if (e) { u = e[1]; faktor = e[2]; menge = `${menge} ${w[0]}`; t = t.slice(w[0].length).trim(); }
  }
  ohneGroesse(false);
  t = t.replace(/^(?:x|×)\s+/, '');
  // Zusatz: „(400 ml)“ und alles nach dem ersten Komma
  let h = '';
  const klammer = t.match(/\s*\(([^)]*)\)\s*$/);
  if (klammer && klammer.index > 0) { h = klammer[1].trim(); t = t.slice(0, klammer.index).trim(); }
  // „(Dürüm)Wrap“: eine Klammer mitten im Namen ist auch ein Zusatz
  const mitte = t.match(/\(([^)]*)\)/);
  const rest = mitte ? `${t.slice(0, mitte.index)} ${t.slice(mitte.index + mitte[0].length)}`.replace(/\s+/g, ' ').trim() : '';
  if (mitte && rest) { h = [mitte[1].trim(), h].filter(Boolean).join(', '); t = rest; }
  const komma = t.indexOf(',');
  if (komma > 0 && !NIE_KAUFEN.test(t)) { h = [t.slice(komma + 1).trim(), h].filter(Boolean).join(', '); t = t.slice(0, komma).trim(); }
  if (groesse) h = [h, groesse].filter(Boolean).join(', ');
  if (teile) h = [teile, h].filter(Boolean).join(', ');
  const name = gross(t || roh);
  // „chicki nuggies“ – auf der Liste gesagt, was gemeint ist (liste.js gemeint): Liste, Nährwerte und Preis rechnen damit
  const gemeint = mehr?.gemeint?.[nameSchluessel(name)]?.name || '';
  const basis = gemeint || name;
  const k0 = schluesselRaten(basis, katalog);
  const eigen = k0 || `amyz-${slug(basis)}`;
  // Auf der Liste zusammengelegt? Dann gehört die Zutat zu dieser Zeile – auch für Nährwerte und Preis
  const g = mehr?.gleich;
  let k = umleiten(g, eigen);
  if (k === eigen && g && typeof g[nameSchluessel(basis)] === 'string') k = umleiten(g, nameSchluessel(basis));
  let kat = katalog[k] ? { n: katalog[k].n, c: katalog[k].c } : { n: basis, c: abteilung(basis, katalog) };
  const verschoben = mehr?.abteilungen?.[k] || mehr?.abteilungen?.[nameSchluessel(basis)];
  if (verschoben) kat = { ...kat, c: verschoben };
  if (q !== null && !u) u = k === 'knoblauch' && /zehe/i.test(name) ? 'Zehe' : 'Stk';
  const gewuerz = kat.c === 'gewuerz' || /^(salz|pfeffer)\b/i.test(name);
  return { roh, name, q: q === null ? null : Math.round(q * faktor * 100) / 100, u, a: menge, h, k, kat, gewuerz, kaufen: !NIE_KAUFEN.test(name) && !NIE_KAUFEN.test(roh), zusammen: k !== eigen };
}

/** Gramm einer Zutat – null, wenn die App es nicht weiß. */
export function gramm(z, { naehrwerte = {} } = {}) {
  if (z.q === null) return null;
  if (z.u === 'g' || z.u === 'ml') return z.q;
  if (LOEFFEL_G[z.u]) return z.q * LOEFFEL_G[z.u];
  if (z.u === 'Prise' || z.u === 'Msp') return 0;
  const n = naehrwerte[z.k];
  if (n && n.u === z.u && n.je) return z.q * n.je;
  if (z.u === 'Stk' && STUECK_G[z.k]) return z.q * STUECK_G[z.k];
  return null;
}

/**
 * Die Menge so, wie sie zur Zeile auf der Liste passt: „300 g Paprika“ bei
 * Paprika in Stück → 2 Stk.; „2 Zwiebeln“ bei Zwiebeln in Gramm → 200 g.
 */
export function listenMenge(z, { naehrwerte = {}, einheiten = {} } = {}) {
  if (z.q === null) return null;
  // Löffel und Prisen bleiben, wie sie dastehen – „2 EL“ versteht jeder
  if (LOEFFEL_G[z.u] || z.u === 'Prise' || z.u === 'Msp') return { q: z.q, u: z.u };
  const ziel = einheiten[z.k] || naehrwerte[z.k]?.u;
  if (!ziel || ziel === z.u) return { q: z.q, u: z.u };
  const g = gramm(z, { naehrwerte });
  if (g === null) return { q: z.q, u: z.u };
  if (ziel === 'g' || ziel === 'ml') return { q: Math.round(g), u: ziel };
  const je = naehrwerte[z.k]?.u === ziel ? naehrwerte[z.k].je : 0;
  return je ? { q: Math.max(1, Math.ceil(g / je - 0.15)), u: ziel } : { q: z.q, u: z.u };
}

/** Alle Zutaten eines Rezepts gelesen (mehr wie bei zutatLesen). */
export const zutatenVon = (r, katalog = {}, mehr = {}) => (r?.zutaten || []).map((z) => zutatLesen(z, katalog, mehr));

/**
 * Was „Alles auf die Einkaufsliste“ einträgt: alles außer Gewürzen, Wasser,
 * Salz und Pfeffer. Dieselbe Zutat zweimal im Rezept wird eine Zeile.
 * → [{ k, teil, kat }]
 */
export function amyEinkauf(r, daten = {}) {
  const je = new Map();
  for (const z of zutatenVon(r, daten.katalog || {}, daten)) {
    if (!z.kaufen || z.gewuerz) continue;
    const lm = listenMenge(z, daten);
    const da = je.get(z.k);
    if (!da) { je.set(z.k, { k: z.k, kat: z.kat, q: lm?.q ?? null, u: lm?.u || '', h: z.h, texte: [z.a || ''] }); continue; }
    if (lm && da.q !== null && da.u === lm.u) da.q = Math.round((da.q + lm.q) * 100) / 100;
    else da.q = null;
    da.texte.push(z.a || '');
  }
  return [...je.values()].map((x) => ({
    k: x.k,
    kat: x.kat,
    teil: x.q !== null ? { q: x.q, u: x.u, h: x.h ? x.h.slice(0, 80) : '' } : { t: x.texte.filter(Boolean).join(' + ').slice(0, 80) },
  }));
}

/** Eine Zutat einzeln auf die Liste – wie amyEinkauf, nur für eine Zeile. */
export function teilFuer(z, daten = {}) {
  const lm = listenMenge(z, daten);
  return lm ? { q: lm.q, u: lm.u, h: z.h ? z.h.slice(0, 80) : '' } : { t: z.a || '' };
}

/** Eine Zutatenzeile als Schlüssel für die Schätzung (amyWerte in der Liste): klein, ohne doppelte Leerzeichen. */
export const zeileSchluessel = (zeile) => String(zeile || '').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 120);

const zahlIn = (x, min, max) => {
  const n = Number(x);
  return Number.isFinite(n) && n >= min && n <= max ? Math.round(n * 10) / 10 : null;
};

/**
 * Eine Schätzung der KI für eine Zeile: { g, kcal, p, kh, f, eur } (Werte pro
 * 100 g) – oder null, wenn etwas nicht passt. Mit pk kommen die Werte von der
 * Packung (gescannt, pk = das Produkt): Sie gehen vor den Katalog, und eur
 * darf fehlen (null).
 */
export function wertBereinigen(w) {
  if (!w || typeof w !== 'object') return null;
  const g = zahlIn(w.g ?? w.gramm, 0, 10000);
  const kcal = zahlIn(w.kcal, 0, 950);
  const p = zahlIn(w.p, 0, 100);
  const kh = zahlIn(w.kh, 0, 100);
  const f = zahlIn(w.f, 0, 100);
  const eur = zahlIn(w.eur, 0, 100);
  const pk = typeof w.pk === 'string' ? w.pk.replace(/\s+/g, ' ').trim().slice(0, 80) : '';
  if ([g, kcal, p, kh, f].some((x) => x === null) || (eur === null && !pk) || p + kh + f > 105) return null;
  return pk ? { g, kcal, p, kh, f, eur, pk } : { g, kcal, p, kh, f, eur };
}

export const MAX_WERTE = 60;

/**
 * Die Schätzungen eines Rezepts, wie sie in der Liste stehen (amyWerte[id]):
 * { at, z: { [zeileSchluessel]: { g, kcal, p, kh, f, eur } } } – nur für
 * Zeilen, die das Rezept (r) noch hat. Leer: null.
 */
export function amyWertBereinigen(roh, r) {
  if (!roh || typeof roh !== 'object' || !roh.z || typeof roh.z !== 'object') return null;
  const da = r ? new Set((r.zutaten || []).map(zeileSchluessel)) : null;
  const z = {};
  for (const [k, w] of Object.entries(roh.z).slice(0, MAX_WERTE * 2)) {
    const b = wertBereinigen(w);
    if (b && k && k.length <= 120 && (!da || da.has(k))) z[k] = b;
    if (Object.keys(z).length >= MAX_WERTE) break;
  }
  return Object.keys(z).length ? { at: typeof roh.at === 'string' ? roh.at.slice(0, 40) : '', z } : null;
}

/** Was die KI für eine Zeile geschätzt hat (daten.werte: { [zeileSchluessel]: { g, kcal, p, kh, f, eur } }) – oder null. */
const schaetzungVon = (daten, z) => daten?.werte?.[zeileSchluessel(z.roh)] || null;

/** Die Werte von der Packung (gescannt) für eine Zeile – oder null. */
export const packungVon = (daten, z) => { const w = schaetzungVon(daten, z); return w?.pk ? w : null; };

/** Werte pro 100 g: von der Packung, sonst aus dem Katalog, sonst aus der Schätzung. */
function pro100Von(z, daten) {
  const w = schaetzungVon(daten, z);
  const n = daten.naehrwerte?.[z.k];
  if (n?.pro100 && !w?.pk) return n.pro100;
  return w ? { kcal: w.kcal, p: w.p, kh: w.kh, f: w.f } : null;
}

/** Gramm im Rezept: wie gramm(), sonst geschätzt (auch für Zeilen ohne Menge: „Feta“). */
const grammMitSchaetzung = (z, daten) => gramm(z, daten) ?? (schaetzungVon(daten, z)?.g ?? null);

/** Zählt die Zeile für Nährwerte und Preis? Gewürze, Salz und Wasser nicht. */
const zaehlt = (z) => z.kaufen && !z.gewuerz;

/**
 * Nährwerte pro Portion, so weit die App die Zutaten kennt – aus dem
 * Katalog, sonst aus der Schätzung der KI (daten.werte):
 * { kcal, p, kh, f, bekannt, geschaetzt, unbekannt: [Namen] }. unbekannt
 * sind Zutaten ohne Werte – auch ohne Menge („Feta“), Gewürze zählen nicht.
 */
export function amyNaehrwerte(r, daten = {}) {
  const s = { kcal: 0, p: 0, kh: 0, f: 0 };
  const unbekannt = [];
  let bekannt = 0;
  let geschaetzt = 0;
  for (const z of zutatenVon(r, daten.katalog || {}, daten)) {
    const p100 = pro100Von(z, daten);
    const g = grammMitSchaetzung(z, daten);
    if (p100 && g !== null) {
      for (const x of ['kcal', 'p', 'kh', 'f']) s[x] += (p100[x] || 0) * g / 100;
      bekannt++;
      if (!packungVon(daten, z) && (!daten.naehrwerte?.[z.k]?.pro100 || gramm(z, daten) === null)) geschaetzt++;
    } else if (zaehlt(z)) unbekannt.push(z.name);
  }
  const n = r?.portionen || 4;
  return { kcal: Math.round(s.kcal / n), p: Math.round(s.p / n * 10) / 10, kh: Math.round(s.kh / n * 10) / 10, f: Math.round(s.f / n * 10) / 10, bekannt, geschaetzt, unbekannt };
}

/** Euro für eine Zeile: Richtpreis aus dem Katalog, sonst die Schätzung – oder null. */
function kostenZeile(z, daten) {
  const g = gramm(z, daten);
  const e = g !== null && g > 0 ? kostenMenge(z.k, g, 'g', daten) : z.q !== null ? kostenMenge(z.k, z.q, z.u, daten) : null;
  if (e !== null) return { eur: e, geschaetzt: false };
  const w = schaetzungVon(daten, z);
  if (!w) return null;
  // Kennt der Katalog den Preis, nur die Menge nicht („1 Handvoll Parmesan“): Richtpreis mal geschätzte Gramm
  const mitG = w.g > 0 ? kostenMenge(z.k, w.g, 'g', daten) : null;
  if (mitG !== null) return { eur: mitG, geschaetzt: true };
  return Number.isFinite(w.eur) ? { eur: w.eur, geschaetzt: true } : null;
}

/** Kosten zum Richtpreis, sonst geschätzt: { gesamt, portion, luecken, geschaetzt } – luecken: Zutaten ohne Preis. */
export function amyKosten(r, daten = {}) {
  let gesamt = 0;
  let luecken = 0;
  let geschaetzt = 0;
  for (const z of zutatenVon(r, daten.katalog || {}, daten)) {
    if (!zaehlt(z)) continue;
    const e = kostenZeile(z, daten);
    if (e === null) luecken++;
    else { gesamt += e.eur; if (e.geschaetzt) geschaetzt++; }
  }
  return { gesamt, portion: gesamt / (r?.portionen || 4), luecken, geschaetzt };
}

/**
 * Die Zeilen, für die der App Nährwerte, Gramm oder Preis fehlen – das
 * schätzt die KI (amy-werte.js). Gewürze und was man nicht kauft nicht, und
 * was schon geschätzt ist (daten.werte) auch nicht. → [Zeile, wie sie im Rezept steht]
 */
export function offeneZeilen(r, daten = {}) {
  const offen = [];
  for (const z of zutatenVon(r, daten.katalog || {}, daten)) {
    if (!zaehlt(z) || schaetzungVon(daten, z)) continue;
    const naehrwerte = !!daten.naehrwerte?.[z.k]?.pro100 && gramm(z, daten) !== null;
    if (!naehrwerte || kostenZeile(z, daten) === null) offen.push(z.roh);
  }
  return [...new Set(offen)];
}

/* -------------------------------------------------------------- Schritte */

/** „Soße:“ oder „Für den Teig:“ – eine kurze Zeile mit Doppelpunkt am Ende ist eine Überschrift. */
const istUeberschrift = (z) => z.length <= 40 && /:\s*$/.test(z) && !/\d/.test(z);

/** Minuten eines Schritts: die Zeit aus dem Text, sonst grob nach der Länge (2–8 Min.). */
export function schrittMinuten(d) {
  const t = textMinuten(d);
  if (t) return t;
  return Math.min(8, Math.max(2, Math.round(String(d).length / 22)));
}

/** Die Schritte in Abschnitten wie bei den festen Rezepten: [{ t, schritte: [{ d, min }] }] */
export function amyAblauf(r) {
  const ablauf = [];
  let p = null;
  for (const z of r?.schritte || []) {
    if (istUeberschrift(z)) { p = { t: z.replace(/:\s*$/, ''), schritte: [] }; ablauf.push(p); continue; }
    if (!p) { p = { t: 'Zubereitung', schritte: [] }; ablauf.push(p); }
    p.schritte.push({ d: z, min: schrittMinuten(z) });
  }
  return ablauf.filter((x) => x.schritte.length);
}

/**
 * Ein Rezept, wie es Timer, Tempo, Lob und die Einkaufsliste verstehen
 * (id, name, short, ablauf, items mit Schlüssel und Abteilung).
 */
export function alsRezept(r, daten = {}) {
  const ablauf = amyAblauf(r);
  return {
    id: r.id,
    name: r.name,
    short: r.name.length > 22 ? `${r.name.slice(0, 21)}…` : r.name,
    amy: true,
    portionen: r.portionen,
    ablauf,
    items: zutatenVon(r, daten.katalog || {}, daten).map((z) => ({ k: z.k, n: z.name, kat: z.kat, q: z.q, u: z.u })),
    zeitAngabe: r.zeit || 0,
  };
}

/** Geschätzte Minuten ohne Messung: ihre Angabe, sonst Garzeiten plus Arbeitsschritte. */
export function amySchaetzung(r) {
  if (r?.zeit) return r.zeit;
  return amyAblauf(r).reduce((n, p) => n + p.schritte.reduce((m, s) => m + s.min, 0), 0);
}
