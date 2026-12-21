/*
 * Reiter „Rezepte“: die Boxen im Raster und ein Rezept im Detail.
 *
 * Das Detail wird beim Öffnen einmal gebaut. Wenn sich die Liste ändert
 * (auch vom anderen Handy), zeichnet detailAktualisieren() nur Knöpfe und
 * Haken neu – der Portionsrechner und die Kochschritte behalten, was man
 * gerade eingetippt oder abgehakt hat.
 *
 * Die Zubereitung ist eine Mise en place (werkzeug/rezepte.py): erst alles
 * in nummerierte Schalen vorbereiten, dann kochen, dann portionieren. Ein
 * Schritt ist eine Zeile zum Abhaken; „Schale 2“ im Text wird zum Schild mit
 * Nummer und Inhalt, Mengen werden fett.
 */
import { app, $, $$, ansicht, ansichtMerken, melde, zeigeReiter, istSchmal, lese, schreibe } from './kern.js';
import { esc, nf1, nfi, heute, tagKurz, abweichung, platzhalter } from './format.js';
import { dauer, timerPlan, timerDauer } from './zeiten.js';
import { tempoHaken, tempoZurueck, tempoZeit, tempoGelernt, tempoInfo, tempoLoeschen, tempoWiederherstellen, GRUPPEN_TEXT } from './tempo.js';
import { zahlwort } from './ki-rezept.js';
import { timerFuer, timerStarten, timerStoppen, timerText } from './timer.js';
import { pruefeFest, pilleHTML as vtPille, hinweisHTML as vtHinweis, zeichenHTML as vtZeichen, stufeVon as vtStufe, hatVertraeglich, wem as vtWem } from './ansicht-vertraeglich.js';
import { lobPruefen, lobGross, tierVorladen } from './lob.js';
import { euro, kostenRezept } from './kosten.js';
import { zutatImg, rezeptBildchen, bildPfad, fotoVon } from './bilder.js';
import { opNotiz, opNotizWeg } from './liste.js';
import { hatTeil, rezeptStand, einkaufsZutaten, opTeil, opTeilWeg, opGekocht, opBewerten, opAnpinnen, DAUMEN } from './liste.js';
import { verbrauchtVon, opKammerMenge } from './speisekammer.js';
import { schritte, schritteVon, schritteSetzen } from './kochstand.js';
import { hakenZaehlen, bleibtMerken, merkAufraeumen, abgelaufen, PIN_TAGE } from './anpinnen.js';
import { kochmodusOeffnen, KOCHMODUS_IC } from './kochmodus.js';
import { angepasstHTML, daneben } from './ansicht-ziel.js';
import { istEigen } from './profil.js';
import { resteRezeptZeichnen } from './ansicht-reste.js';
import { waageAnfordern, waageFreigeben, waageBeobachten, waageStand } from './waage.js';
import { wiegeplan, naehrwerteGewogen, boxenNaehrwerte } from './wiegen.js';
import { opGewogen, opGewogenWeg, genauZutaten } from './gewogen.js';
import { opErsatz, opImmer, mitErsatz, ausgleich, umrechnung } from './ersatz.js';
import { zutatLesen } from './amy.js';
import { kochHinweisPruefen } from './ansicht-kochhinweis.js';
import { opTopf, opTopfWeg, opTopfGewogen, topfZuGewicht, toepfeSortiert, neueTopfId } from './toepfe.js';

const TOPF = 'boxenstopp.topf.v1';
const TOPF_VOLL = 'boxenstopp.topf-voll.v1'; // { rid, g, at } – das letzte „Mit Essen“, damit es den Kochmodus überlebt
const GEWOGEN = 'boxenstopp.gewogen.v1'; // { <rid>: { zutaten: { <k>: g }, boxen: [g…], at } } – was die Waage gemessen hat (nur dieses Gerät)
const ZUGEKLAPPT = 'boxenstopp.zugeklappt.v1';

/** Darunter gilt ein Rezept als schnell – mit ehrlichen Zeiten ist keins unter einer Stunde. */
const SCHNELL = 90;
/*
 * Die Zeiten eines Rezepts in eurem Tempo (tempo.js) – gemerkt, bis das
 * Handy etwas Neues gelernt hat; das Raster fragt beim Filtern, Sortieren
 * und Zeichnen oft.
 */
const zeitMemo = new WeakMap();
export function zeitFuer(r) {
  const g = tempoGelernt();
  const m = zeitMemo.get(r);
  if (m && m.g === g) return m.z;
  const z = tempoZeit(r, g);
  zeitMemo.set(r, { g, z });
  return z;
}
const gesamtZeit = (r) => zeitFuer(r).gesamt;
const boxPreis = (r) => kostenRezept(r, app).box || 0;

export const FILTER = [
  ['alle', 'Alle', () => true],
  ['neu', 'Neu dazu', (r) => !!r.katalog],
  ['top', 'Daumen hoch', (r) => app.stand.bewertung?.[r.id]?.wert === 'hoch'],
  ['haehnchen', 'Hähnchen', (r) => r.protein.includes('Hähnchen')],
  ['rind', 'Rind', (r) => r.protein.includes('Rind')],
  ['pute', 'Pute', (r) => r.protein.includes('Pute')],
  ['reis', 'Reis', (r) => r.base === 'Reis'],
  ['nudeln', 'Nudeln', (r) => r.base === 'Nudeln'],
  ['kartoffel', 'Kartoffel & Co.', (r) => ['Kartoffeln', 'Süßkartoffel', 'Gnocchi'].includes(r.base)],
  ['bulgur', 'Bulgur & Co.', (r) => ['Bulgur', 'Couscous', 'Tortillas'].includes(r.base)],
  ['schnell', 'Unter 1½ Std.', (r) => gesamtZeit(r) < SCHNELL],
  ['liste', 'Auf der Liste', (r) => rezeptStand(app.stand, r).drauf],
  ['reste', 'Eigene', (r) => !!r.ki && !r.katalog],
  // Was Amy verträgt (ansicht-vertraeglich.js): nur da, wenn sie etwas eingetragen hat
  ['vertraeglich', 'Passt für Amy', (r) => !pruefeFest(r).nicht.length],
];
/**
 * Alle Rezepte fürs Raster: eigene (Resteverwertung, behalten) vorn, die
 * neuesten zuerst; ein angepasstes direkt vor seinem Original – dort, wo man
 * es gerade angepasst hat. Ist das Original weg (aus dem Katalog genommen),
 * steht es vorn bei den eigenen.
 */
function alleRezepte() {
  const eigene = app.kiRezepte.filter((r) => r.ki?.von?.gespeichert);
  const da = new Set(app.rezepte.map((r) => r.id));
  const vor = new Map();
  const vorn = [];
  for (const r of eigene) {
    const h = r.ki?.herkunft;
    if (h && da.has(h)) vor.set(h, [...(vor.get(h) || []), r]); else vorn.push(r);
  }
  return [...vorn, ...app.rezepte.flatMap((r) => [...(vor.get(r.id) || []), r])];
}
/* Preis und Reihenfolge: zusätzlich zum Chip, das Handy merkt sie sich (kern.js ansicht). */
export const PREISE = [1.75, 2, 2.25, 2.5];
export const SORTIERUNG = [['standard', 'Empfohlen'], ['preis', 'Günstigste'], ['zeit', 'Schnellste']];
/** 2 → „2 €“, 1.75 → „1,75 €“ – kurz, damit das Auswahlfeld aufs Handy passt. */
const preisKurz = (x) => `${Number.isInteger(x) ? x : x.toFixed(2).replace('.', ',')} €`;
const passtPreis = (r) => !ansicht.preis || (boxPreis(r) > 0 && boxPreis(r) <= ansicht.preis + 1e-9);
function sortiert(liste) {
  if (ansicht.sort === 'preis') return [...liste].sort((a, b) => (boxPreis(a) || 99) - (boxPreis(b) || 99));
  if (ansicht.sort === 'zeit') return [...liste].sort((a, b) => gesamtZeit(a) - gesamtZeit(b));
  return liste;
}
/* Suche: Name, Beschreibung, Zutaten – „curry“, „kichererbsen“, „ofen“. Wird nicht gemerkt. */
let suche = '';
const normal = (t) => String(t || '').toLowerCase().replace(/ß/g, 'ss').replace(/[äöü]/g, (c) => ({ ä: 'ae', ö: 'oe', ü: 'ue' })[c]);
export function suchtext(r) {
  return normal([r.name, r.short, r.desc, r.protein, r.base, r.method, ...(r.items || []).map((it) => it.n)].join(' '));
}
const passtSuche = (r) => !suche || suche.split(/\s+/).every((w) => suchtext(r).includes(w));
const boxen = (r) => r.portionen || 8;

const PFADE = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  list: '<path d="M10 6.5h10M10 12h10M10 17.5h10"/><path d="M3.8 6.6l1.3 1.3L7.6 5.4M3.8 12.1l1.3 1.3 2.5-2.5M3.8 17.6l1.3 1.3 2.5-2.5"/>',
  pin: '<path d="M7 3.5h10a1 1 0 0 1 1 1v16l-6-4-6 4v-16a1 1 0 0 1 1-1z"/>',
  runter: '<path d="M12 4.5v14M6.5 13l5.5 5.5 5.5-5.5"/>',
  weiter: '<path d="M9 5l7 7-7 7"/>',
  ki: '<path d="M11 3.5l1.9 5.1 5.1 1.9-5.1 1.9L11 17.5l-1.9-5.1-5.1-1.9 5.1-1.9z"/><path d="M18.5 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  preis: '<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.4 1.4 0 0 1 0 2l-6.7 6.7a1.4 1.4 0 0 1-2 0z"/><circle cx="8.2" cy="8.2" r="1.4"/>',
  sortieren: '<path d="M7 4v16M3.5 7.5L7 4l3.5 3.5M17 20V4M13.5 16.5L17 20l3.5-3.5"/>',
};
/*
 * Daumen: ein gemeinsamer pro Gericht (liste.js). Hoch und runter sind
 * dasselbe Bild, gedreht. Zur Seite ist dieselbe Hand – Ärmel links, Faust
 * wie bei hoch, ein einziger Umriss –, nur der Daumen liegt oben waagerecht
 * nach rechts: ein Keil, der am Ärmel mit dem Daumenballen anfängt und nur
 * kurz über die Faust hinausragt (lang und dünn sah er aus wie ein
 * Zeigefinger, das ganze Bild gedreht wie ein Fäustling).
 */
export const DAUMEN_TEXT = { hoch: 'Daumen hoch', mittel: 'Geht so', runter: 'Daumen runter' };
const HOCH = '<rect x="2.5" y="10" width="4.5" height="10.5" rx="1.2"/><path d="M7 11.2l3.6-7.1c1.6-.2 2.9 1.2 2.6 2.8L12.6 10H19a2 2 0 0 1 2 2.3l-1.2 6.4a2.2 2.2 0 0 1-2.2 1.8H7"/>';
const DAUMEN_SVG = {
  hoch: HOCH,
  mittel: '<rect x="2.5" y="7.2" width="4.5" height="11" rx="1.2"/><path d="M7 8.4c2.4-1.5 5-2.2 8-2.2h3.4a2.1 2.1 0 0 1 .3 4.2l-2.6.4a2 2 0 0 1 1.4 1.9v3.3a2.2 2.2 0 0 1-2.2 2.2H7"/>',
  runter: `<g transform="rotate(180 12 12)">${HOCH}</g>`,
};
export const daumenIc = (wert) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DAUMEN_SVG[wert] || ''}</svg>`;

export const ic = (name, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PFADE[name]}</svg>`;

let aktuell = null;
let zeilen = [];
/** Die Bereiche im Rezept, die zugeklappt sind (Zutaten, Zubereitung …) – das Handy merkt sie sich für alle Rezepte. */
const zugeklappt = new Set((lese(ZUGEKLAPPT, []) || []).filter((x) => typeof x === 'string'));
let rasterScroll = 0;

