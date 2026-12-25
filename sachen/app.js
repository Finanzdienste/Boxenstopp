/*
 * Sachen – die Sachen als eigene App (https://finanzdienste.github.io/Boxenstopp/sachen/).
 *
 * Bis v82 waren die Sachen ein Teil von Amys Bereich in Boxenstopp; seit v83
 * hat sie dafür eine eigene App auf dem Home-Bildschirm, seit v111 auch ein
 * Gast mit eigener Liste wie Marielle (Tobi: „Kann man ja 1:1 wie bei amy
 * machen“) – dieselbe App, sie richtet sich nach dem Zugang. Der Code ist
 * derselbe: Rechnen und Zeichnen kommen aus ../js/ (inventar.js,
 * ansicht-inventar.js, inventar-ki.js, inventar-netz.js, scanner.js …) – hier
 * steht nur, was die App drumherum braucht: Zugang, Abgleich, Umzug, Service
 * Worker.
 *
 * Daten: sachen.json im privaten Repo der Liste, neben liste.json – Amys in
 * Boxenstopp-Daten, die eines Gasts in seinem Repo (sachen.js sachenOrt).
 * Abgeglichen mit derselben Maschine wie liste.json
 * (speicher.js github() mit ART_SACHEN): Änderungen sofort sichtbar, ein
 * Commit nach ~0,7 s, 409 → neu holen, rev + 1. Die Commits sagen nur „Amy:
 * Sachen, 2 Änderungen“ – nie, was es ist. Die Fotos liegen wie bisher unter
 * sachen/ im Daten-Repo.
 *
 * Zugang: derselbe Schlüssel wie in Boxenstopp (zugang.js,
 * boxenstopp.zugang.v1, bei einem Gast mit daten – wo seine Liste liegt).
 * Chrome auf Android teilt den Speicher mit Boxenstopp – dort ist die App
 * gleich verbunden. Die App vom Home-Bildschirm auf dem iPhone hat einen
 * eigenen Speicher: Sie bekommt den Link aus Boxenstopp (im Bereich →
 * „Sachen ist jetzt eine eigene App – öffnen“, …/sachen/#zugang=…&fuer=…&ki=…,
 * bei einem Gast mit &daten=…&farbe=…, wie zugang.js einladungsLink) oder
 * „Einfügen“ aus der Zwischenablage.
 *
 * Farbe: Amys Sachen sind rosa, die eines Gasts in der Farbe seiner Liste
 * (lila wie Marielles Boxenstopp – html[data-farbe], dazu Symbol und
 * Manifest in Lila). Woher: boxenstopp.farbe.v1 (Boxenstopp merkt sie dort,
 * derselbe Speicher; index.html setzt sie vor dem ersten Bild), der Link
 * (&farbe=) und das Profil in liste.json, das der Umzug ohnehin liest.
 *
 * Umzug: Nach dem ersten Abgleich je Start holt die App, was in liste.json
 * noch unter inventar steht, nach sachen.json (sachen.js umzugAusListe –
 * liste.json liest sie nur; dort heraus nimmt es Boxenstopp). Schlägt das
 * fehl, beim nächsten Abgleich noch einmal (frühestens nach einer Minute).
 * Das geht beliebig oft ohne Schaden.
 *
 * Mitteilungen (seit Sachen v26): ./push.js – Anmelden bei Supabase, das
 * Fenster und der Knopf unten; einmal ein Hinweis in einer eigenen Liste.
 *
 * Für die Tests lassen sich über den localStorage verstellen: __api (statt
 * https://api.github.com), __takt (Abgleich in ms) und __umzugPause (die
 * Pause nach einem fehlgeschlagenen Umzug in ms, sonst 60 s – wie Boxenstopp).
 */
// Als erstes: Fehler mitschreiben (in Boxenstopp unter Einstellungen → Über die App, derselbe Speicher)
import { sicher, fehlerMerken } from '../js/fehler.js';
import { bildBasis, bildPfad } from '../js/bilder.js';
import { kostenMeldenAn, KOSTEN_MELDEN, kiErsatzAn } from '../js/ki.js';
import { app, $, lese, melde } from '../js/kern.js';
import { esc } from '../js/format.js';
import { github, githubVergessen, pruefeSchluessel, privatLesen, API } from '../js/speicher.js';
import { ART_SACHEN, sachenOrt, umzugAusListe } from '../js/sachen.js';
import { hatInventar } from '../js/inventar.js';
import { ladeZugang, speichereZugang, linkAusAdresse, kiAusAdresse, speichereKi, ladeKi, schluesselAus, linkExtras, kiAus, eigeneListe, ortVon, einladungsLink, KI_DATEI, geteiltenKiUebernehmen, geteiltenErsatzUebernehmen, ladeKiErsatz } from '../js/zugang.js';
import { person, wessen } from '../js/profil.js';
import { inventarHTML, inventarAktualisieren, klickInventar, eingabeInventar, aenderungInventar, tasteInventar, absendenInventar } from '../js/ansicht-inventar.js';
import { pushBereit, klickPush } from './push.js';
import { lebenszeichenStart } from './lebenszeichen.js';
import { tunStart, ansichtGesehen, aenderungGesehen, klickTun } from './tun.js';

