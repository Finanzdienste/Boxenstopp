/*
 * Wo die Einkaufsliste liegt.
 *
 *   lokal()   nur auf diesem Handy, im localStorage. So läuft die App, bis
 *             jemand die gemeinsame Liste einrichtet.
 *
 *   github()  als liste.json im privaten Repo Finanzdienste/Boxenstopp-Daten,
 *             gelesen und geschrieben über die GitHub-API mit dem Schlüssel
 *             aus zugang.js. Eine eigene Liste (Gäste wie Marielle) liegt im
 *             eigenen privaten Repo, etwa Finanzdienste/Boxenstopp-Marielle –
 *             `ort` sagt, wo (zugang.js ortVon).
 *
 * So funktioniert github():
 *
 *   - Jede Änderung (ein Objekt aus liste.js) wird sofort angezeigt und als
 *     „offen“ vorgemerkt – auch im localStorage, damit nichts verloren geht,
 *     wenn das Handy offline ist oder die App zugeht.
 *   - Kurz danach geht alles Offene als ein Commit nach GitHub: der Stand aus
 *     GitHub plus die offenen Änderungen, mit der sha der Datei, auf die sie
 *     sich beziehen.
 *   - War das andere Handy schneller, lehnt GitHub ab (409). Dann holt die App
 *     den neuen Stand und wendet ihre offenen Änderungen darauf noch einmal an.
 *     Deshalb sind Änderungen Objekte und keine fertigen Listen.
 *   - Solange die App sichtbar ist, schaut sie alle paar Sekunden nach, ob
 *     sich etwas getan hat (mit ETag, das kostet kaum etwas), und sofort,
 *     wenn man zurück in die App kommt.
 *   - `rev` zählt jeden Commit hoch. Eine Antwort mit kleinerem `rev` als dem
 *     bekannten ist eine veraltete Kopie (GitHub verteilt Änderungen nicht in
 *     derselben Sekunde überall hin) und wird ignoriert.
 *
 * Dieselbe Maschine gleicht auch sachen.json ab (Amys Sachen, die eigene App
 * unter sachen/): `art` sagt, welche Datei, wie ein leerer Stand aussieht, wie
 * bereinigt und angewendet wird, was in der Commit-Nachricht steht und unter
 * welchen Schlüsseln das Gerät Stand und Offenes merkt (ART_LISTE hier,
 * ART_SACHEN in sachen.js). Ohne `art` ist es liste.json wie immer.
 *
 * Beide Speicher haben dieselbe Form:
 *   start(beiAenderung, beiStatus)  beiAenderung(stand), beiStatus({ zustand, offen, zuletzt })
 *   aendern(op | [op, …])
 *   jetzt()   sofort abgleichen
 *   stop()
 */
import { leer, anwenden, bereinigen, opZusammen, bescheidNoetig, todoNoetig, hatHaushalt, planNachtrag, profilNachtrag, beschreibung } from './liste.js';
import { hatInventar } from './inventar.js';

export const API = 'https://api.github.com';
export const DATEN = { owner: 'Finanzdienste', repo: 'Boxenstopp-Daten', pfad: 'liste.json' };

const LOKAL = 'boxenstopp.liste.lokal.v1';
const GITHUB = 'boxenstopp.liste.github.v1';
const OFFEN = 'boxenstopp.offen.v1';

const lese = (k, d) => {
  try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; }
};
const schreibe = (k, v) => {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ohne Gedächtnis weiter */ }
};
const weg = (k) => { try { localStorage.removeItem(k); } catch { /* egal */ } };
const warte = (ms) => new Promise((ok) => setTimeout(ok, ms));
const alsListe = (op) => (Array.isArray(op) ? op : [op]);

/**
 * Eine weitere Datei aus dem Daten-Repo lesen (z. B. angebote-privat.json) –
 * nur lesen, mit demselben Schlüssel. Gibt das JSON zurück oder null, wenn es
 * die Datei (noch) nicht gibt, der Schlüssel nicht passt oder kein Netz ist.
 */
