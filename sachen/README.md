# Sachen

Amys Sachen als eigene App – seit Sachen v23 (Boxenstopp v111) auch die von
Marielle, mit ihrer eigenen Liste: Listen für alles, was sie hat – Kleidung, Schuhe,
Make-up, Pflege, Schmuck, Taschen, Bücher –, je Sache mit Foto, Name, Marke,
Tags, Notiz und Strichcode. Sortieren, Suchen, „Hab ich das schon?“, Scannen
mit Nachschlagen (Open Beauty Facts & Co., Claude im Internet, das Bild der
Shopseite über die Supabase-Funktion `produkt-bild`), Scanner mit
Taschenlampe und Kamera-Suche, das Foto an die KI; ein Foto antippen zeigt
es groß zum Hineinzoomen (`../js/bildzoom.js`, seit Sachen v3). Seit Sachen
v25 (Boxenstopp v114) nach Marielles Skizze: Unterlisten (Make-up › Lippen ›
Lipgloss), eine Sache als Blatt mit Marke, Farbe, Liste, Sternen, Tags,
Verbrauch, „Passt dazu“ und „Erhältlich bei“ – Marke, Tags, Läden und die
Liste zum Antippen –, Felder je Liste ausblenden (das orange ×), Produktbilder
ohne Hintergrund (`../js/freistellen.js`) und 78 Bildchen; Einzelheiten im
README von Boxenstopp unter „Nach Marielles Skizze“. Bis v82 war das der Teil
„Sachen“ in Amys Bereich von Boxenstopp (Daten in `liste.json` unter
`inventar`); seit v83 ist es diese App, weil Amy die Sachen als eigene App
wollte. Tobi, als Marielle dazukam: „ich will auch ne Sachen und Listen app
für marielle. Kann man ja 1:1 wie bei amy machen“ – es ist dieselbe App, sie
richtet sich nach dem Zugang (siehe unten „Ein Gast“). Seit Sachen v28 (Boxenstopp v118) hat jede Sache
ein Feld **Preis**, das die App beim Nachschlagen von selbst füllt (Open
Prices, sonst eine kurze Websuche mit dem KI-Schlüssel) – Tobi: „Lass noch
den Preis automatisch einfügen“; und den Hinweis auf Mitteilungen bekommt
auch Amy – Tobi: „Amy will übrigens alles ganz genauso. Deren beiden Apps
können ja einfach identisch sein“. Was die Sachen können, steht im README von Boxenstopp unter „Amys
Bereich“ → **Sachen**, der Umzug unter „Der Umzug der Sachen“.

**Adresse:** <https://finanzdienste.github.io/Boxenstopp/sachen/> – ein Ordner
in Boxenstopp, eine eigene App auf dem Home-Bildschirm (eigenes Manifest mit
`id` `/Boxenstopp/sachen/`, eigenes Symbol in Amys Rosa – für eine lila Liste
`manifest-lila.webmanifest` und `icon-lila*` mit derselben `id` –, eigener
Service Worker). Ohne Reiter unten, in Amys Thema (`<html data-tab="amy">`,
bei einer lila Liste zusätzlich `data-farbe="lila"`).

## Installieren

- **Android (Chrome):** die Adresse öffnen – Chrome teilt den Speicher mit
  Boxenstopp, die App ist also gleich verbunden. Dann ⋮ → „App installieren“
  (oder „Zum Startbildschirm hinzufügen“). Kommt ein kleines Fenster: dort
  ⋮ → „In Chrome öffnen“ (so sagt es auch der Knopf in Boxenstopp).