// Die Bildchen liegen eine Ebene höher (../bilder/zutaten/) – vor allem anderen, sonst zeigen sie ins Leere
bildBasis('../');
// Kosten an „Frag mal“ melden – nur in der echten App, nicht in den Tests
if (location.hostname === 'finanzdienste.github.io') kostenMeldenAn(KOSTEN_MELDEN);
// Kein Guthaben bei Anthropic: der Gemini-Ersatz aus ki.json springt ein (wie in Boxenstopp)
kiErsatzAn(ladeKiErsatz, { beiWechsel: () => melde('Claude-Guthaben leer – Gemini springt ein (eine Stunde lang).') });

const apiBasis = () => lese('__api', null) || API;
const takt = () => Number(lese('__takt', 0)) || 8000;
/** Nach einem fehlgeschlagenen Umzug so lange bis zum nächsten Versuch (wie js/app.js umzugPause). */
const umzugPause = () => Number(lese('__umzugPause', 0)) || 60 * 1000;

/** iPhone oder iPad (das iPad gibt sich als Mac aus, hat aber Touch) – wie ansicht-iphone.js. */
const istIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const vomHomeBildschirm = () => navigator.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches === true;
/** Die App vom Home-Bildschirm auf iPhone/iPad: Den Link bekommt sie nur über die Zwischenablage. */
const kannEinfuegen = () => istIos() && vomHomeBildschirm() && !!navigator.clipboard?.readText;
/** Wann dieses Gerät in Boxenstopp getrennt wurde, unter welchem Namen (ansicht-liste.js GETRENNT – derselbe Speicher). */
const GETRENNT = 'boxenstopp.getrennt.v1';
/** Hier war schon jemand anderes verbunden als der, für den der Link ist? Dann dessen Name (wie ansicht-liste.js anderesGeraet). */
function anderesGeraet(fuer) {
  const vorher = String(lese(GETRENNT, null)?.name || '').trim();
  return fuer && vorher && vorher.toLowerCase() !== String(fuer).trim().toLowerCase() ? vorher : '';
}
/** Verbunden – mit eurer gemeinsamen Liste oder der eigenen eines Gasts. */
const verbunden = () => !!app.zugang;
/** Eine eigene Liste (Gast, zugang.daten) statt der gemeinsamen von Tobi und Amy. */
const eigen = () => !!app.zugang && eigeneListe(app.zugang);
const ortName = (z) => { const o = ortVon(z); return `${o.owner}/${o.repo}`; };

/*
 * Die Farbe der Liste: '' (Amys Rosa) oder 'lila' (wie Boxenstopp für einen
 * Gast). Setzt html[data-farbe], Symbol, Manifest und die Leiste oben und
 * merkt sie (boxenstopp.farbe.v1 – derselbe Eintrag wie Boxenstopp, profil.js),
 * damit index.html sie beim nächsten Start schon vor dem ersten Bild hat.
 */
const FARBE = 'boxenstopp.farbe.v1';
function farbeAnwenden(f) {
  const lila = f === 'lila';
  const h = document.documentElement;
  if (lila) h.dataset.farbe = 'lila'; else delete h.dataset.farbe;
  try { localStorage.setItem(FARBE, JSON.stringify(lila ? 'lila' : '')); } catch { /* egal */ }
  const setze = (sel, href) => { const el = $(sel); if (el && el.getAttribute('href') !== href) el.setAttribute('href', href); };
  setze('link[rel="icon"]', lila ? 'icon-lila.svg' : 'icon.svg');
  setze('link[rel="apple-touch-icon"]', lila ? 'icon-lila-192.png' : 'icon-192.png');
  setze('link[rel="manifest"]', lila ? 'manifest-lila.webmanifest' : 'manifest.webmanifest');
  const fest = h.dataset.design;
  for (const m of document.querySelectorAll('meta[name="theme-color"]')) {
    const dunkel = fest ? fest === 'dunkel' : /dark/.test(m.media || '');
    m.setAttribute('content', dunkel ? (lila ? '#1A1027' : '#231019') : (lila ? '#F7F0FF' : '#FFF1F7'));
  }
}
/** Das Profil der Liste (liste.json, gelesen beim Umzug) – wessen Liste sie ist. */
let listenProfil = {};
const uhr = (d) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
const deko = (name) => `<img class="amy-deko" src="${bildPfad(name)}" alt="" width="22" height="22" decoding="async">`;

const HANDY = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>';
const TEILEN = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="Teilen"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 5 21h14a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 19 11h-1"/></svg>';
const KREUZ = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>';

const WOHER = 'in Boxenstopp oben in deinem Bereich (bei Tobi und Amy: Amys Bereich) → „Sachen ist jetzt eine eigene App – öffnen“';

/*
 * Was über den Sachen steht (null: nichts):
 *   { art: 'verbinden', token, daten, farbe, name, fehler, laeuft, anders, abgelehnt }  das Formular
 */
let karte = null;
/*
 * Der Umzug je Zugang: einmal geschafft (fertig), gerade unterwegs (laeuft),
 * zuletzt versucht (at, für die Pause nach einem Fehlschlag).
 */