export async function privatLesen(pfad, { token, api = API, ort = DATEN } = {}) {
  if (!token) return null;
  try {
    const r = await fetch(`${api}/repos/${ort.owner}/${ort.repo}/contents/${pfad}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github.raw+json' },
      cache: 'no-store',
    });
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  }
}

/**
 * Eine weitere JSON-Datei im Daten-Repo ändern (push.json): holen,
 * aendern(alt) → neu, mit der sha zurückschreiben; war jemand schneller,
 * noch einmal. Gibt aendern undefined zurück, schreibt es nichts (zurück kommt
 * dann der gelesene Stand). Wirft mit einem Satz für die Anzeige, wenn es
 * nicht geht.
 */
export async function privatSchreiben(pfad, aendern, { token, api = API, ort = DATEN, nachricht = '' } = {}) {
  if (!token) throw new Error('Erst die gemeinsame Liste einrichten.');
  const url = `${api}/repos/${ort.owner}/${ort.repo}/contents/${pfad}`;
  const kopf = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' };
  for (let versuch = 0; versuch < 4; versuch++) {
    let r;
    try { r = await fetch(url, { headers: kopf, cache: 'no-store' }); } catch { throw new Error('Keine Verbindung zu GitHub.'); }
    if (r.status !== 404 && !r.ok) throw new Error('GitHub antwortet gerade nicht.');
    const j = r.status === 404 ? null : await r.json();
    let text = j?.content ? ausB64(j.content) : '';
    // Über 1 MB schickt GitHub den Inhalt nur roh – sonst schriebe man über eine Datei, die man nicht gelesen hat
    if (j && !j.content && j.size > 0) {
      let roh;
      try { roh = await fetch(url, { headers: { ...kopf, Accept: 'application/vnd.github.raw+json' }, cache: 'no-store' }); } catch { throw new Error('Keine Verbindung zu GitHub.'); }
      if (!roh.ok) throw new Error('GitHub antwortet gerade nicht.');
      text = await roh.text();
    }
    let alt = null;
    try { alt = text ? JSON.parse(text) : null; } catch { alt = null; }
    const neu = aendern(alt);
    // Nichts zu ändern (undefined): nichts schreiben – zurück kommt, was dort steht
    if (neu === undefined) return alt;
    // nachricht darf auch eine Funktion sein – dann mit dem, was geschrieben wird (der Umzug nennt seine Zahlen)
    const botschaft = typeof nachricht === 'function' ? nachricht(neu, alt) : nachricht;
    const body = { message: botschaft || `${pfad} geändert`, content: zuB64(`${JSON.stringify(neu, null, 1)}\n`), ...(j?.sha ? { sha: j.sha } : {}) };
    let w;
    try { w = await fetch(url, { method: 'PUT', headers: { ...kopf, 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store' }); } catch { throw new Error('Keine Verbindung zu GitHub.'); }
    if (w.ok) return neu;
    if (w.status !== 409 && w.status !== 422) throw new Error('GitHub hat das nicht gespeichert.');
    await warte(300 * (versuch + 1));
  }
  throw new Error('GitHub hat das nicht gespeichert – gleich nochmal versuchen.');
}

/**
 * Ein Bild (oder eine andere Datei) neu ins Daten-Repo legen: b64 ist der
 * Inhalt als base64. Jede Datei bekommt einen eigenen Namen (inventar.js
 * fotoPfad), darum ohne sha. Gibt { sha } zurück oder wirft mit einem Satz
 * für die Anzeige.
 */
export async function dateiHochladen(pfad, b64, { token, api = API, ort = DATEN, nachricht = '' } = {}) {
  if (!token) throw new Error('Erst die Liste einrichten.');
  let r;
  try {
    r = await fetch(`${api}/repos/${ort.owner}/${ort.repo}/contents/${pfad}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: nachricht || `${pfad} dazu`, content: b64 }),
      cache: 'no-store',
    });
  } catch { throw new Error('Keine Verbindung zu GitHub – das Foto ist noch nicht gespeichert.'); }
  if (!r.ok) throw new Error('GitHub hat das Foto nicht gespeichert.');
  const j = await r.json().catch(() => null);
  return { sha: String(j?.content?.sha || '') };
}

/** Eine Datei aus dem Daten-Repo roh holen (ein Foto) – als Blob, oder null ohne Netz, ohne Datei, ohne Zugang. */
export async function dateiHolen(pfad, { token, api = API, ort = DATEN } = {}) {
  if (!token) return null;
  try {
    const r = await fetch(`${api}/repos/${ort.owner}/${ort.repo}/contents/${pfad}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github.raw' },
      cache: 'no-store',
    });
    return r.ok ? await r.blob() : null;
  } catch {
    return null;
  }
}

/** Eine Datei im Daten-Repo löschen (ein altes Foto). true, wenn sie weg ist (oder schon weg war). */
export async function dateiLoeschen(pfad, sha, { token, api = API, ort = DATEN, nachricht = '' } = {}) {
  if (!token || !sha) return false;
  try {
    const r = await fetch(`${api}/repos/${ort.owner}/${ort.repo}/contents/${pfad}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: nachricht || `${pfad} weg`, sha }),
      cache: 'no-store',
    });
    return r.ok || r.status === 404;
  } catch {
    return false;
  }
}