- **iPhone/iPad:** In Boxenstopp → Amys (oder Marielles) Bereich → „Sachen
  ist jetzt eine eigene App – öffnen“: Der Knopf öffnet Safari mit dem Link
  (`…/sachen/#zugang=…&fuer=Amy&ki=…`, beim Gast dazu `daten=` und `farbe=`)
  und legt ihn in die Zwischenablage.
  In Safari Teilen → „Zum Home-Bildschirm“. Die App vom Home-Bildschirm hat
  einen eigenen Speicher: öffnen und **Einfügen** tippen – mit dem Namen im
  Link verbindet sie ohne Tippen. Safari sagt das nach dem Link selbst
  („Jetzt noch auf den Home-Bildschirm“, mit „Link kopieren“).
- **Ein Gast** bekommt den Link am einfachsten von Tobi: Boxenstopp →
  Einstellungen → Gäste & Überblick → neben dem Namen **„Sachen“** (seit
  Boxenstopp v112) – kopieren oder per WhatsApp, mit dem Weg aufs Handy.
- Ohne Link: die Karte „Mit deiner Liste verbinden“ nimmt den Link oder den
  Schlüssel (`github_pat_…`) und den Namen. Nimmt GitHub den Schlüssel nicht
  mehr, steht sie wieder da („Der Schlüssel geht nicht mehr“). Bei einem Gast
  weiß sie dann noch, wo seine Liste liegt – ein neuer Schlüssel allein
  reicht. War auf dem
  Gerät vorher eine eigene Liste (ein Gast) verbunden, vergisst „Verbinden“
  erst, was von ihr noch offen ist (`githubVergessen`, wie Boxenstopp) –
  sonst schickte Boxenstopp im selben Browser es in eure `liste.json`.

Der Zugang ist derselbe wie in Boxenstopp (`boxenstopp.zugang.v1`), der
KI-Schlüssel auch (`boxenstopp.ki.v1`; ist einer für alle Handys freigegeben,
holt die App ihn aus `ki.json`). Ist auf dem Gerät schon ein anderer
Schlüssel, gilt der aus einem Link erst nach „Verbinden“.

**Ein Gast** (seit v23, Marielle): Mit dem Zugang einer eigenen Liste
(`daten` = ihr Repo, etwa Finanzdienste/Boxenstopp-Marielle) arbeitet die App
ganz in diesem Repo – `sachen.json` dort (`sachenOrt()` in `js/sachen.js`),
die Fotos dort unter `sachen/`, `ki.json` von dort, der Umzug aus ihrer
`liste.json`. Boxenstopp-Daten fragt sie dann nie. Kopf „Marielles Sachen“,
darunter „für Marielle ♡“, Status „Gespeichert“ (nicht „Geteilt“ – die Liste
gehört ihr). Die Farbe kommt aus dem Profil ihrer Liste (`profil.farbe`) oder
dem Link (`farbe=lila`; klappt das Verbinden mit dem Link nicht, wieder
Rosa) und gilt gleich beim Laden (`index.html` liest
`boxenstopp.farbe.v1`): Lila setzt `data-farbe="lila"`, Symbol, Manifest und
`theme-color` (`farbeAnwenden()` in `app.js`); jede andere Farbe bleibt Rosa.
Bis v22 zeigte die App einem Gast nur den Weg zurück zu Boxenstopp („Deine
Sachen sind in Boxenstopp“).

## Daten

- **`sachen.json`** im privaten Repo der Liste, neben `liste.json` – für Amy
  Boxenstopp-Daten, für einen Gast sein eigenes:
  `{ version, rev, inventar: { listen, dinge }, weg }` (`js/sachen.js`). `rev`
  zählt jedes Schreiben um 1 hoch, JSON mit 1 Leerzeichen Einrückung, `weg`
  merkt sich Gelöschtes, damit eine alte Fassung es nicht zurückbringt.
- Abgeglichen wie `liste.json` (`js/speicher.js` `github()` mit `ART_SACHEN`):
  sofort sichtbar, ein Commit nach ~0,7 s, 409 → neu holen, alle 8 s
  nachsehen. Commits: „Amy: Sachen, 2 Änderungen“ (beim Gast „Marielle:
  Sachen, …“) – nie, was es ist, ohne
  „· Bescheid“ und „· To Do“ (keine Push-Nachricht).