let umzug = { fertig: false, laeuft: false, at: 0 };
/*
 * Steht noch nichts da (erster Start auf diesem Gerät, oder sachen.json ist
 * noch leer), wartet die Ansicht auf den ersten Abgleich und den Umzug –
 * sonst stünden kurz die leeren Vorschläge da, und ein Tipp auf „Kleidung“
 * legte die Liste ein zweites Mal an, während ihre Sachen noch umziehen.
 * Ohne Netz und ohne gemerkten Stand (ohneNetz) wartet sie weiter – mit einem
 * Satz dazu statt „Wird geladen…“.
 */
let warten = false;
let ohneNetz = false;
const OHNE_NETZ = 'Ohne Netz – deine Sachen kommen, sobald das Handy wieder online ist.';
let istBereit = false;
const bereit = () => {
  if (istBereit) return;
  istBereit = true;
  document.documentElement.dataset.bereit = '1';
};
/** Was ohne besonderen Anlass dasteht: ohne Zugang das Formular. */
const grundKarte = () => (!app.zugang ? { art: 'verbinden' } : null);

/* ---------------------------------------------------------------- Oben */

const STATUS_TEXT = { lokal: 'Nicht verbunden', ok: 'Geteilt', sendet: 'Speichert…', offline: 'Offline', zugang: 'Schlüssel prüfen' };

function statusZeichnen() {
  const chip = $('#sync');
  if (!chip) return;
  const z = verbunden() ? app.status.zustand : 'lokal';
  chip.dataset.state = z;
  // Eine eigene Liste teilt niemand – dort heißt es „Gespeichert“ (wie in Boxenstopp)
  $('#sync-text').textContent = z === 'ok' && eigen() ? 'Gespeichert' : STATUS_TEXT[z] || '';
}

/** Wessen Sachen: in eurer Liste Amys, in einer eigenen die des Gasts (Profil der Liste, sonst der Name auf dem Gerät). */
const besitzer = () => (eigen() ? String(listenProfil.person || app.zugang?.name || '').trim() || person() : person());

/** Der Kopf wie in Amys Bereich (rosa, bei einem Gast in seiner Farbe): wessen Sachen, ein Satz dazu. */
function kopfZeichnen() {
  const el = $('#s-kopf');
  if (!el) return;
  // Die eigenen Sachen: Amy in eurer Liste, der Gast in seiner (eine eigene Liste hat eine Person)
  const ich = eigen() || (verbunden() && /^amy$/i.test(String(app.zugang.name || '').trim()));
  const name = besitzer();
  const wer = wessen(name);
  const eyebrow = ich ? 'nur für dich' : verbunden() ? `${wer} Listen` : 'eigene Listen';
  const lead = ich
    ? 'Deine Sachen in eigenen Listen – Kleidung, Make-up, was du willst –, mit Foto, Strichcode und Notizen.'
    : verbunden() ? `${wer} Sachen in eigenen Listen – Kleidung, Make-up und mehr –, mit Foto, Strichcode und Notizen.`
      : 'Listen für alles, was du hast – mit Foto, Strichcode und Notizen.';
  el.innerHTML = `<p class="amy-eyebrow">${deko('sparkles')} ${esc(eyebrow)} ${deko('sparkles')}</p>
<h1 class="amy-titel" id="s-titel">${esc(verbunden() ? `${wer} Sachen` : 'Deine Sachen')}</h1>
<p class="amy-lead">${esc(lead)}</p>`;
  // Oben das Band („für Marielle ♡“) und unten der Fuß
  const tag = $('#s-tag');
  if (tag) { tag.dataset.fuer = verbunden() ? `für ${name} ♡` : '♡'; tag.textContent = verbunden() ? `${wer} Listen` : 'Listen'; }
  const fuss = $('#s-fuss-text');
  if (fuss) fuss.textContent = verbunden() ? `Sachen · ${wer} Listen` : 'Sachen';
}

/* --------------------------------------------------------------- Karte */

function karteHTML() {
  if (!karte) return '';
  const k = karte;
  const titel = k.anders ? 'Mit dem neuen Schlüssel verbinden?' : k.abgelehnt ? 'Der Schlüssel geht nicht mehr' : 'Mit deiner Liste verbinden';
  const text = k.anders
    ? 'Auf diesem Gerät ist schon ein anderer Schlüssel eingetragen. Der aus dem Link gilt erst, wenn du auf „Verbinden“ tippst – dann auch für Boxenstopp im selben Browser.'
    : k.abgelehnt
      ? `GitHub nimmt den Schlüssel dieses Geräts nicht mehr an. Hol dir den Link neu – ${WOHER} – und füg ihn hier ein.`
      : `Sachen nimmt denselben Schlüssel wie Boxenstopp. Den Link dafür gibt es ${WOHER}${istIos() ? ' – auf dem iPhone kopiert der Knopf ihn.' : '.'}`;
  const einfuegen = kannEinfuegen() && !k.anders;
  return `<section class="s-karte" aria-labelledby="s-k-titel">
<h2 class="s-k-titel" id="s-k-titel">${esc(titel)}</h2>
<p class="s-k-text">${esc(text)}</p>
${einfuegen ? `<div class="amy-knoepfe"><button type="button" class="amy-btn" data-act="s-einfuegen"${k.laeuft ? ' disabled' : ''}>Einfügen</button></div>
<p class="fine s-k-fein">Den Link vorher kopieren – etwa in WhatsApp lange auf den Link drücken → „Kopieren“. Oder hier einsetzen:</p>` : ''}
<form class="s-form" id="s-form" autocomplete="off" novalidate>
<label class="amy-feld"><span>Link oder Schlüssel</span><input id="s-token" type="text" value="${esc(k.token || '')}" placeholder="Link aus Boxenstopp oder github_pat_…" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next"></label>
<label class="amy-feld"><span>Dein Name</span><input id="s-name" type="text" maxlength="30" value="${esc(k.name || '')}" placeholder="z. B. Amy" autocomplete="off" enterkeyhint="go"></label>
${k.fehler ? `<p class="zugang-fehler" id="s-fehler" role="alert">${esc(k.fehler)}</p>` : ''}
<div class="amy-knoepfe"><button type="submit" class="amy-btn" id="s-los"${k.laeuft ? ' disabled' : ''}>${k.laeuft ? 'Prüfe…' : 'Verbinden'}</button>${k.anders ? '<button type="button" class="btn btn-quiet" data-act="s-abbrechen">Nicht jetzt</button>' : ''}</div>
</form>
<p class="fine s-k-fein">Der Schlüssel bleibt nur auf diesem Gerät.</p>
</section>`;
}