export const offenesRezept = () => aktuell;

/* ----------------------------------------------------------------- Raster */

export function filterZeichnen() {
  $('#chips').innerHTML = FILTER.map(([id, label]) => `<button type="button" class="chip" data-filter="${id}" aria-pressed="false">${esc(label)}<span class="n"></span></button>`).join('');
  const el = $('#sortier');
  if (el) {
    el.innerHTML = `<label class="sel">${ic('preis')}<select id="r-preis" aria-label="Höchstens so viel pro Box"><option value="0">Jeder Preis</option>${PREISE.map((x) => `<option value="${x}">Bis ${esc(preisKurz(x))}</option>`).join('')}</select></label>
<label class="sel">${ic('sortieren')}<select id="r-sort" aria-label="Rezepte sortieren">${SORTIERUNG.map(([id, t]) => `<option value="${id}">${esc(t)}</option>`).join('')}</select></label>`;
  }
}

/*
 * Das Bild eines Rezepts: das KI-Foto (r.bild aus daten/rezepte.json, für
 * gewünschte, KI- und Amys Rezepte aus daten/fotos.json – fotoVon), sonst
 * ein Ersatzbild aus den Bildchen der Hauptzutaten (Eiweiß, Beilage, Gemüse).
 */
function rezeptFoto(r, { gross = false, ohneFoto = false } = {}) {
  const foto = ohneFoto ? '' : fotoVon(r, app.fotos);
  if (foto) {
    return gross
      ? `<figure class="d-foto"><img src="${esc(foto)}" alt="${esc(r.name)}" decoding="async" width="800" height="600"><figcaption>KI-Bild</figcaption></figure>`
      : `<span class="box-foto"><img src="${esc(foto)}" alt="" loading="lazy" decoding="async" width="800" height="600"></span>`;
  }
  const bildchen = rezeptBildchen(r, app.katalog).map((b, i) => `<img class="e${i}" src="${bildPfad(b)}" alt="" loading="lazy" decoding="async" width="64" height="64">`).join('');
  return gross ? `<div class="d-foto d-foto-ersatz" aria-hidden="true">${bildchen}</div>` : `<span class="box-foto box-foto-ersatz" aria-hidden="true">${bildchen}</span>`;
}

/*
 * Ein Rezeptfoto, das nicht lädt (ohne Netz und noch nicht im Vorrat): statt
 * eines kaputten Bilds das Ersatzbild aus den Bildchen der Hauptzutaten.
 * Fehlerereignisse steigen nicht auf – darum beim Herabsteigen abfangen.
 */