- **Fotos** wie bisher unter `sachen/` im Daten-Repo („Amy: Foto für die
  Sachen“), auf dem Gerät im Vorrat `boxenstopp-sachen-v1` – den teilen sich
  Boxenstopp und diese App.
- **Umzug:** Nach dem ersten Abgleich je Start liest die App `liste.json`
  (nur lesen) und führt, was dort noch unter `inventar` steht, nach
  `sachen.json` zusammen – nach id, die neuere Fassung gewinnt, Gelöschtes
  bleibt gelöscht (`umzugAusListe`, Commit „Umzug: Sachen aus der Liste – 2
  Listen, 5 Sachen“, nur wenn etwas Neues dabei ist); kam etwas Neues, holt
  sie `sachen.json` gleich frisch. Geht der Umzug schief (`liste.json` nicht
  zu lesen, GitHub schreibt nicht), versucht sie es beim nächsten Abgleich
  noch einmal – frühestens nach einer Minute (wie Boxenstopp), nicht erst
  beim nächsten Start. Steht beim ersten Start noch nichts da, wartet die
  Ansicht auf Abgleich und Umzug (sonst legte ein Tipp auf einen Vorschlag
  eine Liste doppelt an). Ohne Netz zeigt sie, was das Gerät zuletzt kannte;
  kennt es noch nichts, steht statt der leeren Vorschläge „Ohne Netz – deine
  Sachen kommen, sobald das Handy wieder online ist.“ (kommt das Netz, wieder
  „Wird geladen…“, bis Abgleich und Umzug fertig sind). Aus `liste.json`
  heraus nimmt es nur Boxenstopp (erst `sachen.json`, dann „Umzug der Sachen
  nach sachen.json“). Beides geht beliebig oft ohne Schaden.
- Tobis Dashboard zeigt Amys Sachen aus `sachen.json` (dazu, was in
  `liste.json` noch nicht umgezogen ist), die Aktivität ihre Commits dort –
  zusammen mit denen an `liste.json` als eine Liste. Ebenso die eines Gasts
  aus der `sachen.json` in seinem Repo (seit v23), mit seinem Schlüssel.

## Code

Kein eigener Code für die Sachen – die App lädt die Module von Boxenstopp
(`../js/`): `inventar.js` (rechnen), `ansicht-inventar.js` (zeichnen),
`inventar-ki.js`, `inventar-netz.js`, `scanner.js`, `foto.js`, `ki.js`,
`sachen.js`, `speicher.js`, `zugang.js`, `kern.js`, `bilder.js` (mit
`bildBasis('../')` gleich nach den Importen) und was diese wieder laden. Dazu
`../css/styles.css`. Hier liegen nur:

- `index.html` – Gerüst: Kopf mit Status, Amys Kopf, Karte, die Sachen, Fuß,
  Meldung (`#toast`), Scanner (`#scan-dlg`), iPhone-Popup (`#s-ios-dlg`);
  vor dem Modul das Skript für den ersten Besuch unter einem fremden Worker
  (siehe Service Worker).
- `app.js` – Zugang (Link, Formular, „Einfügen“), Abgleich, Umzug, geteilter
  KI-Schlüssel, Klicks an `ansicht-inventar.js`, Service Worker anmelden.
  Nach dem ersten Zeichnen `html[data-bereit="1"]` (darauf warten die
  Tests). Für die Tests: `__api`, `__takt` und `__umzugPause` im
  localStorage.
- `push.js` – Mitteilungen (seit Sachen v26, siehe unten): Knopf unten,
  Fenster, einmal der Hinweis in einer eigenen Liste, An- und Abmelden bei
  Supabase.