/**
 * Das Profil der Liste (Ziel, Farbe, wessen Rezepte), wie dieses Gerät es
 * zuletzt kannte – nur fürs erste Zeichnen beim Start, damit die Zahlen der
 * Rezepte nicht springen. ort: wo die Liste liegt (null: nur auf dem Handy).
 */
export function bekanntesProfil(ort = null) {
  try {
    if (!ort) return bereinigen(lese(LOKAL, null)).profil || {};
    const g = lese(GITHUB, null);
    if (!g || (g.ort || `${DATEN.owner}/${DATEN.repo}`) !== `${ort.owner}/${ort.repo}`) return {};
    return anwenden(bereinigen(g.stand), (() => { const o = lese(OFFEN, []); return Array.isArray(o) ? o : []; })()).profil || {};
  } catch { return {}; }
}

/** Was nur auf diesem Handy steht – zum Übernehmen in die gemeinsame Liste. */
export const lokalerStand = () => bereinigen(lese(LOKAL, null));
export function lokalLoeschen() { weg(LOKAL); }
/** Beim Trennen: Zwischenstand und Offenes der gemeinsamen Liste vergessen. */
export function githubVergessen() { weg(GITHUB); weg(OFFEN); }
/** Was für die Liste noch vorgemerkt ist (die Änderungen selbst) – app.js sieht darin nach Löschungen der Sachen aus einer älteren Fassung. */
export const offeneListe = () => { const o = lese(OFFEN, []); return Array.isArray(o) ? o : []; };
export const offeneAenderungen = () => {
  const o = lese(OFFEN, []);
  return Array.isArray(o) ? o.length : 0;
};

/* ------------------------------------------------------------------ lokal */

export function lokal() {
  let stand = bereinigen(lese(LOKAL, null));
  let melden = () => {};
  return {
    art: 'lokal',
    start(beiAenderung, beiStatus) {
      melden = beiAenderung;
      beiStatus({ zustand: 'lokal', offen: 0, zuletzt: null });
      setTimeout(() => melden(stand), 0);
    },
    aendern(op) {
      stand = anwenden(stand, alsListe(op));
      schreibe(LOKAL, stand);
      melden(stand);
    },
    jetzt() {},
    stop() { melden = () => {}; },
  };
}

/* ----------------------------------------------------------------- GitHub */

const zuB64 = (s) => {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
};
const ausB64 = (b64) => {
  const bin = atob(String(b64).replace(/\s/g, ''));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};

/**
 * Was der Umzug der Sachen (sachen.js) in liste.json schreibt – niemandes Arbeit. Ohne „Name:“ vorn:
 * So übergeht ihn jedes Dashboard (gaeste.js nachrichtLesen, auch das von v82, das „Umzug“ noch nicht als
 * Ablauf kennt und sonst eine Person „Umzug“ mit lauter gelöschten Sachen zeigte). Gezählt wird der Umzug
 * über seinen Commit an sachen.json („Umzug: Sachen aus der Liste – …“).
 */
export const UMZUG_NACHRICHT = 'Umzug der Sachen nach sachen.json';

/*
 * Eine ältere App-Fassung kennt die neueren Teile (Amys Rezepte und Tags,
 * Wege, verschobene und zusammengelegte Zeilen …) nicht und lässt sie beim
 * Schreiben weg. Dann kommt, was dieses Handy davon kannte (bekannt), wieder
 * dazu – als Änderungen, die gleich mitgehen. ohneInventar: Die Sachen liegen
 * in sachen.json (Amys seit v83, die eines Gasts seit v111), in liste.json
 * kommen sie nie wieder zurück. Lässt eine Fassung vor v70 (die inventar gar nicht kennt) die
 * Sachen weg, bevor sie umgezogen sind, wären sie sonst aus beiden Dateien
 * verschwunden: Darum ist ohneInventar eine Funktion, die bekommt, was dieses
 * Handy davon kannte – app.js gibt es dem Umzug nach sachen.json.
 */
