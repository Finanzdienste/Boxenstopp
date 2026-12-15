/*
 * Reiter „Amys Bereich“: oben ein Schalter Rezepte · Notizen · Verträglich · Sachen ·
 * Vorschläge. Die Notizen (Blätter wie bei OneNote) baut ansicht-notizen.js,
 * was Amy verträgt ansicht-vertraeglich.js, die Sachen in eigenen Listen
 * ansicht-inventar.js (nur in der eigenen Liste eines Gasts), ihre Vorschläge für Tobi
 * ansicht-wuensche.js (nur in der gemeinsamen Liste) – hier die Rezepte, die Amy selbst
 * schreibt: rosa, mit Herzchen und Glitzer (das Thema hängt an
 * html[data-tab="amy"], siehe CSS).
 *
 * Amys Sachen sind seit v83 eine eigene App (sachen/, Daten in sachen.json):
 * In der gemeinsamen Liste – und ohne Liste – gibt es den Teil „Sachen“
 * nicht mehr; unter dem Schalter steht der Knopf dorthin
 * (ansicht-sachen-app.js, die Klicks verteilt app.js).
 *
 * Drei Ansichten: die Liste ihrer Rezepte, ein Rezept (Zutaten mit + auf die
 * gemeinsame Einkaufsliste, Schritte zum Abhaken mit Timern, die Zeit in
 * ihrem Tempo) und der Editor: Name, Bildchen, Portionen, eine Zutat je
 * Zeile, ein Schritt je Zeile. Was die App aus den Zeilen liest (amy.js),
 * zeigt der Editor schon beim Tippen – erkannte Zutaten mit Häkchen.
 *
 * Gespeichert wird in liste.json unter `amy` (für beide Handys); was gerade
 * im Editor steht, merkt sich das Handy als Entwurf, falls die App zugeht.
 * Die Haken beim Kochen bleiben auf diesem Handy, wie bei den festen
 * Rezepten.
 *
 * Tags vergibt Amy selbst („bauchfreundlich“, „gesund“) – im Editor, mit
 * Vorschlägen aus ihren anderen Rezepten. In der Liste filtert sie danach
 * (mehrere Tags: Rezepte mit allen) und sortiert: neueste, Name, schnellste,
 * günstigste oder nach Tags gruppiert. Filter und Sortierung merkt sich das
 * Handy; die Tags selbst stehen in liste.json unter `amyTags`.
 *
 * Oben im Editor: „Rezept übernehmen“ – ein Foto (Kochbuch), ein Link oder
 * kopierter Text, die KI füllt die Felder (amy-import.js) mit dem Schlüssel
 * der Resteverwertung. Gespeichert wird erst mit „Speichern“.
 */
import { app, $, $$, melde, zeigeReiter, lese, schreibe, istSchmal, ansicht, reiterBeobachten } from './kern.js';
import { istEigen, person, wessen } from './profil.js';
import { esc, nf1, nfi } from './format.js';
import { dauer } from './zeiten.js';
import { euro } from './kosten.js';
import { zutatenVon, zutatLesen, gramm, zeileSchluessel, packungVon, amyNaehrwerte, amyKosten, offeneZeilen, amyEinkauf, teilFuer, alsRezept, amySchaetzung, neueAmyId, AMY_ID, tagsBereinigen, tagsAusText, alleTags, hatTags, tagFarbe, TAG_VORSCHLAEGE, MAX_TAGS } from './amy.js';
import { AMY_BILDER, bildPfad, zutatImg, fotoVon } from './bilder.js';
import { opAmy, opAmyWeg, opAmyTags, opAmyWerte, opTeil, opTeilWeg, hatTeil } from './liste.js';
import { rumpfWerte, werteBereinigen, zeilenAbdruck } from './amy-werte.js';
import { timerKnopf, timerUmschalten, mengenHervor } from './ansicht-rezepte.js';
import { tempoHaken, tempoZurueck, tempoZeit } from './tempo.js';
import { lobPruefen, tierVorladen } from './lob.js';
import { istIpad, TABLET_IC } from './ansicht-tablet.js';
import { schritte, schritteVon, schritteSetzen } from './kochstand.js';
import { kochmodusOeffnen, KOCHMODUS_IC } from './kochmodus.js';
import { rumpfImport, importBereinigen, jsonAus, linkAus, rumpfLinkClaude, rumpfSuche, sucheBereinigen, notizMitQuelle } from './amy-import.js';
import { seiteLesen, alsAmyRezept, mitWebsuche } from './web.js';
import { kiAnfragen, kiMitWerkzeugen, anbieterVon, claudeLeer } from './ki.js';
import { ladeKi } from './zugang.js';
import { fotoVorbereiten, oeffneEinrichten } from './ansicht-ki.js';
import { notizenHTML, notizenAktualisieren, klickNotizen, eingabeNotizen, tasteNotizen, notizenZahl, notizJetztSpeichern } from './ansicht-notizen.js';
import { inventarHTML, inventarAktualisieren, klickInventar, eingabeInventar, aenderungInventar, tasteInventar, absendenInventar, inventarZahl, inventarJetztSpeichern, codeLesen } from './ansicht-inventar.js';
import { scannen } from './scanner.js';
import { naehrwerteNachschlagen } from './inventar-netz.js';
import { wuenscheHTML, wuenscheAktualisieren, klickWuensche, absendenWuensche, wuenscheOffen } from './ansicht-wuensche.js';
import { sachenAppHTML } from './ansicht-sachen-app.js';
import { vertraeglichHTML, vertraeglichAktualisieren, klickVertraeglich, absendenVertraeglich, vertraeglichZahl, pruefeZutaten, hinweisHTML as vtHinweisHTML, zeichenHTML as vtZeichenHTML, stufeVon as vtStufeVon, wem } from './ansicht-vertraeglich.js';
import { eintraegeVon, namenKurz } from './vertraeglich.js';

const ANSICHT = 'boxenstopp.amy.ansicht.v1';
const ENTWURF = 'boxenstopp.amy.entwurf.v1';
const FILTER = 'boxenstopp.amy.filter.v1'; // { tags: ['gesund'], sort: 'neu' } – nur auf diesem Handy
const ARTEN = ['liste', 'detail', 'editor'];
/** Die Teile des Bereichs – oben der Schalter. */
const TEILE = [['rezepte', 'Rezepte'], ['notizen', 'Notizen'], ['vertraeglich', 'Verträglich'], ['sachen', 'Sachen'], ['wuensche', 'Vorschläge']];
/**
 * In einer eigenen Liste (Gast) gibt es keine Vorschläge für Tobi. Die Sachen nur dort: In der
 * gemeinsamen Liste (und ohne Liste) sind Amys Sachen seit v83 eine eigene App (ansicht-sachen-app.js).
 */
const teile = () => TEILE.filter(([k]) => (k !== 'wuensche' || !istEigen()) && (k !== 'sachen' || istEigen()));
/** Ein gemerkter Teil, den es hier nicht (mehr) gibt – „Sachen“ in der gemeinsamen Liste –, wird zu den Rezepten. */
const teilPruefen = () => { if (!teile().some(([k]) => k === zustand.teil)) zustand.teil = 'rezepte'; };
const SORTEN = [['neu', 'Neueste zuerst'], ['name', 'Name A–Z'], ['schnell', 'Schnellste zuerst'], ['guenstig', 'Günstigste zuerst'], ['tags', 'Nach Tags']];

let zustand = (() => {
  const z = lese(ANSICHT, null);
  const teil = TEILE.some(([k]) => k === z?.teil) ? z.teil : 'rezepte';
  return z && ARTEN.includes(z.art) ? { art: z.art, id: typeof z.id === 'string' ? z.id : null, teil } : { art: 'liste', id: null, teil };
})();
let entwurf = lese(ENTWURF, null);
let loeschenFragen = false;
let importFotos = []; // { url, b64 } – Fotos fürs Übernehmen, nur bis es geklappt hat
let importLauf = null; // { controller } während die KI liest
let importFehler = '';
// „Im Internet suchen“: der Wunsch, der Lauf, die Treffer und welcher im Editor steht
const SUCHE_OHNE = 'boxenstopp.suche-ohne.v1';
let suche = { wunsch: '', lauf: null, fehler: '', treffer: [], genommen: -1 };
let filter = (() => {
  const f = lese(FILTER, null);
  return { tags: tagsBereinigen(f?.tags), sort: SORTEN.some(([k]) => k === f?.sort) ? f.sort : 'neu' };
})();

const merken = () => schreibe(ANSICHT, zustand);
const filterMerken = () => schreibe(FILTER, filter);
// Was auf der Liste zusammengelegt oder verschoben wurde, gilt auch für Amys Zutaten
const daten = () => ({ katalog: app.katalog, naehrwerte: app.naehrwerte, preise: app.preise, einheiten: app.einheiten, gleich: app.stand.gleich, abteilungen: app.stand.abteilungen, gemeint: app.stand.gemeint });
/** Dazu, was die KI für die unbekannten Zutaten dieses Rezepts geschätzt hat (amy-werte.js). */
const datenFuer = (r) => ({ ...daten(), werte: app.stand.amyWerte?.[r?.id]?.z || null });
const tagsVon = (id) => app.stand.amyTags?.[id] || [];
const gleicherTag = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
const tagPille = (t) => `<span class="amy-tag tf${tagFarbe(t)}">${esc(t)}</span>`;
const rezepte = () => Object.values(app.stand.amy || {}).sort((a, b) => String(b.geaendert || b.at).localeCompare(String(a.geaendert || a.at)));
const rezept = (id) => (id && app.stand.amy?.[id]) || null;

const HERZ = '<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.6 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>';
const PLUS = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const HAKEN = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
const ZURUECK = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const LUPE = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/></svg>';
const KREUZ = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>';
const SORT_IC = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5"/></svg>';
/**
 * Amys Bild zum Rezept: das KI-Foto aus daten/fotos.json im Kreis, sonst (und
 * wenn es nicht lädt) ihr Bildchen.
 */