function karteZeichnen() {
  const el = $('#s-karte');
  if (!el) return;
  const html = karteHTML();
  el.innerHTML = html;
  el.hidden = !html;
}

/* ------------------------------------------------------------- Zeichnen */

/** Die Sachen selbst – wie Amys Bereich in Boxenstopp den Teil „Sachen“: Eine offene Sache, in der getippt wird, bleibt stehen. */
function zeichnen() {
  const el = $('#sachen');
  if (!el) return;
  if (!verbunden()) { el.hidden = true; el.innerHTML = ''; return; }
  el.hidden = false;
  if (ohneNetz && !app.listeDa) { el.innerHTML = `<section class="inv" id="inv" aria-label="Sachen"><p class="loading" id="s-ohne-netz">${esc(OHNE_NETZ)}</p></section>`; return; }
  if (!inventarAktualisieren(el)) el.innerHTML = inventarHTML();
  // Für Tobis „Meine Apps“, nur nach „Okay“: wohin es ging (Sachen v29, ./tun.js)
  sicher('Was passiert', () => ansichtGesehen(app.stand?.inventar));
}
// ansicht-inventar.js zeichnet darüber neu (der Name stammt aus Amys Bereich)
app.amyNeuZeichnen = () => zeichnen();
// Jede eigene Änderung: vorher, für Tobis „Meine Apps“, was angelegt, geändert oder gelöscht wird (nur nach „Okay“, ./tun.js)
const aendernWeiter = app.aendern.bind(app);
app.aendern = (op) => {
  sicher('Was passiert', () => aenderungGesehen(op, app.stand?.inventar));
  return aendernWeiter(op);
};

/* -------------------------------------------------------------- Abgleich */

/** Ab jetzt die Sachen zeigen (bis dahin „Wird geladen…“). */
function freigeben() {
  warten = false;
  ohneNetz = false;
  app.listeDa = true;
  try { zeichnen(); } finally { bereit(); }
  // Wer dieses Gerät benutzt: in einer eigenen Liste der Gast, sonst wer verbunden ist (person() hieße dort immer
  // „Amy“, auch wenn Tobi selbst hineinschaut)
  const wer = eigen() ? besitzer() : String(app.zugang?.name || '').trim() || person();
  // Mitteilungen: der Knopf unten, die Anmeldung auffrischen, einmal der Hinweis – bei Amy wie bei Marielle (Sachen v28),
  // an dieses Gerät, nicht an die, deren Sachen es sind (sonst bekäme Tobis Handy, was für Amy ist)
  sicher('Mitteilungen', () => pushBereit({ name: wer, farbe: document.documentElement.dataset.farbe || '', gast: eigen() }));
  // Für Tobis „Meine Apps“: wann die App offen ist (v27, ./lebenszeichen.js)
  sicher('Lebenszeichen', () => lebenszeichenStart(wer));
  // Was darin passiert – erst nach „Okay“ im Fenster „Darf Tobi sehen, was du hier machst?“ (v29, ./tun.js)
  sicher('Was passiert', () => tunStart(wer));
}

function beiAenderung(stand) {
  app.stand = stand;
  // Noch keine Sachen: auf den Abgleich und den Umzug warten (s. o.)
  if (warten && !hatInventar(stand?.inventar)) return;
  freigeben();
}

/** Hat dieses Gerät sachen.json schon einmal gelesen (speicher.js merkt sich den Stand)? */
function standGemerkt() {
  const g = lese(ART_SACHEN.speicher.github, null);
  // Nur einer dieser Liste zählt (speicher.js merkt sich ort; ohne: die gemeinsame)
  const von = g && typeof g === 'object' ? g.ort || ortName(null) : '';
  return !!g && typeof g === 'object' && !!g.stand && von === ortName(app.zugang);
}

