/*
 * Service Worker von Boxenstopp – macht die App ohne Netz benutzbar.
 *
 * Sein Geltungsbereich ist /Boxenstopp/. Im selben Ursprung
 * (finanzdienste.github.io) liegen Workout und Freizeit mit eigenen Workern;
 * die Bereiche überschneiden sich nicht, und beim Aufräumen fasst dieser
 * Worker nur Vorräte an, die mit „boxenstopp-“ beginnen.
 *
 * Darin liegt seit v83 Amys Sachen-App (sachen/, eigenes Manifest, eigener
 * Worker sachen/sw.js mit dem Geltungsbereich /Boxenstopp/sachen/ – für
 * Seiten dort gewinnt der genauere). Dieser Worker fasst unter sachen/
 * nichts an: keine Antwort aus seinem Vorrat, und vor allem bekommt
 * /Boxenstopp/sachen/ ohne Netz nie Boxenstopps index.html (so lange, bis der
 * Worker der Sachen-App da ist, geht es ans Netz). Ihre Vorräte heißen
 * „sachen-…“, das Aufräumen hier lässt sie stehen; den Vorrat der Fotos
 * (SACHEN) teilen sich beide Apps. Ein Fenster der Sachen-App zählt beim
 * Antippen einer Mitteilung nicht als Boxenstopp.
 *
 * Fünf Strategien:
 *
 *   Die Fassung      (SHELL) Seite wie Code nur aus dem Vorrat dieser
 *                    Fassung – die App geht sofort auf, auch bei schlechtem
 *                    Netz im Laden, und nie mischen sich zwei Fassungen. Vom
 *                    Netz nur, wenn der Vorrat weg ist. Bei der Seite zählt
 *                    nicht, was hinter ? oder # steht (Zugänge, Kennung fürs
 *                    Widget); nichts davon kommt in den Vorrat.
 *   Andere Seiten    im Ordner: erst Netz, bei Fehlschlag (oder nach GEDULD
 *                    ohne Antwort) der Zwischenspeicher, sonst die App.
 *   daten/*.json     genauso – neue Rezepte sollen sofort da sein, alte nur
 *                    ohne Netz. In einem eigenen Vorrat (DATEN), der ein
 *                    Update der App übersteht; gefragt wird mit „no-cache“
 *                    (unverändert: nur ein kurzes 304 statt 600 KB).
 *   bilder/rezepte/  aus einem eigenen Vorrat (BILDER), der ein Update der
 *   bilder/eigene/   App übersteht. Alle Fotos aus daten/rezepte.json und
 *                    daten/fotos.json (gewünschte und Amys Rezepte) holt
 *                    der Worker von selbst (fotosVorrat) – ohne Netz soll
 *                    jedes Rezept sein Foto haben, nicht nur die schon
 *                    gesehenen. Ein neues Rezeptfoto hat eine neue Adresse
 *                    (?v=…), das alte fliegt dann raus.
 *   Alles andere     sofort aus dem Zwischenspeicher, parallel erneuern –
 *                    auch die Zutaten-Bildchen, die schon beim Installieren
 *                    mitkommen (Liste in bilder/zutaten/alle.json).
 *
 * Ein Update gilt erst, wenn die ganze App (SHELL) geladen ist und Seite und
 * Code zu VERSION gehören – sonst bleibt die alte Fassung, und der Browser
 * versucht es später noch einmal. Bis v119 kam die Seite frisch vom Netz und
 * der Code aus dem Vorrat, und jede Datei wurde nebenbei einzeln erneuert:
 * Beim ersten Öffnen nach einem Update lief die neue Seite mit altem Code
 * (README „Seite und Code aus einer Fassung“).
 * Auffrischen ohne Neustart: Kommt die App nach einer Weile wieder nach vorn,
 * schickt sie „aktualisieren“; auf Android (installiert) ruft Chrome
 * zusätzlich ab und zu „periodicsync“ – beides holt Daten und Fotos frisch
 * und schaut nach einer neuen Fassung.
 *
 * Die Einkaufsliste geht an api.github.com und damit nie durch diesen Worker
 * (fremder Ursprung, siehe unten).
 *
 * VERSION bei jeder Änderung an einer der unten gelisteten Dateien
 * hochzählen; dieselbe Fassung steht als FASSUNG in js/app.js und oben in
 * index.html (tests/test-offline.mjs vergleicht alle drei). Die Rezepte stehen
 * bewusst nicht in SHELL: Wer nur ein Rezept ändert, muss diese Datei nicht
 * anfassen.
 */