function listeNachtrag(roh, stand, bekannt, { ohneInventar = false } = {}) {
  const fehlt = (k) => roh && typeof roh === 'object' && !(k in roh);
  const mehr = {};
  for (const k of ['amy', 'amyTags', 'wege', 'abteilungen', 'gleich', 'kochen', 'fehlt', 'bons', 'preisalarm', 'profil', 'gemeint', 'notizbuch', 'vertraeglich', 'wuensche', 'amyWerte', 'speisekammer', 'toepfe', 'topfZuletzt', 'gewogen', 'ersatz', 'immer', 'nachrichten']) if (fehlt(k) && Object.keys(bekannt?.[k] || {}).length) mehr[k] = bekannt[k];
  if (fehlt('essensplan') && Object.keys(bekannt?.essensplan?.tage || {}).length) mehr.essensplan = bekannt.essensplan;
  if (fehlt('ungleich') && bekannt?.ungleich?.length) mehr.ungleich = bekannt.ungleich;
  if (fehlt('haushalt') && hatHaushalt(bekannt?.haushalt)) mehr.haushalt = bekannt.haushalt;
  if (fehlt('inventar') && hatInventar(bekannt?.inventar)) {
    if (typeof ohneInventar === 'function') ohneInventar(bekannt.inventar);
    else if (!ohneInventar) mehr.inventar = bekannt.inventar;
  }
  if (fehlt('leute') && Object.keys(bekannt?.leute || {}).length) mehr.leute = bekannt.leute;
  if (fehlt('urlaub') && bekannt?.urlaub?.an) mehr.urlaub = bekannt.urlaub;
  // Dasselbe in den Putztagen: Material und „jedes 2. Mal“
  const nachtrag = [...planNachtrag(roh, stand, bekannt), ...profilNachtrag(roh, stand, bekannt)];
  if (Object.keys(mehr).length) nachtrag.unshift(opZusammen({}, {}, mehr));
  return nachtrag;
}

/*
 * „Amy: Einkaufsliste, 3 Änderungen – Chili auf die Liste; 2 abgehakt“ –
 * mit „· Bescheid“ am Ende, wenn es eine Nachricht an die anderen wert ist
 * (Neues auf der Liste, ein neues Rezept, eine Notiz, alles eingekauft):
 * Daran erkennt der Push im Daten-Repo, dass er laufen soll
 * (.github/workflows/benachrichtigen.yml). „· To Do“, wenn Microsoft To Do
 * nachziehen muss (haushalt.yml). Was nach „–“ steht, liest der Überblick
 * des Gastgebers (gaeste.js).
 */
function listeNachricht(paket, vorher, nachher, { name = '', rezeptName = () => '' } = {}) {
  // Nur der Umzug der Sachen nach sachen.json: als Ablauf, nicht als jemandes Änderung
  if (paket.length && paket.every((o) => o?.typ === 'inventarUmgezogen')) return UMZUG_NACHRICHT;
  // Fällt der Umzug mit eigenen Änderungen in einen Commit, zählt und beschreibt die Nachricht nur die eigenen –
  // sonst stünde bei dieser Person „Sachen“, obwohl nur umgezogen wurde
  const eigene = paket.filter((o) => o?.typ !== 'inventarUmgezogen');
  const danach = eigene.length === paket.length ? nachher : anwenden(vorher, eigene);
  const wer = name ? `${name.replace(/[:\n\r]/g, ' ').trim()}: ` : '';
  let was = '';
  try { was = beschreibung(vorher, danach, rezeptName).replace(/·/g, '-'); } catch { was = ''; }
  return `${wer}Einkaufsliste, ${eigene.length} ${eigene.length === 1 ? 'Änderung' : 'Änderungen'}${was ? ` – ${was}` : ''}${bescheidNoetig(vorher, danach) ? ' · Bescheid' : ''}${todoNoetig(vorher, danach) ? ' · To Do' : ''}`;
}

/** liste.json – die Einkaufsliste mit allem anderen (liste.js). */
export const ART_LISTE = { pfad: '', leer, bereinigen, anwenden, nachricht: listeNachricht, nachtrag: listeNachtrag, speicher: { github: GITHUB, offen: OFFEN } };

/**
 * rezeptName(rid): der kurze Name eines Rezepts für die Commit-Nachricht
 * („Chili auf die Liste“) – die App kennt ihn, die Datei nicht.
 * art: welche Datei (ART_LISTE, sachen.js ART_SACHEN). ohneInventar: Fehlendes
 * inventar kommt nicht wieder dazu, sondern geht an diese Funktion
 * (listeNachtrag; true: einfach weglassen; false: wie bis v110 bei Gästen dazu).
 */