function beiStatus(s) {
  app.status = s;
  sicher('Status', statusZeichnen);
  // GitHub nimmt den Schlüssel nicht (mehr): das Formular – ein offenes bleibt, wie es ist
  // Bei einem Gast weiß die Karte, wo seine Liste liegt – so geht auch ein neuer Schlüssel ohne den ganzen Link
  if (s.zustand === 'zugang' && karte?.art !== 'verbinden') { karte = { art: 'verbinden', abgelehnt: true, name: app.zugang?.name || '', daten: app.zugang?.daten || '', farbe: eigen() ? document.documentElement.dataset.farbe || '' : '' }; karteZeichnen(); }
  if (s.zustand === 'ok' && s.zuletzt) {
    if (karte?.abgelehnt) { karte = null; karteZeichnen(); }
    // Nach dem ersten echten Abgleich: was noch in liste.json steht, nach sachen.json – ging das schief, beim nächsten noch einmal (nach der Pause)
    if (!umzug.fertig && !umzug.laeuft && Date.now() - umzug.at >= umzugPause()) umzugAnstossen();
  }
  // Ohne Zugang wird es nicht besser: zeigen, was da ist
  if (warten && s.zustand === 'zugang') freigeben();
  if (warten && s.zustand === 'offline') {
    // Ohne Netz: zeigen, was dieses Gerät kennt – kennt es noch nichts, nicht die leeren Vorschläge (ein Tipp auf
    // „Kleidung“ legte eine zweite Liste an, die es in sachen.json oder liste.json schon gibt), sondern einen Satz dazu
    if (standGemerkt()) freigeben();
    else if (!ohneNetz) { ohneNetz = true; sicher('Ohne Netz', zeichnen); bereit(); }
  } else if (ohneNetz && s.zustand !== 'offline') {
    // Wieder Netz: bis die Sachen da sind, wieder „Wird geladen…“
    ohneNetz = false;
    sicher('Anzeigen', zeichnen);
  }
}

/*
 * Der Umzug (sachen.js umzugAusListe): liste.json lesen, was dort noch unter
 * inventar steht, nach sachen.json zusammenführen. Kam etwas Neues, gleich
 * frisch holen. Fehler still – wirft er oder kommt null (liste.json nicht zu
 * lesen), versucht beiStatus es beim nächsten Abgleich noch einmal.
 */
async function umzugAnstossen() {
  const z = app.zugang;
  if (!z) return;
  const u = umzug;
  u.laeuft = true;
  u.at = Date.now();
  let r = null;
  // liste.json und sachen.json der Liste dieses Zugangs – Amys in Boxenstopp-Daten, die eines Gasts in seinem Repo
  try { r = await umzugAusListe({ token: z.token, api: apiBasis(), ort: ortVon(z) }); } catch { r = null; }
  u.laeuft = false;
  u.fertig = !!r;
  if (app.zugang !== z) return;
  // Was die Liste über sich sagt: ihre Farbe und wessen sie ist (eine eigene Liste hat eine Person)
  if (r?.profil) {
    listenProfil = r.profil;
    sicher('Farbe', () => farbeAnwenden(eigen() ? r.profil.farbe || '' : ''));
    sicher('Kopf', kopfZeichnen);
  }
  const neu = !!r && (r.neu.listen + r.neu.dinge) > 0;
  if (!neu) { if (warten) freigeben(); return; }
  // Die umgezogenen Sachen gleich holen – die Ansicht wartet darauf (beiAenderung), höchstens ein paar Sekunden
  app.speicher?.jetzt();
  setTimeout(() => { if (warten && app.zugang === z) freigeben(); }, 5000);
}

/** Der für alle Handys der Liste freigegebene KI-Schlüssel (ki.json, wie app.js geteiltenKiHolen) – so hat ihn auch das iPhone. */
async function geteiltenKiHolen() {
  const z = app.zugang;
  if (!z?.token) return;
  const k = await privatLesen(KI_DATEI, { token: z.token, api: apiBasis(), ort: ortVon(z) });
  if (app.zugang !== z) return;
  app.kiGeteilt = k && typeof k === 'object' && !Array.isArray(k) ? k : null;
  if (app.kiGeteilt) geteiltenErsatzUebernehmen(app.kiGeteilt);
  if (!app.kiGeteilt || !geteiltenKiUebernehmen(app.kiGeteilt)) return;
  const von = typeof app.kiGeteilt.von === 'string' && app.kiGeteilt.von.trim() ? ` von ${app.kiGeteilt.von.trim().slice(0, 30)}` : '';
  melde(`KI-Schlüssel${von} übernommen – die KI liest jetzt Fotos und Strichcodes.`);
  zeichnen();
}

/** Den Zugang nehmen (oder keinen): den Abgleich dazu starten – sachen.json im Repo seiner Liste. */
function zugangSetzen(z) {
  app.speicher?.stop();
  app.speicher = null;
  app.zugang = z;
  app.listeDa = false;
  umzug = { fertig: false, laeuft: false, at: 0 };
  warten = !!z;
  ohneNetz = false;
  listenProfil = {};
  app.status = { zustand: z ? 'ok' : 'lokal', offen: 0, zuletzt: null };
  sicher('Kopf', kopfZeichnen);
  statusZeichnen();
  zeichnen();
  if (!z) { sicher('Mitteilungen', () => pushBereit({ name: '' })); return; }
  app.speicher = github({ token: z.token, name: z.name, api: apiBasis(), takt: takt(), ort: sachenOrt(ortVon(z)), art: ART_SACHEN });
  app.speicher.start((stand) => sicher('Anzeigen', () => beiAenderung(stand)), beiStatus);
  geteiltenKiHolen().catch(() => null);
}

/**
 * Schlüssel prüfen und verbinden – 'ok' | 'falsch' | 'netz' (speicher.js pruefeSchluessel).
 * daten: das Repo einer eigenen Liste (Gast), farbe: wie sie aussieht – beides aus dem Link.
 */