- `sachen.css` – nur, was die App zusätzlich braucht (Seite, Karte, Fuß).
- `sw.js`, `manifest.webmanifest`, `icon.svg` und die PNGs; für eine lila
  Liste `manifest-lila.webmanifest`, `icon-lila.svg` und
  `icon-lila-192.png`, `icon-lila-512.png`, `icon-lila-maskable-512.png`
  (alle in `SHELL`).

## Mitteilungen

Seit Sachen v26 (20.12.2026, Tobi: „Ja, bau Push für ihre Sachen-App ein“ –
für Marielle, deren Liste keine Push-Nachrichten hatte). Unten auf der Seite
„Mitteilungen“ / „Mitteilungen an“; in einer eigenen Liste fragt die App
einmal von selbst („Neu: Mitteilungen“ mit „Einschalten“ und „Nicht jetzt“,
nicht, wenn ein anderes Fenster offen ist, nicht auf einem Gerät, das es
nicht kann). Auf iPhone und iPad nur in der App vom Home-Bildschirm.

- **Anmelden:** Erlaubnis, dann der öffentliche Schlüssel von der Funktion
  `sachen-push` (GET), dann das Abo beim Push-Dienst, dann
  `sachen_push_melden` mit einer zufälligen Kennung des Geräts, dem Namen
  klein („marielle“), dem Gerät und der Farbe („lila“ – die Mitteilung
  trägt dann das lila Symbol). Ohne Netz sagt Einschalten in einem Satz,
  dass es Netz braucht.
- **Auf dem Gerät** (`boxenstopp.sachen.push.v1`): Kennung, an/aus,
  Schlüssel, die gemeldete Adresse, wann gemeldet, ob etwas nachzuschicken
  ist. Beim Start und bei „online“ schickt die App Offenes nach (etwa ein
  Ausschalten ohne Netz), meldet sich neu an, wenn sich Adresse, Name oder
  Farbe geändert haben oder drei Tage vergangen sind, und meldet sich ab,
  wenn Mitteilungen inzwischen verboten sind.
- **Senden** tut nur die Funktion `sachen-push` (Repo Finanzdienste/Amy,
  dort beschrieben): Was in `sachen_nachricht` für diese Person steht, geht
  an alle ihre Geräte, nie doppelt, und wartet 14 Tage. Eine Nachricht legt
  Tobi über Claude an:
  `insert into sachen_nachricht (an, titel, text) values ('marielle', 'Neu in Sachen', '…');`
  „Probe schicken“ im Fenster schickt eine an dieses Gerät (höchstens fünf
  am Tag).
- **Der Worker** zeigt eine Mitteilung (`push`: Titel, Text, Symbol nach der
  Farbe) und öffnet beim Antippen die App (`notificationclick`).

## Für Tobis Übersicht

Seit Sachen v27 (21.12.2026, Tobi: „Marielle war drin aber hier wirds nicht
angezeigt“ – seine Übersicht „Meine Apps“, Karte Sachen, kannte nur die
Commits, die sein Boxenstopp meldet). `lebenszeichen.js` merkt sich, wann die
App offen ist: beim Start (sobald die Sachen da sind), beim Zurückkommen und
alle zwei Minuten, solange sie vorn ist – je zwei Minuten höchstens eine Zeit.

- **Was hinausgeht:** an `sachen_lebenszeichen` (Supabase, SQL im Repo Apps,
  `tools/apps-uebersicht.sql`) eine zufällige Kennung des Geräts, der Name
  klein wie bei den Mitteilungen („marielle“, „amy“) und die Zeiten. Nie, was
  in den Listen steht. In einer eigenen Liste ist der Name der des Gasts, in
  der gemeinsamen der verbundene (`zugang.name` – `person()` hieße dort immer
  „Amy“, auch wenn Tobi hineinschaut).