function amyBild(r, klasse, gr) {
  const foto = fotoVon(r, app.fotos);
  const bildchen = bildPfad(r.bild);
  return foto
    ? `<span class="${klasse} hat-foto"><img src="${esc(foto)}" alt="" width="${gr}" height="${gr}" decoding="async" loading="lazy" data-ersatz="${esc(bildchen)}"></span>`
    : `<span class="${klasse}"><img src="${bildchen}" alt="" width="${gr}" height="${gr}" decoding="async"></span>`;
}
document.addEventListener('error', (ev) => {
  const img = ev.target;
  const huelle = img?.tagName === 'IMG' ? img.closest('.amy-karte-bild.hat-foto, .amy-d-bild.hat-foto') : null;
  if (!huelle || !img.dataset.ersatz) return;
  huelle.classList.remove('hat-foto');
  img.src = img.dataset.ersatz;
  delete img.dataset.ersatz;
}, true);

const deko = (name, k = '') => `<img class="amy-deko ${k}" src="${bildPfad(name)}" alt="" width="22" height="22" decoding="async">`;

/** Für die Einkaufsliste und die Timer: Amys Rezepte so, wie die anderen Teile sie verstehen. */
function nachIdNeu() {
  app.amyNach = Object.fromEntries(rezepte().map((r) => [r.id, alsRezept(r, daten())]));
}
/** Vor dem Zeichnen der Liste: Dort stehen ihre Rezepte mit Namen („♡ Kokos-Curry“), nicht als „Amys Rezept“. */
export const amyVorbereiten = () => nachIdNeu();
const alsR = (id) => app.amyNach?.[id] || null;

/** Wie lange es dauert: gemessen oder im Tempo (tempo.js), sonst ihre Angabe, sonst geschätzt. */
function zeitVon(r) {
  const x = alsR(r.id) || alsRezept(r, daten());
  const z = tempoZeit(x);
  if (z.quelle === 'gemessen') return { min: z.gesamt, art: 'gemessen', z };
  if (r.zeit) return { min: r.zeit, art: 'angabe', z };
  return { min: z.gesamt || amySchaetzung(r), art: z.quelle === 'tempo' ? 'tempo' : 'geschaetzt', z };
}
const zeitText = (t) => (t.art === 'gemessen' ? `${dauer(t.min)} – wie beim letzten Mal` : t.art === 'angabe' ? `ca. ${dauer(t.min)}` : `ca. ${dauer(t.min)}${t.art === 'tempo' ? ' in deinem Tempo' : ''}`);

/** Wie viel von einem Rezept auf der Liste steht. */
function aufListe(r) {
  const e = amyEinkauf(r, daten());
  const n = e.filter((x) => hatTeil(app.stand, x.k, r.id)).length;
  return { gesamt: e.length, n, drauf: n > 0, komplett: e.length > 0 && n === e.length, einkauf: e };
}

/* ---------------------------------------------------------------- Liste */

function karte(r) {
  const nw = amyNaehrwerte(r, datenFuer(r));
  const ko = amyKosten(r, datenFuer(r));
  const st = aufListe(r);
  // Nur, was ganz ist: Fehlt für eine Zutat noch der Wert, wäre die Zahl viel zu klein (die KI schätzt ihn gleich nach)
  const zahlen = [nw.bekannt && !nw.unbekannt.length ? `≈ ${nfi(nw.kcal)} kcal` : '', ko.gesamt > 0 && !ko.luecken ? `≈ ${euro(ko.portion)}` : ''].filter(Boolean).join(' · ');
  const tags = tagsVon(r.id);
  return `<button type="button" class="amy-karte" data-amy-open="${esc(r.id)}">
${amyBild(r, 'amy-karte-bild', 56)}
<span class="amy-karte-t"><b>${esc(r.name)}</b><small>${r.portionen} ${r.portionen === 1 ? 'Portion' : 'Portionen'} · ${esc(zeitText(zeitVon(r)))}</small>${zahlen ? `<small class="amy-karte-z">${esc(zahlen)} pro Portion</small>` : ''}${tags.length ? `<span class="amy-tags">${tags.map(tagPille).join('')}</span>` : ''}</span>
${st.drauf ? `<span class="amy-pill">${HERZ}auf der Liste</span>` : ''}
</button>`;
}

/** Sortiert nach der Wahl oben: neueste (so kommen sie schon), Name, Zeit, Preis pro Portion. */
function sortiert(liste, art) {
  const name = (a, b) => a.name.localeCompare(b.name, 'de');
  if (art === 'name') return [...liste].sort(name);
  if (art === 'schnell') {
    const m = new Map(liste.map((r) => [r.id, zeitVon(r).min || Infinity]));
    return [...liste].sort((a, b) => m.get(a.id) - m.get(b.id) || name(a, b));
  }
  if (art === 'guenstig') {
    const m = new Map(liste.map((r) => { const k = amyKosten(r, datenFuer(r)); return [r.id, k.gesamt > 0 && !k.luecken ? k.portion : Infinity]; }));
    return [...liste].sort((a, b) => m.get(a.id) - m.get(b.id) || name(a, b));
  }
  return liste;
}

/** Filter-Tags und Sortierung über den Karten. */
function werkzeugeHTML(alle, vorhanden, gewaehlt, n) {
  if (alle.length < 2 && !vorhanden.length) return '';
  const chips = vorhanden.length
    ? `<div class="amy-filter" role="group" aria-label="Nach Tags filtern"><button type="button" class="amy-chip" data-amy-filter="" aria-pressed="${!gewaehlt.length}">Alle</button>${vorhanden.map(([t, z]) => `<button type="button" class="amy-chip tf${tagFarbe(t)}" data-amy-filter="${esc(t)}" aria-pressed="${gewaehlt.some((g) => gleicherTag(g, t))}">${esc(t)}<span class="n">${z}</span></button>`).join('')}</div>`
    : '';
  const sorten = SORTEN.filter(([k]) => k !== 'tags' || vorhanden.length);
  const sort = `<label class="sel amy-sort">${SORT_IC}<select id="amy-sort" aria-label="Rezepte sortieren">${sorten.map(([k, v]) => `<option value="${k}"${k === filter.sort ? ' selected' : ''}>${v}</option>`).join('')}</select></label>`;
  const treffer = gewaehlt.length ? `<p class="amy-treffer" id="amy-treffer">${n === 1 ? '1 Rezept' : `${n} Rezepte`} mit ${gewaehlt.map((g) => `„${esc(g)}“`).join(' und ')}</p>` : '';
  return `<div class="amy-werkzeuge">${chips}<div class="amy-werkzeuge-zeile">${sort}${treffer}</div></div>`;
}

/** „Nach Tags“: je Tag ein Abschnitt (ein Rezept mit zwei Tags steht in beiden), zuletzt die ohne. */
function nachTagsHTML(liste, gewaehlt) {
  const gruppen = alleTags(app.stand.amyTags, new Set(liste.map((r) => r.id))).filter(([t]) => !gewaehlt.some((g) => gleicherTag(g, t)));
  if (!gruppen.length) return `<div class="amy-raster">${sortiert(liste, 'name').map(karte).join('')}</div>`;
  const abschnitt = (kopf, n, rs) => `<section class="amy-gruppe"><h2 class="amy-gruppe-t">${kopf}<span class="n">${n === 1 ? '1 Rezept' : `${n} Rezepte`}</span></h2><div class="amy-raster">${sortiert(rs, 'name').map(karte).join('')}</div></section>`;
  const ohne = liste.filter((r) => !tagsVon(r.id).some((t) => gruppen.some(([x]) => gleicherTag(x, t))));
  return gruppen.map(([t, n]) => abschnitt(tagPille(t), n, liste.filter((r) => hatTags(tagsVon(r.id), [t])))).join('')
    + (ohne.length ? abschnitt('<span class="amy-tag ohne">ohne Tag</span>', ohne.length, ohne) : '');
}

/** Oben im Bereich: Titel und der Schalter Rezepte · Notizen · Verträglich (mit Zahlen) – in der gemeinsamen Liste darunter der Knopf zur Sachen-App. */
function kopfHTML() {
  teilPruefen();
  const zahl = { rezepte: Object.keys(app.stand.amy || {}).length, notizen: notizenZahl(), vertraeglich: vertraeglichZahl(), sachen: inventarZahl(), wuensche: wuenscheOffen() };
  const lead = {
    rezepte: `Deine eigenen Lieblingsrezepte. Mit einem Tipp landen die Zutaten auf ${istEigen() ? 'deiner' : 'eurer gemeinsamen'} Einkaufsliste – und beim Kochen lernt das Handy, wie lange du brauchst.`,
    notizen: 'Blätter für alles, was dich inspiriert – je Thema eins, mit Farbe und Tags.',
    vertraeglich: 'Was dir bekommt und was nicht – die App sagt es bei den Rezepten.',
    sachen: 'Deine Sachen in eigenen Listen – Kleidung, Make-up, was du willst –, mit Foto, Strichcode und Notizen.',
    wuensche: 'Was besser werden soll – direkt an Tobi.',
  }[zustand.teil];
  return `<button type="button" class="back nur-breit" data-act="amy-zu">${ZURUECK}Alle Rezepte</button>
<header class="amy-kopf">
<p class="amy-eyebrow">${deko('sparkles')} nur für dich ${deko('sparkles')}</p>
<h1 class="amy-titel" id="amy-titel">${esc(wessen(person()))} Bereich</h1>
<p class="amy-lead">${esc(lead)}</p>
<div class="amy-teile" role="tablist" aria-label="Teile">${teile().map(([k, name]) => `<button type="button" class="amy-teil" role="tab" data-amy-teil="${k}" aria-selected="${zustand.teil === k}">${esc(name)}${app.listeDa && zahl[k] ? `<span class="n">${zahl[k]}</span>` : ''}</button>`).join('')}</div>
${istEigen() ? '' : sachenAppHTML()}
</header>`;
}