const VERSION = 'v121';
const CACHE = `boxenstopp-${VERSION}`;
const BILDER = 'boxenstopp-bilder-v1';
const DATEN = 'boxenstopp-daten-v1';
/** Die Fotos der Sachen (ansicht-inventar.js legt sie selbst hinein) – bleiben bei Updates stehen; die Sachen-App nutzt ihn mit. */
const SACHEN = 'boxenstopp-sachen-v1';
/** Amys Sachen-App mit eigenem Worker – darunter fasst dieser nichts an (s. o.). */
const SACHEN_APP = new URL('./sachen/', self.location).pathname;
const zurSachenApp = (url) => { const p = new URL(url).pathname; return p === SACHEN_APP.slice(0, -1) || p.startsWith(SACHEN_APP); };
const DATEN_DATEIEN = ['daten/rezepte.json', 'daten/fotos.json', 'daten/angebote.json', 'daten/preisverlauf.json'];
/** So lange wartet die App aufs Netz, dann nimmt sie den Vorrat (die Antwort kommt trotzdem noch hinein). */
const GEDULD = 4000;

const SHELL = [
  './',
  './index.html',
  './css/styles.css',
  './js/app.js',
  './js/kern.js',
  './js/format.js',
  './js/liste.js',
  './js/bereiche.js',
  './js/weg.js',
  './js/gleich.js',
  './js/zeiten.js',
  './js/boxen.js',
  './js/ansicht-boxen.js',
  './js/reste.js',
  './js/speisekammer.js',
  './js/toepfe.js',
  './js/gewogen.js',
  './js/ersatz.js',
  './js/nachrichten.js',
  './js/kammer-ki.js',
  './js/ansicht-reste.js',
  './js/katalog.js',
  './js/ansicht-katalog.js',
  './js/doppel.js',
  './js/ansicht-doppel.js',
  './js/tempo.js',
  './js/kochstand.js',
  './js/anpinnen.js',
  './js/kochmodus.js',
  './js/waage.js',
  './js/wiegen.js',
  './js/amy.js',
  './js/ansicht-amy.js',
  './js/amy-import.js',
  './js/web.js',
  './js/amy-werte.js',
  './js/push.js',
  './js/ansicht-push.js',
  './js/ansicht-einstellungen.js',
  './js/haushalt.js',
  './js/ansicht-haushalt.js',
  './js/ansicht-todo.js',
  './js/preisverlauf.js',
  './js/ansicht-tablet.js',
  './js/ansicht-iphone.js',
  './js/ki-rezept.js',
  './js/ki.js',
  './js/ansicht-ki.js',
  './js/ansicht-speisekammer.js',
  './js/timer.js',
  './js/lob.js',
  './js/kosten.js',
  './js/angebote.js',
  './js/bilder.js',
  './js/ansicht-angebote.js',
  './js/ansicht-anpassen.js',
  './js/speicher.js',
  './js/zugang.js',
  './js/fehler.js',
  './js/essensplan.js',
  './js/ansicht-essensplan.js',
  './js/notizbuch.js',
  './js/ansicht-notizen.js',
  './js/inventar.js',
  './js/sachen.js',
  './js/foto.js',
  './js/bildzoom.js',
  './js/freistellen.js',
  './js/ansicht-sachen-app.js',
  './js/ansicht-kochhinweis.js',
  './js/ansicht-nachricht.js',
  './js/inventar-ki.js',
  './js/inventar-netz.js',
  './js/scanner.js',
  './js/ansicht-inventar.js',
  './js/vertraeglich.js',
  './js/ansicht-vertraeglich.js',
  './js/wuensche.js',
  './js/ansicht-wuensche.js',
  './js/ansicht-rezepte.js',
  './js/ansicht-liste.js',
  './js/zielrechner.js',
  './js/ansicht-ziel.js',
  './js/profil.js',
  './js/speisekarte.js',
  './js/ansicht-speisekarte.js',
  './js/gaeste.js',
  './js/ansicht-gaeste.js',
  './js/einzelheiten.js',
  './js/dashboard.js',
  './js/ansicht-willkommen.js',
  './js/bildschirmzeit.js',
  './js/aktiv-melden.js',
  './js/ansicht-bildschirmzeit.js',
  './schrift/bricolage-grotesque.woff2',
  './schrift/figtree.woff2',
  './schrift/ibm-plex-mono-400.woff2',
  './schrift/ibm-plex-mono-500.woff2',
  './schrift/ibm-plex-mono-600.woff2',
  './schrift/permanent-marker.woff2',
  './schrift/pacifico.woff2',
  './schrift/fredoka.woff2',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './manifest.webmanifest',
  './icon-lila.svg',
  './icon-lila-192.png',
  './icon-lila-512.png',
  './icon-lila-maskable-512.png',
  './manifest-lila.webmanifest',
];