- **Ohne Netz:** die Zeiten bleiben auf dem Gerät
  (`boxenstopp.sachen.lebenszeichen.v1`, höchstens 300) und gehen beim
  Ereignis `online`, beim Zurückkommen und beim nächsten Start hinaus. Doppelt
  kommt nichts an: Der Server nimmt je Gerät und zwei Minuten eine Zeile und
  nur Zeiten der letzten 30 Tage; lehnt er ab (400), bleibt nichts liegen.
- **Gesagt** wird es über den Listen („… und in seiner Übersicht, wann die
  Sachen-App offen ist“, `hinweisHTML()` in `js/ansicht-inventar.js`).
- **Nur auf echten Geräten:** auf GitHub Pages ohne `navigator.webdriver`; die
  Tests schalten es mit `__lebenszeichen` ein (`__lebenszeichenTakt` für einen
  kurzen Takt), und `SACHEN_LZ` in `tests/hilfe.mjs` lässt keinen Test an das
  echte Supabase.

### Was in der App passiert – nach „Okay“ (Sachen v29)

Tobi, 25.12.2026, mit einem Bild von „Uhrzeiten von Marielle“: „Kann man
nicht machen dass ich genau sehen kann was sie so macht?“ `tun.js`:

- **Erst fragen:** Einmal von selbst (nach dem Hinweis auf Mitteilungen,
  nie über einem anderen Fenster) „Darf Tobi sehen, was du hier machst?“ mit
  **Okay** und **Lieber nicht**; unten auf der Seite „Was Tobi sieht“ zum
  Ändern. Tobi selbst wird nicht gefragt und schickt nichts. Die Antwort
  steht in `boxenstopp.sachen.tun.v1`.
- **Was hinausgeht** (an `sachen_tun_melden`, dieselbe Kennung wie das
  Lebenszeichen): nach jedem Zeichnen, wenn sich die Ansicht geändert hat –
  alle Listen, eine Liste, eine Sache (mit ihrer Liste), Marke/Tag/Laden;
  vor jeder eigenen Änderung (`app.aendern` umwickelt in `app.js`) – neu,
  geändert (nur die Namen der Felder: „Notiz, Foto“), gelöscht, für Listen
  und Sachen. Eine leere neue Sache zählt erst mit Namen, als „neu“; Tippen
  in dieselbe Sache wird eine Zeile (bis zehn Minuten). Nie der Text einer
  Notiz, nie ein Suchwort.
- **Ohne Netz:** gemerkt (höchstens 300), mit `online`, beim Zurückkommen und
  beim nächsten Start nachgeschickt; jede Zeile hat eine zufällige Nummer,
  der Server nimmt jede nur einmal.
- **„Lieber nicht“** nach einem „Okay“: Was noch nicht geschickt ist, wird
  verworfen, und `sachen_tun_loeschen` löscht beim Server alles von diesem
  Gerät (ohne Netz: sobald wieder Netz da ist).
- **Tests:** `tests/test-sachen-tun.mjs`; `SACHEN_TUN` in `tests/hilfe.mjs`
  lässt keinen Test an das echte Supabase.

## Service Worker

`sw.js`, Bereich `/Boxenstopp/sachen/`, Vorrat `sachen-<VERSION>`. Die
Vorräte heißen „sachen-…“, weil Boxenstopps Worker beim Aktivieren alles mit
„boxenstopp-“ wegräumt, was nicht seins ist; dieser räumt nur alte
„sachen-…“ weg und fasst `boxenstopp-sachen-v1` (die Fotos) nie an.