function listeHTML() {
  const alle = rezepte();
  const kopf = `${kopfHTML()}<div class="amy-rezepte-kopf"><button type="button" class="amy-btn amy-neu" data-act="amy-neu"${app.listeDa ? '' : ' disabled'}>${PLUS}Neues Rezept</button>
${app.zugang && !istIpad() ? `<button type="button" class="linkbtn amy-ipad" data-act="tablet-zeigen">${TABLET_IC}Auch auf dem iPad ♡</button>` : ''}</div>`;
  if (!app.listeDa) return `${kopf}<p class="loading">Wird geladen…</p>`;
  if (!alle.length) {
    return `${kopf}<div class="amy-leer">${deko('ribbon', 'gross')}<p><b>Noch keine Rezepte hier.</b></p><p>Schreib dein erstes – Zutaten und Schritte einfach Zeile für Zeile, die App macht den Rest.</p></div>`;
  }
  const vorhanden = alleTags(app.stand.amyTags, new Set(alle.map((r) => r.id)));
  // Ein gemerkter Filter-Tag, den es nicht mehr gibt, filtert nichts weg
  const gewaehlt = filter.tags.filter((t) => vorhanden.some(([x]) => gleicherTag(x, t)));
  const passend = alle.filter((r) => hatTags(tagsVon(r.id), gewaehlt));
  const werkzeuge = werkzeugeHTML(alle, vorhanden, gewaehlt, passend.length);
  if (!passend.length) return `${kopf}${werkzeuge}<div class="amy-leer"><p><b>Kein Rezept hat alle diese Tags.</b></p><button type="button" class="btn" data-amy-filter="">Alle zeigen</button></div>`;
  const inhalt = filter.sort === 'tags' && vorhanden.length ? nachTagsHTML(passend, gewaehlt) : `<div class="amy-raster">${sortiert(passend, filter.sort).map(karte).join('')}</div>`;
  return `${kopf}${werkzeuge}${inhalt}`;
}

/* --------------------------------------------------------------- Rezept */

/** Was Amy verträgt, für das gerade gezeigte Rezept (detailHTML) – für die Zeichen an den Zutaten. */
let vtJetzt = { nicht: [], wenig: [], geht: [] };
const zumPruefen = (z) => ({ k: String(z.k || '').startsWith('amyz-') ? '' : z.k, name: z.name });

const STRICHCODE = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6v12M7 6v12M10.5 6v12M13 6v12M16.5 6v12M20 6v12"/></svg>';

/**
 * Strichcode an einer Zutat (Marielle, 7.11.2026: Werte der Edeka-Produkte
 * von Hand nachgerechnet): Wer die Packung scannt, bekommt die Nährwerte von
 * der Packung (Open Food Facts) statt der Schätzung – für alle Handys.
 */
function packungHTML(z, i, rid) {
  if (!z.kaufen || z.gewuerz || !app.listeDa) return '';
  const pk = packungVon({ werte: app.stand.amyWerte?.[rid]?.z || null }, z);
  if (pk) return `<span class="ing-hint ing-packung">Werte von der Packung: ${esc(pk.pk)} <button type="button" class="linkbtn" data-amy-packung-weg="${i}">vergessen</button></span>`;
  return `<button type="button" class="ing-scan" data-amy-scan="${i}" aria-label="${esc(z.name)}: Nährwerte von der Packung scannen" title="Nährwerte von der Packung scannen">${STRICHCODE}</button>`;
}

let scanLaeuft = false;
async function packungScannen(r, i) {
  const z = zutatenVon(r, app.katalog, daten())[i];
  if (!z || scanLaeuft) return;
  const quelle = await scannen({ titel: `${z.name}: Strichcode der Packung` });
  if (!quelle) return;
  scanLaeuft = true;
  try {
    const code = quelle.code ? String(quelle.code).replace(/\D/g, '') : await codeLesen(quelle.datei);
    if (!code) { melde('Kein Strichcode erkannt – näher ran und gerade halten.'); return; }
    let t = null;
    try { t = await naehrwerteNachschlagen(code); } catch { melde('Nachschlagen braucht Netz – scann die Packung nochmal, wenn du online bist.'); return; }
    if (!t) { melde(`${code}: Zu der Nummer kennt Open Food Facts keine Nährwerte – es bleibt bei der Schätzung.`); return; }
    const dat = datenFuer(r);
    const alt = dat.werte?.[zeileSchluessel(z.roh)];
    const g = gramm(z, dat) ?? alt?.g ?? t.menge;
    if (!g) { melde(`Wie viel ${z.name}? Schreib die Menge vorne in die Zeile, dann nochmal scannen.`); return; }
    const pk = [t.marke, t.name].filter(Boolean).join(' ').slice(0, 80) || code;
    app.aendern(opAmyWerte(r.id, { [zeileSchluessel(z.roh)]: { g, kcal: t.kcal, p: t.p, kh: t.kh, f: t.f, eur: alt?.eur ?? null, pk } }, app.name()));
    melde(`${z.name}: jetzt mit den Werten von „${pk}“ ♡`);
  } finally { scanLaeuft = false; }
}

function zutatZeile(z, i, rid) {
  const drauf = hatTeil(app.stand, z.k, rid);
  const pk = packungVon({ werte: app.stand.amyWerte?.[rid]?.z || null }, z);
  const packung = packungHTML(z, i, rid);
  const vt = vtZeichenHTML(vtStufeVon(vtJetzt, zumPruefen(z)));
  const knopf = z.kaufen ? `<button type="button" class="tog" data-amy-tog="${i}" aria-pressed="${drauf}" aria-label="${esc(z.name)} ${drauf ? 'von der Einkaufsliste nehmen' : 'auf die Einkaufsliste setzen'}"${app.listeDa ? '' : ' disabled'}>${PLUS.replace('class="ic"', 'class="ic i-plus"')}${HAKEN.replace('class="ic"', 'class="ic i-check"')}</button>` : '<span></span>';
  return `<li class="ing">${zutatImg(z.k.startsWith('amyz-') ? '' : z.k, { name: z.name, cat: z.kat.c, katalog: app.katalog, groesse: 24 })}<div><span class="ing-name">${esc(z.name)}${vt}${pk ? '' : packung}</span>${z.h ? `<span class="ing-hint">${esc(z.h)}</span>` : ''}${pk ? packung : ''}</div><span class="ing-amt">${esc(z.a)}</span>${knopf}</li>`;
}

function schrittZeile(x, s, i) {
  const timer = timerKnopf(x.id, s, i);
  const z = x.zeit?.schritte?.[i];
  const min = z?.min ?? s.min;
  return `<li class="step-li${timer ? ' mit-timer' : ''}" data-li="${i}"><button type="button" class="step" data-amy-step="${i}" aria-pressed="false">
<span class="step-n"><span class="sn">${i + 1}</span>${HAKEN}</span>
<span class="step-b"><span class="step-d">${mengenHervor(esc(s.d))}${!timer && z?.art ? ` <span class="step-z is-${z.art}" title="${z.art === 'gemessen' ? 'so lange hast du hier gebraucht' : 'in deinem Tempo'}">${min} Min.</span>` : ''}</span></span>
</button>${timer}</li>`;
}