export function github({ token, name = '', api = API, takt = 8000, ort = DATEN, rezeptName = () => '', art = ART_LISTE, ohneInventar = false }) {
  const { leer, bereinigen, anwenden } = art;
  const GITHUB = art.speicher.github;
  const OFFEN = art.speicher.offen;
  /*
   * Woran man sieht, welche App-Fassung den zwischengespeicherten Stand gelesen
   * hat: das Gerüst eines leeren Stands. Bekommt liste.json neue Teile (wie
   * `haushalt`), ändert es sich von selbst. Neue Felder innerhalb von Einträgen
   * sieht man daran nicht – darum liest jede Sitzung die Datei ohnehin einmal
   * frisch, bevor sie schreibt (frischGelesen).
   */
  const FORMAT = JSON.stringify(leer());
  const basis = `${api}/repos/${ort.owner}/${ort.repo}`;
  const datei = `${basis}/contents/${art.pfad || ort.pfad || DATEN.pfad}`;
  const kopf = (mehr = {}) => ({ Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', ...mehr });
  // Der zwischengespeicherte Stand gilt nur für dieselbe Liste (eigene Listen liegen woanders)
  const ortName = `${ort.owner}/${ort.repo}`;

  const roh0 = lese(GITHUB, null);
  const g = roh0 && (roh0.ort || `${DATEN.owner}/${DATEN.repo}`) === ortName ? roh0 : null;
  // Hat eine ältere Fassung den Stand zwischengespeichert, fehlt darin, was sie
  // nicht kannte (sie hat es beim Lesen weggeräumt). Dann zählt er nur noch
  // fürs Anzeigen: ohne sha liest der nächste Abruf die Datei ganz neu – sonst
  // schriebe diese Fassung auf dem lückenhaften Stand weiter und löschte dabei,
  // was die ältere nicht kannte (so ging nach dem Update auf v33 die App-ID
  // für To Do verloren).
  const gleicheFassung = g?.format === FORMAT;
  let remote = { sha: gleicheFassung ? g?.sha || null : null, etag: gleicheFassung ? g?.etag || null : null, stand: bereinigen(g?.stand) };
  // Bis die Datei in dieser Sitzung einmal ganz gelesen ist, zählt der
  // zwischengespeicherte Stand nur fürs Anzeigen: Ihn kann eine ältere
  // App-Fassung gelesen haben, und die hat dabei weggeräumt, was sie nicht
  // kannte – auch innerhalb von Einträgen. Weil die Datei-Kennung (sha) noch
  // stimmte, schrieb die neue Fassung darauf weiter und löschte es (so ging am
  // 29.10. Amys Chicken Ceasar Wrap verloren). Darum: der erste Abruf je Start
  // ohne „If-None-Match“, sein Stand ersetzt den zwischengespeicherten, und
  // geschrieben wird erst danach.
  let frischGelesen = false;
  // Offenes gehört zur Liste des gemerkten Stands: Ist der von einer anderen Liste (ein Gerät, das bis v110 die Liste
  // wechselte, ohne Stand und Offenes der Sachen zu vergessen), geht davon nichts in diese – sonst landeten Amys
  // Sachen in Marielles sachen.json
  const fremd = !!roh0 && !g;
  let offen = (() => { const o = fremd ? [] : lese(OFFEN, []); return Array.isArray(o) ? o : []; })();
  if (fremd) { try { localStorage.removeItem(OFFEN); } catch { /* egal */ } }
  let imFlug = 0; // so viele Änderungen vorn in `offen` sind gerade unterwegs zu GitHub

  let melden = () => {};
  let meldeStatus = () => {};
  let zustand = 'ok';
  let zuletzt = null;
  let repoOk = false;
  let sendet = false;
  let holt = null;
  let sendeTimer = null;
  let taktTimer = null;
  let aus = false;

  const status = (z) => {
    if (z) zustand = z;
    meldeStatus({ zustand, offen: offen.length, zuletzt });
  };
  const ansicht = () => anwenden(remote.stand, offen);
  const zeige = () => melden(ansicht());
  const merkeRemote = () => schreibe(GITHUB, { ...remote, format: FORMAT, ort: ortName });
  const merkeOffen = () => schreibe(OFFEN, offen);
  // 403 heißt bei GitHub entweder „darf nicht“ oder „zu viele Anfragen“.
  const begrenzt = (r) => r.status === 429 || (r.status === 403 && r.headers.get('x-ratelimit-remaining') === '0');
  const keinZugang = (r) => r.status === 401 || r.status === 404 || (r.status === 403 && !begrenzt(r));

  async function holen(frisch = false) {
    if (aus) return;
    if (holt) { await holt; if (!frisch) return; }
    holt = (async () => {
      try {
        if (!repoOk) {
          const r = await fetch(basis, { headers: kopf(), cache: 'no-store' });
          if (keinZugang(r)) { status('zugang'); return; }
          if (!r.ok) { status('offline'); return; }
          repoOk = true;
        }
        const extra = !frisch && frischGelesen && remote.etag ? { 'If-None-Match': remote.etag } : {};
        const r = await fetch(datei, { headers: kopf(extra), cache: 'no-store' });
        if (r.status === 304) {
          zuletzt = new Date();
          if (!sendet) status(offen.length ? 'sendet' : 'ok');
          return;
        }
        if (r.status === 404) {
          // Die Datei gibt es noch nicht: Der erste Commit legt sie an.
          if (remote.sha) { remote = { sha: null, etag: null, stand: leer() }; merkeRemote(); zeige(); }
          frischGelesen = true;
          zuletzt = new Date();
          if (!sendet) status(offen.length ? 'sendet' : 'ok');
          return;
        }
        if (keinZugang(r)) { repoOk = false; status('zugang'); return; }
        if (!r.ok) { status('offline'); return; }
        const j = await r.json();
        let stand;
        let roh = null;
        // Kaputtes JSON (von Hand bearbeitet?) zählt als leere Liste; der
        // nächste Commit schreibt die Datei dann wieder sauber.
        try { roh = JSON.parse(ausB64(j.content || '')); stand = bereinigen(roh); } catch { stand = leer(); }
        const etag = r.headers.get('ETag');
        if (j.sha !== remote.sha) {
          if (!remote.sha || stand.rev >= remote.stand.rev) {
            // Was eine ältere App-Fassung weggelassen hat, kommt wieder dazu (art.nachtrag, für liste.json listeNachtrag)
            const nachtrag = art.nachtrag(roh, stand, remote.stand, { ohneInventar });
            if (nachtrag.length) {
              for (const op of nachtrag) { stand = anwenden(stand, op); offen.push(op); }
              merkeOffen();
              plane(700);
            }
            remote = { sha: j.sha, etag, stand };
            merkeRemote();
            zeige();
            frischGelesen = true;
          }
        } else if (!frischGelesen) {
          // Dieselbe Datei wie zwischengespeichert – der Stand dazu kommt jetzt trotzdem frisch aus ihr (s. o.)
          remote = { sha: j.sha, etag, stand };
          merkeRemote();
          zeige();
          frischGelesen = true;
        } else if (etag && etag !== remote.etag) {
          remote.etag = etag;
          merkeRemote();
        }
        zuletzt = new Date();
        if (!sendet) status(offen.length ? 'sendet' : 'ok');
      } catch {
        status('offline');
      } finally {
        holt = null;
      }
    })();
    await holt;
  }

  const plane = (ms) => {
    clearTimeout(sendeTimer);
    sendeTimer = setTimeout(() => { sendeTimer = null; senden(); }, ms);
  };

  const nachricht = (paket, vorher, nachher) => art.nachricht(paket, vorher, nachher, { name, rezeptName });

  async function senden() {
    if (aus || sendet || !offen.length) return;
    if (zustand === 'zugang') return;
    sendet = true;
    status('sendet');
    try {
      // Geschrieben wird erst, wenn die Datei in dieser Sitzung einmal frisch gelesen ist (s. o.)
      if (!frischGelesen) {
        await holen(true);
        if (!frischGelesen) { if (zustand !== 'zugang') plane(zustand === 'offline' ? 15000 : 5000); return; }
      }
      for (let versuch = 0; versuch < 6 && offen.length; versuch++) {
        // Der Umzug der Sachen (inventarUmgezogen) geht immer als eigener Commit – nie mit eigenen Änderungen
        // zusammen, sonst stünde er im Dashboard als „Sachen gelöscht“ bei dieser Person (einzelheiten.js)
        const umzug = (o) => o?.typ === 'inventarUmgezogen';
        let bis = 1;
        while (bis < offen.length && umzug(offen[bis]) === umzug(offen[0])) bis++;
        const paket = offen.slice(0, bis);
        imFlug = paket.length;
        const neu = anwenden(remote.stand, paket);
        neu.rev = (remote.stand.rev || 0) + 1;
        const body = { message: nachricht(paket, remote.stand, neu), content: zuB64(`${JSON.stringify(neu, null, 1)}\n`) };
        if (remote.sha) body.sha = remote.sha;
        let r;
        try {
          r = await fetch(datei, { method: 'PUT', headers: kopf({ 'Content-Type': 'application/json' }), body: JSON.stringify(body), cache: 'no-store' });
        } catch {
          status('offline');
          plane(15000);
          return;
        }
        if (r.ok) {
          const j = await r.json().catch(() => null);
          remote = { sha: j?.content?.sha || null, etag: null, stand: neu };
          offen = offen.slice(paket.length);
          merkeRemote();
          merkeOffen();
          zuletzt = new Date();
          zeige();
          versuch = -1; // Erfolg: Kam inzwischen Neues dazu, geht es gleich mit frischen Versuchen weiter.
          continue;
        }
        if (r.status === 409 || r.status === 422) {
          // Jemand war schneller (oder die sha fehlte): neu holen, nochmal.
          await warte(200 * (versuch + 1) + Math.random() * 300);
          await holen(true);
          if (zustand === 'zugang') return;
          continue;
        }
        if (keinZugang(r)) { repoOk = false; status('zugang'); return; }
        status('offline');
        plane(begrenzt(r) ? 60000 : 15000);
        return;
      }
      if (offen.length) plane(5000);
      else status('ok');
    } finally {
      sendet = false;
      imFlug = 0;
      if (offen.length && !sendeTimer && zustand !== 'zugang' && zustand !== 'offline') plane(400);
      else if (!offen.length && zustand === 'sendet') status('ok');
    }
  }

  const sichtbar = () => typeof document === 'undefined' || document.visibilityState === 'visible';
  const beimZurueckkommen = () => { if (sichtbar()) { holen(); if (offen.length) senden(); } };
  const wiederOnline = () => { if (zustand === 'offline') status('sendet'); holen(); senden(); };

  return {
    art: 'github',
    start(beiAenderung, beiStatus) {
      melden = beiAenderung;
      meldeStatus = beiStatus;
      // Erst der zuletzt bekannte Stand, dann frisch aus GitHub.
      setTimeout(() => { zeige(); status(offen.length ? 'sendet' : 'ok'); }, 0);
      holen().then(() => { if (offen.length) senden(); });
      taktTimer = setInterval(() => { if (sichtbar()) { holen(); if (offen.length && !sendeTimer) senden(); } }, takt);
      document.addEventListener('visibilitychange', beimZurueckkommen);
      window.addEventListener('online', wiederOnline);
    },
    aendern(op) {
      for (const o of alsListe(op)) {
        // Eine neuere Fassung (Kochstand) ersetzt die noch nicht gesendete – was schon unterwegs ist, bleibt
        if (o?.ersetzt) offen = [...offen.slice(0, imFlug), ...offen.slice(imFlug).filter((x) => x?.ersetzt !== o.ersetzt)];
        offen.push(o);
      }
      merkeOffen();
      zeige();
      if (zustand !== 'zugang') status(zustand === 'offline' ? 'offline' : 'sendet');
      plane(700);
    },
    jetzt() { holen(true).then(() => senden()); },
    /** Eine eigene Liste hat eine Person: Das Gerät heißt jetzt wie sie (app.js) – die nächsten Commits auch. */
    umbenennen(neu) { if (typeof neu === 'string' && neu.trim()) name = neu.trim(); },
    stop() {
      aus = true;
      clearTimeout(sendeTimer);
      clearInterval(taktTimer);
      document.removeEventListener('visibilitychange', beimZurueckkommen);
      window.removeEventListener('online', wiederOnline);
      melden = () => {};
      meldeStatus = () => {};
    },
  };
}

/**
 * Eine neue Liste anlegen (Einladung, ansicht-gaeste.js): liste.json mit dem
 * Profil des Gasts in sein Repo – geht nur, wenn der Schlüssel dort schreiben
 * darf; so merkt man es vor dem Verschicken. Gibt es die Datei schon, bleibt
 * sie, nur das Profil wird ergänzt. 'ok' | 'falsch' | 'netz'
 */
export async function listeAnlegen(token, ort, profil, { api = API, wer = '' } = {}) {
  const url = `${api}/repos/${ort.owner}/${ort.repo}/contents/${ort.pfad || DATEN.pfad}`;
  const kopf = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' };
  for (let versuch = 0; versuch < 3; versuch++) {
    let r;
    try { r = await fetch(url, { headers: kopf, cache: 'no-store' }); } catch { return 'netz'; }
    if (r.status === 401 || r.status === 403) return 'falsch';
    // 404: Datei fehlt (oder das ganze Repo – dann sagt es das Schreiben)
    if (!r.ok && r.status !== 404) return 'netz';
    const j = r.status === 404 ? null : await r.json().catch(() => null);
    let alt = leer();
    try { if (j?.content) alt = bereinigen(JSON.parse(ausB64(j.content))); } catch { alt = leer(); }
    const neu = anwenden(alt, opZusammen({}, {}, { profil }));
    neu.rev = (alt.rev || 0) + 1;
    const body = { message: `${wer ? `${wer}: ` : ''}Einladung für ${profil.person || 'eine eigene Liste'}`, content: zuB64(`${JSON.stringify(neu, null, 1)}\n`), ...(j?.sha ? { sha: j.sha } : {}) };
    let w;
    try { w = await fetch(url, { method: 'PUT', headers: { ...kopf, 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store' }); } catch { return 'netz'; }
    if (w.ok) return 'ok';
    if (w.status === 401 || w.status === 403 || w.status === 404) return 'falsch';
    if (w.status !== 409 && w.status !== 422) return 'netz';
    await warte(300 * (versuch + 1));
  }
  return 'netz';
}

/**
 * Die Commits an liste.json, neueste zuerst: [{ sha, at, nachricht }] –
 * fürs Überblick des Gastgebers. bis: bei dieser sha aufhören (schon
 * bekannt); seiten: höchstens so viele Abrufe à 100. Ein leeres Repo (409)
 * hat keine. Wirft 'falsch' oder 'netz'.
 */
export async function commitsLesen(token, ort, { api = API, bis = '', seit = '', seiten = 3 } = {}) {
  const liste = [];
  for (let seite = 1; seite <= seiten; seite++) {
    const q = new URLSearchParams({ path: ort.pfad || DATEN.pfad, per_page: '100', page: String(seite) });
    if (seit) q.set('since', seit);
    let r;
    try {
      r = await fetch(`${api}/repos/${ort.owner}/${ort.repo}/commits?${q}`, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' }, cache: 'no-store' });
    } catch { throw new Error('netz'); }
    if (r.status === 409) return liste;
    if (r.status === 401 || r.status === 403 || r.status === 404) throw new Error('falsch');
    if (!r.ok) throw new Error('netz');
    const j = await r.json().catch(() => []);
    if (!Array.isArray(j)) throw new Error('netz');
    for (const c of j) {
      if (!c?.sha) continue;
      if (bis && c.sha === bis) return liste;
      liste.push({ sha: c.sha, at: c.commit?.committer?.date || c.commit?.author?.date || '', nachricht: String(c.commit?.message || '').split('\n')[0].slice(0, 300) });
    }
    if (j.length < 100) break;
  }
  return liste;
}

/**
 * liste.json, wie sie bei einem Commit war – für die Einzelheiten im
 * Überblick (ansicht-gaeste.js, einzelheiten.js). ref: die sha eines Commits
 * oder „<sha>~1“ für den Stand davor, '' für den Stand jetzt (Dashboard).
 * Zurück kommt das JSON, wie es dort lag (noch nicht bereinigt), oder null,
 * wenn es die Datei dort noch nicht gab.
 * Wirft 'falsch' (Schlüssel), 'netz' oder 'kaputt' (kein JSON).
 */
export async function fassungLesen(token, ort, ref, { api = API } = {}) {
  let r;
  try {
    // Ohne ref der Stand jetzt (Dashboard) – dann nicht aus dem Zwischenspeicher des Browsers
    r = await fetch(`${api}/repos/${ort.owner}/${ort.repo}/contents/${ort.pfad || DATEN.pfad}${ref ? `?ref=${encodeURIComponent(ref)}` : ''}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github.raw+json' },
      ...(ref ? {} : { cache: 'no-store' }),
    });
  } catch { throw new Error('netz'); }
  if (r.status === 404) return null;
  if (r.status === 401 || r.status === 403) throw new Error(r.headers.get('x-ratelimit-remaining') === '0' ? 'netz' : 'falsch');
  if (!r.ok) throw new Error('netz');
  const text = await r.text().catch(() => null);
  if (text === null) throw new Error('netz');
  try { return JSON.parse(text); } catch { throw new Error('kaputt'); }
}

/**
 * Prüft einen Schlüssel: Kommt man damit an das Daten-Repo heran?
 * 'ok' | 'falsch' (abgelehnt) | 'netz' (keine Verbindung oder GitHub hakt)
 */
export async function pruefeSchluessel(token, { api = API, ort = DATEN } = {}) {
  try {
    const r = await fetch(`${api}/repos/${ort.owner}/${ort.repo}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' },
      cache: 'no-store',
    });
    if (r.ok) return 'ok';
    if (r.status === 401 || r.status === 403 || r.status === 404) return 'falsch';
    return 'netz';
  } catch {
    return 'netz';
  }
}