**Eine Fassung ist immer ganz.** Die `SHELL` (die App, `../js/`, `../css/`,
`../schrift/`) und die eigene Seite (`./`, `./index.html` – egal, was hinter
`#` oder `?` steht) kommen nur aus dem Vorrat, solange sie dort liegen; fehlt
eine doch, aus dem Netz, und dann abgelegt. Erneuert wird im Hintergrund
nichts davon – früher („aus dem Vorrat, parallel erneuern“) stand nach einem
Deploy, solange der alte Worker lief, ein gemischter Stand im Vorrat, etwa
eine neue `../js/bilder.js` neben einer alten `app.js`. Andere Adressen unter
`sachen/`: erst Netz (höchstens 4 s), sonst der Vorrat, als Ersatz immer
`./index.html` dieser App; abgelegt ohne den Teil hinter `#` (darin steht der
Zugang). Die Bildchen (`BILDCHEN`, nicht in `SHELL`, alle aus
`INVENTAR_BILDER` und der Glitzer – `test-sachen.mjs` prüft das) kommen aus dem
Vorrat und werden parallel erneuert. Ein neuer Worker lädt sie beim
Installieren nicht alle 78 neu (seit v25, ebenso Boxenstopps `sw.js` seit
v114): Liegt eins schon im Vorrat, fragt er mit dessen ETag nach
(`If-None-Match`) – „304“ heißt unverändert, dann nimmt er das alte; nur ein
geändertes kommt neu, ohne Netz bleibt das alte. GitHub, Datenbanken und
Supabase gehen am Worker vorbei.

**Updates** kommen nur mit einer neuen `VERSION`: Der Browser schaut bei
Seitenaufrufen nach `sw.js`, die App beim Start (`registration.update()`,
wenn schon der eigene Worker die Seite hielt) und wenn sie nach einer halben
Stunde wieder nach vorn kommt („aktualisieren“). Der neue Worker lädt die ganze `SHELL` frisch in seinen
eigenen Vorrat – fehlt dabei eine Datei, gilt das Update nicht, die alte
Fassung bleibt –, übernimmt gleich (`skipWaiting`, `claim`), räumt die alte
weg, und `app.js` lädt die Seite einmal neu (`controllerchange`, Sperre
`sachen.neugeladen` im sessionStorage).

**Erster Besuch.** Bis dieser Worker da ist, hält Boxenstopps die Seite (sein
Bereich `/Boxenstopp/` schließt `sachen/` ein). Er fasst unter `sachen/`
nichts an – ohne Netz bekommt die Seite nie Boxenstopps `index.html` –, gibt
aber `../js/` aus seinem eigenen Vorrat. Ist der älter als die Sachen-App
(ein Gerät mit Boxenstopp v79: `bilder.js` ohne `bildBasis`), passt der
Modulgraph nicht, und die App bliebe bei „wird geladen“ stehen. Darum steht
in `index.html` vor dem Modul ein kleines Skript: Hält ein fremder Worker die
Seite, meldet es gleich `sw.js` an und lädt einmal neu, sobald der eigene
übernimmt (Sperre `sachen.ersterBesuch` im sessionStorage) – mit dem Link
(`#zugang=…`), wie er kam, falls `app.js` ihn schon aus der Adresse genommen
hatte und das Verbinden noch unterwegs war. Ganz ohne Worker tut es nichts:
Dann kommt alles aus dem Netz und passt.

**`VERSION` in `sachen/sw.js` hochzählen, sobald sich eine Datei aus `SHELL`
ändert – auch eine geteilte unter `../js/` oder `../css/styles.css`** (dann
zählen `sw.js` von Boxenstopp und dieser hoch). `SHELL` nennt jedes Modul, das
`app.js` über seine Importe lädt; bekommt eins davon einen neuen Import,
gehört der auch hinein. Beides prüft `tests/test-sachen.mjs`: Es liest die
Importe aus dem Quelltext und bildet einen Abdruck (SHA-256) über alle
Dateien aus `SHELL` und die Bildchen. Der gemerkte Stand steht in
`tests/daten/sachen-fassung.json` (`{ "version", "abdruck" }`); ändert sich
eine Datei, ohne dass `VERSION` hochzählt, schlägt der Test fehl und nennt
die neuen Werte zum Eintragen. `VERSION` zählt nur hoch (`vN` als Zahl):
Ist sie kleiner als die gemerkte oder gleich groß (`v01` statt `v1`),
schlägt er fehl und schlägt nie vor, die gemerkte zurückzusetzen – eine
Fassung, die die Handys schon haben, bekämen sie nicht noch einmal.