function detailHTML(r) {
  const x = alsR(r.id) || alsRezept(r, daten());
  const t = zeitVon(r);
  x.zeit = t.z;
  const zut = zutatenVon(r, app.katalog, daten());
  vtJetzt = pruefeZutaten(zut.map(zumPruefen));
  const nw = amyNaehrwerte(r, datenFuer(r));
  const ko = amyKosten(r, datenFuer(r));
  const st = aufListe(r);
  const gesperrt = app.listeDa ? '' : ' disabled';
  let aktion = '';
  if (!st.gesamt) aktion = '<span class="onlist">Nichts einzukaufen</span>';
  else if (!st.drauf) aktion = `<button type="button" class="amy-btn" data-act="amy-alle-dazu"${gesperrt}>${HERZ}Alles auf die Einkaufsliste<span class="btn-n">${st.gesamt}</span></button>`;
  else if (!st.komplett) aktion = `<button type="button" class="amy-btn" data-act="amy-alle-dazu"${gesperrt}>Fehlende ergänzen<span class="btn-n">${st.gesamt - st.n}</span></button><button type="button" class="btn" data-act="amy-alle-weg"${gesperrt}>Von der Liste nehmen</button>`;
  else aktion = `<span class="onlist">${HAKEN}Alles steht auf der Liste</span><button type="button" class="btn" data-act="amy-alle-weg"${gesperrt}>Von der Liste nehmen</button>`;
  const loeschen = loeschenFragen
    ? '<span class="confirm">Wirklich löschen? Das gilt auch auf dem anderen Handy. <button type="button" class="btn btn-danger" data-act="amy-loeschen-ja">Ja, löschen</button><button type="button" class="btn btn-quiet" data-act="amy-loeschen-nein">Nein</button></span>'
    : '<button type="button" class="btn btn-quiet" data-act="amy-loeschen">Löschen</button>';
  const fakten = [`${r.portionen} ${r.portionen === 1 ? 'Portion' : 'Portionen'}`, zeitText(t), ko.gesamt > 0 ? `≈ ${euro(ko.portion)} pro Portion${ko.luecken ? ' (mind.)' : ''}` : ''].filter(Boolean);
  const einkaufen = zut.map((z, i) => [z, i]).filter(([z]) => z.kaufen && !z.gewuerz);
  const sonst = zut.map((z, i) => [z, i]).filter(([z]) => !z.kaufen || z.gewuerz);
  let n = 0;
  const phasen = x.ablauf.map((p) => `${x.ablauf.length > 1 ? `<h3 class="phase"><span class="phase-name">${esc(p.t)}</span></h3>` : ''}<ol class="steps">${p.schritte.map((s) => schrittZeile(x, s, n++)).join('')}</ol>`).join('');
  const von = r.by ? `von ${r.by === app.name() ? 'dir' : esc(r.by)}` : '';
  const tags = tagsVon(r.id);
  return `<button type="button" class="back" data-act="amy-liste">${ZURUECK}${HERZ}${esc(wessen(person()))} Rezepte</button>
<header class="amy-d-kopf">${amyBild(r, 'amy-d-bild', 72)}
<div><h1 class="amy-d-titel" id="amy-d-titel">${esc(r.name)}</h1><p class="amy-d-fakten">${fakten.map(esc).join(' · ')}</p>${von ? `<p class="amy-d-von">${von}</p>` : ''}${tags.length ? `<div class="amy-tags amy-d-tags" role="group" aria-label="Tags">${tags.map((t) => `<button type="button" class="amy-tag tf${tagFarbe(t)}" data-amy-tag-filter="${esc(t)}" aria-label="Alle Rezepte mit „${esc(t)}“">${esc(t)}</button>`).join('')}</div>` : ''}</div></header>
${nw.bekannt ? `<div class="amy-etikett" role="group" aria-label="Nährwerte pro Portion"><span><b>${nfi(nw.kcal)}</b> kcal</span><span class="m-p">P ${nf1(nw.p)}</span><span class="m-kh">KH ${nf1(nw.kh)}</span><span class="m-f">F ${nf1(nw.f)}</span><small>pro Portion, ungefähr${nw.geschaetzt ? ' – teils von der KI geschätzt' : ''}${nw.unbekannt.length ? ` – ohne ${esc(nw.unbekannt.slice(0, 3).join(', '))}${nw.unbekannt.length > 3 ? ' …' : ''}${werteLauf?.id === r.id ? ' (die KI schätzt sie gerade)' : ''}` : ''}</small></div>` : ''}
${vtHinweisHTML(vtJetzt)}
<div class="actions amy-actions">${aktion}<button type="button" class="btn" data-act="amy-bearbeiten"${gesperrt}>Bearbeiten</button>${loeschen}</div>
<section class="sec amy-sec"><h2>Zutaten <small>für ${r.portionen} ${r.portionen === 1 ? 'Portion' : 'Portionen'}</small></h2>
${einkaufen.length ? `<ul class="ings">${einkaufen.map(([z, i]) => zutatZeile(z, i, r.id)).join('')}</ul>` : '<p class="fine">Noch keine Zutaten.</p>'}
${sonst.length ? `<h3 class="sub-h">Gewürze &amp; was da ist</h3><ul class="ings">${sonst.map(([z, i]) => zutatZeile(z, i, r.id)).join('')}</ul>` : ''}
</section>
<section class="sec amy-sec" id="amy-zubereitung"><h2>So geht's <small>${esc(zeitText(t))}</small></h2>
${x.ablauf.length ? `<p class="sec-lead">${t.art === 'gemessen' ? 'Die Zeit ist gemessen – so lange hat es beim letzten Mal gedauert.' : 'Hak die Schritte beim Kochen ab, dann lernt das Handy, wie lange du wirklich brauchst.'}</p><div class="steps-tools"><button type="button" class="amy-btn km-start" data-act="amy-kochmodus">${KOCHMODUS_IC}Kochmodus</button></div>${phasen}<div class="steps-tools"><button type="button" class="linkbtn" id="amy-reset" data-act="amy-schritte-zurueck" hidden>Haken zurücksetzen</button></div>` : '<p class="fine">Noch keine Schritte.</p>'}
</section>
${r.notiz ? `<section class="sec amy-sec"><h2>Notiz</h2><p class="amy-notiz">${esc(r.notiz)}</p></section>` : ''}`;
}

function haekchenZeichnen(id) {
  const s = new Set(schritte[id] || []);
  let jetzt = true;
  for (const b of $$('#view-amy .step')) {
    const fertig = s.has(Number(b.dataset.amyStep));
    b.setAttribute('aria-pressed', String(fertig));
    b.classList.toggle('jetzt', !fertig && jetzt && s.size > 0);
    if (!fertig) jetzt = false;
  }
  const rb = $('#amy-reset');
  if (rb) rb.hidden = !s.size;
}

/* --------------------------------------------------------------- Editor */

const leererEntwurf = () => ({ id: null, name: '', bild: AMY_BILDER[0], portionen: 4, zeit: '', zutaten: '', schritte: '', notiz: '', tags: [] });
const ausRezept = (r) => ({ id: r.id, name: r.name, bild: r.bild, portionen: r.portionen, zeit: r.zeit || '', zutaten: r.zutaten.join('\n'), schritte: r.schritte.join('\n'), notiz: r.notiz || '', tags: [...tagsVon(r.id)] });

/** Was die App aus den Zutaten-Zeilen liest – als kleine Chips unter dem Feld. */
function erkanntHTML(text) {
  const z = String(text || '').split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 40).map((x) => zutatLesen(x, app.katalog, daten()));
  if (!z.length) return '';
  return `<p class="amy-erkannt-k">So liest die App deine Zutaten</p><ul>${z.map((x) => {
    const art = !x.kaufen ? 'nie' : x.gewuerz ? 'gewuerz' : app.katalog[x.k] || x.zusammen ? 'katalog' : 'eigen';
    // Auf der Liste zusammengelegt: „leckere Dino nuggies = Dino nuggets“
    const zeile = x.zusammen && !app.katalog[x.k] ? app.stand.items[x.k] : null;
    const was = art === 'katalog' ? (zeile ? `${esc(x.name)} <small>= ${esc(zeile.name)}</small>` : esc(app.katalog[x.k] ? x.kat.n : x.name)) : art === 'eigen' ? `${esc(x.name)} <small>neu</small>` : art === 'gewuerz' ? `${esc(x.name)} <small>Gewürz</small>` : `${esc(x.name)} <small>nicht einkaufen</small>`;
    return `<li class="ak-${art}">${art === 'katalog' ? HAKEN : HERZ}<span>${x.a ? `<b>${esc(x.a)}</b> ` : ''}${was}</span></li>`;
  }).join('')}</ul>`;
}

/** Die Tags im Editor: was dran ist (mit ×) und was die App vorschlägt – ihre eigenen zuerst. */
function tagsEditorHTML(tags) {
  const schon = new Set(tags.map((t) => t.toLowerCase()));
  const vorschlaege = [...alleTags(app.stand.amyTags).map(([t]) => t), ...TAG_VORSCHLAEGE]
    .filter((t, i, a) => !schon.has(t.toLowerCase()) && a.findIndex((x) => gleicherTag(x, t)) === i)
    .slice(0, 10);
  const dran = tags.length ? `<ul class="amy-tags-dran" aria-label="Tags von diesem Rezept">${tags.map((t, i) => `<li class="amy-tag tf${tagFarbe(t)}">${esc(t)}<button type="button" class="amy-tag-x" data-amy-tag-weg="${i}" aria-label="Tag „${esc(t)}“ entfernen">${KREUZ}</button></li>`).join('')}</ul>` : '';
  if (tags.length >= MAX_TAGS) return `${dran}<p class="fine">Mehr als ${MAX_TAGS} Tags gehen nicht.</p>`;
  return `${dran}${vorschlaege.length ? `<div class="amy-tag-vorschlaege" role="group" aria-label="Tag dazunehmen">${vorschlaege.map((t) => `<button type="button" class="amy-chip" data-amy-tag-dazu="${esc(t)}">${PLUS}${esc(t)}</button>`).join('')}</div>` : ''}`;
}

const KAMERA = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2l1.4-2h5.8l1.4 2h2.2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.4"/></svg>';
const MAX_IMPORT_FOTOS = 3;

/** „Rezept übernehmen“: Fotos, Link oder Text – und was gerade passiert. */
function importInnenHTML() {
  const fotos = importFotos.map((f, i) => `<span class="amy-import-foto"><img src="${f.url}" alt="Foto ${i + 1}" width="56" height="56"><button type="button" class="amy-tag-x" data-amy-import-weg="${i}" aria-label="Foto ${i + 1} weg">${KREUZ}</button></span>`).join('');
  const kann = importFotos.length < MAX_IMPORT_FOTOS;
  return `<div class="amy-import-fotos">${fotos}${kann ? `<label class="amy-chip amy-import-knopf">${KAMERA}${importFotos.length ? 'Noch ein Foto' : 'Foto vom Rezept'}<input type="file" id="amy-import-foto" accept="image/*" multiple hidden${importLauf ? ' disabled' : ''}></label>` : ''}</div>
<textarea id="amy-import-text" rows="3" maxlength="20000" placeholder="Oder einen Link einfügen (z. B. von Chefkoch) – oder den Rezepttext"${importLauf ? ' disabled' : ''}></textarea>
${importFehler ? `<p class="zugang-fehler">${esc(importFehler)}${/Schlüssel/.test(importFehler) ? ' <button type="button" class="linkbtn" data-act="amy-import-einrichten">Schlüssel eintragen</button>' : ''}</p>` : ''}
<div class="amy-knoepfe">${importLauf
    ? '<span class="amy-import-laeuft" role="status">Die KI liest dein Rezept …</span><button type="button" class="btn btn-quiet" data-act="amy-import-stopp">Abbrechen</button>'
    : `<button type="button" class="amy-btn" data-act="amy-import-los">${deko('sparkles')}Übernehmen</button>`}</div>`;
}
function importZeichnen() {
  const el = $('#amy-import-inhalt');
  if (!el) return;
  const text = $('#amy-import-text')?.value || '';
  el.innerHTML = importInnenHTML();
  const t = $('#amy-import-text');
  if (t) t.value = text;
}