const GEHOERT_DAZU = new Set(SHELL.map((url) => new URL(url, self.location).href));
/* Darin steht die Fassung als Text; daran erkennt fuellen(), dass alles aus derselben Auslieferung ist. */
const MIT_FASSUNG = ['./', './index.html', './js/app.js'];

/*
 * Am Zwischenspeicher des Browsers vorbei laden: GitHub Pages schickt die
 * Dateien mit zehn Minuten Haltbarkeit, ein gewöhnliches fetch() bekäme die
 * alte Fassung (die Lehre aus der Workout-App).
 */
const frisch = (eingabe) => fetch(new Request(eingabe, { cache: 'reload' }));

const gut = (res) => res && res.ok && !res.redirected && res.type === 'basic';

/*
 * Erst alles holen und prüfen, dann ablegen: Ein Vorrat ist ganz da oder gar
 * nicht. Jede Datei wird gleich ganz gelesen – eine ungelesene Antwort hält
 * ihre Verbindung fest, und über HTTP/1.1 hat der Browser nur sechs je
 * Server; dann wartete das Einrichten auf sich selbst.
 */
async function fuellen() {
  const dateien = await Promise.all(SHELL.map(async (url) => {
    const res = await frisch(url);
    if (!gut(res)) throw new Error(`${url}: ${res ? res.status : 'keine Antwort'}`);
    return { url, art: res.headers.get('content-type') || '', inhalt: await res.arrayBuffer() };
  }));
  const text = (url) => new TextDecoder().decode(dateien.find((d) => d.url === url).inhalt);
  if (!MIT_FASSUNG.every((url) => text(url).includes(`'${VERSION}'`))) throw new Error('zwei Fassungen gemischt');
  const schonDa = await caches.has(CACHE);
  const cache = await caches.open(CACHE);
  try {
    await Promise.all(dateien.map((d) => cache.put(d.url, new Response(d.inhalt, { headers: { 'content-type': d.art } }))));
  } catch (e) {
    if (!schonDa) await caches.delete(CACHE);
    throw e;
  }
}

/*
 * Die Zutaten-Bildchen gehören zur Einkaufsliste – die muss auch im Laden ohne
 * Netz gehen. Sie ändern sich selten: Liegt eins schon in einem Vorrat (die
 * Fassung davor), nur nachfragen, ob es noch dasselbe ist (If-None-Match mit
 * seinem ETag – „304“ kostet keine Daten); hat es sich geändert, kommt das
 * neue. Ohne ETag ganz laden, ohne Netz das alte behalten. Fehlt eins, gilt
 * das Update trotzdem.
 */