async function verbinden(token, name, ki = '', { daten = '', farbe = '' } = {}) {
  const e = await pruefeSchluessel(token, { api: apiBasis(), ort: ortVon({ daten }) });
  if (e !== 'ok') return e;
  // War hier eine andere Liste verbunden: Was von ihr noch vorgemerkt ist, gehört nicht in die neue – sonst schickte
  // Boxenstopp (derselbe Speicher) es dorthin (wie js/app.js app.verbinden); ebenso Stand und Offenes der Sachen
  const vorher = ladeZugang();
  if (vorher && ortName(vorher) !== ortName({ daten })) {
    githubVergessen();
    for (const k of Object.values(ART_SACHEN.speicher)) { try { localStorage.removeItem(k); } catch { /* egal */ } }
  }
  speichereZugang({ token, name, ...(daten ? { daten } : {}) });
  if (farbe || !daten) farbeAnwenden(daten && farbe !== 'blau' ? farbe : '');
  if (ki) speichereKi(ki);
  try { localStorage.removeItem(GETRENNT); } catch { /* egal */ }
  karte = null;
  karteZeichnen();
  zugangSetzen(ladeZugang());
  melde(`Verbunden ♡ ${daten || /^amy$/i.test(name) ? 'Deine Sachen sind da.' : 'Die Sachen sind da.'}`);
  return 'ok';
}

const linkFehler = (e) => (e === 'falsch' ? 'Der Schlüssel aus dem Link geht nicht – hol dir in Boxenstopp einen neuen Link.' : 'Gerade keine Verbindung zu GitHub – der Link ist eingetragen, tipp gleich auf „Verbinden“.');

/** Das Formular abschicken: Link oder Schlüssel, Name. */
async function formAbschicken() {
  const text = String($('#s-token')?.value || '').trim();
  const roh = String($('#s-name')?.value || '');
  const fehler = (f) => { karte = { ...(karte || { art: 'verbinden' }), token: text, name: roh, fehler: f, laeuft: false }; karteZeichnen(); };
  const token = schluesselAus(text);
  const ex = linkExtras(text);
  if (!token) { fehler('Das sieht nicht nach dem Link aus Boxenstopp aus – und nicht nach einem Schlüssel (der beginnt mit github_pat_).'); return; }
  // Der Link einer eigenen Liste bringt mit, wo sie liegt und wie sie aussieht; sonst, was das Formular vom Link noch weiß
  const daten = ex.daten || (karte?.abgelehnt || schluesselAus(karte?.token || '') === token ? karte?.daten || '' : '');
  const farbe = ex.farbe || (daten && daten === karte?.daten ? karte?.farbe || '' : '');
  const name = (roh.trim() || ex.fuer).replace(/\s+/g, ' ').slice(0, 30);
  if (!name) { fehler('Trag noch deinen Namen ein – er steht dann bei deinen Änderungen.'); $('#s-name')?.focus(); return; }
  karte = { ...(karte || { art: 'verbinden' }), token: text, name, fehler: '', laeuft: true };
  karteZeichnen();
  const e = await verbinden(token, name, kiAus(text), { daten, farbe });
  if (e !== 'ok') fehler(e === 'falsch' ? 'Der Schlüssel geht nicht – hol dir in Boxenstopp einen neuen Link.' : 'Gerade keine Verbindung zu GitHub – gleich nochmal versuchen.');
}

/** iPhone/iPad, App vom Home-Bildschirm: den Link aus der Zwischenablage. */
async function einfuegen() {
  let text = '';
  try { text = await navigator.clipboard.readText(); } catch { text = ''; }
  const token = schluesselAus(text);
  const ex = linkExtras(text);
  const basis = karte?.art === 'verbinden' ? karte : { art: 'verbinden' };
  if (!token) { karte = { ...basis, fehler: 'In der Zwischenablage ist kein Link. Kopier ihn zuerst (in WhatsApp lange auf den Link drücken → „Kopieren“) und tipp dann nochmal auf „Einfügen“.' }; karteZeichnen(); return; }
  karte = { ...basis, token: text.trim(), daten: ex.daten, farbe: ex.farbe, name: ex.fuer || basis.name || '', fehler: '', laeuft: !!ex.fuer };
  karteZeichnen();
  if (!ex.fuer) { $('#s-name')?.focus(); return; }
  // Mit Namen im Link: gleich verbinden, ohne tippen
  const e = await verbinden(token, ex.fuer, kiAus(text), { daten: ex.daten, farbe: ex.farbe });
  if (e !== 'ok') { karte = { ...karte, laeuft: false, fehler: linkFehler(e) }; karteZeichnen(); }
}

/* ------------------------------------------- iPhone in Safari, nach dem Link */