async function importFotosDazu(dateien) {
  const neu = [...dateien].filter((d) => /^image\//.test(d.type) || !d.type).slice(0, MAX_IMPORT_FOTOS - importFotos.length);
  for (const d of neu) {
    try { importFotos.push(await fotoVorbereiten(d)); } catch { importFehler = 'Ein Bild ließ sich nicht lesen.'; }
  }
  importZeichnen();
}

async function importieren() {
  const schluessel = ladeKi();
  const text = $('#amy-import-text')?.value || '';
  importFehler = '';
  if (!schluessel) { importFehler = 'Dafür braucht die App euren KI-Schlüssel – denselben wie bei der Resteverwertung.'; importZeichnen(); return; }
  if (!text.trim() && !importFotos.length) { importFehler = 'Mach ein Foto vom Rezept, oder füg einen Link oder den Text ein.'; importZeichnen(); return; }
  const anbieter = anbieterVon(schluessel);
  const lauf = { controller: new AbortController() };
  importLauf = lauf;
  importZeichnen();
  try {
    const tags = alleTags(app.stand.amyTags).map(([t]) => t);
    const link = !importFotos.length ? linkAus(text) : '';
    let neu = null;
    if (link) {
      // Zuerst ohne KI: Die meisten Rezeptseiten haben das Rezept als Angaben eingebaut (rezept-web, web.js).
      // Sonst der Text der Seite für die KI; geht die Funktion nicht, liest die KI die Seite selbst (wie bisher).
      let seite = null;
      try { seite = await seiteLesen(link, { schluessel, signal: lauf.controller.signal }); } catch (e) { if (e?.art === 'abbruch' || e?.status === 451) throw e; }
      if (seite?.rezept) neu = importBereinigen(alsAmyRezept(seite.rezept, seite.url || link));
      else if (seite?.text && (anbieter !== 'anthropic' || claudeLeer())) {
        const a = await kiAnfragen(rumpfImport({ anbieter, text: `Rezept von ${seite.url || link}${seite.titel ? ` („${seite.titel}“)` : ''}:\n\n${seite.text}`, fotos: [], tags }), { schluessel, signal: lauf.controller.signal, roh: true });
        neu = importBereinigen(jsonAus(a.text));
      } else if (anbieter === 'anthropic') {
        neu = importBereinigen(jsonAus((await kiMitWerkzeugen(rumpfLinkClaude({ link, tags }), { schluessel, signal: lauf.controller.signal })).text));
      } else {
        neu = importBereinigen(jsonAus((await kiAnfragen(rumpfImport({ anbieter, text, fotos: [], tags }), { schluessel, signal: lauf.controller.signal, roh: true })).text));
      }
    } else {
      const antwort = await kiAnfragen(rumpfImport({ anbieter, text, fotos: importFotos.map((f) => f.b64), tags }), { schluessel, signal: lauf.controller.signal, roh: true });
      neu = importBereinigen(jsonAus(antwort.text));
    }
    if (neu.fehler) throw new Error(neu.fehler);
    entwurfAusFormular();
    const vorher = { ...entwurf };
    entwurf = { ...entwurf, ...neu, tags: tagsBereinigen([...(entwurf.tags || []), ...neu.tags]) };
    schreibe(ENTWURF, entwurf);
    for (const f of importFotos) URL.revokeObjectURL(f.url);
    importFotos = [];
    importLauf = null;
    // Neu bauen: Die Felder bekommen die übernommenen Werte
    $('#view-amy').innerHTML = '';
    amyZeichnen();
    $('#amy-name')?.focus({ preventScroll: true });
    melde('Übernommen ♡ Schau drüber, dann speichern', { knopf: 'Rückgängig', beiKnopf: () => { entwurf = vorher; schreibe(ENTWURF, entwurf); $('#view-amy').innerHTML = ''; amyZeichnen(); } });
  } catch (e) {
    importFehler = e?.art === 'abbruch' ? '' : (e?.message || 'Das hat nicht geklappt. Versuch es nochmal.');
  } finally {
    if (importLauf === lauf) importLauf = null;
    importZeichnen();
  }
}

/* ------------------------------------------------- Im Internet suchen */

/** Was die Person des Bereichs nicht oder nur wenig verträgt – nur die Namen. */
function unvertraeglich() {
  const e = eintraegeVon(app.stand, person());
  return { ohne: e.filter(([, x]) => x.stufe === 'nicht').map(([, x]) => x.name), wenig: e.filter(([, x]) => x.stufe === 'wenig').map(([, x]) => x.name) };
}

function trefferHTML(t, i) {
  const zut = t.zutaten.split('\n').filter(Boolean).map((x) => zumPruefen(zutatLesen(x, app.katalog, daten())));
  const vt = pruefeZutaten(zut);
  const w = wem();
  const meta = [t.quelle, t.zeit ? dauer(t.zeit) : '', `${t.portionen} ${t.portionen === 1 ? 'Portion' : 'Portionen'}`].filter(Boolean).join(' · ');
  const warn = vt.nicht.length ? `<p class="amy-treffer-vt vt-nicht">✗ Geht nicht für ${esc(w.fuer)}: ${esc(namenKurz(vt.nicht))}</p>`
    : vt.wenig.length ? `<p class="amy-treffer-vt vt-wenig">~ Nur wenig für ${esc(w.fuer)}: ${esc(namenKurz(vt.wenig))}</p>` : '';
  const ist = i === suche.genommen;
  return `<li class="amy-treffer-k${ist ? ' ist-genommen' : ''}"><p class="amy-treffer-name"><b>${esc(t.name)}</b><small>${esc(meta)}</small></p>
${t.kurz ? `<p class="amy-treffer-kurz">${esc(t.kurz)}</p>` : ''}${warn}
<div class="amy-treffer-knoepfe"><button type="button" class="amy-btn" data-amy-treffer="${i}"${ist ? ' aria-pressed="true"' : ''}>${ist ? `${HAKEN}Steht im Editor` : 'Nehmen'}</button>${t.url ? `<a class="linkbtn" href="${esc(t.url)}" target="_blank" rel="noopener noreferrer">Seite ansehen</a>` : ''}</div></li>`;
}

/** „Im Internet suchen“: Wunsch, ohne Unverträgliches, und was gefunden wurde. */
function sucheInnenHTML() {
  // Mit dem Google-Schlüssel sucht die App über Tavily (rezept-web), und Gemini schreibt daraus (web.js)
  const lauf = !!suche.lauf;
  const { ohne, wenig } = unvertraeglich();
  const namen = [...ohne, ...wenig];
  const w = wem();
  const an = lese(SUCHE_OHNE, true) !== false;
  return `<input id="amy-suche-text" class="amy-suche-feld" type="search" maxlength="200" enterkeyhint="search" autocomplete="off" placeholder="Worauf hast du Lust? z. B. Kürbissuppe mit Kokosmilch" aria-label="Wonach suchen" value="${esc(suche.wunsch)}"${lauf ? ' disabled' : ''}>
${namen.length ? `<label class="amy-suche-ohne"><input type="checkbox" id="amy-suche-ohne"${an ? ' checked' : ''}${lauf ? ' disabled' : ''}><span>Ohne, was ${w.ich ? 'ich nicht vertrage' : `${esc(w.name)} nicht verträgt`}<small>${esc(namen.slice(0, 6).join(', '))}${namen.length > 6 ? ' …' : ''}</small></span></label>` : ''}
${suche.fehler ? `<p class="zugang-fehler">${esc(suche.fehler)}${/Schlüssel/.test(suche.fehler) ? ' <button type="button" class="linkbtn" data-act="amy-import-einrichten">Schlüssel eintragen</button>' : ''}</p>` : ''}
<div class="amy-knoepfe">${lauf
    ? '<span class="amy-import-laeuft" role="status">Die KI sucht im Internet und liest die Rezepte … das dauert etwa eine Minute</span><button type="button" class="btn btn-quiet" data-act="amy-suche-stopp">Abbrechen</button>'
    : `<button type="button" class="amy-btn" data-act="amy-suche-los">${LUPE}${suche.treffer.length ? 'Nochmal suchen' : 'Suchen'}</button>`}</div>
${suche.treffer.length ? `<ul class="amy-treffer" aria-label="Gefunden">${suche.treffer.map(trefferHTML).join('')}</ul>
<p class="fine">Aus dem Internet: Nimm eins, schau drüber und speicher es. Die Quelle steht dann in der Notiz.</p>` : ''}`;
}

function sucheZeichnen() {
  const el = $('#amy-suche-inhalt');
  if (!el) return;
  const wunsch = $('#amy-suche-text')?.value;
  if (typeof wunsch === 'string' && !suche.lauf) suche.wunsch = wunsch;
  el.innerHTML = sucheInnenHTML();
}

async function suchen() {
  const schluessel = ladeKi();
  const feld = $('#amy-suche-text');
  const wunsch = String(feld?.value ?? suche.wunsch).trim();
  suche.wunsch = wunsch;
  suche.fehler = '';
  if (!schluessel) { suche.fehler = 'Dafür braucht die App euren KI-Schlüssel – denselben wie bei der Resteverwertung.'; sucheZeichnen(); return; }
  if (wunsch.length < 2) {
    suche.fehler = 'Schreib kurz, worauf du Lust hast – etwa „Kürbissuppe“ oder „schnelles Abendessen mit Hähnchen“.';
    sucheZeichnen();
    $('#amy-suche-text')?.focus();
    return;
  }
  const haken = $('#amy-suche-ohne');
  if (haken) schreibe(SUCHE_OHNE, haken.checked);
  const { ohne, wenig } = haken?.checked ? unvertraeglich() : { ohne: [], wenig: [] };
  const lauf = { controller: new AbortController() };
  suche = { ...suche, lauf, treffer: [], genommen: -1 };
  sucheZeichnen();
  try {
    const tags = alleTags(app.stand.amyTags).map(([t]) => t);
    // Mit Claude sucht Claude selbst; sonst Tavily (rezept-web) und Gemini schreibt daraus (web.js)
    const antwort = await mitWebsuche(rumpfSuche({ wunsch, ohne, wenig, tags }), { schluessel, signal: lauf.controller.signal, suche: { q: `${wunsch} Rezept`, max: 6, seiten: true } });
    if (suche.lauf !== lauf) return;
    const r = sucheBereinigen(jsonAus(antwort.text), antwort.quellen);
    suche.treffer = r.rezepte;
    suche.fehler = r.fehler;
  } catch (e) {
    if (suche.lauf === lauf) suche.fehler = e?.art === 'abbruch' ? '' : (e?.message || 'Das hat nicht geklappt. Versuch es nochmal.');
  } finally {
    if (suche.lauf === lauf) { suche.lauf = null; sucheZeichnen(); }
  }
}

/** Einen Treffer in den Editor – mit Rückgängig, wie beim Übernehmen. */
function trefferNehmen(i) {
  const t = suche.treffer[i];
  if (!t) return;
  entwurfAusFormular();
  const vorher = { ...entwurf };
  const vorherGenommen = suche.genommen;
  entwurf = {
    ...entwurf,
    name: t.name,
    portionen: t.portionen,
    zeit: t.zeit,
    zutaten: t.zutaten,
    schritte: t.schritte,
    notiz: notizMitQuelle(t),
    tags: tagsBereinigen([...(entwurf.tags || []), ...t.tags]),
  };
  schreibe(ENTWURF, entwurf);
  suche.genommen = i;
  $('#view-amy').innerHTML = '';
  amyZeichnen();
  $('#amy-name')?.focus({ preventScroll: true });
  melde('Übernommen ♡ Schau drüber, dann speichern', {
    knopf: 'Rückgängig',
    beiKnopf: () => { entwurf = vorher; suche.genommen = vorherGenommen; schreibe(ENTWURF, entwurf); $('#view-amy').innerHTML = ''; amyZeichnen(); },
  });
}

/** Beim Öffnen und Schließen des Editors: die Suche von vorher weg. */
function sucheVergessen() {
  suche.lauf?.controller.abort();
  suche = { wunsch: '', lauf: null, fehler: '', treffer: [], genommen: -1 };
}

/** Nach einer Änderung an den Tags nur diesen Teil des Editors neu – das Getippte bleibt. */
function tagsNeuZeichnen() {
  const tags = entwurf?.tags || [];
  const w = $('#amy-tags-wahl');
  if (w) w.innerHTML = tagsEditorHTML(tags);
  const neu = $('#view-amy .amy-tag-neu');
  if (neu) neu.hidden = tags.length >= MAX_TAGS;
}

function tagDazu(roh) {
  if (!entwurf) return;
  entwurf.tags = tagsBereinigen([...(entwurf.tags || []), ...tagsAusText(roh)]);
  schreibe(ENTWURF, entwurf);
  tagsNeuZeichnen();
}

function editorHTML() {
  const e = entwurf || leererEntwurf();
  const tags = e.tags || [];
  const neu = !e.id;
  return `<button type="button" class="back" data-act="amy-abbrechen">${ZURUECK}${HERZ}${esc(wessen(person()))} Rezepte</button>
<form class="amy-form" id="amy-form" autocomplete="off" novalidate>
<h1 class="amy-titel amy-titel-klein">${neu ? 'Neues Rezept' : 'Rezept bearbeiten'} ${deko('sparkles')}</h1>
<details class="amy-suche"${suche.lauf || suche.treffer.length || suche.fehler ? ' open' : ''}><summary>${LUPE}<span>Im Internet suchen<small>sag, worauf du Lust hast – die KI findet passende Rezepte und füllt die Felder</small></span></summary><div class="amy-import-inhalt" id="amy-suche-inhalt">${sucheInnenHTML()}</div></details>
<details class="amy-import"${neu && !e.name && !e.zutaten && !suche.treffer.length ? ' open' : ''}><summary>${deko('sparkles')}<span>Rezept übernehmen<small>aus einem Foto, einem Link oder Text – die KI füllt die Felder</small></span></summary><div class="amy-import-inhalt" id="amy-import-inhalt">${importInnenHTML()}</div></details>
<label class="amy-feld"><span>Wie heißt es?</span><input id="amy-name" type="text" maxlength="80" required placeholder="z. B. Omas Pfannkuchen" value="${esc(e.name)}" enterkeyhint="next"></label>
<fieldset class="amy-bilder"><legend>Ein Bildchen dazu</legend>${AMY_BILDER.map((b) => `<label class="amy-bild"><input type="radio" name="amy-bild" value="${b}"${b === e.bild ? ' checked' : ''}><img src="${bildPfad(b)}" alt="${esc(b)}" width="36" height="36" decoding="async"></label>`).join('')}</fieldset>
<div class="amy-zwei">
<label class="amy-feld"><span>Portionen</span><input id="amy-portionen" type="number" inputmode="numeric" min="1" max="30" step="1" value="${esc(e.portionen)}"></label>
<label class="amy-feld"><span>Dauer <small>Min., optional</small></span><input id="amy-zeit" type="number" inputmode="numeric" min="0" max="1440" step="5" placeholder="z. B. 45" value="${esc(e.zeit)}"></label>
</div>
<div class="amy-feld amy-tags-feld"><span id="amy-tags-k">Tags <small>z. B. gesund, bauchfreundlich – danach filtern und sortieren</small></span>
<div class="amy-tags-wahl" id="amy-tags-wahl">${tagsEditorHTML(tags)}</div>
<div class="amy-tag-neu"${tags.length >= MAX_TAGS ? ' hidden' : ''}><input id="amy-tag-text" type="text" maxlength="24" placeholder="Eigener Tag …" enterkeyhint="done" autocomplete="off" aria-labelledby="amy-tags-k"><button type="button" class="amy-chip" data-act="amy-tag-neu">${PLUS}Dazu</button></div>
</div>
<label class="amy-feld"><span>Zutaten <small>eine pro Zeile, Menge vorne</small></span><textarea id="amy-zutaten" rows="7" maxlength="4000" placeholder="500 g Hähnchenbrust&#10;2 Zwiebeln&#10;1 Dose Kokosmilch&#10;1 EL Currypaste&#10;Salz, Pfeffer">${esc(e.zutaten)}</textarea></label>
<div class="amy-erkannt" id="amy-erkannt" aria-live="polite">${erkanntHTML(e.zutaten)}</div>
<label class="amy-feld"><span>So geht's <small>ein Schritt pro Zeile – „20 Min. backen“ bekommt einen Timer</small></span><textarea id="amy-schritte" rows="7" maxlength="8000" placeholder="Zwiebeln würfeln&#10;Hähnchen in Würfel schneiden und 5 Min. anbraten&#10;Kokosmilch und Currypaste dazu, 15 Min. köcheln">${esc(e.schritte)}</textarea></label>
<label class="amy-feld"><span>Notiz <small>wenn du magst</small></span><textarea id="amy-notiz" rows="2" maxlength="600" placeholder="z. B. schmeckt auch kalt super">${esc(e.notiz)}</textarea></label>
<p class="zugang-fehler" id="amy-fehler" hidden></p>
<div class="amy-knoepfe"><button type="submit" class="amy-btn" id="amy-speichern">${HERZ}Speichern</button><button type="button" class="btn btn-quiet" data-act="amy-abbrechen">Abbrechen</button></div>
</form>`;
}

function entwurfAusFormular() {
  const v = (id) => $(`#${id}`)?.value ?? '';
  entwurf = {
    id: entwurf?.id || null,
    name: v('amy-name'),
    bild: $('#amy-form input[name="amy-bild"]:checked')?.value || AMY_BILDER[0],
    portionen: v('amy-portionen'),
    zeit: v('amy-zeit'),
    zutaten: v('amy-zutaten'),
    schritte: v('amy-schritte'),
    notiz: v('amy-notiz'),
    tags: entwurf?.tags || [],
  };
  schreibe(ENTWURF, entwurf);
}

/* ------------------------------------------------------------ Zeichnen */

export function amyZeichnen() {
  const el = $('#view-amy');
  if (!el) return;
  nachIdNeu();
  teilPruefen();
  if (zustand.art === 'detail' && !rezept(zustand.id) && app.listeDa) zustand = { art: 'liste', id: null, teil: 'rezepte' };
  if (zustand.art === 'editor' && !entwurf) zustand = { art: 'liste', id: null, teil: 'rezepte' };
  if (zustand.art === 'detail' && rezept(zustand.id)) {
    // Neu zeichnen ohne Sprung: die Stelle, an der man gerade kocht, bleibt im Bild
    el.innerHTML = detailHTML(rezept(zustand.id));
    haekchenZeichnen(zustand.id);
  } else if (zustand.art === 'editor') {
    // Der Editor wird nicht bei jeder Änderung der Liste neu gebaut – sonst wäre das Getippte weg
    if (!el.querySelector('#amy-form')) el.innerHTML = editorHTML();
  } else if (zustand.teil === 'notizen') {
    // Ein offenes Blatt bleibt stehen, während darin getippt wird
    if (!notizenAktualisieren(el)) el.innerHTML = kopfHTML() + notizenHTML();
    else teileZahlen(el);
  } else if (zustand.teil === 'vertraeglich') {
    if (!vertraeglichAktualisieren(el)) el.innerHTML = kopfHTML() + vertraeglichHTML();
    else teileZahlen(el);
  } else if (zustand.teil === 'sachen' && istEigen()) {
    // Eine offene Sache bleibt stehen, während darin getippt wird – wie ein Notizblatt (nur in der eigenen Liste eines Gasts)
    if (!inventarAktualisieren(el)) el.innerHTML = kopfHTML() + inventarHTML();
    else teileZahlen(el);
  } else if (zustand.teil === 'wuensche' && !istEigen()) {
    if (!wuenscheAktualisieren(el)) el.innerHTML = kopfHTML() + wuenscheHTML();
    else teileZahlen(el);
  } else {
    el.innerHTML = listeHTML();
  }
  // Fehlen Werte für Zutaten, die KI fragen – erst, wenn die Seite steht
  if (zustand.art !== 'editor') setTimeout(werteAnstossen, 0);
}

/* ------------------------------------------ Werte schätzen, was fehlt */

// Nährwerte und Preis für Zutaten, die die App nicht kennt („Dino Nuggies“, „Gouda“, „Feta“ ohne Menge): einmal
// die KI fragen (amy-werte.js) – das Ergebnis steht dann für alle Geräte in der Liste (amyWerte). Je Gerät
// dieselben offenen Zeilen höchstens einmal in sieben Tagen, eins nach dem anderen, höchstens zwölf je Start.
const WERTE_VERSUCHE = 'boxenstopp.amy-werte-versuch.v1';
const WERTE_PAUSE = 7 * 24 * 60 * 60 * 1000;
const FRISCH = 2 * 60 * 1000;
let werteLauf = null;
let werteRunden = 0;
/** Welche Rezepte auf diesem Gerät eben gespeichert wurden – frisch gespeichert fragt das Gerät, das gespeichert hat. */
const hierGespeichert = {};

function werteAnstossen() {
  if (werteLauf || werteRunden >= 12 || !app.listeDa || !app.zugang) return;
  const schluessel = ladeKi();
  if (!schluessel) return;
  const versuche = lese(WERTE_VERSUCHE, {}) || {};
  for (const r of rezepte()) {
    // Eben woanders gespeichert: Das andere Gerät fragt gerade selbst – nicht zweimal dasselbe bezahlen
    const zuletzt = Date.parse(r.geaendert || r.at || '') || 0;
    if (Date.now() - zuletzt < FRISCH && !(hierGespeichert[r.id] >= zuletzt - FRISCH)) continue;
    const zeilen = offeneZeilen(r, datenFuer(r));
    if (!zeilen.length) continue;
    const abdruck = zeilenAbdruck(zeilen);
    const v = versuche[r.id];
    if (v && v.h === abdruck && Date.now() - Date.parse(v.at) < WERTE_PAUSE) continue;
    werteFragen(r, zeilen, abdruck, schluessel);
    return;
  }
}

async function werteFragen(r, zeilen, abdruck, schluessel) {
  const versuche = { ...(lese(WERTE_VERSUCHE, {}) || {}), [r.id]: { h: abdruck, at: new Date().toISOString() } };
  schreibe(WERTE_VERSUCHE, Object.fromEntries(Object.entries(versuche).slice(-60)));
  werteRunden++;
  const lauf = { id: r.id };
  werteLauf = lauf;
  let neu = false;
  try {
    const antwort = await kiAnfragen(rumpfWerte({ anbieter: anbieterVon(schluessel), r, zeilen }), { schluessel, roh: true });
    const z = werteBereinigen(jsonAus(antwort.text), zeilen);
    if (Object.keys(z).length && app.stand.amy?.[r.id]) { app.aendern(opAmyWerte(r.id, z, app.name())); neu = true; }
  } catch { /* still: beim nächsten Mal (in sieben Tagen) wieder */ } finally {
    if (werteLauf === lauf) werteLauf = null;
    // Ohne neue Werte zeichnet niemand neu – der Hinweis „schätzt gerade“ soll trotzdem weg
    if (!neu && zustand.art === 'detail' && zustand.id === r.id) amyZeichnen();
    setTimeout(werteAnstossen, 300);
  }
}

/** Nur die Zahlen am Schalter neu (wenn der Teil darunter stehen bleibt). */
function teileZahlen(el) {
  const k = el.querySelector('.amy-kopf');
  if (!k) return;
  const tmp = document.createElement('div');
  tmp.innerHTML = kopfHTML();
  const neu = tmp.querySelector('.amy-teile');
  const alt = k.querySelector('.amy-teile');
  if (neu && alt && alt.innerHTML !== neu.innerHTML) alt.innerHTML = neu.innerHTML;
}

/** Einen Teil zeigen – auch von außen (ein Rezept sagt „Liste ansehen“). */
function teilZeigen(teil) {
  if (!TEILE.some(([k]) => k === teil)) return;
  notizJetztSpeichern();
  inventarJetztSpeichern();
  // „Sachen“ gibt es in der gemeinsamen Liste nicht mehr (eigene App) – dann die Rezepte
  zustand = { art: 'liste', id: null, teil: teile().some(([k]) => k === teil) ? teil : 'rezepte' };
  merken();
  if (ansicht.tab !== 'amy') zeigeReiter('amy');
  amyZeichnen();
  window.scrollTo(0, 0);
}
app.amyTeilZeigen = teilZeigen;
app.amyNeuZeichnen = () => amyZeichnen();

/** Ein Rezept öffnen – auch von der Einkaufsliste oder vom Timer aus. */
export function amyOeffnen(id, { still = false } = {}) {
  if (!AMY_ID.test(String(id || ''))) return;
  loeschenFragen = false;
  zustand = { art: 'detail', id, teil: 'rezepte' };
  merken();
  if (!still) zeigeReiter('amy');
  amyZeichnen();
  if (!still) window.scrollTo(0, 0);
  tierVorladen();
}

/** Vom Timer in der Leiste oben: zum Schritt springen. */
export function amyZuSchritt(id, i) {
  if (!rezept(id)) return;
  if (zustand.art !== 'detail' || zustand.id !== id) amyOeffnen(id);
  else zeigeReiter('amy', true);
  const li = $(`#view-amy .step-li[data-li="${i}"]`);
  if (li) window.requestAnimationFrame(() => li.scrollIntoView({ block: 'center', behavior: 'smooth' }));
}

/** Die Timer-Knöpfe im offenen Rezept nachzeichnen (jede Sekunde, von timer.js). */
export function amyTimerZeichnen() {
  if (zustand.art !== 'detail') return;
  const x = alsR(zustand.id);
  if (!x) return;
  const alle = x.ablauf.flatMap((p) => p.schritte);
  for (const b of $$('#view-amy .step-timer')) {
    const i = Number(b.dataset.timer);
    const neu = timerKnopf(x.id, alle[i], i);
    if (neu && b.outerHTML !== neu) b.outerHTML = neu;
  }
}

function zeige(art, id = null) {
  // Aus einem Rezept oder dem Editor zurück: zu den Rezepten
  zustand = { art, id, teil: 'rezepte' };
  loeschenFragen = false;
  merken();
  amyZeichnen();
  window.scrollTo(0, 0);
}

/* ------------------------------------------------------- Einkaufsliste */

function alleDazu(r) {
  const fehlen = amyEinkauf(r, daten()).filter((x) => !hatTeil(app.stand, x.k, r.id));
  if (!fehlen.length) return;
  app.aendern(fehlen.map((x) => opTeil(x.k, r.id, x.teil, x.kat)));
  melde(`${r.name}: ${fehlen.length} ${fehlen.length === 1 ? 'Zutat' : 'Zutaten'} auf der Liste ♡`,
    istSchmal() && ansicht.tab !== 'einkauf' ? { knopf: 'Zur Liste', art: 'zur-liste', beiKnopf: () => zeigeReiter('einkauf') } : {});
}

function alleWeg(r) {
  const vorher = [];
  for (const [k, d] of Object.entries(app.stand.items)) if (d.parts?.[r.id]) vorher.push([k, d.parts[r.id], { n: d.name, c: d.cat }]);
  if (!vorher.length) return;
  app.aendern(vorher.map(([k]) => opTeilWeg(k, r.id)));
  melde(`${r.name} von der Liste genommen`, { knopf: 'Rückgängig', beiKnopf: () => app.aendern(vorher.map(([k, p, kat]) => opTeil(k, r.id, p, kat))) });
}

/* --------------------------------------------------------------- Klicks */

/** true, wenn der Klick hierher gehörte. */
export function klickAmy(el) {
  const d = el.dataset;
  if (d.amyOpen) { amyOeffnen(d.amyOpen); return true; }
  if (d.amyTeil) { teilZeigen(d.amyTeil); return true; }
  if (klickNotizen(el) || klickVertraeglich(el) || klickWuensche(el) || klickInventar(el)) return true;
  if (!el.closest('#view-amy') && !d.act?.startsWith('amy-')) return false;
  const r = rezept(zustand.id);
  if ('amyFilter' in d) { filterUmschalten(d.amyFilter); return true; }
  if ('amyTagFilter' in d) {
    filter = { ...filter, tags: tagsBereinigen([d.amyTagFilter]) };
    filterMerken();
    zeige('liste');
    return true;
  }
  if ('amyTagWeg' in d) {
    if (!entwurf) return true;
    entwurf.tags = (entwurf.tags || []).filter((_, i) => i !== Number(d.amyTagWeg));
    schreibe(ENTWURF, entwurf);
    tagsNeuZeichnen();
    $('#amy-tag-text')?.focus({ preventScroll: true });
    return true;
  }
  if ('amyTagDazu' in d) { tagDazu(d.amyTagDazu); return true; }
  if ('amyTreffer' in d) { trefferNehmen(Number(d.amyTreffer)); return true; }
  if ('amyImportWeg' in d) {
    const [f] = importFotos.splice(Number(d.amyImportWeg), 1);
    if (f) URL.revokeObjectURL(f.url);
    importZeichnen();
    return true;
  }
  if ('amyScan' in d) { if (r) packungScannen(r, Number(d.amyScan)); return true; }
  if ('amyPackungWeg' in d) {
    if (!r) return true;
    const z = zutatenVon(r, app.katalog, daten())[Number(d.amyPackungWeg)];
    const k = z ? zeileSchluessel(z.roh) : '';
    const alt = k ? app.stand.amyWerte?.[r.id]?.z?.[k] : null;
    if (!alt) return true;
    app.aendern(opAmyWerte(r.id, { [k]: null }, app.name()));
    melde(`${z.name}: wieder geschätzt`, { knopf: 'Rückgängig', beiKnopf: () => app.aendern(opAmyWerte(r.id, { [k]: alt }, app.name())) });
    return true;
  }
  if ('amyTog' in d) {
    if (!r) return true;
    const z = zutatenVon(r, app.katalog, daten())[Number(d.amyTog)];
    if (!z) return true;
    if (hatTeil(app.stand, z.k, r.id)) app.aendern(opTeilWeg(z.k, r.id));
    else app.aendern(opTeil(z.k, r.id, teilFuer(z, daten()), z.kat));
    return true;
  }
  if ('amyStep' in d) {
    if (!r) return true;
    const i = Number(d.amyStep);
    amySchrittUmschalten(r.id, i, !schritteVon(r.id).has(i));
    return true;
  }
  if ('timer' in d) {
    const x = alsR(zustand.id);
    const s = x?.ablauf.flatMap((p) => p.schritte)[Number(d.timer)];
    if (s) { timerUmschalten(x, s, Number(d.timer)); amyTimerZeichnen(); }
    return true;
  }
  switch (d.act) {
    case 'amy-zu': zeigeReiter('rezepte'); return true;
    case 'amy-liste': zeige('liste'); return true;
    case 'amy-neu':
      sucheVergessen();
      entwurf = leererEntwurf();
      schreibe(ENTWURF, entwurf);
      $('#view-amy').innerHTML = '';
      zeige('editor');
      $('#amy-name')?.focus();
      return true;
    case 'amy-bearbeiten':
      if (!r) return true;
      entwurf = ausRezept(r);
      schreibe(ENTWURF, entwurf);
      $('#view-amy').innerHTML = '';
      zeige('editor', r.id);
      return true;
    case 'amy-abbrechen': {
      const id = entwurf?.id;
      sucheVergessen();
      entwurf = null;
      try { localStorage.removeItem(ENTWURF); } catch { /* egal */ }
      if (id && rezept(id)) zeige('detail', id); else zeige('liste');
      return true;
    }
    case 'amy-import-los': importieren(); return true;
    case 'amy-suche-los': suchen(); return true;
    case 'amy-suche-stopp': suche.lauf?.controller.abort(); return true;
    case 'amy-import-stopp': importLauf?.controller.abort(); return true;
    case 'amy-import-einrichten': oeffneEinrichten(); zeigeReiter('rezepte'); return true;
    case 'amy-tag-neu': {
      const f = $('#amy-tag-text');
      if (f?.value.trim()) tagDazu(f.value);
      if (f) { f.value = ''; f.focus(); }
      return true;
    }
    case 'amy-kochmodus': {
      const x = r && alsR(r.id);
      if (!x) return true;
      x.zeit = zeitVon(r).z;
      kochmodusOeffnen({
        rezept: x,
        text: (s) => mengenHervor(esc(s.d)),
        minuten: (i) => { const s = x.ablauf.flatMap((p) => p.schritte)[i]; return s && !timerKnopf(x.id, s, i) ? x.zeit?.schritte?.[i]?.min ?? s.min : null; },
        umschalten: (i, an) => amySchrittUmschalten(x.id, i, an),
        timerKnopf,
        timerUmschalten,
        beimSchliessen: () => { if (zustand.art === 'detail' && zustand.id === x.id) { haekchenZeichnen(x.id); amyTimerZeichnen(); } },
      });
      return true;
    }
    case 'amy-alle-dazu': if (r) alleDazu(r); return true;
    case 'amy-alle-weg': if (r) alleWeg(r); return true;
    case 'amy-loeschen': loeschenFragen = true; amyZeichnen(); return true;
    case 'amy-loeschen-nein': loeschenFragen = false; amyZeichnen(); return true;
    case 'amy-loeschen-ja': {
      if (!r) return true;
      const teile = [];
      for (const [k, x] of Object.entries(app.stand.items)) if (x.parts?.[r.id]) teile.push(opTeilWeg(k, r.id));
      const tags = tagsVon(r.id);
      app.aendern([...teile, opAmyWeg(r.id)]);
      zeige('liste');
      melde(`„${r.name}“ gelöscht`, { knopf: 'Rückgängig', beiKnopf: () => app.aendern([opAmy(r, r.by), ...(tags.length ? [opAmyTags(r.id, tags)] : [])]) });
      return true;
    }
    case 'amy-schritte-zurueck':
      if (!r) return true;
      schritteSetzen(r.id, []);
      haekchenZeichnen(r.id);
      tempoZurueck(r.id);
      return true;
    default: return false;
  }
}

/** Einen ihrer Schritte abhaken oder öffnen – aus der Liste und aus dem Kochmodus (Tempo und Lob wie bei den festen). */
function amySchrittUmschalten(rid, i, an) {
  const x = alsR(rid);
  if (!x) return;
  const vorher = schritteVon(rid);
  if (vorher.has(i) === an) return;
  const s = new Set(vorher);
  if (an) s.add(i); else s.delete(i);
  schritteSetzen(rid, s);
  if (zustand.art === 'detail' && zustand.id === rid) haekchenZeichnen(rid);
  tempoHaken(x, i, an);
  lobPruefen(x, s, vorher, { name: app.name() });
}

/** Ein Filter-Tag an oder aus („Alle“: keiner). Mehrere zusammen: Rezepte mit allen. */
function filterUmschalten(t) {
  if (!t) filter = { ...filter, tags: [] };
  else if (filter.tags.some((g) => gleicherTag(g, t))) filter = { ...filter, tags: filter.tags.filter((g) => !gleicherTag(g, t)) };
  else filter = { ...filter, tags: tagsBereinigen([...filter.tags, t]) };
  filterMerken();
  amyZeichnen();
  document.querySelector(`#view-amy [data-amy-filter="${window.CSS.escape(t)}"]`)?.focus({ preventScroll: true });
}

/** Sortierung der Liste und Fotos fürs Übernehmen (change). true, wenn es hierher gehörte. */
export function aenderungAmy(ziel) {
  if (aenderungInventar(ziel)) return true;
  if (ziel.id === 'amy-import-foto') { if (ziel.files?.length) importFotosDazu(ziel.files); return true; }
  if (ziel.id === 'amy-suche-ohne') { schreibe(SUCHE_OHNE, ziel.checked); return true; }
  if (ziel.id !== 'amy-sort') return false;
  filter = { ...filter, sort: SORTEN.some(([k]) => k === ziel.value) ? ziel.value : 'neu' };
  filterMerken();
  amyZeichnen();
  $('#amy-sort')?.focus({ preventScroll: true });
  return true;
}

/** Eingaben im Editor: Entwurf merken, erkannte Zutaten zeigen. true, wenn es hierher gehörte. */
export function eingabeAmy(ziel) {
  if (eingabeNotizen(ziel) || eingabeInventar(ziel)) return true;
  if (!ziel.closest?.('#amy-form')) return false;
  if (ziel.id === 'amy-import-text') { if (importFehler) { importFehler = ''; const f = $('#amy-import-inhalt .zugang-fehler'); if (f) f.remove(); } return true; }
  if (ziel.id === 'amy-suche-text') { suche.wunsch = ziel.value; if (suche.fehler) { suche.fehler = ''; $('#amy-suche-inhalt .zugang-fehler')?.remove(); } return true; }
  // „gesund, schnell“ – mit dem Komma ist ein Tag fertig
  if (ziel.id === 'amy-tag-text') {
    if (/[,;]/.test(ziel.value)) {
      const teile = ziel.value.split(/[,;]/);
      const rest = teile.pop();
      tagDazu(teile.join(','));
      ziel.value = rest.trimStart();
    }
    return true;
  }
  entwurfAusFormular();
  if (ziel.id === 'amy-zutaten') { const e = $('#amy-erkannt'); if (e) e.innerHTML = erkanntHTML(ziel.value); }
  if (ziel.id === 'amy-name') { const f = $('#amy-fehler'); if (f) f.hidden = true; }
  return true;
}

/** Enter im Tag-Feld: den Tag anlegen (app.js verhindert dann das Absenden). true, wenn es hierher gehörte. */
export function tasteAmy(ziel) {
  if (tasteNotizen(ziel) || tasteInventar(ziel)) return true;
  if (ziel?.id === 'amy-suche-text') { if (!suche.lauf) suchen(); return true; }
  if (ziel?.id !== 'amy-tag-text') return false;
  if (ziel.value.trim()) tagDazu(ziel.value);
  ziel.value = '';
  return true;
}

/** Speichern. true, wenn das Formular hierher gehörte. */
export function absendenAmy(ev) {
  if (absendenVertraeglich(ev) || absendenWuensche(ev) || absendenInventar(ev)) return true;
  if (ev.target.id !== 'amy-form') return false;
  ev.preventDefault();
  entwurfAusFormular();
  // Ein getippter, noch nicht angelegter Tag kommt mit
  const tagFeld = $('#amy-tag-text');
  if (tagFeld?.value.trim()) { tagDazu(tagFeld.value); tagFeld.value = ''; }
  const e = entwurf;
  const name = String(e.name || '').trim();
  if (!name) {
    const f = $('#amy-fehler');
    if (f) { f.textContent = 'Gib dem Rezept noch einen Namen ♡'; f.hidden = false; }
    $('#amy-name')?.focus();
    return true;
  }
  const alt = e.id ? rezept(e.id) : null;
  const id = alt ? alt.id : neueAmyId(name);
  const tags = tagsBereinigen(e.tags);
  hierGespeichert[id] = Date.now();
  app.aendern([opAmy({
    id,
    name,
    bild: e.bild,
    portionen: Number(e.portionen) || 4,
    zeit: Number(e.zeit) || 0,
    zutaten: String(e.zutaten || '').split('\n'),
    schritte: String(e.schritte || '').split('\n'),
    notiz: e.notiz,
    by: alt?.by || app.name() || null,
    at: alt?.at,
  }, app.name()), ...(tags.length || tagsVon(id).length ? [opAmyTags(id, tags)] : [])]);
  entwurf = null;
  try { localStorage.removeItem(ENTWURF); } catch { /* egal */ }
  zeige('detail', id);
  melde(alt ? 'Gespeichert ♡' : `„${name}“ ist gespeichert${istEigen() ? '' : ' – für euch beide'} ♡`);
  return true;
}

/** Beim Start: die gemerkte Ansicht wiederherstellen. */
export function amyStart() {
  amyZeichnen();
  // Auch beim Öffnen von Amys Bereich: Ist inzwischen ein KI-Schlüssel da, die fehlenden Werte schätzen lassen
  reiterBeobachten((t) => { if (t === 'amy') setTimeout(werteAnstossen, 0); });
}