async function bildchenHolen() {
  try {
    const res = await frisch('./bilder/zutaten/alle.json');
    const namen = res.ok ? await res.json() : [];
    const cache = await caches.open(CACHE);
    const holen = (url) => frisch(url).then((r) => (r && r.ok ? cache.put(url, r) : null)).catch(() => null);
    await Promise.all(namen.filter((n) => /^[a-z0-9-]+$/.test(n)).map(async (n) => {
      const url = `./bilder/zutaten/${n}.svg`;
      const alt = await caches.match(url);
      const etag = alt && alt.headers.get('etag');
      if (!etag) return holen(url);
      return fetch(new Request(url, { cache: 'no-store', headers: { 'If-None-Match': etag } }))
        .then((r) => (r.status !== 304 && r.ok ? cache.put(url, r) : cache.put(url, alt)))
        .catch(() => cache.put(url, alt).catch(() => null));
    }));
  } catch { /* ohne Bildchen steht in der Liste der Name allein */ }
}

/* Nie auf Verdacht öffnen: caches.open() legte einen weggeräumten Vorrat leer wieder an, und er sähe aus, als wäre er da. */
const imVorrat = (was) => caches.has(CACHE)
  .then((da) => (da ? caches.open(CACHE).then((c) => c.match(was)) : undefined));

self.addEventListener('install', (event) => {
  // Die App muss ganz da sein: Fehlt eine Datei (schlechtes Netz), gilt das Update nicht – sonst flöge beim
  // Aktivieren die alte, vollständige Fassung weg, und ohne Netz fehlte ein Stück.
  event.waitUntil(fuellen().then(bildchenHolen).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const daten = await caches.open(DATEN);
    const alte = (await caches.keys()).filter((k) => k.startsWith('boxenstopp-') && k !== CACHE && k !== BILDER && k !== DATEN && k !== SACHEN);
    for (const k of alte) {
      // Früher lagen Rezepte & Co. im Vorrat der Fassung – erst retten, dann wegräumen
      // (sonst wären sie ohne Netz weg, bis die App sie neu lädt)
      try {
        const alt = await caches.open(k);
        for (const req of await alt.keys()) {
          if (!new URL(req.url).pathname.includes('/daten/') || await daten.match(req, { ignoreSearch: true })) continue;
          const res = await alt.match(req);
          if (res) await daten.put(new URL(req.url).href.split('?')[0], res);
        }
      } catch { /* dann eben nicht */ }
      await caches.delete(k);
    }
    await self.clients.claim();
  })());
});

/*
 * Alle Rezeptfotos aus daten/rezepte.json und daten/fotos.json in den Vorrat
 * (BILDER): Was schon da ist, bleibt; fehlende kommen aus dem Netz (je vier
 * auf einmal), alte Fassungen (anderes ?v=) und Fotos von Rezepten, die es
 * nicht mehr gibt, fliegen raus. Läuft nach jeder frischen der beiden Dateien.
 */
let fotosLaeuft = null;
function fotosVorrat() {
  fotosLaeuft = fotosLaeuft || (async () => {
    const daten = await caches.open(DATEN);
    const lesen = async (pfad) => {
      const res = await daten.match(new URL(pfad, self.registration.scope).href, { ignoreSearch: true });
      try { return res ? await res.json() : null; } catch { return null; }
    };
    const rezepte = await lesen('daten/rezepte.json');
    if (!Array.isArray(rezepte?.rezepte)) return;
    const eigene = (await lesen('daten/fotos.json'))?.fotos;
    const soll = new Map(); // Pfad → Adresse mit ?v=
    for (const bild of [...rezepte.rezepte.map((r) => r?.bild), ...Object.values(eigene && typeof eigene === 'object' ? eigene : {}).map((e) => e?.bild)]) {
      if (typeof bild !== 'string' || !/^bilder\/(?:rezepte|eigene)\/[a-z0-9-]+\.webp(\?v=[0-9a-f]+)?$/.test(bild)) continue;
      const u = new URL(bild, self.registration.scope);
      soll.set(u.pathname, u.href);
    }
    if (!soll.size) return;
    const c = await caches.open(BILDER);
    const da = new Set();
    for (const k of await c.keys()) {
      const u = new URL(k.url);
      if (soll.get(u.pathname) === u.href) da.add(u.href);
      else await c.delete(k);
    }
    const fehlt = [...soll.values()].filter((href) => !da.has(href));
    for (let i = 0; i < fehlt.length; i += 4) {
      await Promise.all(fehlt.slice(i, i + 4).map((href) => fetch(href)
        .then((r) => (gut(r) ? c.put(href, r) : null))
        .catch(() => null)));
    }
  })().catch(() => null).finally(() => { fotosLaeuft = null; });
  return fotosLaeuft;
}