function safariHTML() {
  return `<button type="button" class="tablet-zu" data-act="s-ios-zu" aria-label="Schließen">${KREUZ}</button>
<p class="push-dlg-ic" aria-hidden="true">${HANDY}</p>
<h2 class="push-dlg-titel" id="s-ios-titel">Jetzt noch auf den Home-Bildschirm</h2>
<p class="tablet-lead">Hier in Safari bist du verbunden ✓ Die App auf dem Home-Bildschirm hat aber einen eigenen Speicher – Apple lässt keinen Link hinein. Darum bekommt sie ihn einmal so:</p>
<ol class="tablet-schritte">
<li><b>Link kopieren</b><span><button type="button" class="btn btn-primary tablet-kopieren" data-act="s-ios-link">Link kopieren</button></span>
<input class="z-linkfeld" id="s-ios-linkfeld" type="text" readonly aria-label="Dein Link" hidden></li>
<li><b>Auf den Home-Bildschirm</b><small>Hier auf ${TEILEN} <i>Teilen</i> → „Zum Home-Bildschirm“ → „Hinzufügen“.</small></li>
<li><b>Die App öffnen und „Einfügen“ tippen</b><small>Dann ist sie verbunden, ohne Namen tippen ♡</small></li>
</ol>
<div class="tablet-knoepfe"><button type="button" class="btn btn-quiet" data-act="s-ios-zu">Schließen</button></div>`;
}

/** Nach einem Link in Safari auf iPhone oder iPad: was die App vom Home-Bildschirm noch braucht. Android braucht das nicht. */
function safariHinweis() {
  if (!istIos() || vomHomeBildschirm() || !verbunden()) return;
  const dlg = $('#s-ios-dlg');
  if (!dlg || dlg.open || document.querySelector('dialog[open]')) return;
  dlg.innerHTML = safariHTML();
  if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  dlg.querySelector('[data-act="s-ios-link"]')?.focus();
}

function dialogZu() {
  const dlg = $('#s-ios-dlg');
  if (dlg?.open) { if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open'); }
}

function linkKopieren(knopf) {
  if (!app.zugang) return;
  // Für die App vom Home-Bildschirm: mit dem Namen, dann reicht dort „Einfügen“ (zugang.js baut ihn mit …/sachen/) –
  // bei einem Gast mit seinem Repo und seiner Farbe
  const link = einladungsLink(app.zugang.token, ladeKi(), { daten: app.zugang.daten || '', fuer: app.zugang.name || '', farbe: eigen() ? document.documentElement.dataset.farbe || 'blau' : '' });
  const feld = $('#s-ios-linkfeld');
  const zeigen = () => {
    if (feld) { feld.value = link; feld.hidden = false; feld.select(); }
    knopf.textContent = 'Kopieren klappt hier nicht – der Link steht darunter';
  };
  try {
    navigator.clipboard.writeText(link).then(() => { knopf.textContent = 'Kopiert ✓ – jetzt die App öffnen'; }, zeigen);
  } catch { zeigen(); }
}

/* ---------------------------------------------------------------- Klicks */

function statusSagen() {
  if (!app.zugang || karte?.art === 'verbinden') {
    $('#s-karte')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return;
  }
  const { zustand, offen, zuletzt } = app.status;
  const t = {
    ok: `${eigen() ? 'Gespeichert in deiner Liste' : 'Geteilt mit eurer gemeinsamen Liste'}${zuletzt ? ` – abgeglichen um ${uhr(zuletzt)}` : ''}.`,
    sendet: 'Wird gerade gespeichert …',
    offline: `Gerade keine Verbindung zu GitHub.${offen ? ` ${offen} ${offen === 1 ? 'Änderung wird' : 'Änderungen werden'} gespeichert, sobald das Handy wieder online ist.` : ''}`,
    zugang: 'GitHub nimmt den Schlüssel nicht an – füg oben einen neuen Link aus Boxenstopp ein.',
  }[zustand];
  if (t) melde(t);
}

/** true, wenn der Klick hierher gehörte (alles andere gehört den Sachen). */
function klickSachen(el) {
  switch (el.dataset.act) {
    case 's-status': statusSagen(); return true;
    case 's-einfuegen': einfuegen(); return true;
    case 's-abbrechen': karte = grundKarte(); karteZeichnen(); return true;
    case 's-ios-zu': dialogZu(); return true;
    case 's-ios-link': linkKopieren(el); return true;
    default: return klickTun(el, app.stand?.inventar) || klickPush(el);
  }
}

/** Tippen im Formular: ein eingefügter Link mit Namen füllt den Namen gleich mit. */
function eingabeSachen(t) {
  if (t.id === 's-token') {
    const n = $('#s-name');
    const fuer = linkExtras(t.value).fuer;
    if (n && fuer && !n.value.trim()) n.value = fuer;
  }
  if (t.id !== 's-token' && t.id !== 's-name') return false;
  $('#s-fehler')?.remove();
  return true;
}

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('button');
  if (!el || el.disabled) return;
  if (klickSachen(el)) return;
  klickInventar(el);
});
document.addEventListener('input', (ev) => {
  if (!eingabeSachen(ev.target)) eingabeInventar(ev.target);
});
document.addEventListener('change', (ev) => { aenderungInventar(ev.target); });
document.addEventListener('keydown', (ev) => {
  if (ev.key !== 'Enter' || ev.isComposing) return;
  // Im Formular: nach dem Link erst der Name, dann verbinden
  if (ev.target?.id === 's-token' && !String($('#s-name')?.value || '').trim()) { ev.preventDefault(); $('#s-name')?.focus(); return; }
  // Enter im Tag-Feld legt den Tag an, im Namen geht es zur Marke (ansicht-inventar.js)
  if (tasteInventar(ev.target)) ev.preventDefault();
});
document.addEventListener('submit', (ev) => {
  if (ev.target.id === 's-form') { ev.preventDefault(); formAbschicken(); return; }
  absendenInventar(ev);
});