## Test

`tests/test-sachen.mjs` (läuft mit den anderen: `node tests/lauf.mjs sachen`)
spielt die App gegen die nachgebaute GitHub-API durch – unter
`http://127.0.0.1:8099/sachen/index.html`, nur mit erfundenen Daten. Für
„ohne Netz“ startet er einen eigenen Server auf Port 8137 und schaltet ihn
ab (Playwrights Offline-Schalter trifft den Service Worker nicht) – mit
beiden Workern, auch über ein Update von Boxenstopp; dazu ein Deploy,
während der Worker läuft (ohne neue `VERSION` bleibt die alte Fassung ganz,
mit neuer kommt die neue ganz und die Seite lädt einmal neu), der erste
Besuch unter Boxenstopps Worker von v79 (`git archive 382449e`, in einem
flachen Checkout erst geholt) und unter dem heutigen mit einem Link, dessen
Verbinden beim Neuladen noch unterwegs war. Im Browser außerdem: ein Umzug,
der erst beim dritten Versuch klappt, der erste Start ohne Netz,
„Verbinden“ nach einem Gast und Marielle mit ihrer Liste (alles in ihrem
Repo, Lila, ohne Netz). Die Seite öffnet dort
`handy(browser, { adresse: SACHEN_URL })` aus `tests/hilfe.mjs` (wartet auf
`html[data-bereit]`). Den Umzug von Boxenstopps Seite aus – ältere
Fassungen, Fehlschlag, Gast, Sachen nur auf dem Gerät, Knopf und Hinweis in
Amys Bereich – prüft `tests/test-umzug.mjs`.

`tests/test-sachen-blatt.mjs` prüft, was nach Marielles Skizze dazukam
(Sachen v25): Unterlisten, das Blatt, Marke/Tags/Läden/Liste antippen,
Verbrauch (auch ohne Netz), „Passt dazu“ in beide Richtungen, das × je Liste,
Zurück auf dem gekommenen Weg, Löschen mit Unterlisten und Rückgängig, ein
Bild aus der Datenbank ohne Hintergrund, „Hintergrund weg“ mit Rückgängig und
auf unruhigem Grund, Dashboard und Aktivität. `tests/test-sachen-lebenszeichen.mjs`
prüft, was an Tobis Übersicht geht (Marielle „marielle“ mit Kennung und Zeit,
je Takt eine, ohne Netz gemerkt und nachgeschickt, nichts doppelt, dieselbe
Kennung nach dem Neuladen, 400 lässt nichts liegen, der Satz über den Listen,
Amy „amy“, Tobi in der gemeinsamen Liste „tobi“, ohne Schalter nichts).
`tests/test-sachen-push.mjs` prüft
die Mitteilungen (mit dem vollen Chromium, nachgebautem Supabase und
Push-Dienst): Hinweis einmal bei Marielle, Einschalten mit Name, Lila und
Abo, Probe, die Mitteilung aus dem Worker mit lila Symbol, Auffrischen nach
drei Tagen, Aus- und Einschalten ohne Netz, entzogene Erlaubnis, Amy mit
Hinweis wie Marielle (seit Sachen v28), Tobi ohne, iPhone in Safari.
`tests/test-sachen-preis.mjs` prüft den Preis (Sachen v28): Open Prices, die
Websuche nur nach dem Preis, das Feld, „Suchen“ von Hand, ausgeblendet,
ohne Netz, der Nachtrag für ältere Fassungen, Aktivität und Dashboard.
`tests/test-freistellen.mjs`
prüft `../js/freistellen.js` allein (in Node und im Browser, mit erfundenen
Bildern).