/** Daten und Fotos frisch in den Vorrat, und nachsehen, ob es eine neue App-Fassung gibt. */
let auffrischenLaeuft = null;
function auffrischen() {
  auffrischenLaeuft = auffrischenLaeuft || (async () => {
    const daten = await caches.open(DATEN);
    await Promise.all(DATEN_DATEIEN.map(async (pfad) => {
      const href = new URL(pfad, self.registration.scope).href;
      try {
        const res = await fetch(new Request(href, { cache: 'no-cache' }));
        if (gut(res)) await daten.put(href, res);
      } catch { /* ohne Netz: der Vorrat bleibt */ }
    }));
    await fotosVorrat();
    await self.registration.update().catch(() => null);
  })().catch(() => null).finally(() => { auffrischenLaeuft = null; });
  return auffrischenLaeuft;
}

// Kommt die App nach einer Weile wieder nach vorn (app.js), und auf Android ab und zu im Hintergrund
self.addEventListener('message', (event) => {
  if (event.data?.boxenstopp === 'aktualisieren') event.waitUntil(auffrischen());
});
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'boxenstopp-aktualisieren') event.waitUntil(auffrischen());
});

/*
 * Push-Nachrichten (werkzeug/push.mjs im Daten-Repo schickt sie): jede zeigt
 * sich als Mitteilung – auf iPhone und iPad muss das so sein. Antippen holt
 * die App nach vorn, am richtigen Reiter.
 */