document.addEventListener('error', (ev) => {
  const img = ev.target;
  if (img?.tagName !== 'IMG' || !/(^|\/)bilder\/(rezepte|eigene)\//.test(img.getAttribute('src') || '')) return;
  if (img.closest('.gepinnt-b')) { img.hidden = true; return; }
  const huelle = img.closest('.box-foto:not(.box-foto-ersatz), .d-foto:not(.d-foto-ersatz)');
  const gross = !!huelle?.classList.contains('d-foto');
  const r = app.nachId[(gross ? aktuell : img.closest('[data-open]')?.dataset.open) || ''];
  if (huelle && r) huelle.outerHTML = rezeptFoto(r, { gross, ohneFoto: true });
}, true);

/** Die Zeit auf der Karte – in eurem Tempo hervorgehoben. */
function zeitPille(r) {
  const z = zeitFuer(r);
  if (z.quelle === 'standard') return `<span class="box-time">${dauer(z.gesamt)}</span>`;
  const was = z.quelle === 'gemessen' ? `so lange hat es zuletzt gedauert (Standard ${dauer(z.standard)})` : `in deinem Tempo (Standard ${dauer(z.standard)})`;
  return `<span class="box-time is-tempo" title="${esc(was)}">${dauer(z.gesamt)}</span>`;
}

function karte(r) {
  const st = rezeptStand(app.stand, r);
  const c = app.stand.cooked[r.id];
  const tag = c ? tagKurz(c.at) : '';
  const b = app.stand.bewertung?.[r.id];
  const daumen = b ? `<span class="pill p-${b.wert}">${daumenIc(b.wert)}${DAUMEN_TEXT[b.wert]}</span>` : '';
  // Neu im Katalog (zwei Wochen lang): von wem; KI-Rezepte der Liste: woher
  const neu = r.katalog && Date.now() - Date.parse(r.katalog.at) < 14 * 24 * 3600 * 1000;
  const ki = r.katalog
    ? (neu ? `<span class="pill pill-neu">Neu${r.katalog.by ? ` · ${r.katalog.by === app.name() ? 'von dir' : `von ${esc(r.katalog.by)}`}` : ''}</span>` : '')
    : r.ki ? `<span class="pill pill-ki">${r.ki.herkunft ? 'Angepasst' : r.ki.von?.modus === 'wunsch' ? 'Neues Rezept' : 'Resteverwertung'}${boxen(r) !== 8 ? ` · ${boxen(r)} Boxen` : ''}</span>` : '';
  const ko = kostenRezept(r, app);
  const preis = ko.box > 0 ? `<span class="box-cost">≈ ${esc(euro(ko.box))}/Box</span>` : '';
  // Was das eigene Ziel verfehlt, ist an der Karte zu sehen (ansicht-ziel.js)
  const aus = daneben(r);
  return `<button type="button" class="box" data-open="${esc(r.id)}">
${rezeptFoto(r)}<span class="tape">${esc(r.short)}</span>${zeitPille(r)}
<span class="box-desc">${esc(r.desc)}</span>
<span class="box-meta">${esc(r.protein)} · ${esc(r.base)} · ${esc(r.method)}${preis}</span>
<span class="box-macros"><span${aus.includes('kcal') ? ' class="aus"' : ''}><b>${r.m.kcal}</b> kcal</span><span class="m-p${aus.includes('p') ? ' aus' : ''}">P ${nf1(r.m.p)}</span><span class="m-kh${aus.includes('kh') ? ' aus' : ''}">KH ${nf1(r.m.kh)}</span><span class="m-f${aus.includes('f') ? ' aus' : ''}">F ${nf1(r.m.f)}</span></span>
<span class="box-foot">${app.stand.gepinnt?.[r.id] ? `<span class="pill pill-pin">${ic('pin')}Läuft gerade</span>` : ''}${vtPille(pruefeFest(r))}${ki}${daumen}${st.drauf ? `<span class="pill pill-list">${ic('list')}Auf der Liste</span>` : ''}${tag ? `<span class="pill">Zuletzt gekocht ${esc(tag)}</span>` : ''}</span>
</button>`;
}

/** Oben bei den Rezepten: was gerade läuft (angepinnt, für beide), mit Foto und Fortschritt beim Kochen. */
function gepinntZeichnen() {
  const el = $('#gepinnt');
  if (!el) return;
  const laufen = Object.entries(app.stand.gepinnt || {})
    .filter(([rid]) => app.nachId[rid])
    .sort((a, b) => String(b[1].at).localeCompare(String(a[1].at)));
  el.hidden = !laufen.length;
  el.innerHTML = laufen.length ? `<h2 class="gepinnt-k">${ic('pin')}Läuft gerade</h2><div class="gepinnt-liste">${laufen.map(([rid, e]) => {
    const r = app.nachId[rid];
    const foto = fotoVon(r, app.fotos);
    const bild = foto
      ? `<img src="${esc(foto)}" alt="" width="64" height="48" decoding="async">`
      : `<span class="g-ersatz"><img src="${bildPfad(rezeptBildchen(r, app.katalog)[0] || 'pot-of-food')}" alt="" width="30" height="30"></span>`;
    const fertig = (schritte[rid] || []).length;
    const alle = (r.ablauf || []).reduce((n, p) => n + p.schritte.length, 0);
    const seit = e.at && !Number.isNaN(Date.parse(e.at)) ? `seit ${tagKurz(heute(new Date(e.at)))}` : '';
    const wer = e.by ? `von ${e.by === app.name() ? 'dir' : esc(e.by)}` : '';
    const was = [fertig && alle ? `${fertig} von ${alle} Schritten` : '', [wer, seit].filter(Boolean).join(' ')].filter(Boolean).join(' · ');
    return `<button type="button" class="gepinnt-b" data-open="${esc(rid)}">${bild}<span><b>${esc(r.name)}</b>${was ? `<small>${was}</small>` : ''}</span>${ic('weiter')}</button>`;
  }).join('')}</div>` : '';
}

export function rasterZeichnen() {
  gepinntZeichnen();
  if (!FILTER.some((f) => f[0] === ansicht.filter)) ansicht.filter = 'alle';
  const f = FILTER.find((x) => x[0] === ansicht.filter);
  const alle = alleRezepte();
  const liste = sortiert(alle.filter(f[2]).filter(passtSuche).filter(passtPreis));
  const leer = suche ? `Nichts gefunden für „${esc(String($('#suche')?.value || suche).trim())}“${ansicht.preis ? ` bis ${esc(euro(ansicht.preis))} pro Box` : ''}.`
    : ansicht.preis && alle.filter(f[2]).length ? `Kein Rezept hier kostet höchstens ${esc(euro(ansicht.preis))} pro Box.`
      : ansicht.filter === 'liste' ? 'Gerade steht kein Rezept auf der Einkaufsliste.' : 'Hier ist gerade nichts.';
  $('#grid').innerHTML = liste.length ? liste.map(karte).join('') : `<p class="empty">${leer}</p>`;
  wunschZeichnen(liste.length);
  for (const b of $$('[data-filter]')) {
    const fx = FILTER.find((x) => x[0] === b.dataset.filter);
    b.setAttribute('aria-pressed', String(b.dataset.filter === ansicht.filter));
    const n = b.querySelector('.n');
    const zahl = fx ? alle.filter(fx[2]).filter(passtSuche).filter(passtPreis).length : 0;
    if (n && fx) n.textContent = String(zahl);
    if (fx?.[0] === 'reste' || fx?.[0] === 'neu') b.hidden = !zahl && ansicht.filter !== fx[0];
    if (fx?.[0] === 'vertraeglich') {
      b.hidden = !hatVertraeglich() && ansicht.filter !== 'vertraeglich';
      const t = b.firstChild;
      const label = `Passt für ${vtWem().fuer === 'dich' ? 'mich' : vtWem().fuer}`;
      if (t?.nodeType === 3 && t.textContent !== label) t.textContent = label;
    }
  }
  // Im Preis-Menü steht, wie viele es jeweils sind
  const preis = $('#r-preis');
  if (preis) {
    const basis = alle.filter(f[2]).filter(passtSuche);
    for (const o of preis.options) {
      const x = Number(o.value);
      o.textContent = x ? `Bis ${preisKurz(x)} (${basis.filter((r) => boxPreis(r) > 0 && boxPreis(r) <= x + 1e-9).length})` : 'Jeder Preis';
    }
    preis.value = String(ansicht.preis || 0);
    preis.closest('.sel')?.classList.toggle('an', !!ansicht.preis);
  }
  const sort = $('#r-sort');
  if (sort) { sort.value = ansicht.sort; sort.closest('.sel')?.classList.toggle('an', ansicht.sort !== 'standard'); }
}

/*
 * Unter dem Raster, wenn gesucht wird: Gibt es „Kürbissuppe“ nicht (oder nicht
 * so), macht die KI das Rezept – es kommt in den gemeinsamen Katalog
 * (ansicht-ki.js, data-act="wunsch-suche").
 */
function wunschZeichnen(gefunden) {
  const el = $('#r-wunsch');
  if (!el) return;
  const t = String($('#suche')?.value || '').trim();
  el.hidden = !t;
  if (!t) { el.innerHTML = ''; return; }
  const was = esc(t.length > 40 ? `${t.slice(0, 38)}…` : t);
  el.innerHTML = gefunden
    ? `<p>Nicht das Richtige dabei? <button type="button" class="linkbtn" data-act="wunsch-suche">„${was}“ als neues Rezept machen</button></p>`
    : `<button type="button" class="btn btn-primary" data-act="wunsch-suche">${ic('ki')}„${was}“ als neues Rezept machen</button><p class="fine">Die KI schreibt es in etwa einer Minute, und es kommt in den Katalog – für alle, auf ihr Ziel und ihre Boxen gerechnet.</p>`;
}

/* ----------------------------------------------------------------- Detail */

function zeilenVon(r) {
  const z = [];
  const art = (it) => {
    if (it.haus) return 'haushalt';
    if (it.da) return 'vorhanden';
    if (typeof it.q === 'number' && !it.pantry && !it.opt) return 'einkauf';
    return it.opt ? 'optional' : 'vorrat';
  };
  for (const it of r.items) z.push({ ...it, art: art(it) });
  for (const s of r.spices) z.push({ n: s.n, a: s.a, k: s.k, h: '', kat: s.kat, art: 'gewuerz' });
  return z;
}
/*
 * Mengen in den Kochschritten hervorheben („800 g“, „2 EL“, „4 Knoblauchzehen“,
 * „3 Paprika“), damit man beim Kochen nicht nach oben zu den Zutaten muss.
 * Läuft auf bereits entschärftem Text, fügt nur <b> ein.
 */
// Auch was boxen.js für weniger Boxen schreibt: „¼–½ TL“, „⅛ Zitrone“, „1 gehäufter TL“, „1 Lorbeerblatt“, „1 Ei“
const MENGE = new RegExp(String.raw`(?<![\w.,])(?:\d+(?:[.,]\d+)?[½¼¾⅛]?|[½¼¾⅛])(?:\s?[–-]\s?(?:\d+(?:[.,]\d+)?[½¼¾⅛]?|[½¼¾⅛]))?\s(?:gehäufter?\s|große\s|rote\s|gelbe\s|kleine\s)?(?:kg|g|ml|l|EL|TL|Prise|Zehen?|Knoblauchzehen?|Dosen?|Glas|Bund|Stangen?|Stück|Lorbeerblätter|Lorbeerblatt|Brühwürfeln?|Blatt|Blätter|Zwiebeln?|Paprika|Möhren?|Tomaten|Zucchini|Limetten?|Zitronen?|Salatgurke|Eier|Ei|Packungen?|Tortillas?)(?![\wäöüß])`, 'g');
export const mengenHervor = (html) => html.replace(MENGE, (m) => `<b class="mg">${m}</b>`);

/*
 * „Schale 2“ wird zum Schild mit Nummer und Inhalt: [2 Gewürze]. So sieht
 * man beim Kochen, welche Schale gemeint ist, ohne nach oben zu scrollen.
 */
const SCHALE = /Schale (\d+)/g;
export function schalenHervor(html, schalen = []) {
  return html.replace(SCHALE, (m, n) => {
    const s = schalen.find((x) => x.n === Number(n));
    return s ? schaleSchild(s) : m;
  });
}
const schaleSchild = (s) => `<span class="schale"><span class="vh">Schale </span><b>${s.n}</b>${esc(s.name)}</span>`;
export const schrittText = (t, r) => schalenHervor(mengenHervor(esc(platzhalter(t, r.items, r.weg))), r.schalen);

const teilFuer = (z) => ((z.art === 'einkauf' || z.art === 'vorhanden') && typeof z.q === 'number' ? { q: z.q, u: z.u, h: z.h || '' } : { t: z.a });
/** Name und Abteilung für eine neue Zeile auf der Liste: aus dem Katalog oder vom KI-Rezept. */
const katFuer = (z) => z.kat || app.katalog[z.k];

function etikett(r) {
  const ziel = app.ziel;
  const zellen = [
    ['kcal', 'kcal', r.m.kcal, ziel.kcal, ''],
    ['p', 'Protein', r.m.p, ziel.p, ' g'],
    ['kh', 'KH', r.m.kh, ziel.kh, ' g'],
    ['f', 'Fett', r.m.f, ziel.f, ' g'],
  ];
  return `<div class="label" role="group" aria-label="Nährwerte pro Box">${zellen.map(([k, name, v, t, einheit]) => {
    const ganz = k === 'kcal';
    const pct = Math.min(100, (v / t) * 80);
    const zielText = ganz ? nfi(t) : (Number.isInteger(t) ? String(t) : nf1(t));
    return `<div class="c-${k}"><span class="k">${name}</span><span class="v">${ganz ? nfi(v) : nf1(v)}<small>${einheit}</small></span><span class="bar"><i style="width:${pct.toFixed(1)}%"></i></span><span class="t">Ziel ${zielText}</span><span class="t dlt">${abweichung(v, t, ganz)}</span></div>`;
  }).join('')}</div>`;
}

/** Ein Bereich im Rezept, auf- und zuklappbar. Was zu ist, bleibt zu – auch im nächsten Rezept. */
const bereich = (id, kopf, inhalt, klasse = 'sec') => `<details class="${klasse} klapp" id="s-${id}" data-abschnitt="${id}"${zugeklappt.has(id) ? '' : ' open'}><summary>${kopf}</summary>${inhalt}</details>`;

/** Von app.js (toggle, in der Capture-Phase): einen Bereich auf- oder zugeklappt merken. */
export function abschnittGeklappt(el) {
  if (!el?.matches?.('#detail details[data-abschnitt]')) return;
  const id = el.dataset.abschnitt;
  if (el.open === !zugeklappt.has(id)) return;
  if (el.open) zugeklappt.delete(id); else zugeklappt.add(id);
  schreibe(ZUGEKLAPPT, [...zugeklappt]);
}

/** Was Amy verträgt, fürs offene Rezept (detailHTML) – für die Zeichen an den Zutaten. */
let vtRezept = { nicht: [], wenig: [], geht: [] };

/** Die Zutaten des offenen Rezepts, die die Nährwerte bestimmen (gewogen.js genauZutaten) – „⚖ genau“. */
let genau = new Set();

function zutatZeile(z, i) {
  const vt = vtZeichen(vtStufe(vtRezept, { k: z.k, name: z.n }));
  const gn = z.k && genau.has(z.k) ? ' <span class="ing-genau" title="Bestimmt die Nährwerte – abwiegen">⚖ genau</span>' : '';
  return `<li class="ing${gn ? ' is-genau' : ''}${z.k ? ' mit-anders' : ''}"${z.k ? ` data-ing-k="${esc(z.k)}"` : ''}>${zutatImg(z.k, { name: z.n, cat: z.art === 'gewuerz' ? 'gewuerz' : '', katalog: app.katalog, groesse: 24 })}<div><span class="ing-name">${esc(z.n)}${vt}${gn}</span>${z.h ? `<span class="ing-hint">${esc(z.h)}</span>` : ''}</div><span class="ing-amt">${esc(z.a)}</span>${z.k ? `<button type="button" class="ing-anders" data-act="ersatz-auf" data-k="${esc(z.k)}" aria-label="${esc(z.n)}: stattdessen etwas anderes genommen" title="Stattdessen genommen">⇄</button>` : ''}<button type="button" class="tog" data-tog="${i}" aria-pressed="false" aria-label="${esc(z.n)} auf die Einkaufsliste setzen">${ic('plus', 'i-plus')}${ic('check', 'i-check')}</button>${z.k ? `<div class="ing-ersatz" data-ersatz-k="${esc(z.k)}" hidden></div>` : ''}</li>`;
}

function detailHTML(r) {
  zeilen = zeilenVon(r);
  vtRezept = pruefeFest(r);
  genau = genauZutaten(r);
  const gruppe = (art, titel) => {
    const idx = zeilen.map((z, i) => [z, i]).filter(([z]) => z.art === art);
    return idx.length ? `<h3 class="sub-h">${titel}</h3><ul class="ings">${idx.map(([z, i]) => zutatZeile(z, i)).join('')}</ul>` : '';
  };
  const z = zeitFuer(r);
  const fakten = [`ca. ${dauer(z.gesamt)}${z.quelle === 'standard' ? '' : ' <small>dein Tempo</small>'}`, esc(r.method), `Kühlschrank ${esc(r.fridge)}`, `Tiefkühler ${esc(r.freeze)}`];
  const ko = kostenRezept(r, app);
  if (ko.box > 0) fakten.push(`<span class="pill-cost">≈ ${esc(euro(ko.box))} pro Box${ko.luecken ? ' (mind.)' : ''}</span>`);
  const t = r.total;
  return `<div class="d-top"><button type="button" class="back" data-act="zurueck">${ic('back')}Alle Rezepte</button><button type="button" class="btn d-zum" data-act="zum-rezept">${ic('runter')}Zum Rezept</button></div>
${rezeptFoto(r, { gross: true })}
<div class="d-head">
  <span class="tape">${esc(r.short)} · ${boxen(r)}×</span>
  <h1 id="d-title">${esc(r.name)}</h1>
  <p class="d-desc">${esc(r.desc)}</p>
  <div class="facts">${fakten.map((f) => `<span class="pill">${f}</span>`).join('')}</div>
  <p class="d-laeuft" id="d-laeuft" hidden></p>
</div>
${vtHinweis(vtRezept)}
<span class="label-k">${boxen(r) === 1 ? 'Pro Box' : `Pro Box, eine von ${zahlwort(boxen(r))}`}</span>
${etikett(r)}
${angepasstHTML(r)}
${r.ki ? '<div class="ki-leiste" id="d-ki"></div>' : ''}
<div class="actions" id="d-actions"></div>
<section class="anpassen" id="d-anpassen" aria-label="Rezept anpassen" hidden></section>
<div class="bewertung" id="d-bewertung" role="group" aria-label="Wie war's?"></div>
${bereich('notizen', `<h3 id="h-notizen" class="sub-h">Notizen <small>${istEigen() ? 'auf allen deinen Geräten' : 'für euch beide'}</small></h3>`, `
  <ul class="notiz-liste" id="d-notizen"></ul>
  <form class="notiz-form" id="notiz-form" autocomplete="off">
    <label class="sr" for="notiz-feld">Notiz</label>
    <input id="notiz-feld" type="text" maxlength="300" placeholder="z. B. nächstes Mal weniger Chili" enterkeyhint="done">
    <button type="submit" class="btn" id="notiz-btn" aria-label="Notiz speichern">${ic('plus')}</button>
  </form>`, 'notizen')}

${bereich('zutaten', `<h2 id="h-ing">Zutaten <small>für ${boxen(r)} Boxen</small></h2>`, `
  <p class="sec-lead">Mit + setzt du einzelne Zutaten auf die Liste, mit ✓ nimmst du sie wieder runter.</p>
  <div class="ersatz-summe" id="d-ersatz" hidden></div>
  ${genau.size ? '<p class="genau-hinweis"><b>⚖ genau</b> bestimmt die Nährwerte – das abwiegen. Alles andere geht nach Gefühl. Etwas anderes genommen? Mit ⇄ eintragen, dann rechnet die App die Nährwerte neu.</p>' : ''}
  ${ko.gesamt > 0 ? `<p class="kosten" id="d-kosten">Kostet ≈ <b>${esc(euro(ko.gesamt))}</b> für ${boxen(r)} Boxen, also ≈ ${esc(euro(ko.box))} pro Box${ko.luecken ? ` – mindestens, ${ko.luecken} Zutat${ko.luecken > 1 ? 'en' : ''} ohne Richtpreis` : ''}. <small>Richtpreise Discounter, ${esc(app.preiseStand || 'Stand unbekannt')}; verwendete Mengen, nicht ganze Packungen.</small></p>` : ''}
  ${gruppe('einkauf', 'Einkaufen')}
  <div class="reste" id="d-reste" hidden></div>
  ${gruppe('vorhanden', 'Ist schon da')}
  ${gruppe('vorrat', 'Aus dem Vorrat')}
  ${gruppe('optional', 'Optional')}
  ${gruppe('gewuerz', 'Gewürze')}
  ${gruppe('haushalt', 'Extras')}`)}

${bereich('doppel', '<h2 id="h-doppel">Zwei auf einmal</h2>', '<div class="doppel-karte" id="d-doppel"></div>')}

${zubereitungHTML(r)}

${bereich('portionieren', '<h2 id="h-calc">Portionieren</h2>', `
  <p class="sec-lead">Topf oder Schüssel leer wiegen, dann mit dem fertigen Essen. ${boxen(r) === 1 ? 'Die Differenz kommt in die Box.' : `Die Differenz geht durch ${boxen(r)}.`}${waageStand().eingerichtet ? ' Mit der Waage macht das der Kochmodus von selbst.' : ''}</p>
  <div class="calc">
    <div class="field"><label for="pot-empty">Gefäß leer</label><div class="inp"><input id="pot-empty" type="number" inputmode="numeric" min="0" step="1" placeholder="2150"><span>g</span></div></div>
    <div class="field"><label for="pot-full">Mit Essen</label><div class="inp"><input id="pot-full" type="number" inputmode="numeric" min="0" step="1" placeholder="5450"><span>g</span></div></div>
    <div class="calc-out"><span>Pro Box</span><output id="per-box" for="pot-empty pot-full"></output></div>
  </div>
  <div class="toepfe" id="d-toepfe"></div>
  <div class="calc-waage" id="calc-waage" hidden></div>
  <div class="gewogen" id="d-gewogen" hidden></div>`)}

${bereich('aufbewahren', '<h2 id="h-keep">Aufbewahren</h2>', `
  <div class="keep"><div><span class="k">Kühlschrank</span><b>${esc(r.fridge)}</b></div><div><span class="k">Tiefkühler</span><b>${esc(r.freeze)}</b></div></div>
  <ul class="tips">
    <li>Boxen offen höchstens 1–2 Stunden abkühlen lassen, dann in den Kühlschrank oder Tiefkühler.</li>
    <li>Gefrorene Boxen am besten über Nacht im Kühlschrank auftauen.</li>
    <li>Abgedeckt in der Mikrowelle erhitzen und zwischendurch umrühren, bis alles durch und durch heiß ist.</li>
  </ul>`)}
${r.tips && r.tips.length ? bereich('tipps', '<h2 id="h-tips">Tipps</h2>', `<ul class="tips">${r.tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`) : ''}

<details class="nut">
  <summary>Nährwertrechnung für alle ${boxen(r)} Boxen</summary>
  <div class="table-wrap"><table>
    <thead><tr><th>Zutat</th><th>Menge</th><th>kcal</th><th>P</th><th>KH</th><th>F</th></tr></thead>
    <tbody>${r.nut.map((n) => `<tr><td>${esc(n[0])}</td><td>${esc(n[1])}</td><td>${nfi(n[2])}</td><td>${nf1(n[3])}</td><td>${nf1(n[4])}</td><td>${nf1(n[5])}</td></tr>`).join('')}</tbody>
    <tfoot>
      <tr><td>Gesamt</td><td></td><td>${nfi(t[0])}</td><td>${nf1(t[1])}</td><td>${nf1(t[2])}</td><td>${nf1(t[3])}</td></tr>
      <tr><td>Pro Box (÷ ${boxen(r)})</td><td></td><td>${r.m.kcal}</td><td>${nf1(r.m.p)}</td><td>${nf1(r.m.kh)}</td><td>${nf1(r.m.f)}</td></tr>
    </tfoot>
  </table></div>
  <p class="fine">${r.ki ? 'Gerechnet mit den Werten pro 100 g, die die KI angegeben hat; die Mengen hat die App auf eure Ziele gerechnet. Gewürze sind vernachlässigt.' : 'Gerechnet mit typischen Packungswerten pro 100 g. Gewürze, Brühe und Zitrussaft sind pauschal enthalten oder vernachlässigbar.'}</p>
</details>`;
}

/*
 * Timer gibt es nur, wo man einen braucht (zeiten.js timerPlan): köcheln,
 * backen, marinieren, ruhen lassen. Der Plan eines Schritts wird gemerkt.
 */
const plaene = new WeakMap();
export function planVon(s) {
  if (!s || typeof s !== 'object') return null;
  if (!plaene.has(s)) plaene.set(s, timerPlan(s));
  return plaene.get(s);
}
export const timerLabel = (r, s) => `${r.short || r.name}: ${String(s.d).replace(/\{[^}]*\}\s*/g, '').replace(/\s*→.*$/, '').slice(0, 44)}`;
const UHR = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 10v3.6l2.4 1.5M9.5 2.8h5"/></svg>';

/** Der kleine Timer-Knopf eines Schritts – leer, wenn der Schritt keinen braucht. */
export function timerKnopf(rid, s, i) {
  const p = planVon(s);
  if (!p) return '';
  const t = timerFuer(rid, i);
  if (t) return `<button type="button" class="step-timer laeuft${t.fertig ? ' fertig' : ''}" data-timer="${i}" aria-label="Timer beenden">${UHR}<span class="tt">${timerText(t)}</span>${t.stufen > 1 && !t.fertig ? `<small>${t.stufe}/${t.stufen}</small>` : ''}</button>`;
  return `<button type="button" class="step-timer" data-timer="${i}" aria-label="Timer ${esc(timerDauer(p))} starten">${UHR}<span class="tt">${esc(timerDauer(p))}</span></button>`;
}
/** Timer zu einem Schritt starten oder, wenn er läuft, beenden. */
export function timerUmschalten(r, s, i) {
  const p = planVon(s);
  if (!p) return;
  const t = timerFuer(r.id, i);
  if (t) { timerStoppen(t.id); melde('Timer beendet'); return; }
  const [erste, ...weiter] = p.stufen;
  timerStarten({ rid: r.id, schritt: i, minuten: erste.min, dann: erste.dann, folge: weiter.map((x) => ({ minuten: x.min, dann: x.dann })), label: timerLabel(r, s) });
  melde(weiter.length ? `Timer läuft: ${timerDauer(p)} – meldet sich nach ${erste.min} Min.` : `Timer läuft: ${timerDauer(p)}`);
}

/*
 * Die Minuten eines Schritts klein im Text – in eurem Tempo, wenn das Handy
 * es schon kennt. Bei Timer-Schritten nur, wenn vorher noch etwas zu tun ist
 * (Hähnchen schneiden, dann 30 Min. marinieren).
 */
function minutenText(s, zs) {
  const min = zs?.min ?? s.min;
  if (!min) return '';
  if (planVon(s) && !(s.ruhe && s.min >= 3)) return '';
  const art = zs?.art || '';
  const titel = art === 'gemessen' ? ' title="so lange hast du hier gebraucht"' : art === 'tempo' ? ` title="in deinem Tempo – Standard ${s.min} Min."` : '';
  return ` <span class="step-z${art ? ` is-${art}` : ''}"${titel}>${min} Min.</span>`;
}

function schrittHTML(r, s, i, z) {
  const liste = s.liste?.length ? `<span class="step-l">${s.liste.map((x) => `<span>${schrittText(x, r)}</span>`).join('')}</span>` : '';
  const timer = timerKnopf(r.id, s, i);
  return `<li class="step-li${s.neben ? ' neben' : ''}${s.entfaellt ? ' entfaellt' : ''}${timer ? ' mit-timer' : ''}" data-li="${i}"><button type="button" class="step${s.neben ? ' neben' : ''}" data-step="${i}" aria-pressed="false">
<span class="step-n"><span class="sn">${i + 1}</span>${ic('check')}</span>
<span class="step-b">${s.neben ? '<span class="step-k">währenddessen</span>' : ''}${s.entfaellt ? '<span class="step-k">entfällt – Zutat weggelassen</span>' : ''}${s.neu ? '<span class="step-k">neu dazu</span>' : ''}<span class="step-d">${schrittText(s.d, r)}${minutenText(s, z?.schritte[i])}</span>${liste}</span>
</button>${timer}</li>`;
}

/** Die Timer-Knöpfe im offenen Rezept nachzeichnen (jede Sekunde, von timer.js). */
export function timerZeichnen() {
  if (!aktuell) return;
  const r = app.nachId[aktuell];
  if (!r) return;
  const alle = r.ablauf.flatMap((p) => p.schritte);
  for (const b of $$('#detail .step-timer')) {
    const i = Number(b.dataset.timer);
    const neu = timerKnopf(r.id, alle[i], i);
    if (neu && b.outerHTML !== neu) b.outerHTML = neu;
  }
}

/** Unter den Zeiten: woher sie kommen – Standard, dein Tempo oder das letzte Mal. */
export function tempoText(z) {
  const info = tempoInfo();
  if (z.quelle === 'standard') {
    return `Zeiten für normales Tempo zu Hause, mit Waschen, Schälen und Abfall wegräumen. ${info.proben ? 'Dein Tempo kennt das Handy noch nicht genau genug –' : 'Hak beim Kochen die Schritte ab, dann'} lernt das Handy, wie lange du brauchst.`;
  }
  const faktoren = Object.entries(info.faktor).filter(([k, f]) => k !== 'alle' && Math.abs(f - 1) >= 0.1)
    .map(([k, f]) => `${GRUPPEN_TEXT[k] || k} ${String(f).replace('.', ',')}×`);
  const teile = [];
  if (z.quelle === 'gemessen' && z.letztes) teile.push(`Letztes Mal hat das ganze Rezept <b>${dauer(z.letztes.min)}</b> gedauert${z.letztes.tag ? ` (${esc(tagKurz(z.letztes.tag))})` : ''}${z.letztes.n > 1 ? ` – gerechnet mit den letzten ${Math.min(3, z.letztes.n)} Malen` : ''}.`);
  else teile.push(`Zeiten in deinem Tempo${faktoren.length ? ` (${faktoren.join(', ')} so lange wie Standard)` : ''}.`);
  teile.push(`Standard wären ${dauer(z.standard)}; gelernt aus ${info.proben} abgehakten ${info.proben === 1 ? 'Schritt' : 'Schritten'}${info.rezepte ? ` und ${info.rezepte} ganzen ${info.rezepte === 1 ? 'Rezept' : 'Rezepten'}` : ''}.`);
  return `${teile.join(' ')} <button type="button" class="linkbtn" data-act="tempo-weg">Tempo vergessen</button>`;
}

function zubereitungHTML(r) {
  const zeit = zeitFuer(r);
  let i = 0;
  const phasen = r.ablauf.map((p, pi) => `<h3 class="phase"><span class="phase-n">${pi + 1}</span><span class="phase-name">${esc(p.t)}</span><span class="phase-t">ca. ${dauer(zeit.phasen[pi])}</span></h3>
<ol class="steps">${p.schritte.map((s) => schrittHTML(r, s, i++, zeit)).join('')}</ol>`).join('');
  const schalen = (r.schalen || []).map((s) => `<li>${schaleSchild(s)}<span class="schale-gr">${esc(s.gr || '')}</span></li>`).join('');
  return bereich('zubereitung', `<h2 id="h-steps">Zubereitung <small>ca. ${dauer(zeit.gesamt)}</small></h2>`, `
  <div class="zeiten${zeit.quelle === 'standard' ? '' : ' is-tempo'}">${r.ablauf.map((p, pi) => `<div><span class="k">${esc(p.t)}</span><b>${dauer(zeit.phasen[pi])}</b></div>`).join('')}</div>
  <p class="sec-lead" id="d-tempo">${tempoText(zeit)}</p>
  ${schalen ? `<div class="mise"><h3 class="sub-h">Stell dir bereit</h3><ul class="schalen">${schalen}</ul>${r.geraete?.length ? `<p class="geraete"><b>Außerdem:</b> ${r.geraete.map(esc).join(', ')}, Waage</p>` : ''}</div>` : ''}
  <div class="steps-tools">
    <button type="button" class="btn km-start" data-act="kochmodus">${KOCHMODUS_IC}Kochmodus</button>
    <button type="button" class="switch" id="wake" role="switch" aria-checked="false" data-act="wach" hidden><span class="sw" aria-hidden="true"></span>Bildschirm anlassen</button>
    <button type="button" class="linkbtn" id="reset-steps" data-act="schritte-zurueck" hidden>Haken zurücksetzen</button>
  </div>
  ${phasen}`);
}

export function detailAktualisieren() {
  if (!aktuell) return;
  // Von einem anderen Handy gewogen, während das Rezept hier offen ist: in den Rechner
  if (topfFelderAusListe()) rechnerZeichnen();
  toepfeZeichnen();
  ersatzZeichnen();
  const r = app.nachId[aktuell];
  const st = rezeptStand(app.stand, r);
  const gesperrt = app.listeDa ? '' : ' disabled';
  let html = '';
  if (!st.gesamt) html += `<span class="onlist">${ic('check')}Alles da – nichts einzukaufen</span>`;
  else if (!st.drauf) html += `<button type="button" class="btn btn-primary" data-act="alle-dazu"${gesperrt}>${ic('list')}Alles auf die Einkaufsliste<span class="btn-n">${st.gesamt}</span></button>`;
  else if (!st.komplett) html += `<button type="button" class="btn btn-primary" data-act="alle-dazu"${gesperrt}>Fehlende ergänzen<span class="btn-n">${st.gesamt - st.n}</span></button><button type="button" class="btn" data-act="alle-weg"${gesperrt}>Von der Liste nehmen</button>`;
  else html += `<span class="onlist">${ic('check')}Alle ${st.gesamt} Zutaten stehen auf der Liste</span><button type="button" class="btn" data-act="alle-weg"${gesperrt}>Von der Liste nehmen</button>`;
  const c = app.stand.cooked[aktuell];
  const heuteGekocht = c && c.at === heute();
  html += heuteGekocht
    ? `<button type="button" class="btn btn-quiet" disabled>${ic('check')}Heute gekocht</button>`
    : `<button type="button" class="btn" data-act="gekocht"${gesperrt}>Heute gekocht</button>`;
  const pin = app.stand.gepinnt?.[aktuell];
  html += `<button type="button" class="btn${pin ? ' is-pin' : ''}" data-act="anpinnen" aria-pressed="${!!pin}"${gesperrt}>${ic('pin')}${pin ? 'Angepinnt' : 'Anpinnen'}</button>`;
  if (r.ki || r.items.some((it) => it.pro100)) html += `<button type="button" class="btn" data-act="anpassen-ki">${ic('ki')}Mit KI ändern</button><button type="button" class="btn" data-act="anpassen">Anpassen</button>`;
  if (c && !heuteGekocht && tagKurz(c.at)) html += `<span class="cooked-note">Zuletzt gekocht am ${esc(tagKurz(c.at))}${c.by ? ` von ${esc(c.by)}` : ''}</span>`;
  $('#d-actions').innerHTML = html;
  const laeuft = $('#d-laeuft');
  if (laeuft) {
    laeuft.hidden = !pin;
    laeuft.innerHTML = pin ? `${ic('pin')}Läuft gerade${pin.by ? ` · angepinnt von ${pin.by === app.name() ? 'dir' : esc(pin.by)}` : ''}` : '';
  }
  $('#d-bewertung').innerHTML = bewertungHTML(aktuell);
  resteRezeptZeichnen(aktuell);
  app.doppelKarte(r);
  notizenZeichnen();
  // Die Waage kann gerade erst eingerichtet worden sein (auch vom anderen Gerät): dann jetzt zuhören
  if (waageStand().eingerichtet) waageHoeren();
  if ($('#d-ki')) $('#d-ki').innerHTML = app.kiLeiste(r);
  for (const b of $$('#detail .tog')) {
    const z = zeilen[Number(b.dataset.tog)];
    if (!z) continue;
    const drauf = hatTeil(app.stand, z.k, aktuell);
    b.setAttribute('aria-pressed', String(drauf));
    b.setAttribute('aria-label', `${z.n} ${drauf ? 'von der Einkaufsliste nehmen' : 'auf die Einkaufsliste setzen'}`);
    b.disabled = !app.listeDa;
  }
}

function notizenZeichnen() {
  const el = $('#d-notizen');
  if (!el) return;
  const liste = app.stand.notizen?.[aktuell] || [];
  el.innerHTML = liste.map((n) => {
    const wer = n.by ? (n.by === app.name() ? 'du' : esc(n.by)) : '';
    const wann = n.at && !Number.isNaN(Date.parse(n.at)) ? tagKurz(heute(new Date(n.at))) : '';
    return `<li class="notiz"><span class="notiz-t">${esc(n.text)}</span><span class="notiz-von">${[wer, wann].filter(Boolean).join(', ')}</span><button type="button" class="x" data-notiz-weg="${esc(n.id)}" aria-label="Notiz löschen">${ic('plus', 'i-x')}</button></li>`;
  }).join('');
  el.hidden = !liste.length;
  const btn = $('#notiz-btn');
  if (btn) btn.disabled = !app.listeDa;
}

function bewertungHTML(rid) {
  const b = app.stand.bewertung?.[rid];
  const knopf = (w) => `<button type="button" class="daumen d-${w}" data-bewerten="${w}" aria-pressed="${b?.wert === w}" aria-label="${DAUMEN_TEXT[w]}"${app.listeDa ? '' : ' disabled'}>${daumenIc(w)}</button>`;
  let von = istEigen() ? 'Noch nicht bewertet.' : 'Noch nicht bewertet. Gilt für euch beide.';
  if (b) {
    const wer = b.by ? ` von ${b.by === app.name() ? 'dir' : esc(b.by)}` : '';
    const wann = b.at && !Number.isNaN(Date.parse(b.at)) ? ` · ${tagKurz(heute(new Date(b.at)))}` : '';
    von = `${DAUMEN_TEXT[b.wert]}${wer}${wann}`;
  }
  return `<span class="bew-k">Wie war's?</span><div class="bew-btns">${DAUMEN.map(knopf).join('')}</div><span class="bew-von">${von}</span>`;
}

function schritteZeichnen() {
  const s = new Set(schritte[aktuell] || []);
  let jetzt = true;
  for (const b of $$('#detail .step')) {
    const fertig = s.has(Number(b.dataset.step));
    b.setAttribute('aria-pressed', String(fertig));
    // Der erste offene Schritt ist „dran“ – beim Kochen sieht man sofort, wo man ist.
    b.classList.toggle('jetzt', !fertig && jetzt && s.size > 0);
    if (!fertig) jetzt = false;
  }
  const rb = $('#reset-steps');
  if (rb) rb.hidden = !s.size;
}

function rechnerZeichnen() {
  const leerG = parseFloat($('#pot-empty')?.value);
  const vollG = parseFloat($('#pot-full')?.value);
  const out = $('#per-box');
  if (!out) return;
  if (Number.isFinite(leerG) && Number.isFinite(vollG) && vollG > leerG) {
    const essen = vollG - leerG;
    const n = aktuell && app.nachId[aktuell] ? boxen(app.nachId[aktuell]) : 8;
    out.innerHTML = `<b>${nfi(essen / n)} g</b><small>${nfi(essen)} g gesamt</small>`;
  } else {
    out.innerHTML = '<b>– g</b><small>beide Gewichte eintragen</small>';
  }
  toepfeZeichnen();
  gewogenZeichnen();
}

/*
 * Eure Töpfe (toepfe.js): im Rechner zum Antippen statt Wiegen – der passende
 * ist markiert. Steht ein Leergewicht drin, das keinem Topf gehört: „Als Topf
 * merken“ mit Namen. Die Liste gilt für alle Handys der Liste.
 */
function toepfeZeichnen() {
  const el = $('#d-toepfe');
  if (!el) return;
  const alle = toepfeSortiert(app.stand.toepfe);
  const leerG = parseFloat($('#pot-empty')?.value);
  const passt = topfZuGewicht(app.stand.toepfe, leerG);
  const chips = alle.map((t) => `<span class="topf-chip${passt?.id === t.id ? ' is-on' : ''}"><button type="button" class="chip" data-act="topf-nehmen" data-id="${esc(t.id)}" aria-pressed="${passt?.id === t.id}">${esc(t.name)} <small>${nfi(t.g)} g</small></button><button type="button" class="topf-weg" data-act="topf-weg" data-id="${esc(t.id)}" aria-label="${esc(t.name)} vergessen">×</button></span>`).join('');
  const merken = Number.isFinite(leerG) && leerG >= 20 && !passt
    ? `<form class="topf-form" data-topf autocomplete="off"><label class="sr" for="topf-name">Name für diesen Topf</label><input id="topf-name" type="text" maxlength="40" placeholder="${alle.length ? 'Name, z. B. Bräter' : 'Name, z. B. Großer Topf'}" enterkeyhint="done"><button type="submit" class="btn">Als Topf merken</button></form>`
    : '';
  const h = alle.length || merken
    ? `${alle.length ? `<div class="topf-chips" role="group" aria-label="Eure Töpfe"><span class="topf-k">Eure Töpfe:</span>${chips}</div>` : ''}${merken}`
    : '';
  // Nur neu zeichnen, wenn sich etwas geändert hat – sonst verliert das Namensfeld, was man tippt
  if (el.dataset.stand !== h) { el.innerHTML = h; el.dataset.stand = h; }
  el.hidden = !h;
}

/*
 * „Stattdessen genommen“ (ersatz.js): an jeder Zutat ⇄ – darunter, was diesmal
 * oder bei euch immer stattdessen drin ist, und oben die Nährwerte pro Box
 * damit, mit einem Tipp zum Ausgleichen. Gilt für alle Handys der Liste.
 */
let ersatzOffen = null;
function ersatzZeichnen() {
  const r = aktuell ? app.nachId[aktuell] : null;
  if (!r) return;
  const diesmal = app.stand.ersatz?.[aktuell] || {};
  const immer = app.stand.immer || {};
  for (const el of $$('#detail .ing-ersatz')) {
    const k = el.dataset.ersatzK;
    const it = r.items.find((x) => x.k === k) || r.spices?.find((x) => x.k === k) || { k };
    const d = diesmal[k];
    const im = immer[k];
    const teile = [];
    if (d) teile.push(`<span class="e-zeile"><b>Diesmal:</b> ${d.zeile ? esc(d.zeile) : 'weggelassen'}${d.by ? ` <small>(${esc(d.by)})</small>` : ''} <button type="button" class="linkbtn" data-act="ersatz-weg" data-k="${esc(k)}">zurück</button></span>`);
    if (im) {
      const u = umrechnung(it, im.name);
      teile.push(`<span class="e-zeile${d ? ' is-aus' : ''}"><b>Bei euch immer:</b> ${esc(im.name)}${u ? ` – ${esc(u.text)}${u.menge ? `, hier ${esc(u.menge)}` : ''}` : ''} <button type="button" class="linkbtn" data-act="immer-weg" data-k="${esc(k)}">wie im Rezept</button></span>`);
    }
    if (ersatzOffen === k) {
      teile.push(`<form class="ersatz-form" data-ersatz="${esc(k)}" autocomplete="off"><label class="sr" for="ersatz-feld">Stattdessen genommen</label><input id="ersatz-feld" type="text" maxlength="80" placeholder="Stattdessen, z. B. 200 g Skyr" enterkeyhint="done"><div class="ersatz-knoepfe"><button type="submit" class="btn">Diesmal</button><button type="button" class="btn btn-quiet" data-act="ersatz-immer" data-k="${esc(k)}">Immer so</button><button type="button" class="btn btn-quiet" data-act="ersatz-ohne" data-k="${esc(k)}">Weggelassen</button><button type="button" class="linkbtn" data-act="ersatz-zu">Abbrechen</button></div></form>`);
    }
    const h = teile.join('');
    if (el.dataset.stand !== h) { el.innerHTML = h; el.dataset.stand = h; }
    el.hidden = !h;
  }
  // Oben: die Nährwerte mit dem Ersatz – nur, wenn er etwas ausmacht
  const box = $('#d-ersatz');
  if (!box) return;
  const e = mitErsatz(r, { diesmal, immer }, { katalog: app.katalog, naehrwerte: app.naehrwerte, boxen: boxen(r) });
  const zaehlt = e.aenderungen.filter((a) => Math.abs(a.diff.kcal) >= 8 || Math.abs(a.diff.p) >= 2);
  let h = '';
  if (zaehlt.length || e.unbekannt.length) {
    const b = e.proBox;
    const tipps = zaehlt.length ? ausgleich(b, app.ziel, e.n) : [];
    h = `<p><b>Mit euren Änderungen pro Box:</b> ${nfi(b.kcal)} kcal · ${nf1(b.p)} g Eiweiß · ${nf1(b.kh)} g KH · ${nf1(b.f)} g Fett <small>(Rezept: ${nfi(r.m.kcal)} kcal · ${nf1(r.m.p)} g Eiweiß)</small></p>${
      tipps.map((t) => `<p class="e-tipp">→ ${esc(t.text)}</p>`).join('')}${
      !tipps.length && zaehlt.length ? '<p class="e-tipp is-gut">Passt weiter zum Ziel.</p>' : ''}${
      e.unbekannt.length ? `<p class="fine">Ohne Nährwerte, wie das Original gerechnet: ${esc(e.unbekannt.join(', '))} – mit Menge in g oder ml rechnet die App genauer.</p>` : ''}`;
  }
  if (box.dataset.stand !== h) { box.innerHTML = h; box.dataset.stand = h; }
  box.hidden = !h;
}

/** Ein Leergewicht in den Rechner – und in die Liste (topfZuletzt), damit jedes Handy es kennt. */
function leerSetzen(g, { teilen = true } = {}) {
  const f = $('#pot-empty');
  if (f) f.value = String(Math.round(g));
  schreibe(TOPF, String(Math.round(g)));
  if (teilen) app.aendern(opTopfGewogen('leer', Math.round(g), { by: app.name() }));
}

/*
 * Leergewicht und „Mit Essen“ zwischen Rechner und Liste (topfZuletzt). Tobi, 21.12.2026: „Amy hat
 * Gewichte eingetragen aber ich kann sie nicht sehen“ – zwei Lücken: Was von einem anderen Handy kam,
 * rückte in ein offenes Rezept nicht nach, und Getipptes ging erst mit „change“ (Feld verlassen) in
 * die Liste. Jetzt: nach einer kurzen Tipp-Pause, beim Verlassen des Feldes und wenn die App in den
 * Hintergrund geht (app.js topfJetzt).
 */
const TOPF_WARTE_MS = 1500;
const topfWartet = new Map(); // art → { t, fn }
let topfGezeigt = { leer: '', voll: '' }; // welche Messung aus der Liste zuletzt in die Felder kam
const messKey = (m) => (m ? `${m.g}|${m.at || ''}|${m.by || ''}|${m.rid || ''}` : '');

/** Was noch auf die Tipp-Pause wartet, jetzt in die Liste (art: 'leer'/'voll', ohne: beide). */
export function topfJetzt(art) {
  for (const [k, w] of [...topfWartet]) {
    if (art && k !== art) continue;
    clearTimeout(w.t);
    topfWartet.delete(k);
    w.fn();
  }
}
function topfSpaeter(art, fn) {
  const alt = topfWartet.get(art);
  if (alt) clearTimeout(alt.t);
  if (fn) topfWartet.set(art, { fn, t: setTimeout(() => topfJetzt(art), TOPF_WARTE_MS) });
  else topfWartet.delete(art);
}

/** Ein Feld des Rechners wurde getippt: auf dem Gerät merken und – wenn es anders ist als in der Liste – gleich teilen. */
function topfEingabe(feld) {
  const art = feld.id === 'pot-empty' ? 'leer' : 'voll';
  const g = Math.round(parseFloat(feld.value));
  const z = app.stand.topfZuletzt || {};
  if (art === 'leer') {
    schreibe(TOPF, feld.value);
    if (!Number.isFinite(g) || g < 20 || z.leer?.g === g) { topfSpaeter('leer', null); return; }
    topfSpaeter('leer', () => app.aendern(opTopfGewogen('leer', g, { by: app.name() })));
    return;
  }
  const rid = aktuell;
  if (!rid || !Number.isFinite(g)) { topfSpaeter('voll', null); return; }
  const at = new Date().toISOString();
  schreibe(TOPF_VOLL, { rid, g, at });
  if (g < 20 || (z.voll?.rid === rid && z.voll.g === g)) { topfSpaeter('voll', null); return; }
  topfSpaeter('voll', () => app.aendern(opTopfGewogen('voll', g, { rid, by: app.name(), at })));
}

/**
 * „Mit Essen“, das nur auf diesem Handy liegt (bis v116: getippt, ohne das Feld zu verlassen), in die
 * Liste – beim Start (app.js) und beim Öffnen eines Rezepts. Ohne Zeitstempel nur, wenn die Liste noch
 * keins hat; mit Zeitstempel, wenn es neuer ist. Ein altes (at '') überschreibt nie ein neueres.
 */
export function topfUmziehen() {
  const voll = lese(TOPF_VOLL, null);
  if (!voll || typeof voll.rid !== 'string' || !Number.isFinite(voll.g) || voll.g < 20) return;
  const g = Math.round(voll.g);
  const zv = app.stand.topfZuletzt?.voll;
  if (zv && zv.rid === voll.rid && zv.g === g) return;
  if (zv && (!voll.at || String(voll.at) <= String(zv.at || ''))) return;
  app.aendern(opTopfGewogen('voll', g, { rid: voll.rid, by: app.name(), at: voll.at || '' }));
}

/** Neues aus der Liste in die Felder – nur, was sich geändert hat, und nie in ein Feld, in dem gerade jemand tippt. */
function topfFelderAusListe() {
  if (!aktuell) return false;
  const z = app.stand.topfZuletzt || {};
  let neu = false;
  const leerFeld = $('#pot-empty');
  const k1 = messKey(z.leer);
  if (leerFeld && z.leer && k1 !== topfGezeigt.leer && document.activeElement !== leerFeld && !topfWartet.has('leer')) {
    topfGezeigt.leer = k1;
    if (leerFeld.value !== String(z.leer.g)) { leerFeld.value = String(z.leer.g); schreibe(TOPF, String(z.leer.g)); neu = true; }
  }
  const vollFeld = $('#pot-full');
  const v = z.voll?.rid === aktuell ? z.voll : null;
  const k2 = messKey(v);
  if (vollFeld && v && k2 !== topfGezeigt.voll && document.activeElement !== vollFeld && !topfWartet.has('voll')) {
    topfGezeigt.voll = k2;
    if (vollFeld.value !== String(v.g)) { vollFeld.value = String(v.g); schreibe(TOPF_VOLL, { rid: aktuell, g: v.g, at: v.at || '' }); neu = true; }
  }
  return neu;
}

/* --------------------------------------------------------------- Waage */

/** Der Rechner, wie der Kochmodus ihn braucht: Leer- und Vollgewicht (Zahlen oder NaN) und die Boxen. */
function topfStand() {
  const r = aktuell ? app.nachId[aktuell] : null;
  let voll = parseFloat($('#pot-full')?.value);
  if (!Number.isFinite(voll)) { const v = lese(TOPF_VOLL, null); if (v && v.rid === aktuell && Number.isFinite(v.g)) voll = v.g; }
  return { leer: parseFloat($('#pot-empty')?.value), voll, n: r ? boxen(r) : 8 };
}

// Bis v104 nur auf dem Handy, das gewogen hat – seit v105 in der Liste (gewogen.js); das Alte zieht beim Öffnen um
const gewogenLokal = () => { const x = lese(GEWOGEN, {}); return x && typeof x === 'object' ? x : {}; };
export const gewogenVon = (rid) => app.stand.gewogen?.[rid] || null;
function gewogenUmziehen(rid) {
  const lokal = gewogenLokal();
  const alt = lokal[rid];
  if (!alt) return;
  if (!app.stand.gewogen?.[rid]) app.aendern(opGewogen(rid, { zutaten: alt.zutaten || {}, boxen: alt.boxen || [] }, app.name(), alt.at ? `${alt.at}T00:00:00.000Z` : ''));
  delete lokal[rid];
  schreibe(GEWOGEN, lokal);
}
/** Die Waage hat gemessen: je Rezept die Gramm je Zutat und die Boxen – für die ganze Liste. */
function gewogenMerken(rid, mehr = {}) {
  app.aendern(opGewogen(rid, mehr, app.name()));
}
export function gewogenLoeschen(rid) { app.aendern(opGewogenWeg(rid)); }

/** Was die Waage beim Kochmodus gemessen hat (kochmodus.js gewogen): in den Rechner und merken. */
function gewogenEintragen(i, plan, erg) {
  const rid = aktuell;
  if (!rid) return;
  if (plan.art === 'leer' && Number.isFinite(erg.leer)) {
    leerSetzen(erg.leer);
    gewogenMerken(rid, { neu: true });
    rechnerZeichnen();
    const t = topfZuGewicht(app.stand.toepfe, erg.leer);
    if (t) melde(`Das ist „${t.name}“ (${nfi(t.g)} g).`);
    return;
  }
  if (plan.art === 'voll' && Number.isFinite(erg.voll)) {
    const f = $('#pot-full');
    if (f) f.value = String(Math.round(erg.voll));
    const at = new Date().toISOString();
    schreibe(TOPF_VOLL, { rid, g: Math.round(erg.voll), at });
    app.aendern(opTopfGewogen('voll', Math.round(erg.voll), { rid, by: app.name(), at }));
    rechnerZeichnen();
    return;
  }
  if (plan.art === 'zutat' && Number.isFinite(erg.g)) { gewogenMerken(rid, { zutaten: { [erg.k || `n:${erg.name}`]: Math.round(erg.g) } }); gewogenZeichnen(); return; }
  if (plan.art === 'boxen' && Array.isArray(erg.boxen)) { gewogenMerken(rid, { boxen: erg.boxen.map((x) => Math.round(x)) }); gewogenZeichnen(); }
}

/** Unter dem Rechner: die gewogenen Zutaten und Boxen – und die Nährwerte, wie sie wirklich sind. */
function gewogenZeichnen() {
  const el = $('#d-gewogen');
  const r = aktuell ? app.nachId[aktuell] : null;
  if (!el || !r) return;
  const gw = gewogenVon(aktuell);
  const zutaten = Object.entries(gw?.zutaten || {});
  const bx = (gw?.boxen || []).filter((x) => Number.isFinite(x));
  if (!zutaten.length && !bx.length) { el.hidden = true; el.innerHTML = ''; return; }
  const gesamt = naehrwerteGewogen(r, Object.fromEntries(zutaten));
  const n = boxen(r);
  const teile = [];
  if (zutaten.length) {
    const namen = zutaten.map(([k, g]) => { const it = r.items.find((x) => x.k === k); return `${esc(it ? it.n.replace(/\s*\(.*$/, '') : k.replace(/^n:/, ''))} ${nfi(g)} g`; });
    teile.push(`<p><b>Gewogen:</b> ${namen.join(' · ')}${zutaten.some(([k, g]) => { const it = r.items.find((x) => x.k === k); return it && Math.abs(g - it.g) > Math.max(5, it.g * 0.03); }) ? ` – damit pro Box ≈ <b>${nfi(gesamt.kcal / n)} kcal</b>, ${nf1(gesamt.p / n)} g P, ${nf1(gesamt.kh / n)} g KH, ${nf1(gesamt.f / n)} g F` : ''}.</p>`);
  }
  if (bx.length) {
    const je = boxenNaehrwerte(gesamt, bx);
    teile.push(`<p><b>Boxen:</b> ${je.map((b, k) => `<span class="gewogen-box">${k + 1}: ${nfi(b.g)} g <small>≈ ${nfi(b.kcal)} kcal</small></span>`).join(' ')}</p>`);
  }
  teile.push(`<p class="fine">Von der Waage, ${gw.at ? esc(tagKurz(String(gw.at).slice(0, 10))) : 'heute'}${gw.by ? ` (${esc(gw.by)})` : ''} – auf allen Handys der Liste. <button type="button" class="linkbtn" data-act="gewogen-weg">Vergessen</button></p>`);
  el.innerHTML = teile.join('');
  el.hidden = false;
}

let waageAbmelden = null;
/** Die Zeile unter dem Rechner: was die Waage gerade zeigt, mit „Als Gefäß leer“ / „Als Mit Essen“ – nur, wenn sie da ist. */
function calcWaageZeichnen() {
  const el = $('#calc-waage');
  if (!el) return;
  const s = waageStand();
  if (!s.eingerichtet || !s.da) { el.hidden = true; el.innerHTML = ''; return; }
  const h = `<span>Waage: <b>${nfi(s.g)} g</b></span><button type="button" class="linkbtn" data-act="waage-leer">Als „Gefäß leer“</button><button type="button" class="linkbtn" data-act="waage-voll">Als „Mit Essen“</button>`;
  if (el.innerHTML !== h) el.innerHTML = h;
  el.hidden = false;
}
function waageHoeren() {
  if (waageAbmelden) return;
  waageAnfordern();
  waageAbmelden = waageBeobachten(calcWaageZeichnen);
}
function waageLassen() {
  if (!waageAbmelden) return;
  waageAbmelden();
  waageAbmelden = null;
  waageFreigeben();
}

export function oeffneRezept(rid, { still = false } = {}) {
  const r = app.nachId[rid];
  if (!r) return;
  app.anpassenZu();
  if (!aktuell) rasterScroll = window.scrollY;
  aktuell = rid;
  ansicht.rezept = rid;
  ansichtMerken();
  $('#browse').hidden = true;
  for (const id of ['#reste', '#speisekarte', '#doppel']) { const x = $(id); if (x) x.hidden = true; }
  const el = $('#detail');
  el.innerHTML = detailHTML(r);
  el.hidden = false;
  const wach = $('#wake');
  if (wach && 'wakeLock' in navigator) { wach.hidden = false; wach.setAttribute('aria-checked', String(!!wachSperre)); }
  // Das letzte Leergewicht: aus der Liste (gewogen auf irgendeinem Handy), sonst von diesem Gerät
  gewogenUmziehen(rid);
  kochHinweisPruefen();
  const leerFeld = $('#pot-empty');
  const zuletzt = app.stand.topfZuletzt || {};
  const topf = lese(TOPF, '');
  if (topf && !zuletzt.leer && Number.isFinite(parseFloat(topf))) app.aendern(opTopfGewogen('leer', Math.round(parseFloat(topf)), { by: app.name(), at: '' }));
  topfUmziehen();
  const voll = lese(TOPF_VOLL, null);
  topfGezeigt = { leer: '', voll: '' };
  topfFelderAusListe();
  if (leerFeld && !leerFeld.value && topf !== '' && Number.isFinite(parseFloat(topf))) leerFeld.value = String(topf);
  const vollFeld = $('#pot-full');
  if (vollFeld && !vollFeld.value && voll && voll.rid === rid && Number.isFinite(voll.g)) vollFeld.value = String(voll.g);
  detailAktualisieren();
  schritteZeichnen();
  rechnerZeichnen();
  // Mit Waage: zuhören, solange das Rezept offen ist (auch für den Kochmodus)
  if (waageStand().eingerichtet) waageHoeren(); else waageLassen();
  calcWaageZeichnen();
  if (!still) { zeigeReiter('rezepte', true); window.scrollTo(0, 0); }
  // Das Tier für den Schluss schon mal holen, dann ist es da, wenn das letzte Häkchen fällt.
  tierVorladen();
}

export function schliesseRezept() {
  app.anpassenZu();
  aktuell = null;
  ansicht.rezept = null;
  ansichtMerken();
  setzeWach(false);
  waageLassen();
  const el = $('#detail');
  el.hidden = true;
  el.innerHTML = '';
  $('#browse').hidden = false;
  rasterZeichnen();
  window.requestAnimationFrame(() => window.scrollTo(0, rasterScroll));
}

/* ------------------------------------------------- Einkaufsliste ändern */

export function rezeptAufListe(rid) {
  const r = app.nachId[rid] || app.extras[rid];
  if (!r) return;
  const fehlen = einkaufsZutaten(r).filter((it) => !hatTeil(app.stand, it.k, rid));
  if (!fehlen.length) return;
  app.aendern(fehlen.map((it) => opTeil(it.k, rid, { q: it.q, u: it.u, h: it.h || '' }, it.kat || app.katalog[it.k])));
  const kurz = r.short || rid;
  melde(`${kurz}: ${fehlen.length} ${fehlen.length === 1 ? 'Zutat' : 'Zutaten'} auf der Liste`,
    istSchmal() && ansicht.tab !== 'einkauf' ? { knopf: 'Zur Liste', art: 'zur-liste', beiKnopf: () => zeigeReiter('einkauf') } : {});
}

export function rezeptVonListe(rid) {
  const r = app.nachId[rid] || app.extras[rid] || app.amyNach?.[rid];
  const vorher = [];
  for (const [k, d] of Object.entries(app.stand.items)) if (d.parts?.[rid]) vorher.push([k, d.parts[rid]]);
  if (!vorher.length) return;
  app.aendern(vorher.map(([k]) => opTeilWeg(k, rid)));
  melde(`${r?.short || rid} von der Liste genommen`, {
    knopf: 'Rückgängig',
    beiKnopf: () => app.aendern(vorher.map(([k, p]) => opTeil(k, rid, p, r?.items?.find((it) => it.k === k)?.kat || app.katalog[k]))),
  });
}

/* ----------------------------------------------------------- Wachbleiben */

let wachSperre = null;
let wachGewuenscht = false;
async function setzeWach(an) {
  wachGewuenscht = !!an;
  if (an) {
    try {
      wachSperre = await navigator.wakeLock.request('screen');
      wachSperre.addEventListener('release', () => { wachSperre = null; wachZeichnen(); });
    } catch {
      wachSperre = null;
      wachGewuenscht = false;
      melde('Dein Handy lässt den Bildschirm hier nicht dauerhaft an.');
    }
  } else if (wachSperre) {
    try { await wachSperre.release(); } catch { /* egal */ }
    wachSperre = null;
  }
  wachZeichnen();
}
function wachZeichnen() { const w = $('#wake'); if (w) w.setAttribute('aria-checked', String(!!wachSperre)); }
document.addEventListener('visibilitychange', () => {
  if (wachGewuenscht && document.visibilityState === 'visible' && !wachSperre) setzeWach(true);
});

/* --------------------------------------------------------------- Klicks */

/** true, wenn der Klick hierher gehörte. */
export function klickRezepte(el) {
  const d = el.dataset;
  if (d.open) { oeffneRezept(d.open); return true; }
  if (d.filter) { ansicht.filter = d.filter; ansichtMerken(); rasterZeichnen(); return true; }
  if ('tog' in d) {
    const z = zeilen[Number(d.tog)];
    if (!z || !aktuell) return true;
    app.kiVorAktion(aktuell);
    if (hatTeil(app.stand, z.k, aktuell)) app.aendern(opTeilWeg(z.k, aktuell));
    else app.aendern(opTeil(z.k, aktuell, teilFuer(z), katFuer(z)));
    return true;
  }
  if (d.bewerten) {
    if (!aktuell) return true;
    app.kiVorAktion(aktuell);
    const vorher = app.stand.bewertung?.[aktuell]?.wert;
    const neu = vorher === d.bewerten ? null : d.bewerten;
    app.aendern(opBewerten(aktuell, neu, app.name()));
    melde(neu ? `Bewertet: ${DAUMEN_TEXT[neu]}` : 'Bewertung entfernt');
    return true;
  }
  if ('step' in d) {
    const i = Number(d.step);
    schrittUmschalten(aktuell, i, !schritteVon(aktuell).has(i));
    return true;
  }
  if ('timer' in d && el.closest('#detail')) {
    const r = app.nachId[aktuell];
    const i = Number(d.timer);
    const s = r?.ablauf.flatMap((p) => p.schritte)[i];
    if (!s) return true;
    timerUmschalten(r, s, i);
    timerZeichnen();
    return true;
  }
  if (d.notizWeg) {
    if (!aktuell) return true;
    const n = (app.stand.notizen?.[aktuell] || []).find((x) => x.id === d.notizWeg);
    app.kiVorAktion(aktuell);
    app.aendern(opNotizWeg(aktuell, d.notizWeg));
    if (n) melde('Notiz gelöscht', { knopf: 'Rückgängig', beiKnopf: () => app.aendern(opNotiz(aktuell, n.id, n.text, n.by, n.at)) });
    return true;
  }
  switch (d.act) {
    case 'zurueck': schliesseRezept(); return true;
    case 'alle-dazu': app.kiVorAktion(aktuell); rezeptAufListe(aktuell); return true;
    case 'alle-weg': rezeptVonListe(aktuell); return true;
    case 'gekocht': {
      app.kiVorAktion(aktuell);
      const rid = aktuell;
      // Fertig gekocht: läuft nicht mehr – raus aus „Läuft gerade“
      const gepinnt = !!app.stand.gepinnt?.[rid];
      // Was das Rezept braucht, ist aus der Speisekammer raus – nur einmal am Tag (zweimal drücken zieht nicht doppelt ab)
      const schonHeute = app.stand.cooked?.[rid]?.at === heute();
      const verbraucht = schonHeute ? [] : verbrauchtVon(app.nachId[rid], app.katalog).filter((p) => app.stand.speisekammer?.[p.k]);
      app.aendern([opGekocht(rid, heute(), app.name()), ...(gepinnt ? [opAnpinnen(rid, false, app.name())] : []), ...(verbraucht.length ? [opKammerMenge(verbraucht, -1, app.name())] : [])]);
      lobGross({ rezept: app.nachId[rid], name: app.name(), grund: 'gekocht' }).then((da) => {
        if (gepinnt) entpinntMelden(rid, 'Heute gekocht');
        else if (!da) melde('Eingetragen: heute gekocht');
      });
      return true;
    }
    case 'schritte-zurueck': schritteSetzen(aktuell, []); schritteZeichnen(); tempoZurueck(aktuell); return true;
    case 'kochmodus': {
      const r = app.nachId[aktuell];
      if (!r) return true;
      const phasen = r.ablauf.flatMap((p) => p.schritte.map((s) => ({ s, t: p.t })));
      kochmodusOeffnen({
        rezept: r,
        text: (s) => schrittText(s.d, r),
        minuten: (i) => { const s = r.ablauf.flatMap((p) => p.schritte)[i]; return s && !planVon(s) ? zeitFuer(r).schritte[i]?.min ?? s.min : null; },
        umschalten: (i, an) => schrittUmschalten(r.id, i, an),
        timerKnopf,
        timerUmschalten,
        // Mit Waage: welcher Schritt gewogen wird, der Rechner, und was gemessen wurde
        wiegen: (i) => (phasen[i] ? wiegeplan(phasen[i].s, r, { phase: phasen[i].t, boxen: boxen(r) }) : null),
        topf: topfStand,
        gewogen: gewogenEintragen,
        beimSchliessen: () => { if (aktuell === r.id) { schritteZeichnen(); timerZeichnen(); rechnerZeichnen(); } },
      });
      return true;
    }
    case 'waage-leer': case 'waage-voll': {
      const s = waageStand();
      if (!s.da || !aktuell) return true;
      gewogenEintragen(-1, { art: d.act === 'waage-leer' ? 'leer' : 'voll' }, { leer: s.g, voll: s.g });
      melde(`${d.act === 'waage-leer' ? 'Gefäß leer' : 'Mit Essen'}: ${nfi(s.g)} g von der Waage übernommen`);
      return true;
    }
    case 'ersatz-auf': {
      ersatzOffen = ersatzOffen === d.k ? null : d.k;
      ersatzZeichnen();
      if (ersatzOffen) $('#ersatz-feld')?.focus();
      return true;
    }
    case 'ersatz-zu': ersatzOffen = null; ersatzZeichnen(); return true;
    case 'ersatz-ohne': {
      if (!aktuell) return true;
      ersatzOffen = null;
      app.aendern(opErsatz(aktuell, d.k, '', app.name()));
      ersatzZeichnen();
      return true;
    }
    case 'ersatz-immer': {
      const t = String($('#ersatz-feld')?.value || '').trim();
      if (!t) { $('#ersatz-feld')?.focus(); melde('Erst eintragen, was ihr stattdessen nehmt.'); return true; }
      const name = zutatLesen(t, app.katalog).name || t;
      ersatzOffen = null;
      app.aendern(opImmer(d.k, name, app.name()));
      ersatzZeichnen();
      melde(`Gemerkt: bei euch immer ${name} – in jedem Rezept.`);
      return true;
    }
    case 'ersatz-weg': if (aktuell) { app.aendern(opErsatz(aktuell, d.k, null, app.name())); ersatzZeichnen(); } return true;
    case 'immer-weg': app.aendern(opImmer(d.k, null, app.name())); ersatzZeichnen(); return true;
    case 'topf-nehmen': {
      const t = app.stand.toepfe?.[d.id];
      if (!t) return true;
      leerSetzen(t.g);
      rechnerZeichnen();
      return true;
    }
    case 'topf-weg': {
      const t = app.stand.toepfe?.[d.id];
      if (!t) return true;
      app.aendern(opTopfWeg(t.id));
      rechnerZeichnen();
      melde(`„${t.name}“ vergessen`, { knopf: 'Rückgängig', beiKnopf: () => { app.aendern(opTopf(t.id, t.name, t.g, t.by, t.at)); rechnerZeichnen(); } });
      return true;
    }
    case 'gewogen-weg': {
      if (!aktuell) return true;
      const alt = gewogenVon(aktuell);
      gewogenLoeschen(aktuell);
      gewogenZeichnen();
      melde('Gewogene Mengen vergessen', { knopf: 'Rückgängig', beiKnopf: () => { if (alt) gewogenMerken(aktuell, { zutaten: alt.zutaten, boxen: alt.boxen }); gewogenZeichnen(); } });
      return true;
    }
    case 'tempo-weg': {
      const alt = tempoLoeschen();
      tempoNeu();
      melde('Tempo vergessen – es gelten wieder die Standardzeiten', { knopf: 'Rückgängig', beiKnopf: () => { tempoWiederherstellen(alt); tempoNeu(); } });
      return true;
    }
    case 'zum-rezept': {
      // Direkt zur Zubereitung – aufgeklappt, auch wenn sie zu war
      const z = $('#s-zubereitung');
      if (z) { z.open = true; z.scrollIntoView({ block: 'start' }); }
      return true;
    }
    case 'anpinnen': {
      if (!aktuell) return true;
      app.kiVorAktion(aktuell);
      const an = !app.stand.gepinnt?.[aktuell];
      app.aendern(opAnpinnen(aktuell, an, app.name()));
      melde(an ? 'Angepinnt – steht jetzt oben bei den Rezepten, auch beim anderen Handy' : 'Nicht mehr angepinnt');
      return true;
    }
    case 'wach': setzeWach(!wachSperre); return true;
    default: return false;
  }
}

/**
 * Einen Schritt abhaken oder wieder öffnen – aus der Liste und aus dem
 * Kochmodus. Die Zeit zwischen den Haken ist das Tempo (tempo.js); ist eine
 * Phase oder alles fertig, gibt es Lob und zum Schluss ein Tier. tempo und
 * lob: false beim Kochmodus für zwei Rezepte.
 */
export function schrittUmschalten(rid, i, an, { tempo = true, lob = true } = {}) {
  const r = app.nachId[rid];
  if (!r) return;
  const vorher = schritteVon(rid);
  if (vorher.has(i) === an) return;
  const s = new Set(vorher);
  if (an) s.add(i); else s.delete(i);
  schritteSetzen(rid, s);
  if (rid === aktuell) schritteZeichnen();
  // Zwei Rezepte auf einmal (ansicht-doppel.js): zwischen zwei Haken lag das andere – kein Tempo, Lob macht der Plan
  if (tempo) tempoHaken(r, i, an);
  if (lob) lobPruefen(r, s, vorher, { name: app.name() });
  // Der letzte Haken: Das Rezept ist zubereitet und läuft nicht mehr – raus aus „Läuft gerade“
  const alle = (r.ablauf || []).reduce((n, p) => n + p.schritte.length, 0);
  const pin = app.stand.gepinnt?.[rid];
  if (an && alle && s.size >= alle && vorher.size < alle && pin) {
    app.aendern(opAnpinnen(rid, false, app.name()));
    window.setTimeout(() => entpinntMelden(rid, 'Alle Schritte abgehakt'), lob ? 1200 : 0);
  } else if (an && pin) {
    // Ein paar Schritte nach dem Anpinnen abgehakt: Es wird gekocht – raus aus „Läuft gerade“ (anpinnen.js)
    const { merk, gekocht } = hakenZaehlen(merkAufraeumen(lese(PIN_MERK, {}), app.stand.gepinnt), rid, pin.at);
    schreibe(PIN_MERK, merk);
    if (gekocht) {
      app.aendern(opAnpinnen(rid, false, app.name()));
      window.setTimeout(() => entpinntMelden(rid, 'Wird gekocht'), lob ? 1200 : 0);
    }
  }
}

const PIN_MERK = 'boxenstopp.pinhaken.v1'; // { <rid>: { pin, n, bleibt? } } – Haken seit dem Anpinnen, auf diesem Gerät

/** Wieder anpinnen – und dieses Mal bleibt es, auch wenn noch Schritte abgehakt werden. */
function wiederAnpinnen(rid) {
  const op = opAnpinnen(rid, true, app.name());
  schreibe(PIN_MERK, bleibtMerken(lese(PIN_MERK, {}), rid, op.at));
  app.aendern(op);
}

/** „… – nicht mehr angepinnt“ mit „Wieder anpinnen“. */
function entpinntMelden(rid, warum) {
  melde(`${warum} – ${app.nachId[rid]?.short || 'das Rezept'} ist nicht mehr angepinnt`, { knopf: 'Wieder anpinnen', beiKnopf: () => wiederAnpinnen(rid) });
}

const pinGeprueft = new Set(); // `${rid}|${at}` – je Anpinnen einmal je App-Start

/**
 * Nach dem Abgleich (app.js): Was länger als eine Woche angepinnt ist und
 * für das nichts mehr offen ist – nichts auf der Einkaufsliste, nichts im
 * Essensplan –, läuft nicht mehr (anpinnen.js abgelaufen). Erst nach dem
 * Abgleich, damit ein Anpinnen vom anderen Handy schon da ist.
 */
export function pinsPruefen() {
  if (!app.listeDa || !app.zugang) return;
  const neu = Object.entries(app.stand.gepinnt || {}).filter(([rid, p]) => !pinGeprueft.has(`${rid}|${p?.at}`));
  for (const [rid, p] of neu) pinGeprueft.add(`${rid}|${p?.at}`);
  const weg = neu.filter(([rid, p]) => abgelaufen(rid, p, app.stand)).map(([rid]) => rid);
  if (!weg.length) return;
  app.aendern(weg.map((rid) => opAnpinnen(rid, false, app.name())));
  const namen = weg.map((rid) => app.nachId[rid]?.short || 'ein Rezept');
  const text = `Seit über ${PIN_TAGE === 7 ? 'einer Woche' : `${PIN_TAGE} Tagen`} angepinnt – ${namen.join(', ')} ${weg.length === 1 ? 'ist' : 'sind'} nicht mehr angepinnt`;
  melde(text, weg.length === 1 ? { knopf: 'Wieder anpinnen', beiKnopf: () => wiederAnpinnen(weg[0]) } : {});
}

/** Der Kochstand kam von einem anderen Gerät: Haken und Zeiten im offenen Rezept neu, sonst das Raster. */
export function kochstandZeichnen() {
  if (aktuell && app.nachId[aktuell]) {
    const y = window.scrollY;
    oeffneRezept(aktuell, { still: true });
    window.scrollTo(0, y);
  } else rasterZeichnen();
}

/** Nach „Tempo vergessen“: Zeiten im offenen Rezept und im Raster neu. */
function tempoNeu() {
  if (aktuell && app.nachId[aktuell]) {
    const y = window.scrollY;
    oeffneRezept(aktuell, { still: true });
    window.scrollTo(0, y);
  } else rasterZeichnen();
  app.tempoNeu();
}

/** Preis und Reihenfolge im Raster (change an den beiden Auswahlfeldern). true, wenn es hierher gehörte. */
export function aenderungRezepte(ziel) {
  // Von Hand eingetragen: in die Liste, damit jedes Handy es kennt
  if (ziel.id === 'pot-empty' || ziel.id === 'pot-full') { topfEingabe(ziel); topfJetzt(ziel.id === 'pot-empty' ? 'leer' : 'voll'); return true; }
  if (ziel.id === 'r-preis') { ansicht.preis = Number(ziel.value) || 0; ansichtMerken(); rasterZeichnen(); return true; }
  if (ziel.id === 'r-sort') { ansicht.sort = SORTIERUNG.some(([id]) => id === ziel.value) ? ziel.value : 'standard'; ansichtMerken(); rasterZeichnen(); return true; }
  return false;
}

export function eingabeRezepte(ziel) {
  if (ziel.id === 'suche') { suche = normal(ziel.value.trim()); rasterZeichnen(); return; }
  if (ziel.id === 'pot-empty' || ziel.id === 'pot-full') { topfEingabe(ziel); rechnerZeichnen(); }
}

/** true, wenn das Formular hierher gehörte. */
export function absendenRezepte(ev) {
  if (ev.target.matches?.('form[data-ersatz]')) {
    ev.preventDefault();
    const t = String($('#ersatz-feld')?.value || '').trim();
    if (!t) { $('#ersatz-feld')?.focus(); return true; }
    if (!aktuell) return true;
    const k = ev.target.dataset.ersatz;
    ersatzOffen = null;
    app.aendern(opErsatz(aktuell, k, t, app.name()));
    ersatzZeichnen();
    return true;
  }
  if (ev.target.matches?.('form[data-topf]')) {
    ev.preventDefault();
    const name = String($('#topf-name')?.value || '').replace(/\s+/g, ' ').trim();
    const g = parseFloat($('#pot-empty')?.value);
    if (!name) { $('#topf-name')?.focus(); return true; }
    if (!Number.isFinite(g)) return true;
    app.aendern(opTopf(neueTopfId(), name, Math.round(g), app.name()));
    rechnerZeichnen();
    melde(`„${name}“ gemerkt – ${nfi(g)} g. Nächstes Mal einfach antippen.`);
    return true;
  }
  if (ev.target.id !== 'notiz-form') return false;
  ev.preventDefault();
  const feld = $('#notiz-feld');
  const text = feld.value.trim().replace(/\s+/g, ' ').slice(0, 300);
  if (!text || !aktuell) return true;
  feld.value = '';
  app.kiVorAktion(aktuell);
  app.aendern(opNotiz(aktuell, `n-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, text, app.name()));
  return true;
}

/** Vom Timer in der Leiste oben: zum Schritt springen. */
export function zuSchritt(rid, i) {
  if (!app.nachId[rid]) return;
  if (aktuell !== rid) oeffneRezept(rid);
  const li = $(`#detail .step-li[data-li="${i}"]`);
  if (li) window.requestAnimationFrame(() => li.scrollIntoView({ block: 'center', behavior: 'smooth' }));
}