/* ----------------------------------------------------------------- Start */

function start() {
  // Ein Link (…#zugang=…&fuer=…&ki=…, bei einem Gast mit &daten=…&farbe=…): erst der KI-Schlüssel, dann der Rest – danach ist die Adresse sauber
  const kiLink = sicher('KI-Link', kiAusAdresse, '');
  if (kiLink) sicher('KI-Link', () => speichereKi(kiLink));
  const link = sicher('Link', linkAusAdresse, null) || { token: '', daten: '', fuer: '', farbe: '' };
  const z = ladeZugang();
  let jetztVerbinden = false;
  // Die Farbe aus dem Link (Gast) gleich – bevor etwas gezeichnet ist; gilt erst recht nach dem Verbinden
  if (link.token && link.daten && link.farbe && (!z || z.token === link.token)) sicher('Farbe', () => farbeAnwenden(link.farbe === 'blau' ? '' : link.farbe));

  if (link.token && z && z.token !== link.token) {
    // Ein anderer Schlüssel als bisher: erst auf Knopfdruck
    karte = { art: 'verbinden', anders: true, token: link.token, daten: link.daten, farbe: link.farbe, name: link.fuer || z.name || '' };
  } else if (link.token && !z) {
    const vorher = anderesGeraet(link.fuer);
    jetztVerbinden = !!link.fuer && !vorher;
    karte = {
      art: 'verbinden',
      token: link.token,
      daten: link.daten,
      farbe: link.farbe,
      name: vorher || link.fuer || '',
      laeuft: jetztVerbinden,
      fehler: vorher ? `Der Link ist für ${link.fuer} – hier war bis jetzt ${vorher} verbunden. Stimmt dein Name? Dann auf „Verbinden“.` : '',
    };
  }
  zugangSetzen(z);
  if (!karte) karte = grundKarte();
  karteZeichnen();
  // Ohne Abgleich ist jetzt schon alles gezeichnet; mit Abgleich nach dem ersten Stand (beiAenderung)
  if (!verbunden()) bereit();
  if (karte?.art === 'verbinden' && link.token && !jetztVerbinden) window.requestAnimationFrame(() => $('#s-name')?.focus());

  if (jetztVerbinden) {
    verbinden(link.token, link.fuer, '', { daten: link.daten, farbe: link.farbe }).then((e) => {
      if (e === 'ok') { safariHinweis(); return; }
      // Die Farbe aus dem Link galt vorab – ohne Verbindung nicht (sonst bliebe Lila, auf Android auch in Boxenstopp)
      if (!ladeZugang()) sicher('Farbe', () => farbeAnwenden(''));
      karte = { ...karte, laeuft: false, fehler: linkFehler(e) };
      karteZeichnen();
    });
  } else if (link.token && verbunden() && app.zugang.token === link.token) {
    // Safari war mit diesem Link schon verbunden – die App vom Home-Bildschirm vielleicht noch nicht
    setTimeout(safariHinweis, 900);
  }
  if (kiLink && !link.token) melde('KI-Schlüssel übernommen – die KI liest jetzt Fotos und Strichcodes.');
}

try { start(); } catch (e) {
  // Hakt der Start, steht wenigstens die Seite – und der Fehler unter Boxenstopp → Einstellungen → Über die App
  fehlerMerken('Start', e);
  bereit();
}

/*
 * Service Worker (./sw.js, Bereich /Boxenstopp/sachen/): macht die App
 * offline benutzbar. Er gibt die App nur aus seinem Vorrat – eine neue
 * Fassung kommt mit einer neuen VERSION in sw.js: Danach schaut die App beim
 * Start (registration.update()) und wenn sie nach einer Weile wieder nach
 * vorn kommt („aktualisieren“). Übernimmt die neue, lädt die Seite einmal neu
 * – aber nur, wenn vorher schon dieser Worker da war: Beim ersten Besuch
 * kontrolliert vielleicht Boxenstopps Worker die Seite (sein Bereich
 * /Boxenstopp/ schließt diesen ein); dann lädt das Skript in index.html
 * einmal neu, sobald der eigene übernimmt.
 */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const eigenerWorker = new URL('./sw.js', location.href).href;
  const hatteWorker = navigator.serviceWorker.controller?.scriptURL === eigenerWorker;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hatteWorker) return;
    try {
      if (sessionStorage.getItem('sachen.neugeladen')) return;
      sessionStorage.setItem('sachen.neugeladen', '1');
    } catch { return; }
    location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      // Beim Start nach einer neuen Fassung schauen – der Worker selbst erneuert nichts (sw.js)
      .then((r) => { if (hatteWorker) r.update().catch(() => { /* dann beim nächsten Mal */ }); })
      .catch(() => { /* dann ohne Offline-Betrieb */ });
  });
  // Kommt die App nach einer halben Stunde oder mehr wieder nach vorn: nach einer neuen Fassung schauen
  let aufgefrischt = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || Date.now() - aufgefrischt < 30 * 60 * 1000 || !navigator.onLine) return;
    aufgefrischt = Date.now();
    navigator.serviceWorker.controller?.postMessage({ boxenstopp: 'aktualisieren' });
  });
}