self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch { d = { text: event.data ? event.data.text() : '' }; }
  const titel = String(d.titel || 'Boxenstopp').slice(0, 80);
  event.waitUntil(self.registration.showNotification(titel, {
    body: String(d.text || '').slice(0, 240),
    tag: String(d.tag || 'boxenstopp').slice(0, 40),
    renotify: true,
    icon: './icon-192.png',
    badge: './icon-192.png',
    data: { ziel: String(d.ziel || '').replace(/[^\w#-]/g, '').slice(0, 60) },
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const ziel = event.notification.data?.ziel || '';
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((fenster) => {
    // Ein Fenster der Sachen-App (sachen/) ist nicht Boxenstopp
    const da = fenster.find((c) => c.url.startsWith(self.registration.scope) && !zurSachenApp(c.url));
    if (da) { da.postMessage({ boxenstopp: 'zeige', ziel }); return da.focus(); }
    // Ein Timer („chili#5“) öffnet das Rezept
    const anker = ziel.split('#')[0];
    return self.clients.openWindow(`./index.html${anker ? `#${anker}` : ''}`);
  }));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // GitHub-API und alles Fremde: nicht anfassen.
  if (url.origin !== self.location.origin) return;
  // Die Sachen-App (sachen/) hat ihren eigenen Worker – vor allem keine Seite von hier (s. o.)
  if (zurSachenApp(url.href)) return;

  const seite = request.mode === 'navigate';
  const stueck = url.origin + url.pathname;

  // Die Fassung: Seite und Code aus demselben Vorrat. Bei einem Seitenaufruf ist gleich, was hinter ? steht;
  // wer eine Datei mit ? holt, will sie frisch.
  if (GEHOERT_DAZU.has(stueck) && (seite || !url.search)) {
    event.respondWith(imVorrat(stueck).then((hit) => hit || frisch(request).then((res) => {
      // Fehlt die Seite, ist der Vorrat weg (eine andere App im selben Ursprung hat ihn geräumt, oder der Browser
      // brauchte Platz) oder leer wieder da (eine Anfrage war gerade unterwegs): neu füllen.
      if (seite && gut(res)) event.waitUntil(fuellen().then(bildchenHolen).catch(() => null));
      return res;
    })));
    return;
  }

  // Abgelegt wird ohne den Teil hinter # – darin stehen Zugänge (#zugang=)
  // und die Kennung fürs Widget (#bildschirmzeit=); sie gehören nicht in den Vorrat.
  const schluessel = url.href.includes('#') ? url.href.split('#')[0] : request;

  /*
   * Erst das Netz – aber nicht ewig: Antwortet es nach GEDULD noch nicht, nimmt
   * die Seite den Vorrat. Die Antwort aus dem Netz kommt trotzdem noch in den
   * Vorrat (dann ist es beim nächsten Mal frisch); danach: was dann noch zu tun ist.
   */
  const erstNetz = (laden, ablegenIn, fallback, danach = null) => {
    let ablage = Promise.resolve();
    const netz = laden().then((res) => {
      if (gut(res)) {
        const kopie = res.clone();
        ablage = ablegenIn().then((c) => c && c.put(schluessel, kopie)).then(() => danach?.()).catch(() => null);
      }
      return res;
    });
    event.waitUntil(netz.then(() => ablage, () => null));
    const zuLange = new Promise((ok) => { setTimeout(() => ok(null), GEDULD); });
    return Promise.race([netz.catch(() => null), zuLange]).then(async (res) => {
      if (gut(res)) return res;
      const hit = await fallback();
      if (hit) return hit;
      return res || netz.catch(() => Response.error());
    });
  };

  // In den Vorrat der Fassung kommt nebenbei nur, was nicht zu ihr gehört – und nur, solange es ihn gibt.
  const daneben = () => caches.has(CACHE).then((da) => (da ? caches.open(CACHE) : null));
  const ausDaneben = (req) => daneben().then((c) => (c ? c.match(req, { ignoreSearch: true }) : undefined));

  if (seite) {
    event.respondWith(erstNetz(() => frisch(request), daneben, () => ausDaneben(request).then((hit) => hit || imVorrat('./index.html'))));
    return;
  }
  if (url.pathname.startsWith(new URL('./daten/', self.location).pathname)) {
    const rezepte = /\/daten\/(?:rezepte|fotos)\.json$/.test(url.pathname);
    const daten = () => caches.open(DATEN);
    event.respondWith(erstNetz(() => fetch(new Request(request, { cache: 'no-cache' })), daten, () => daten().then((c) => c.match(request, { ignoreSearch: true })), rezepte ? fotosVorrat : null));
    return;
  }
  if (['./bilder/rezepte/', './bilder/eigene/'].some((p) => url.pathname.startsWith(new URL(p, self.location).pathname))) {
    event.respondWith(caches.open(BILDER).then((c) => c.match(request).then((hit) => hit || fetch(request).then((res) => {
      if (gut(res)) {
        // Ablegen und ältere Fassungen desselben Fotos (andere ?v=) wegräumen
        event.waitUntil(c.put(request, res.clone())
          .then(() => c.keys())
          .then((alle) => Promise.all(alle
            .filter((k) => { const u = new URL(k.url); return u.pathname === url.pathname && u.search !== url.search; })
            .map((k) => c.delete(k))))
          .catch(() => null));
      }
      return res;
    }))).catch(() => Response.error()));
    return;
  }

  event.respondWith(ausDaneben(request).then((hit) => {
    const erneuern = frisch(request).then((res) => {
      if (gut(res)) { const kopie = res.clone(); event.waitUntil(daneben().then((c) => c && c.put(request, kopie)).catch(() => null)); }
      return res;
    });
    if (!hit) return erneuern;
    event.waitUntil(erneuern.catch(() => null));
    return hit;
  }));
});
