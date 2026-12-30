# Boxenstopp

Meal-Prep-Rezepte für je 8 Boxen und eine gemeinsame Einkaufsliste – als App
fürs Handy, für Tobi und seine Freundin. Wer dazukommt (Marielle), bekommt
eine **eigene Liste** mit eigenen Makros, in ihrer Farbe (siehe „Eigene
Listen für Gäste“).

**Adresse:** <https://finanzdienste.github.io/Boxenstopp/>
(in Chrome öffnen, dann Menü ⋮ → „App installieren“; auf dem iPhone in
Safari: Teilen → „Zum Home-Bildschirm“).

**Sachen** ist eine eigene App mit eigenem Symbol – seit v83 für Amy (in
Rosa), seit v111 auch für Marielle (in Lila, mit ihrer eigenen Liste):
<https://finanzdienste.github.io/Boxenstopp/sachen/> – auf Android in Chrome
öffnen, dann Menü ⋮ → „App installieren“ oder „Zum Startbildschirm
hinzufügen“ (Chrome teilt den Speicher mit Boxenstopp, sie ist gleich
verbunden); auf dem iPhone in Boxenstopp den Knopf im eigenen Bereich tippen
(er öffnet Safari und kopiert den Link), in Safari Teilen → „Zum
Home-Bildschirm“, dann in der App vom Home-Bildschirm „Einfügen“. Siehe
„Amys Bereich“ → **Sachen** und `sachen/README.md`.

Sechs Reiter (welche davon unten stehen und in welcher Reihenfolge, wählt jedes Gerät in den Einstellungen):

| Reiter | Inhalt |
| --- | --- |
| **Rezepte** | 50 Rezepte als Boxen mit Kreppband und ehrlicher Gesamtzeit – auf das **Ziel pro Box** der Liste gerechnet (siehe unten), dazu **neue Rezepte nach Wunsch** im gemeinsamen Katalog („Kürbissuppe“ – die KI schreibt es, jede Liste bekommt es auf ihr Ziel und ihre Boxen gerechnet, siehe unten), daneben die **Speisekammer** (was zu Hause ist – füllt sich beim Einkaufen, leert sich beim Kochen, die KI kocht daraus, siehe unten), **Zwei auf einmal** (zwei Rezepte zusammen kochen – welche gut zusammen gehen, ein gemeinsamer Plan, siehe unten) und die **Speisekarte** (welches Gericht im Restaurant passt) – Suchfeld (Name, Zutat, Gericht), Filter (Hähnchen, Rind, Pute, Reis, Nudeln, Kartoffel & Co., Bulgur & Co., unter 1½ Std., auf der Liste), dazu **Preis** („Bis 2 €“ pro Box, mit der Zahl der Rezepte) und **Sortieren** (Empfohlen, Günstigste, Schnellste) – beides lässt sich mit jedem Filter kombinieren und bleibt auf dem Handy gemerkt. Im Rezept: Nährwerte pro Box gegen das Ziel, Zutaten mit Packungsgrößen und was davon übrig bleibt (siehe unten), **Zubereitung als Mise en place** (siehe unten), **Kochmodus** fürs iPad (ein Schritt groß, Bildschirm bleibt an – mit der **Waage** zählt er mit, siehe unten), „Bildschirm anlassen“, Portionsrechner (Topf leer/voll → Gramm pro Box), Aufbewahren, Tipps, die ganze Nährwertrechnung. **Daumen** hoch, zur Seite oder runter: einer pro Gericht für euch beide, mit Namen, wer zuletzt gedrückt hat; steht auch auf der Box, Filter „Daumen hoch“ |
| **Einkaufsliste** | **Urlaub** (v98, Tobi in Breslau): unten „Urlaub: neue, leere Liste“ legt die Liste und die Speisekammer von zu Hause beiseite (`urlaub` in liste.json, `opUrlaub`) – im Urlaub eine leere Liste und eine leere Speisekammer (andere Küche), oben ein Streifen; „Zurück nach Hause“ fragt einmal und holt beides zurück, was im Urlaub noch offen ist, kommt dazu, Abgehaktes und die Urlaubs-Speisekammer fallen weg. Eine ältere App-Fassung, die den Urlaub nicht kennt, kann ihn nicht verlieren (speicher.js `listeNachtrag`). Den Bereich **Amazon** (v97) gibt es seit v103 nicht mehr (Amy hat kein Prime mehr); alte Zeilen mit Abteilung `amazon` stehen unter Sonstiges. In Einkaufsreihenfolge: **Frisches** → **Tierisches** (erst Fleisch, dann Milchprodukte) → **Trockenes** (auch Konserven und TK) → **Gewürze** → **Extras** (Haushalt wie Backpapier oder Döschen, nur wenn nötig). Gleiche Zutaten aus mehreren Rezepten stehen in einer Zeile und werden addiert (Reis 280 g + 240 g = 520 g), mit Herkunft und Packungshinweis. Abhaken, eigene Einträge, löschen mit Rückgängig, Erledigtes weg, Frühstück für 7 Tage. **Eine Zeile antippen:** **Mehr davon** (Amy will zu den 250 g Sahne fürs Rezept noch 500 g für sich – steht als „Amy dazu 500 g“ in der Zeile, wird addiert und bleibt, wenn das Rezept von der Liste kommt; bei eigenen Einträgen einfach die Menge), in eine andere Abteilung verschieben („Nuggets“ gehört zu Fleisch) oder mit einer anderen Zeile zusammenlegen („leckere Dino nuggies“ ist dasselbe wie „Dino nuggets“), bei eigenen Einträgen **„Gemeint ist …“** („chicki nuggies“ sind Chicken Nuggets) – alles gemerkt, für beide und fürs nächste Mal; zwei Zeilen, die dasselbe sein könnten, schlägt die App über der Liste selbst vor (siehe unten). Im Laden: **„Bei Aldi nicht bekommen“** (bleibt für den nächsten Einkauf), **was es gekostet hat** (dann rechnen die Kosten mit euren Preisen) und ein **Preisalarm**. **„Ich kaufe bei Aldi“** über der Liste: Dann merkt sich das Handy, in welcher Reihenfolge abgehakt wird, und beim nächsten Einkauf dort steht die Liste nach Abteilungen in der Reihenfolge eures Wegs durch den Markt (siehe unten). **Liste kopieren** gibt alles Offene als Text aus, Bereich für Bereich („Frisches:“, „300 g Zwiebeln (≈ 3 Stück)“ …) – zum Einfügen in eine andere Einkaufsliste. Unten **„Bleibt übrig“**: was von den Packungen übrig bleibt und welche Rezepte es aufbrauchen (siehe Was übrig bleibt) |
| **Amys Bereich** | Oben ein Schalter **Rezepte · Notizen · Verträglich · Vorschläge**, darunter der Knopf **„Sachen ist jetzt eine eigene App – öffnen“** (seit v83; in einer eigenen Liste „Marielles Bereich“, in ihrer Farbe: **Rezepte · Notizen · Verträglich**, ohne Vorschläge, mit demselben Knopf – seit v111), rosa und verspielt. **Rezepte:** Amys eigene, mit ihren Tags zum Filtern und Sortieren; **Im Internet suchen** – sag, worauf du Lust hast, Claude findet bis zu drei passende Rezepte und füllt den Editor; **Rezept übernehmen** aus einem Foto, einem Link oder Text; ihre Zutaten kommen auf dieselbe gemeinsame Liste. **Notizen:** Blätter wie bei OneNote – je Thema eins, mit Farbe und Tags, für Ideen, die bleiben; der Essensplan zeigt sie beim Planen als Inspiration. **Verträglich:** was Amy verträgt, nur wenig oder gar nicht – die App sagt es an Rezepten, Zutaten und im Essensplan. **Sachen** (in der eigenen App, siehe oben – Amys seit v83, die eines Gasts seit v111): eigene Listen für Kleidung, Make-up und was sie will – je Sache Foto, Name, Marke, Tags, Notiz und Strichcode, sortieren und suchen; **Scannen** schlägt die Sache nach (Open Beauty Facts & Co., sonst Claude) und legt sie gleich an, mit Bild; „Hab ich das schon?“ per Scan (siehe unten). **Vorschläge:** was Tobi besser machen soll; er hakt ab und antwortet (siehe unten) |
| **Essensplan** | Die nächsten Tage und Wochen: je Tag Mittag und Abend, wer isst mit, dazu **Kochtage** („Chili kochen, 8 Boxen“) mit **Boxen verteilen** auf die Tage danach – und mit einem Tipp **die Woche auf die Einkaufsliste** (siehe unten) |
| **Angebote** | Die Angebote dieser und der nächsten Woche, die Empfehlung, wo es sich lohnt, welche Rezepte davon profitieren, **Preisalarm** (die Glocke am Angebot) und **Preisverlauf** („Tiefstpreis seit 8 Wochen“) (siehe unten) |
| **Haushalt** | Der **Putzplan**: je Raum oder Putztag eine Liste zum Abhaken, an festen Wochentagen (jede, jede 2./3./4. Woche) oder ohne festen Tag, für euch beide oder einen; oben, was heute dran ist („Heute ist Küche dran“), was noch offen ist und was demnächst kommt. Ein Putztag geht im **eigenen Fenster** auf: oben, was man an Material braucht (fehlt etwas: auf die Einkaufsliste), darunter die Aufgaben – einzelne auch nur **jedes 2. Mal** (die Armaturen); Aufgaben und Material selbst dazu, weg, umstellen. Auf Wunsch eine Push-Nachricht morgens, mittags oder abends und alles auch in **Microsoft To Do**. Dazu die **Haushaltssachen**: was ihr so braucht, nach Bereichen, mit Vorschlägen – antippen setzt es auf die Einkaufsliste (siehe unten) |
| **Einstellungen** | Gemeinsame Liste (Einrichten, Link fürs zweite Handy, Aufs iPad, Trennen), **Ziel pro Box**, **Gäste & Überblick** (jemanden mit eigener Liste einladen; das **Dashboard**: wer wann was macht und was bei Amy und den Gästen drinsteht), Push-Nachrichten, Microsoft To Do, KI-Schlüssel, **Waage**, nur auf einem Gerät, das mit Tobis Widget verbunden ist, die **Bildschirmzeit**, hell oder dunkel, breit die Liste rechts daneben oder als Reiter (auf dem iPad von selbst als Reiter), welche Reiter unten stehen und in welcher Reihenfolge, was die App gelernt hat (Tempo, Wege durch die Läden, Preisalarme, Preise vom Bon – mit Vergessen und Löschen), Fassung und „Nach Updates suchen“ (siehe unten) |

Dazu **Push-Nachrichten** aufs Handy und iPad: wenn der andere etwas auf die
Liste setzt, alles eingekauft ist, Amy ein neues Rezept hat, ein
Preisalarm zuschlägt oder im Putzplan etwas dran ist (siehe unten).

Jedes Rezept ergibt 8 Boxen. Ziel pro Box: **443 kcal, 33 g Protein, 39 g KH,
15,4 g Fett**; alle Rezepte liegen bei 434–453 kcal. Kein Fisch, kein
Putenhack (Schwein geht). Ein anderes Ziel trägt man in den Einstellungen ein, dann
rechnen sich alle Rezepte darauf um (siehe „Ziel pro Box“) – und wer für
weniger kocht, stellt dort ein, für wie viele Boxen (siehe „Boxen pro
Rezept“).

### Ziel pro Box

Einstellungen → **Ziel pro Box**: kcal, Protein, KH, Fett – pro Box oder pro
Tag (geteilt durch die Mahlzeiten); ohne kcal rechnet die App 4/4/9. Das Ziel
gilt für die ganze Liste (`profil.ziel` in liste.json: Wer eine Liste teilt,
kocht dieselben Boxen), ohne eigenes gilt das aus `daten/rezepte.json`.

Gerechnet wird, nicht geschätzt (`js/zielrechner.js`, dieselbe Rechnung wie
„Anpassen“): Die Zutaten mit `anpassbar` (Fleisch, Reis, Nudeln, Öl, Käse …)
wandern zwischen min und max, bis jede Box dem Ziel so nah kommt wie möglich;
der Spielraum wächst mit dem Ziel mit (650 kcal brauchen größere Boxen).
Dosen, Eier und Packungen bleiben ganz, volle Packungen bleiben voll, wenn es
die Box kaum vom Ziel wegbringt (1 kg Hähnchen statt 1,03 kg). Danach hat das
Rezept die neuen Mengen überall: Zutaten mit Packungshinweis („3 × 400 g“),
Schritte, Nährwerttabelle, Werte pro Box, Kosten. Was schon auf der Liste
steht und noch nicht gekauft ist, zieht mit; behaltene Rezepte der
Resteverwertung rechnen sich auch darauf. Im Rezept steht, worauf es
gerechnet ist und was sich geändert hat. Kommt ein Rezept mit den Mengen
allein nicht hin (Kokosmilch gibt es nur dosenweise), sagt es das – und
„Mit KI ändern“ tauscht eine Zutat; die Mengen rechnet danach wieder die App.
Gemini rechnet bewusst nicht: Die Mengen kämen jedes Mal etwas anders heraus
und stimmten nicht genau. Die gerechneten Mengen merkt sich das Gerät je
Ziel (`boxenstopp.zielmengen.v1`), der nächste Start ist sofort da.

### Boxen pro Rezept

Einstellungen → **Boxen pro Rezept**: 1 bis 8 – Marielle kocht meist für 1
oder 2. Die Zahl gilt für die ganze Liste (`profil.boxen`; ohne: 8), in einer
eigenen Liste fragt die App einmal oben bei den Rezepten („Für wie viele
Boxen kochst du meistens?“), bei Gästen auch im Willkommen. Ein Tipp auf eine
Zahl speichert sie gleich; die Rezepte auf der Liste ziehen mit.

Gerechnet wird nach dem Ziel (`js/boxen.js`): erst aufs Ziel für 8 Boxen,
dann mal 2/8 – pro Box bleibt fast alles gleich (nur Gemüse, siehe gleich).
Umgerechnet wird überall, wo Mengen stehen:

- **Zutaten:** „125 g“ statt 500 g, der Packungshinweis sagt, was man kauft
  („1 × 500 g“, „kleine Dose“). Dosen und Packungen gibt es in Vierteln („½
  Dose à 400 g (130 g abgetropft)“, ganz wenig: ⅛), Knoblauchzehen, Eier und
  Tortillas bleiben ganz (mindestens 1). Auf der Einkaufsliste steht die
  ganze Dose, darunter „Chili ½ Dose“.
- **Frisches Gemüse und Obst** (Katalog „obst“, ohne Kartoffeln) geht in
  Stück auf, damit kein Viertel Paprika im Kühlschrank liegt: eine ganze statt
  ¾ (aufgerundet, wenn es höchstens ein Drittel mehr ist – auch 1½ → 2), sonst
  ½ statt ⅜ (`rundStueck(x, 'frisch')`). Gramm in der Klammer, Menge zum
  Kaufen, Nährwerttabelle und Kosten folgen dem Stück: „1 Stück (ca. 150 g)“
  statt „¾ Stück (ca. 115 g)“, „1 mittlere (100 g)“ statt „¾ mittlere (75 g)“.
  Pro Box gibt das ein paar kcal mehr (Chili für 2: 448 → 458), höchstens 16.
- **Gewürze und die Mengen in den Schritten:** „2 gehäufte EL Kreuzkümmel“ →
  „1½ gehäufte TL“, unter ⅛ TL „1 Prise“; „3 Zwiebeln“ → „1 Zwiebel“, „2
  Lorbeerblättern“ → „1 Lorbeerblatt“, „1,2 kg“ → „300 g“, „8 Boxen“ → „2
  Boxen“, „durch 8 teilen“ → „durch 2 teilen“, „In 2 × 4 gleich große
  Stücke“ → „In 2 gleich große Stücke“. Was pro Box oder Stück gilt („je ca.
  50 g“, „Je 5 Bällchen in jede Box“, „knapp 19 g pro Box“), Zeiten, Grad,
  Größen („2-cm-Würfel“, „Messbecher (1 l)“) und Schalen bleiben.
- **Geräte:** für die Hälfte oder weniger ein Blech statt zwei (die Schritte
  dazu auch), eine kleine Auflaufform, kein „mind. 5 l“.
- Für **eine Box:** „Im Ganzen in die Box“, „Die Box auf die Waage stellen“.
- **Nährwerttabelle und Kosten** fürs ganze Rezept, die **Zeit:**
  Schnippeln und Portionieren gehen schneller, Garzeiten nicht.
- **Tipps** Satz für Satz: „150 g Basmati“ → „40 g“, „Ersatz: je 1 TL
  Paprika …“ → „je ¼ TL“, „ein Glas Spargel“ → „¼ Glas“. Was pro Box gilt,
  bleibt: ganze Sätze mit „Aufwärmen“ oder „Zu trocken?“ („Beim Aufwärmen 1–2
  EL Wasser dazu“), „pro Portion rund 3,5 g Fett“, „1 TL Sesam pro Box“, „1 TL
  sind nur rund 15 kcal“.

Die Resteverwertung schlägt die Zahl der Liste als Portionen vor. Eigene
Rezepte (Amy, Marielle) haben ihre eigene Portionenzahl und bleiben, wie sie
eingetragen sind.

### Was übrig bleibt

Wer für 2 Boxen kocht, braucht fürs Chili 125 g Rinderhack – im Laden gibt
es 500 g. Im Rezept bei den Zutaten und unten auf der Einkaufsliste steht
deshalb **„Bleibt übrig“** (`js/reste.js`, `js/ansicht-reste.js`):

- Was von den Packungen bleibt und schnell verdirbt – Fleisch, Kühlregal,
  offene Dosen, frisches Gemüse –, ab einem Fünftel der Packung, mit dem Wert
  in Euro: „375 g Rinderhackfleisch von 500 g“, „¾ Dose Mais“, „¾ Bund
  Frühlingszwiebeln“. Die Packung kommt aus dem Hinweis der Zutat („1 ×
  500 g“), sonst aus den Richtpreisen (Skyr 500 g, Staudensellerie 8
  Stangen), sonst ist es ein Stück (eine Dose, ein Bund). Was offen lange hält
  (Zwiebeln, Parmesan, Milch, Currypaste, Tomatenmark …), zählt nicht; Gemüse,
  das man einzeln kauft (Paprika, Zucchini, Tomaten), nur mit dem
  angeschnittenen Stück („¾ Zucchini“). Im Rezept
  gerechnet mit dem, was schon auf der Liste steht; auf der Liste alles
  zusammen, auch was jemand dazu will.
- **Aufbrauchen mit:** bis zu drei Rezepte, eins nach dem anderen gerechnet –
  ein Rezept zählt nur, wenn danach insgesamt weniger übrig bleibt, auch mit
  dem, was es selbst übrig lässt (Bolognese bringt einen Bund Staudensellerie
  mit). Ohne die Rezepte auf der Liste und ohne Daumen runter. Ein Tipp setzt
  es auf die Liste – im Rezept, das noch nicht drauf ist, beide („Beide auf
  die Liste“).
- Beim Fleisch: an der Theke gibt es genau die Menge (im Rezept: „genau
  125 g Rinderhackfleisch“), sonst den Rest gleich roh einfrieren.
- Mit KI-Schlüssel: **„Aus den Resten ein Rezept (KI)“** – die
  Resteverwertung mit „Reste von den Packungen: 375 g Rinderhackfleisch, ¾
  Dose Mais …“, Dazukaufen erlaubt, startet gleich.

Für 8 Boxen bleibt meist nichts – die Rezepte sind auf Packungen gebaut;
wo doch (Frikassee: 300 g Hähnchenbrust), steht es genauso da.

### Zwei auf einmal

Während das Gulasch 90 Minuten schmort, ist man frei – Zeit genug, die
Moussaka vorzubereiten. **Zwei auf einmal** plant zwei Rezepte zusammen
(`js/doppel.js` rechnet, `js/ansicht-doppel.js` zeigt):

- **Im Rezept** (vor der Zubereitung): bis zu drei Rezepte, die gut dazu
  passen – „+ Moussaka · 4 Std. 30 Min. statt 6 Std. 30 Min. · Rindergulasch
  schmort 1 Std. 25 Min. – in der Zeit bereitest du Moussaka vor.“ Gezählt
  wird die Zeit, die man spart (mindestens 10 Minuten), dazu, was das andere
  von den Packungen aufbraucht (bei 2 Boxen oft viel), ein bisschen
  Abwechslung (anderes Protein); nicht, was einen Daumen runter hat. Die
  Kachel **„Zwei auf einmal“** bei den Rezepten zeigt die besten Paare
  überhaupt, jedes Rezept höchstens zweimal.
- **Der Plan:** wie lange beides zusammen dauert statt nacheinander (die
  Zeiten der beiden Rezepte, im eigenen Tempo), **je volle oder je halbe
  Boxen** (je 8 oder je 4 – zusammen so viele wie sonst eins; ab 4 Boxen),
  **beide auf die Einkaufsliste** (mit den
  Mengen des Plans), **Kochmodus für beide**, was gut zu wissen ist (Zwiebeln
  und Knoblauch für beide in einem Rutsch – siehe unten –, Reis zusammen,
  beide bei 200 °C im Ofen, zwei große Töpfe nötig, weniger Reste), die
  Schalen und Geräte und der
  **Ablauf** in Blöcken ab 0:00: wer dran ist, was danach von selbst läuft
  („Rindergulasch schmort jetzt 1 Std. 27 Min. von selbst.“), Pausen, in
  denen beides läuft; aufgeklappt die Schritte. Unten andere Partner.
- **Wie gerechnet wird:** Jeder Schritt ist Arbeit und Warten – „Zugedeckt 25
  Min. köcheln“ sind 2 Min. Arbeit und 23 Min., in denen man frei ist
  (köcheln, schmoren, backen, quellen, marinieren …), „3 Zwiebeln würfeln“ ist
  Arbeit. Ein Koch, also eins nach dem anderen; zuerst, was gleich raus muss
  (Nudeln abgießen, das Blech aus dem Ofen, „sobald der Reis fertig ist“ – nie
  viel später, als das Rezept allein es täte); sonst das Rezept, dessen Weg
  bestimmt, wann alles fertig ist; Schälen für das Gulasch, das noch eine
  Stunde schmort, darf warten; und sonst beim Rezept bleiben, an dem man
  gerade ist. Der Ofen hat eine Temperatur und Platz für zwei Bleche: Wer ihn
  angeheizt hat, hat ihn, bis er fertig ist – teilen nur bei derselben
  Temperatur –, und angeheizt wird erst kurz bevor er gebraucht wird (im
  Rezept steht das Vorheizen vorn, weil das Vorbereiten dauert; zu zweit
  liefe er sonst eine Stunde leer). Vorbereiten, Kochen, Portionieren
  bleiben je Rezept in ihrer Reihenfolge. Probiert werden beide
  Reihenfolgen und ein paar Einstellungen, genommen wird der kürzeste Plan –
  nie länger als nacheinander. Im Schnitt spart ein Paar 30 Minuten, jedes
  zehnte über eine Stunde.
- **Für beide auf einmal:** Was beide Rezepte schneiden – Zwiebeln,
  Knoblauch, Paprika, Kartoffeln … –, wird ein Schritt: „3 Paprika (450 g)
  waschen, entkernen und würfeln → Schale 3“ und darunter „Rindergulasch: 3
  rote Paprika (480 g) in 2-cm-Stücke schneiden → Schale 10“. Einmal Brett,
  Messer und Abfall spart ein Viertel des kürzeren Schritts. Gemacht wird es,
  wo der erste der beiden im Plan steht; der andere wandert dafür nach vorn –
  das geht nur, wenn er für sich steht (eigene Menge, nicht „Die Kartoffeln in
  Scheiben schneiden“, die erst geschält sein müssen, nicht aus einer Schale),
  und nur, wenn der Plan dadurch nicht länger wird. Bei gut vier von fünf
  Paaren ist etwas dabei.
- **Schalen:** Was das erste Rezept schon in den Topf gegeben hat, nimmt das
  zweite wieder (kurz ausspülen) – Gulasch und Moussaka brauchen 8 Schalen
  statt 12. Die Texte des zweiten Rezepts tragen die neuen Nummern.
- **Kochmodus für beide:** alle Schritte in der Reihenfolge des Plans, beim
  Schritt das Rezept (in seiner Farbe, auch die Punkte unten; ein Schritt für
  beide trägt beide Namen und beide Texte und wird in beiden Rezepten
  abgehakt), darunter, was danach von selbst läuft und wie es weitergeht. Abgehakt wird im Rezept
  selbst – derselbe Kochstand, auch auf dem anderen Gerät –, die Timer sind
  die des Rezepts. Ist eins fertig: „Biryani ist fertig – weiter mit
  Rindergulasch.“, sind beide fertig, das Tier. Das Tempo lernt das Handy
  dabei nicht – zwischen zwei Haken lag ja das andere Rezept.

### Zubereitung

Jedes Rezept läuft in drei Abschnitten, jeder mit seiner Zeit:

1. **Vorbereiten** – alles schneiden, abwiegen und abmessen, bevor der Herd
   angeht. Es landet in nummerierten Schalen („→ Schale 2“); oben steht, welche
   Schalen (klein, mittel, groß) und Töpfe bereitstehen sollen. Fleisch kommt
   zuletzt aufs Brett, danach wird abgewaschen.
2. **Kochen** – nur noch „Schale 2 dazu“. Die Schale erscheint im Schritt als
   Schild mit Nummer und Inhalt. Was in einer langen Wartezeit nebenbei geht
   (Reis, Kartoffeln schälen, während das Gulasch schmort), steht eingerückt
   als „währenddessen“ darunter.
3. **Portionieren** – wiegen, durch 8, Boxen füllen, Döschen kalt stellen.

Ein Schritt ist eine Handlung und eine Zeile zum Abhaken, die Minuten
stehen klein dahinter. Der nächste offene Schritt ist markiert. **Timer gibt
es nur, wo man einen braucht** (`timerPlan` in `js/zeiten.js`): wenn danach
etwas eine feste Zeit läuft und man am Ende etwas tun muss – köcheln, backen,
braten, garen, marinieren, ruhen lassen. Dann steht rechts ein kleiner Knopf
mit der Uhr („15 Min.“), bei „8–10 Min.“ mit der kürzeren Zeit. Kein Timer
fürs Schneiden und Abwiegen, für Ofen vorheizen und Wasser aufsetzen (das
merkt man selbst), für weniger als 3 Minuten und für Verweise auf einen
anderen Timer („sobald die 10–12 Min. um sind“) – im Schnitt 5 Timer je
Rezept statt einem an jedem der 28 Schritte. Zwei Zeiten hintereinander
werden zwei Stufen: „12 Min. garen und 10 Min. ruhen lassen“ meldet sich
nach 12 Min. mit „Jetzt: 10 Min. ruhen lassen“ und läuft weiter, genauso
„35 Min. backen, nach 20 Min. wenden“ und „je Seite 5 Min.“. Mehrere Timer
laufen nebeneinander oben unter der Kopfzeile mit (antippen springt zum
Schritt), überleben ein Neuladen und melden sich mit Ton, Vibration und
Benachrichtigung (`js/timer.js`, über den Service Worker – auf Android geht
es nur so; antippen springt zum Schritt) – auf jedem Gerät der Person, die
kocht (siehe Kochstand).

**Die Zeiten lernen euer Tempo** (`js/tempo.js`, je Person – jeder kocht
in seinem Tempo, auf iPad und iPhone dasselbe): Die Zeit zwischen zwei Haken ist, was ein
Schritt gedauert hat. Gemessen wird nur, wo man selbst arbeitet; feste
Garzeiten („15 Min. köcheln“) bleiben, wie sie sind, und unsaubere Messungen
fallen weg (nach einer Wartezeit, „währenddessen“, über 45 Min., weniger als
ein Drittel oder mehr als das Vierfache der Standardzeit). Was in 20 Sekunden
zusammen abgehakt wird, zählt zusammen. Daraus: je Schritt die eigene Zeit
(die ersten Male mit der Standardzeit gemischt), je Abschnitt ein Faktor
(gewichteter Median; „Vorbereiten 1,5×“), der für alle Rezepte gilt – und
war man einmal ganz durch, die ganze Zeit des Rezepts (Median der letzten
drei Male). Auf der Karte ist die Zeit dann farbig, im Rezept steht „dein
Tempo“, die Minuten der Schritte und „Unter 1½ Std.“ rechnen damit. „Tempo
vergessen“ (mit Rückgängig) setzt alles zurück. Unter den
Daumen stehen **Notizen** zum Rezept („nächstes Mal weniger Chili“), für
beide, in `liste.json` unter `notizen`. Die Zeiten sind für ein
ruhiges Tempo zu Hause gerechnet, mit Waschen, Schälen und Abfall wegräumen
(Normen in `NORM`, werkzeug/rezepte.py), und `js/zeiten.js` rechnet daraus
Abschnitte und Gesamtzeit: Wartezeiten (`ruhe`, etwa Marinieren) laufen im
Hintergrund weiter, „währenddessen“ kostet keine zusätzliche Zeit.

### Im Rezept

Oben neben „Alle Rezepte“ springt **Zum Rezept** direkt zur Zubereitung (und
klappt sie auf, falls sie zu war). Jeder Bereich – Notizen, Zutaten,
Zubereitung, Portionieren, Aufbewahren, Tipps – klappt mit einem Tipp auf die
Überschrift zu und wieder auf; was zu ist, bleibt auf diesem Handy zu, auch
im nächsten Rezept (localStorage). **Anpinnen** (bei „Heute gekocht“) markiert
ein Rezept als „läuft gerade“: Es steht dann bei euch beiden ganz oben bei den
Rezepten, mit Foto und dem Fortschritt beim Kochen („5 von 26 Schritten“ – die
eigenen Haken), auf seiner Karte steht „Läuft gerade“. Höchstens vier,
für beide in `liste.json` unter `gepinnt`. Ist es zubereitet – „Heute gekocht“
oder der letzte Schritt abgehakt –, läuft es nicht mehr: Die App nimmt es aus
„Läuft gerade“ und bietet „Wieder anpinnen“ an. Ebenso, sobald klar ist, dass
es gekocht wird: **drei Schritte nach dem Anpinnen abgehakt** („Wird
gekocht“ – gezählt auf dem Gerät, das abhakt; Haken von früher zählen nicht,
die bleiben ja stehen, bis man sie zurücksetzt; nach „Wieder anpinnen“ bleibt
es, egal wie viel noch abgehakt wird). Und wer gar nichts abhakt: **Seit über
einer Woche angepinnt** und nichts mehr offen dafür – nichts davon auf der
Einkaufsliste, nichts ab heute im Essensplan –, dann ist es wohl längst
gekocht; das prüft die App nach dem Abgleich, mit „Wieder anpinnen“
(`js/anpinnen.js`).

### Kochmodus

Im Rezept neben „Bildschirm anlassen“ (und in Amys Rezepten über den
Schritten): **Kochmodus** zeigt einen Schritt nach dem anderen, groß genug
fürs iPad neben dem Herd (`js/kochmodus.js`). „Erledigt ✓“ hakt ab und
springt zum nächsten offenen Schritt, „‹ Zurück“ und „Weiter ›“ blättern,
Wischen geht auch (nach links weiter, nach rechts zurück), mit Tastatur
Pfeile, Leertaste und Esc. Unten die Punkte aller Schritte (antippen springt
hin), bei einem Schritt mit Zeit ein großer Timer-Knopf; laufende Timer
stehen oben. Der Bildschirm bleibt an, solange der Kochmodus offen ist (Wake
Lock – auf iPhone und iPad ab iOS/iPadOS 18.4 auch in der App vom
Home-Bildschirm; geht es nicht, steht das oben). Die Haken sind dieselben wie
im Rezept, Tempo und Belohnung laufen mit; der letzte Haken schließt ihn.
Für zwei Rezepte auf einmal gibt es ihn auch – siehe Zwei auf einmal.

### Waage

Eine Küchenwaage ohne Display (`werkzeug/waage`: ein ESP32 mit Wägezelle),
die ihre Gramm an Supabase Realtime schickt; die App hört dort zu
(`js/waage.js`) – direkt ins Heimnetz darf eine HTTPS-Seite auf dem iPad
nicht. Einrichten unter Einstellungen → **Waage** (Supabase-Adresse,
anon-Schlüssel, Kanal) – gilt für alle Geräte der Liste (`profil.waage` in
`liste.json`), mit „Verbindung testen“. Was gewogen wird und wann es passt,
entscheidet `js/wiegen.js` (ohne DOM):

- **Vorbereiten:** Schritte mit einer Menge in Gramm und einem Ziel („→
  Schale 3“, „abwiegen“) – aus dem Platzhalter (`{tomatenmark}` → 70 g)
  oder aus dem Text („3 Paprika (450 g)“). Im Kochmodus steht unter dem
  Schritt die Zutat mit Bildchen, Ist und Ziel groß, ein Balken, „Tara“ und
  „Nehmen wir so“. Was beim Anfang des Schritts auf der Waage steht (die
  Schale), ist der Nullpunkt; eine Schale, die erst danach draufkommt,
  erkennt die App, wenn sie weit über dem Ziel liegt, sonst fragt sie
  („Schale draufgestellt? Dann Tara“). Steht die Menge 1,5 Sekunden im Ziel,
  piept es und der Schritt hakt sich ab (Tempo und Lob wie immer). Genau
  heißt ± 2 % (mindestens ± 4 g); beim Schälen und Entkernen bleibt weniger
  übrig, dann gilt „ca.“ (70–112 %). Zu viel: „+12 g zu viel“, etwas raus
  oder „Nehmen wir so“ – die echten Gramm werden übernommen. Gewürze (EL,
  TL), Dosen, Milliliter, Knoblauchzehen und Schritte mit zwei Mengen werden
  nicht gewogen.
- **Eure Töpfe** (v104, Tobi: „damit man die Töpfe vorher nicht jedes Mal
  neu wiegen muss“): Steht im Rechner ein Leergewicht, das keinem Topf
  gehört, kommt „Als Topf merken“ mit Namen. Danach steht der Topf unter
  „Eure Töpfe“ zum Antippen statt Wiegen (× vergisst ihn, mit Rückgängig);
  wiegt die Waage leer, erkennt die App ihn am Gewicht (± 1,5 %, mindestens
  ± 15 g). In liste.json unter `toepfe`, also auf allen Handys der Liste
  (js/toepfe.js, tests/test-toepfe.mjs). Ebenso `topfZuletzt`: das letzte
  Leergewicht und das letzte „Mit Essen“ (mit Rezept), egal auf welchem
  Handy gewogen – so kennt jedes Handy es, und Claude kann es in liste.json
  nachlesen. Ein Leergewicht, das vor v104 nur auf einem Handy lag, kommt
  beim nächsten Öffnen eines Rezepts dort in die Liste.
  Seit v117 (Tobi: „Amy hat Gewichte eingetragen aber ich kann sie nicht
  sehen“): Ist das Rezept offen, während auf einem anderen Handy gewogen
  wird, rücken Leergewicht und „Mit Essen“ im Rechner nach – nie in ein Feld,
  in dem gerade jemand tippt. Getipptes geht nach 1,5 Sekunden Pause in die
  Liste, beim Verlassen des Feldes und wenn die App in den Hintergrund geht
  sofort (vorher erst beim Verlassen des Feldes); ohne Netz vorgemerkt. Ein
  „Mit Essen“, das bis v116 nur auf einem Handy blieb, zieht beim nächsten
  Start in die Liste, wenn dort noch keins steht.
- **Portionieren:** „Topf leer wiegen“ und „mit dem Essen wiegen“ zeigen
  das Gewicht mit **Übernehmen** – es landet im Rechner. „8 Boxen
  nacheinander auf die Waage“ zählt dann Box für Box bis zur Menge aus dem
  Rechner: mit dem Topf auf der Waage (es zählt herunter, die letzte Box
  bekommt den Rest, bis der Topf leer ist) oder mit der Box auf der Waage
  (zählt hoch, Box runter → die nächste). Unter dem Rechner im Rezept: was
  die Waage gerade zeigt („Als Gefäß leer“), und **Gewogen** – die echten
  Gramm je Zutat, daraus die Nährwerte pro Box, und je Box ihr Anteil.
  Seit v105 in liste.json unter `gewogen` (js/gewogen.js), also auf allen
  Handys der Liste, mit wer gewogen hat (Tobi: „dass meine Nährstoffziele
  trotzdem eingehalten werden“, wenn Amy kocht); was vorher nur in
  `boxenstopp.gewogen.v1` eines Handys lag, zieht beim Öffnen des Rezepts um.
- **⚖ genau** (v105): An den Zutaten, die mindestens 15 % der Kalorien,
  des Eiweißes, der Kohlenhydrate oder des Fetts bringen (meist 3–5:
  Fleisch, Reis/Nudeln, Sahne, Butter, Käse – nie Gewürze oder Knoblauch),
  steht „⚖ genau“: die abwiegen, der Rest geht nach Gefühl, auch Ersatz wie
  Knoblauchgranulat (`genauZutaten`, tests/test-genau.mjs).
- **Stattdessen genommen** (v106, Amy macht vieles ungefähr): An jeder
  Zutat ⇄ – eintragen, was stattdessen drin ist („400 g Skyr“), dann
  **Diesmal** (nur dieses Rezept), **Immer so** (in jedem Rezept, z. B.
  Knoblauchgranulat – mit Umrechnung „1 Zehe ≈ ¼ TL, hier 1 TL“) oder
  **Weggelassen**. Oben bei den Zutaten stehen dann die Nährwerte pro Box
  damit und, wenn es sich lohnt, ein Tipp zum Ausgleichen (Eiweiß > 3 g
  unter dem Ziel: so viel Skyr oder Magerquark dazu; > 40 kcal drüber:
  weniger Öl/Butter/Sahne oder Reis/Nudeln). Ersatz ohne bekannte
  Nährwerte rechnet wie das Original und steht dabei. In liste.json unter
  `ersatz` und `immer`, für alle Handys (js/ersatz.js, tests/test-ersatz.mjs).
- **Der Hinweis für Amy** (v107, Tobi: „Kannst ihr die Features ja in nem
  Pop-up erklären“): Öffnet Amy in der gemeinsamen Liste ein Rezept, kommt
  einmal je Gerät ein Fenster, das ⚖ genau, ⇄ und das geteilte Gewogene
  erklärt – mit dem Knopf „Knoblauch: immer Granulat“ (js/ansicht-kochhinweis.js,
  `boxenstopp.kochhinweis.v1`).
- **Nachrichten als Pop-up** (v110, Tobi: „Ne machs doch als Pop up bei
  ihr“): In liste.json unter `nachrichten` steht, was jemand einer Person
  sagen will – an wen, Titel, Text (Absätze, „- “ für Punkte, `**fett**`) und
  wohin der Knopf führt (etwa „Zu ‚Verträglich‘“). Nach dem Abgleich kommt sie
  bei dieser Person einmal als Fenster; „Verstanden“ oder der Knopf markiert
  sie gelesen (für alle Geräte, ohne Netz nachgeschickt), × schließt nur bis
  zum nächsten Start. Der Text steht nur in der privaten Liste, nie im Code –
  so geht auch etwas zu Amys Verträglichkeiten (js/nachrichten.js,
  js/ansicht-nachricht.js, tests/test-nachricht.mjs). Eine App-Oberfläche zum
  Schreiben gibt es nicht; Claude trägt sie mit `opNachricht` ein.
- Ohne Waage oder mit Waage aus (40 Sekunden kein Wert): ein kleiner
  Hinweis, der Schritt ist wie immer von Hand abhakbar. Die App hört nur zu,
  solange ein Rezept offen ist.

Teile, Verdrahtung, Flashen und Kalibrieren stehen in
[werkzeug/waage/README.md](werkzeug/waage/README.md).

### Kochstand pro Person

Haken, Tempo und laufende Timer gehören der Person, nicht dem Gerät
(`js/kochstand.js`): Amy fängt auf dem iPad an und kocht auf dem iPhone
weiter – dort sind dieselben Schritte abgehakt und der Timer läuft mit. Jedes
Gerät arbeitet mit seiner Kopie im localStorage und schickt Änderungen
gebündelt (nach 1,5 s, ohne eigene Push-Nachricht) nach `liste.json` unter
`kochen.<name>`; die neueste Fassung gewinnt, das andere Gerät übernimmt sie
beim nächsten Abgleich. Tobi und Amy haben je ihren eigenen Stand. Ohne
gemeinsame Liste bleibt alles auf dem Gerät.

### Der Weg durch den Laden

Öffentliche Marktpläne gibt es nicht – also lernt die Liste den Weg selbst
(`js/weg.js`). Über der Liste wählt man, wo man einkauft (dieselbe Wahl wie
bei den Angeboten). Jeder Haken in dem Laden wird mit der Uhrzeit gemerkt;
der Einkauf ist vorbei, wenn alles im Wagen ist, ein anderer Laden gewählt
wird oder 45 Minuten kein Haken mehr kam. Ab drei Haken bekommt jede Zutat
ihre Stelle auf dem Weg (0 am Anfang, 1 am Ende), höchstens die letzten
fünf je Zutat, in `liste.json` unter `wege` – für beide Handys, „unser
Aldi“. Beim nächsten Einkauf dort steht die Liste nach Abteilungen (Obst &
Gemüse, Fleisch, Kühlregal, Konserven …) in der Reihenfolge des Wegs, darin
nach den Zutaten; was noch nie gekauft wurde, steht bei seiner Abteilung,
und eine Abteilung ohne Messung da, wo sie üblicherweise steht. Jede
Messung zählt, die übliche Reihenfolge wie eine – nach zwei, drei Einkäufen
passt es. „Reihenfolge vergessen“ (mit Rückgängig, über der Liste oder je Laden in den Einstellungen) fängt neu an. Eigene
Einträge erkennt der Weg am Namen („Bananen“).

### Abteilung, Zusammenlegen, im Laden

Eine Zeile antippen klappt sie auf:

- **Gemeint ist …** (eigene Einträge): Amy tippt „chicki nuggies“ und meint
  Chicken Nuggets. Einmal hier gesagt (mit Vorschlägen aus dem Katalog), heißt
  die Zeile so, ihr Wort steht klein dabei („Chicken Nuggets „chicki
  nuggies““), und die App merkt es sich für beide (`gemeint` in `liste.json`,
  Schlüssel `n:chicki-nuggies`): Tippt jemand es wieder, kommt gleich „Chicken
  Nuggets“ auf die Liste – oder es heißt „steht schon drauf“. Mit dem
  gemeinten Namen gehen Abteilung, Angebote und Zusammenlegen; auch in Amys
  Rezepten zählt eine Zutat „chicki nuggies“ dann als Chicken Nuggets.
  „Vergessen“ (in der aufgeklappten Zeile) nimmt es zurück.

- **Mehr davon:** was jemand zusätzlich zu den Rezepten will – Amy braucht
  250 g Sahne für Tobis Rezept und will 500 g für sich. Das ist ein eigenes
  Teil der Zeile je Person (`x-amy`; ohne Namen `x-ich`), in der Einheit der
  Zeile (kg und l werden zu g und ml, damit es sich addiert): „Schlagsahne
  750 g“, darunter „Butter Chicken 250 g · Amy dazu 500 g“. Ist das fürs
  Rezept schon abgehakt, ist die Zeile wieder offen, mit dem, was noch fehlt.
  Ändern, „Weg“ (mit Rückgängig) oder 0 nimmt es raus; kommt das Rezept von
  der Liste, bleibt das Extra stehen – es ist kein Rezept, also zählt es auch
  nicht als „auf der Liste“. Bei einem eigenen Eintrag („Bananen“) heißt das
  Feld „Menge“ und steht dann neben dem Eintrag (6 Stk).
- **Bei Aldi nicht bekommen** (der Laden, der über der Liste gewählt ist):
  Die Zeile bleibt offen und steht bei Aldi unten unter „Bei Aldi nicht
  bekommen – bleibt für den nächsten Einkauf“; der Einkauf zählt trotzdem als
  fertig, wenn alles andere im Wagen ist. In jedem anderen Laden steht sie
  wieder an ihrem Platz, mit „bei Aldi nicht bekommen“. Abhaken, Löschen oder
  „Markierung weg“ nimmt sie weg (`fehlt` in `liste.json`).
- **Was hat's gekostet?** Preis vom Bon und Menge (vorbelegt mit der Menge
  von der Liste): Ab dann rechnen die Kosten – Liste, Rezepte, Ersparnis –
  mit eurem Preis statt mit dem Richtpreis, aus den letzten fünf Bons je
  Zutat der Median je Gramm (Stückware über das Stückgewicht; `bons` in
  `liste.json`, `preiseMitBons` in `js/kosten.js`). „Letzten löschen“ nimmt
  einen falschen wieder raus.
- **Preisalarm:** ein Wunschpreis je kg, l oder Stück. Darunter der Verlauf
  der letzten Wochen („KW 40 8,99 · KW 42 9,49 €/kg“) und, wenn gerade ein
  Angebot darunter liegt, „Gerade: 8,65 €/kg bei Aldi“. Siehe Angebote.

- **Gehört zu:** die zehn Abteilungen (Obst & Gemüse, Fleisch, Kühlregal,
  Nudeln/Reis, Konserven, Öl/Saucen/Vorrat, Tiefkühl, Gewürze, Haushalt,
  Sonstiges). Die Wahl steht in `liste.json` unter `abteilungen`, je
  Schlüssel und je Name (`n:kackbuerste`) – sie gilt vor dem Katalog und dem
  Geratenen, für beide Handys, für neu eingetippte Einträge mit dem Namen und
  für Amys Rezepte. Was die App gar nicht zuordnen kann, steht bei
  „Sonstiges – antippen zum Einsortieren“. Beim Eintippen rät sie außerdem
  mehr als früher (Bürsten und Reiniger → Haushalt, Nuggets und Frikadellen
  → Fleisch, Croutons → Trockenes, Dressing → Vorrat).
- **Ist dasselbe wie:** eine andere Zeile wählen, die ähnlichsten zuerst.
  Zusammengelegt wird in die Zeile, die mehr weiß (Katalog vor
  Resteverwertung vor Amys Zutaten vor eigenen Einträgen), mit allen Teilen;
  der alte Schlüssel und Name zeigen danach unter `gleich` auf sie
  (`"amyz-leckere-dino-nuggies": "amyz-dino-nuggets"`). Was später unter dem
  alten Schlüssel kommt – das Rezept wieder auf der Liste –, landet gleich in
  dieser Zeile; Amys Editor zeigt „leckere Dino nuggies = Dino nuggets“.
  Rückgängig nimmt beides zurück.
- **Vorschläge** (`js/gleich.js`): Die App vergleicht die Namen Wort für
  Wort, ohne Füllwörter („lecker“, „groß“, „Bio“), mit Einzahl und Mehrzahl,
  Koseformen und kleinen Tippfehlern („Nuggies“ – „Nuggets“, „Mozarella“ –
  „Mozzarella“), aber Milch bleibt kein Milchreis. Über der Liste fragt sie
  „Dasselbe?“ mit **Zusammenlegen** oder **Nein, verschieden** – das Nein
  steht unter `ungleich` und kommt nicht wieder. Zwei Zutaten aus dem Katalog
  schlägt sie nie vor (Paprika und Paprikapulver sind mit Absicht zwei).

### Kosten

Jedes Rezept zeigt, was es ungefähr kostet – auf der Karte pro Box, im
Rezept gesamt und pro Box, auf der Einkaufsliste die Summe aller Einträge.
Grundlage sind **Richtpreise** je Katalogzutat (`werkzeug/preise.py`:
Discounter-Niveau, Stand im Kopf der Datei; Fleisch an Aldi-Preisen
geeicht), gerechnet auf die **verwendete Menge**, nicht auf ganze Packungen,
Gewürze pauschal nach Gramm. `werkzeug/rezepte.py` schreibt sie je Rezept
(`kosten`) und je Zutat (`eur`) nach `daten/rezepte.json`, dazu `preise`
(Euro je Gramm je Schlüssel) für die Liste und für Rezepte aus der
Resteverwertung (`js/kosten.js`; Zutaten ohne Richtpreis → „mindestens“).
Wer beim Einkaufen eintippt, was es gekostet hat, ersetzt den Richtpreis
dieser Zutat durch den eigenen (siehe oben) – auch als Maßstab dafür, ob ein
Angebot günstig ist.

### Amys Bereich

Der Reiter „Amys Bereich“ (am Rechner über die Kachel bei den Rezepten,
direkt mit `#amy` in der Adresse) hat oben einen Schalter: **Rezepte ·
Notizen · Verträglich · Vorschläge** (mit Zahlen; was zuletzt offen war,
merkt sich das Gerät). In der eigenen Liste eines Gasts („Marielles
Bereich“) heißt er **Rezepte · Notizen · Verträglich** – ohne Vorschläge;
die Sachen hat der Gast seit v111 wie Amy in der Sachen-App (bis v110 hieß
der Schalter dort **Rezepte · Notizen · Verträglich · Sachen**).

**Sachen als eigene App** (v83): Amy wollte ihre Sachen als eigene App
haben, nicht als Teil von Boxenstopp. **Vorher** (bis v82) standen sie im
Schalter als Teil **Sachen** (`Rezepte · Notizen · Verträglich · Sachen ·
Vorschläge`) und in `liste.json` unter `inventar`. **Jetzt** liegen sie in
einer eigenen App unter `sachen/`
(<https://finanzdienste.github.io/Boxenstopp/sachen/>, eigenes Manifest mit
der Kennung `/Boxenstopp/sachen/`, eigenes Symbol, eigener Service Worker,
siehe `sachen/README.md`) und in einer eigenen Datei `sachen.json` im
Daten-Repo (siehe „Der Umzug der Sachen“ und „`liste.json`“). In der
gemeinsamen Liste – und ohne Liste – hat der Schalter keinen Teil „Sachen“
mehr; ein gemerkter Teil „Sachen“ öffnet die Rezepte
(`js/ansicht-amy.js`). Was die Sachen können, ist dasselbe geblieben – der
Teil **Sachen** unten beschreibt es; der Code dafür ist derselbe
(`js/ansicht-inventar.js` und Co. laufen in beiden Apps).

**Auch für Marielle** (v111): Tobi: „ich will auch ne Sachen und Listen app
für marielle. Kann man ja 1:1 wie bei amy machen“. **Vorher** (v83–v110)
blieben die Sachen eines Gasts als Teil **Sachen** in seinem Bereich in
Boxenstopp und in seiner `liste.json`. **Jetzt** ist es dieselbe App unter
`sachen/`, die sich nach dem Zugang richtet: Mit dem Zugang eines Gasts
(`daten` = sein Repo) liest und schreibt sie `sachen.json` in **seinem** Repo
(`sachenOrt()` in `js/sachen.js`), nimmt den KI-Schlüssel aus seinem
`ki.json`, heißt „Marielles Sachen“ („für Marielle ♡“, Status „Gespeichert“
statt „Geteilt“) und trägt die Farbe seiner Liste – in Lila mit eigenem
Symbol und Manifest (`sachen/manifest-lila.webmanifest`, `sachen/icon-lila*`;
dieselbe Kennung `/Boxenstopp/sachen/` – es ist eine App, die auf jedem Handy
eine Liste kennt). Seine Sachen ziehen aus seiner `liste.json` dorthin um wie
Amys (siehe Der Umzug der Sachen); in seinem Bereich in Boxenstopp steht wie
bei Amy nur noch der Knopf, und er bekommt einmal den Hinweis.
Boxenstopp-Daten berührt das nicht: Kein Gerät eines Gasts schreibt dort
etwas, und Tobis Dashboard liest seine Sachen aus seiner `sachen.json`.

- **Der Knopf** (`js/ansicht-sachen-app.js`): unter dem Schalter
  „Sachen ist jetzt eine eigene App – öffnen“ (`data-act="sachen-app"`) mit
  dem Tipp für den Home-Bildschirm darunter – auf Android „Im Browser:
  Menü ⋮ → „App installieren“ (oder „Zum Startbildschirm hinzufügen“) – dann
  hat Sachen ein eigenes Symbol. Kommt ein kleines Fenster: dort ⋮ → „In
  Chrome öffnen“.“, auf iPhone und iPad „In Safari: Teilen → „Zum
  Home-Bildschirm“, die App dort öffnen und „Einfügen“ tippen – der Link ist
  schon kopiert.“ Auf Android teilen sich Boxenstopp und die Sachen-App den
  Speicher (gleicher Ursprung): Der Knopf öffnet `…/sachen/` ohne `#`, die
  App nimmt Zugang und KI-Schlüssel von hier. Auf iPhone und iPad hat eine
  App vom Home-Bildschirm ihren eigenen Speicher – dort öffnet der Knopf
  `…/sachen/#zugang=…&fuer=Amy&ki=…` (wie der Link fürs zweite Gerät; beim
  Gast mit `daten=` und `farbe=` seiner Liste) und legt denselben Link in die
  Zwischenablage.
- **Der Hinweis** (`#sachen-hinweis-dlg`, in Rosa): einmal je Gerät für
  Amy (der Name beginnt mit „Amy“) in eurer gemeinsamen Liste und seit v111
  für einen Gast in seiner eigenen Liste – „Sachen ist
  jetzt eine eigene App“, mit „Sachen öffnen“ und „Später“. Er kommt erst,
  wenn die Liste abgeglichen ist, kein anderes Fenster offen ist (etwa der
  Hinweis aufs Dashboard – dann ein paar Sekunden danach) und in
  `liste.json` nichts mehr umziehen muss („Alles kam mit“ soll stimmen).
  Gemerkt wird er beim Zeigen (`boxenstopp.sachen.hinweis.v1`). Tobi
  bekommt ihn nie (bis v110 auch kein Gast – dort gab es weder Knopf noch
  Hinweis).

Die Teile:

- **Notizen** (`js/notizbuch.js`, `js/ansicht-notizen.js`): Blätter wie bei
  OneNote – je Thema eins, mit Titel, Farbe (sechs, neue wechseln sich ab),
  Tags (wie bei ihren Rezepten, mit Vorschlägen; darüber filtert die Liste
  der Blätter) und freiem Text auf liniertem Papier. Gespeichert wird beim
  Tippen, ohne Knopf – nach einem Augenblick Ruhe und sofort, wenn die App in
  den Hintergrund geht –, als ganzes Blatt; solange ein Blatt offen ist, baut
  die App es nicht neu (der Cursor bleibt). Ein leeres Blatt verschwindet
  wieder, Löschen mit Rückgängig. Schmal entweder die Blätter oder das offene,
  breit (iPad) beide nebeneinander. In der gemeinsamen Liste unter
  `notizbuch` (nicht `notizen`: das sind die zu den Rezepten) – Tobi sieht sie
  auch, so gewollt; im Commit steht nur „Notizen“, nie ein Titel. Gedacht für
  Ideen, die bleiben: Ihre Zeilen tauchen im Essensplan beim Eintragen als
  „Aus deinen Notizen“ auf.
- **Verträglich** (`js/vertraeglich.js`, `js/ansicht-vertraeglich.js`): Was
  Amy verträgt – je Zutat „geht“, „nur wenig“ oder „geht nicht“, mit Notiz
  („gekocht geht“), Vorschläge aus dem Katalog. Sie trägt es selbst ein; es
  liegt nur in der privaten Liste (`vertraeglich`), nie im Code. Die App
  vergleicht nach Namen: „Zwiebel“ trifft auch Frühlingszwiebeln (ab vier
  Buchstaben auch mitten im Wort, kürzere nur ganz: „Ei“ trifft Eier, nicht
  Eisbergsalat); treffen mehrere, gilt der genaueste („laktosefreie Milch:
  geht“ vor „Milch: geht nicht“). Und sagt es überall: an der Rezeptkarte
  („✗ nicht für Amy“, für Amy selbst „für dich“), im Rezept oben (was nicht
  geht und warum) und als ✗/~ an der Zutat, in Amys eigenen Rezepten, im
  Essensplan bei allem, was sie mitisst, und als Filter „Passt für Amy“ (bei
  ihr „Passt für mich“) – der erscheint erst, wenn sie etwas eingetragen hat.
  Trifft ein Eintrag keine Zutat, die die App kennt („Knobi“), steht dabei
  „Steht so in keinem Rezept – die App warnt hier nirgends“, bei bekannten
  Kurzwörtern mit Vorschlag („Gemeint ist „Knoblauch“?“).
- **Vorschläge** (`js/wuensche.js`, `js/ansicht-wuensche.js`, nur in der
  gemeinsamen Liste): Amy schreibt, was Tobi besser machen soll; er sieht es
  in seiner App, hakt ab, was erledigt ist, und antwortet kurz. Offen oben,
  „Erledigt (3)“ zum Aufklappen, „Alle offenen kopieren“ als Text zum
  Weitergeben. Push: „Vorschlag von Amy“ an Tobi, Antwort und „erledigt“
  an Amy (Art „Amys Bereich“).
- **Sachen** (`js/inventar.js` rechnet, `js/ansicht-inventar.js` zeichnet,
  `js/inventar-ki.js` fragt die KI, `js/inventar-netz.js` schlägt nach): bei
  Amy seit v83 die eigene **Sachen-App** (`sachen/`, Daten in `sachen.json`,
  siehe oben) – seit v111 auch für einen Gast (Marielle), mit `sachen.json`
  in seinem Repo; bis v110 war es dort ein Teil in seinem Bereich. Die App
  kann: eigene Listen für alles, was sie hat –
  Kleidung, Schuhe, Make-up, Pflege, Schmuck, Taschen, Bücher oder was sie
  sich selbst anlegt, je mit Name und Bildchen (78 zur Wahl, seit v114 –
  vorher 16), auch **Unterlisten** darin (v114, siehe „Nach Marielles
  Skizze“ unten). Zum Anfangen
  stehen Vorschläge da, ein Tipp legt die Liste an. Je Sache: **Foto**, Name,
  Marke, Liste, Tags (wie bei ihren Rezepten), **Notiz** (Größe, wozu es
  passt, was es gekostet hat …), die **Nummer unter dem Strichcode** und
  eine **Bewertung** mit 1 bis 10 Sternen (v92, Marielle: „bewerten können“ –
  `wertung` in der Sache, 0 heißt nicht bewertet; derselbe Stern noch mal
  nimmt sie weg; auf der Karte „★ 8/10“, im Dashboard auch); gespeichert wird
  beim Tippen, eine leere neue Sache verschwindet wieder.
  In der Liste: **Sortieren** (eigene Reihenfolge mit ↑ ↓, Name, Neueste,
  **Beste zuerst** (unbewertet ans Ende), Marke, nach Tags in Abschnitten –
  je Liste gemerkt), nach Tags filtern;
  über allen Listen eine **Suche** (Name, Marke, Tag, Notiz, Nummer).
  - **Foto:** auf 1200 px verkleinert als eigene Datei ins Daten-Repo der
    Liste (`sachen/sd-…-….jpg`, freigestellt seit v114 `….png`,
    `dateiHochladen` in `js/speicher.js`, Commit
    „…: Foto für die Sachen“) – in `sachen.json` (in einer Gästeliste
    `liste.json`) steht nur Pfad und sha, so bleibt sie klein; beim Umzug
    bleiben die Fotos, wo sie sind. Die anderen Geräte holen es mit dem
    Schlüssel und legen es in einen eigenen Vorrat (`boxenstopp-sachen-v1`,
    auch ohne Netz da, übersteht Updates). Den teilen sich Boxenstopp und
    die Sachen-App: Der Schlüssel darin hängt nicht an der Adresse der Seite
    (`/Boxenstopp/__sachen/…`, aus `import.meta.url`), beide finden
    dieselben Fotos. Ein Foto, das keine Sache mehr braucht
    (gelöscht, ersetzt), löscht die App, wenn die Zeit für „Rückgängig“ um
    ist.
  - **Groß und zoomen** (v85, `js/bildzoom.js`) – Tobi: „Man soll auch
    ranzoomen können.“ In der Sache war das Foto nur ein beschnittenes
    Quadrat. Jetzt antippen (die Lupe unten rechts): Es steht ganz da, auf
    schwarzem Grund über den ganzen Bildschirm. Zwei Finger zoomen um die
    Stelle zwischen ihnen (bis 6-fach), ein Finger verschiebt – nie weiter,
    als das Foto reicht –, doppelt tippen zoomt 2,5-fach an der Stelle und
    wieder zurück; am Rechner Mausrad, + und −; × oder Esc schließt. Die
    Seite selbst zoomt dabei nicht mit (`touch-action: none`). In der
    Sachen-App für Amy und für einen Gast gleich (`test-sachen.mjs` spielt
    es durch, `test-inventar.mjs` kurz).
  - **Nach Marielles Skizze** (v114, 20.12.2026). Marielle schickte eine
    Zeichnung und eine Sprachnachricht: „Ich will es nicht kritisieren …
    Aber ich zeige dir, wie ich mir das vorgestellt habe.“ Tobi hat es
    weitergeleitet. Was sie wollte, und was jetzt gilt
    (`tests/test-sachen-blatt.mjs`):
    - **Unterlisten** – „ich gehe auf die Liste Makeup und dann gibt es noch
      weitere Listen mit Foundation, Concealer, Lippen … In jeder Kategorie
      kann ich noch eine Unterkategorie machen.“ Eine Liste hat `eltern`
      (`js/inventar.js`: `unterlisten`, `listenPfad`, `listenBaum`,
      `nachfahren`), bis 5 Ebenen, höchstens 200 Listen (vorher 30). Eine
      Liste mit einem Kreis oder fehlenden Eltern steht ganz oben. In einer
      Liste stehen oben ihre Unterlisten, darunter „Unterliste“ und
      Vorschläge (bei Make-up: Lippen, Augen, Teint …), im Formular „Gehört
      zu“. Alle Listen zeigt nur die oberste Ebene, mit „N Sachen · M
      Unterlisten“. Eine Liste löschen nimmt ihre Unterlisten und alles
      darin mit („„Make-up“ mit 2 Unterlisten und 3 Sachen gelöscht“),
      Rückgängig holt alles wieder. Die KI und das Nachschlagen bekommen die
      Listen als Weg („Make-up › Lippen › Lipgloss“) und nehmen die genaueste.
    - **Eine Sache als Blatt** – öffnet man eine Sache, steht sie da wie in
      der Skizze: groß das Bild, der Name, darunter mit Symbolen Marke,
      Farbe, Liste, Bewertung, Tags, Verbrauch, „Passt dazu“, „Erhältlich
      bei“, Strichcode, unten die Notizen; „Bearbeiten“ öffnet das Formular,
      „Fertig“ zeigt wieder das Blatt. Eine neue Sache beginnt im Formular.
      Auf dem Tablet steht das Bild links, die Angaben rechts.
    - **Marke, Tags und Läden antippen** – „Man kann halt auf die Marke
      raufklicken. Und dann ist es so wie so ein Tag auf TikTok … Ich will
      das nicht mehr mit der Suchleiste.“ Antippen zeigt alles damit über
      alle Listen (eine eigene Ansicht, `filter`). Die **Liste** steht als
      Weg da, jedes Stück öffnet seine Liste („dass ich auf Make-up
      draufdrücke, dass mich das direkt zu meiner Make-up-Liste bringt“).
      Beim Tippen der Marke schlägt die App die vorhandenen vor, damit
      „essence“ immer gleich heißt.
    - **Farbe** (`farbe`, z. B. „19 Frosted Fairy“) – die KI und das
      Nachschlagen füllen sie mit.
    - **Das orange × an einem Feld** – „wenn ich jetzt so ein Wasser mit
      Geschmack oder Tee logge, dann ist mir scheißegal, wie die Farbe ist
      … die könnte ich so wegklicken“. Farbe, Bewertung, Verbrauch, „Passt
      dazu“ und „Erhältlich bei“ lassen sich je Liste ausblenden (`aus` an
      der Liste, gilt für alle Sachen darin, eine neue Unterliste erbt es);
      unten im Formular holt „Wieder zeigen“ sie zurück.
    - **Verbrauch** – „wenn ich so den Lipgloss einmal benutzt habe, dann
      drücke ich so halt einmal rauf, sodass ich so weiß, wie viel Nutzen
      ich so aus einem Lipgloss raus bekomme“. Ein Zähler mit − und + im
      Blatt (`verbrauch`), gleich gespeichert; ohne Netz zählt er weiter und
      kommt nach. Wer ihn nicht braucht, blendet ihn mit dem × aus („Den
      könnte man vielleicht auch optional machen“).
    - **Passt dazu** – „zum Lipgloss muss ich ja wissen, welcher Lipliner
      dazu passt. Das heißt, da kann ich weitere Produkte, die ich schon
      eingescannt habe, so verlinken und da direkt dann so raufgehen“. Im
      Formular eine Suche über alle Sachen, die Verbindung gilt in beide
      Richtungen (`passt` steht an einer der beiden, `passendeZu` liest
      beide), × löst sie von jeder Seite.
    - **Erhältlich bei** (`laeden`) – „Aldi, Lidl, Rossmann, DM, Douglas,
      H&M, Zara … Es ist ein bisschen so wie Marke, aber nicht so richtig.“
      Wie Tags, mit Vorschlägen, antippbar.
    - **Produkt ohne Hintergrund** – „Ich finde es richtig hässlich, wenn da
      noch so ein komischer Hintergrund dahinter ist … Ich will nur das
      Produkt haben.“ `js/freistellen.js` nimmt einen einfarbigen
      Hintergrund weg (Rand schätzen, von außen füllen, weiche Kanten und
      Schatten, auf das Produkt zuschneiden) und gibt ein PNG mit
      Durchsichtigkeit – ohne Netz, ohne KI, ohne Bibliothek. Bilder aus den
      Datenbanken und von Shopseiten stellt die App von selbst frei; bei
      eigenen Fotos gibt es im Formular „Hintergrund weg“ (mit Rückgängig).
      Das klappt nur auf einfarbigem Grund (ein weißes Blatt, ein Tuch); auf
      Tisch, Bett oder in der Hand sagt die App „zu unruhig“, und das Foto
      bleibt. Freigestellte Bilder stehen auf der Farbe der App
      (`.inv-bild.frei`). Die KI bekommt weiter das JPEG.
    - **Mehr Bildchen** für Listen: 78 statt 16 (Lippen, Auge, Tee,
      Bubble Tea, Schal, Krone …, `INVENTAR_BILDER` in `js/bilder.js`).
    - **Zurück** geht den Weg, den man gekommen ist (der Knopf nennt das
      Ziel: „Lipgloss“, „Glitzerwerk“, „Alle Listen“), sonst eine Ebene
      nach oben.
    - Tobis Dashboard zeigt Unterlisten mit ihrem Weg und die Farbe, die
      Einzelheiten der Aktivität nennen die neuen Felder, „Liste verschoben“
      und „Ausgeblendet“.
    - Ältere Fassungen kennen die neuen Felder nicht und ließen sie beim
      Speichern weg; die Sachen-App holt sich beim Start die neue Fassung
      selbst, und in Boxenstopp selbst gibt es den Teil Sachen seit v111
      nicht mehr. Schreibt doch noch ein Handy mit der alten Fassung
      `sachen.json` (erkennbar an Listen ohne `eltern`/`aus` oder Sachen ohne
      `farbe`/`laeden`/`passt`/`verbrauch`), holt das nächste Gerät mit der
      neuen Fassung die Felder, ein weggelassenes PNG-Foto und weggelassene
      Listen aus dem Stand zurück, den es kannte (`sachenNachtrag` in
      `js/sachen.js`, wie `listeNachtrag` für `liste.json`); was die alte
      Fassung sonst geändert hat, bleibt.
    - Gegengelesen von einem unabhängigen Gutachter; danach u. a.: Löschen
      einer Liste, die ein anderes Gerät später noch geändert hat, lässt
      Liste und Sachen stehen; nach dem Löschen einer Sache steht man in
      ihrer Liste; „Gehört zu“ bietet nie eine Liste darunter an; wird ein
      Foto, die KI oder das Nachschlagen fertig, während schon eine andere
      Sache offen ist, geht deren Eingabe nicht verloren.
  - **Mit Foto** (in einer Liste): fotografieren – mit KI-Schlüssel füllt
    die KI gleich Name, Marke, die passende Liste, bis zu drei Tags und die
    Nummer aus, wenn ein Strichcode zu sehen ist; „Mit KI ausfüllen“ geht
    auch später. Sie füllt nur, was noch leer ist, und bekommt nur das Foto
    und die Namen der Listen.
  - **Strichcode:** „Scannen“ öffnet den **Scanner in der App**
    (`js/scanner.js`, statt der Kamera-App): Live-Bild mit Rahmen und – wo die
    Kamera sie anbietet (`getCapabilities().torch`, etwa Chrome auf Android)
    – der **Taschenlampe**. Handys mit mehreren Kameras hinten (Samsung)
    geben dem Browser oft die Weitwinkel-Kamera, ohne Blitz und ohne
    Nahfokus: Dann fragt die App die anderen hinten der Reihe nach (die
    Hauptkamera „camera2 0“ zuerst, immer erst die alte aus), nimmt die mit
    Licht und merkt sie sich (`boxenstopp.scanner.kamera.v1`) – beim nächsten
    Scannen öffnet sie gleich die. Hat keine Licht, merkt sie sich auch das und
    sucht erst nach zwei Wochen wieder; dann steht der Tipp, dass die
    Kamera-App einen Blitz hat. Chrome auf Android liest den Code selbst im Live-Bild
    (`BarcodeDetector`, alle 250 ms) und schließt von selbst; Safari auf
    iPhone und iPad kann das nicht – dort „Auslösen“: Das Bild im Rahmen geht
    an die KI. Eine Nummer mit falscher Prüfziffer (EAN-8, UPC-A, EAN-13)
    nimmt die App nicht. Geht die Kamera nicht (keine Erlaubnis, kein Gerät),
    bleibt „Mit der Kamera-App“ (dafür geht die eigene Kamera aus); im
    Hintergrund ist die Kamera aus. Sonst die Ziffern abtippen.
    **Hab ich das schon?** (über allen Listen): scannen, und die App öffnet
    die Sache – oder sagt „noch nicht in deinen Listen“, gleich mit dem
    Namen, wenn eine Datenbank ihn kennt, und „Eintragen“. Was beim Scannen
    passiert, steht oben in „Sachen“ und bleibt stehen, bis das Ergebnis da
    ist („Liest den Strichcode …“ mit Rädchen – die KI braucht auf dem iPhone
    ein paar Sekunden; sie liest ohne Berater, das geht schneller); das
    Ergebnis bleibt, bis man es schließt. Die Felder für Fotos hören selbst
    auf ihr Foto: Zeichnet die App die Ansicht neu, während die Kamera offen
    ist (etwa beim Abgleich), kommt es trotzdem an. Was man selbst antippt,
    zeichnet immer neu – nur ein Abgleich von außen lässt ein Formular, in
    dem gerade getippt wird, stehen.
  - **Nachschlagen** (`js/inventar-netz.js`): **Scannen** in einer Liste
    liest den Strichcode – gibt es die Sache schon, ist sie offen –, schlägt
    die Nummer nach und legt die Sache gleich an: Name, Marke, das Bild der
    Datenbank als Foto (verkleinert ins Daten-Repo wie ein eigenes; im
    Datensparmodus das kleine Bild), Kategorie und Siegel (vegan,
    tierversuchsfrei, Naturkosmetik …) als Tags und in der Notiz Menge,
    Haltbarkeit nach dem Öffnen und Inhaltsstoffe. Gefragt wird zuerst **Open Beauty
    Facts**; steht die Nummer in Open Food Facts, Open Products Facts oder
    Open Pet Food Facts, sagt die Antwort das, und die App fragt dort. Frei,
    ohne Schlüssel, mit CORS – das Handy fragt selbst, eine Nummer auf
    einmal und nur, wenn jemand scannt. So sieht Open Food Facts das für
    Apps vor (die Grenze von 15 Abfragen in der Minute gilt je Nutzer);
    robots.txt sperrt `/api` für Crawler, ein Crawler ist die App nicht. Sie
    nennt sich im Kopf `X-User-Agent` („Boxenstopp“ mit der Adresse dieses
    Repos – den echten User-Agent darf ein Browser nicht setzen). Kennt keine
    Datenbank die Nummer und ist ein Schlüssel von **Anthropic** eingetragen,
    sucht **Claude im Internet** und liest die Produktseite (höchstens fünf
    Suchen und drei Seiten, ohne Berater, ein paar Cent): Name, Marke, Tags,
    der Preis (seit v118 ins Feld Preis, siehe unten), in die Notiz Farbe,
    Größe, Material und was sonst dasteht und eine kurze Beschreibung. Ein Treffer zählt nur, wenn
    seine Seite oder wenigstens die Website in den Such- oder
    Leseergebnissen stand. Das Hauptbild der Shopseite kann der Browser
    nicht holen (CORS), und Claude bekommt Seiten nur als Text – das holt die
    Supabase-Funktion `produkt-bild` (Repo Amy) wie eine Linkvorschau und
    legt es als Foto ab (`shopBild`; an die Funktion gehen nur die Adresse
    der Seite und die Prüfsumme des Schlüssels; bei Rossmann liest sie
    nichts). Hat die Seite kein Bild oder weist sie ab, bleibt die Sache
    ohne Foto.
    Mit Gemini sucht niemand im Internet (Googles Bedingungen verbieten,
    Treffer zu speichern). Name, Marke und Liste nur, wenn sie noch leer
    sind; Tags und Notiz kommen dazu (nur, was noch nicht drinsteht). Die
    Sache merkt sich die Quelle (`quelle`) und zeigt „Gefunden bei Open
    Beauty Facts“ mit Link (Daten unter ODbL, Bilder unter CC BY-SA). Ebenso
    nach dem Scannen in einer Sache, der noch etwas fehlt, und bei
    „Eintragen“; **Im Netz nachschlagen** unter dem Strichcode fragt beide –
    Datenbank und Claude – für alles, was es gibt. An die Datenbanken geht nur
    die Nummer, an Claude die Nummer und die Namen der Listen.
  - **Der Preis** (v118 / Sachen v28 – Tobi, 21.12.2026: „Lass noch den
    Preis automatisch einfügen“): Jede Sache hat ein Feld **Preis**, etwa
    „4,95 € bei dm (Dez. 2026)“ – bis v117 stand ein gefundener Preis als
    Zeile „Preis: …“ in der Notiz. Die App füllt es von selbst, solange es
    leer ist: nach dem Nachschlagen (Scannen, „Eintragen“, „Im Netz
    nachschlagen“), nach „Mit KI ausfüllen“ und nach dem Scannen in einer
    Sache (`preisFuer` in `js/ansicht-inventar.js`). Zuerst **Open Prices**
    (`prices.openfoodfacts.org`, von Open Food Facts: Preise, die Leute in
    Läden fotografiert oder online gesehen haben – frei, mit CORS, nur die
    Nummer, `X-User-Agent` wie oben): der neueste aus Deutschland, im
    Angebot der normale Preis, nur Produktpreise in Euro, höchstens zwei
    Jahre alt (`preisAusPreisen`). Für Deutschland ist das noch dünn (die
    meisten Preise dort sind aus Frankreich), darum sonst mit dem
    KI-Schlüssel eine kurze **Websuche nur nach dem Preis** (`rumpfPreis`:
    höchstens drei Suchen und zwei gelesene Seiten, Rossmann wird nicht
    gelesen, ohne Berater; an Claude nur Marke, Name, Farbe und Nummer, nie
    die Notiz; ohne Claude Tavily und Gemini wie oben). Ein Preis zählt nur
    in Euro und mit einer Seite, die in den Such- oder Leseergebnissen stand
    (`preisBereinigen`). Hat Claude die Sache ohnehin gesucht, bringt diese
    Suche den Preis mit – findet sie keinen, fragt die App nur noch Open
    Prices, keine zweite Suche. **Suchen** am Feld sucht von Hand und
    ersetzt, was dasteht (mit Preis heißt der Knopf „Neu suchen“); eintippen
    geht immer. Ohne Netz sagt die App „Den Preis sucht die App nur mit
    Netz.“ – eine Suche merkt sie sich nicht vor (CLAUDE.md „Offline
    zuerst“). Braucht eine Liste keinen Preis (Tee), blendet ihn das × aus;
    dort sucht die App ihn dann auch nicht. Das Blatt zeigt ihn unter
    „Erhältlich bei“, Tobis Dashboard neben Marke und Farbe, die Aktivität
    „Geändert: …: Preis“. Eine ältere Fassung kennt das Feld nicht: Was sie
    ohne schreibt, holt `sachenNachtrag` aus dem Stand zurück, den das Gerät
    kannte. Geprüft in `tests/test-sachen-preis.mjs` (auch ohne Netz), in
    `tests/test-inventar.mjs` und `tests/test-sachen.mjs`.
  - In der Sachen-App sind es Amys Sachen in `sachen.json` (Tobi sieht sie
    auch – in der Sachen-App mit demselben Schlüssel und in seinem Dashboard,
    so sagt es der Hinweis über den Listen), mit dem Zugang eines Gasts
    seine, in der `sachen.json` in seinem Repo – Tobi sieht sie in seinem
    Dashboard, auch das steht im Hinweis. Im Commit steht nur „Sachen“
    („Amy: Sachen, 2 Änderungen“, „Marielle: Sachen, 1 Änderung“; bis v110
    in einer Gästeliste „…: Einkaufsliste, 1 Änderung – Sachen“), nie, was
    es ist; keine Push-Nachricht. Was dazukam oder sich
    änderte, steht in den Einzelheiten des Dashboards (bei einer Änderung nur,
    welche Felder, nie der Text der Notiz).
  - **Die Sachen-App** (`sachen/app.js`, mehr in `sachen/README.md`): eine
    Seite in Amys Rosa (mit dem Zugang eines Gasts in der Farbe seiner
    Liste, Lila oder Rosa) ohne Reiter, oben der Status („Geteilt“, beim
    Gast „Gespeichert“, „Speichert…“,
    „Offline“, „Schlüssel prüfen“), darunter die Sachen. Verbunden ist sie
    mit demselben Schlüssel wie Boxenstopp (`boxenstopp.zugang.v1`, der
    KI-Schlüssel ebenso, auch der für alle Handys geteilte aus `ki.json`):
    über den Link aus dem Knopf, „Einfügen“ in der App vom Home-Bildschirm
    auf dem iPhone oder die Karte „Mit deiner Liste verbinden“ (Link oder
    Schlüssel und Name). Nach einem Link in Safari sagt sie, was die App vom
    Home-Bildschirm noch braucht („Jetzt noch auf den Home-Bildschirm“ mit
    „Link kopieren“). Seit v111 verbindet auch der Link oder Zugang einer
    eigenen Liste (ein Gast) – dann mit `sachen.json` in deren Repo (bis
    v110 zeigte die Karte den Weg zurück zu Boxenstopp). Steht beim ersten Start noch nichts da,
    wartet die Ansicht auf den ersten Abgleich und den Umzug, statt kurz die
    leeren Vorschläge zu zeigen (ein Tipp darauf legte sonst eine Liste
    doppelt an); geht der Umzug schief, versucht sie es beim nächsten
    Abgleich noch einmal (frühestens nach einer Minute). Ohne Netz zeigt
    sie, was das Gerät zuletzt kannte – kennt es noch nichts, statt der
    Vorschläge „Ohne Netz – deine Sachen kommen, sobald das Handy wieder
    online ist.“ War auf dem Gerät vorher ein Gast verbunden, vergisst
    „Verbinden“ erst, was von dessen Liste noch offen ist. Neue Fassungen
    bekommt sie nur mit einer neuen `VERSION` in `sachen/sw.js`: Ihr Worker
    gibt die App nur aus seinem Vorrat, immer als Ganzes; beim ersten Besuch
    unter Boxenstopps Worker meldet sie ihren gleich an und lädt einmal neu
    (siehe `sachen/README.md`).

Der Teil **Rezepte**: Amys eigene Rezepte. Alles ist rosa
und rund: das Thema hängt an `html[data-tab="amy"]` und färbt auch Kopf,
Reiter und Liste um, Überschriften in Pacifico, Text in Fredoka (beide OFL),
Pünktchen im Hintergrund, Herzchen und Glitzer aus den Fluent Emoji; dunkel
in Pflaume und Rosa.

- **Schreiben:** Name, ein Bildchen (16 zur Wahl), Portionen, Dauer (wenn
  sie es weiß), Zutaten mit einer Zeile je Zutat und Menge vorne („500 g
  Hähnchenbrust“, „2–3 Zwiebeln, gewürfelt“, „1 Dose Kokosmilch (400 ml)“,
  „1½ EL Sojasauce“, „Salz, Pfeffer“), Schritte mit einer Zeile je Schritt
  (eine kurze Zeile mit Doppelpunkt, „Soße:“, beginnt einen Abschnitt),
  Notiz. Schon beim Tippen zeigt der Editor, was die App aus jeder
  Zutat liest: erkannt (✓ mit dem Katalognamen), neu, Gewürz, nicht
  einkaufen. Was gerade im Editor steht, bleibt als Entwurf, auch wenn die
  App zugeht.
- **Lesen** (`js/amy.js`, ohne DOM): Menge, Einheit (g, kg, ml, l, EL, TL,
  Dose, Bund, Zehe, Stück …), Name und Zusatz; über den Namen der
  Katalog-Schlüssel (`schluesselRaten`). Erkannte Zutaten teilen sich auf der
  Einkaufsliste eine Zeile mit den festen Rezepten – in deren Einheit („2
  Zwiebeln“ → 200 g zu den 300 g vom Chili, „300 g Paprika“ → 2 Stück) –, und
  die App kennt Nährwerte und Richtpreis. Unbekanntes bekommt `amyz-…` und
  eine geratene Abteilung. Gewürze, Wasser, Salz und Pfeffer kommen nicht mit
  „Alles auf die Einkaufsliste“, lassen sich aber einzeln mit + setzen.
  „150g+ 75g Cheddar“ und „2 + 1 Eier“ zählt die App zusammen (die
  Aufteilung bleibt als Zusatz).
- **Werte schätzen** (`js/amy-werte.js`): Was die App nicht kennt („Gouda“,
  „Dino Nuggies“, „1 Handvoll Parmesan“, „Feta“ ohne Menge), schätzt einmal
  die KI – im Hintergrund, sobald Amys Bereich zu sehen ist: je Zeile die
  Gramm im Rezept, die Werte pro 100 g und was die Menge kostet. Das steht in
  der Liste unter `amyWerte` und gilt auf allen Geräten; kennt der Katalog die
  Zutat und nur die Menge nicht, nimmt die App seine Werte und Preise mit den
  geschätzten Gramm. Gefragt wird nur nach offenen Zeilen, je Gerät dieselben
  höchstens einmal in sieben Tagen; eben auf einem anderen Gerät Gespeichertes
  fragt das andere Gerät selbst. Auf der Karte stehen kcal und Preis nur, wenn
  nichts fehlt – sonst wären sie viel zu klein.
- **Werte von der Packung** (Marielle rechnete die Werte ihrer Edeka-Produkte
  von Hand nach): Neben jeder Zutat zum Einkaufen ein kleiner Strichcode-Knopf
  – derselbe Scanner wie bei den Sachen. Die App fragt Open Food Facts
  (zuerst diese Datenbank, `naehrwerteNachschlagen` in
  `js/inventar-netz.js`) nach kcal, Eiweiß, Kohlenhydraten und Fett je 100 g
  und rechnet damit statt mit Katalog oder Schätzung; die Gramm kommen aus
  der Zeile, sonst aus der Schätzung, sonst aus der Packungsgröße. Das liegt
  wie die Schätzungen in `amyWerte` (mit `pk`, dem Produkt), also auf allen
  Geräten; eine spätere Schätzung der KI überschreibt es nicht. An der Zutat
  steht „Werte von der Packung: …“ mit „vergessen“ (Rückgängig). Ohne Netz
  sagt ein Satz, dass das Nachschlagen Netz braucht.
- **Im Rezept:** Portionen, Zeit, ≈ Kosten pro Portion, ≈ kcal/P/KH/F pro
  Portion („teils von der KI geschätzt“; was noch fehlt, steht dabei),
  Zutaten mit +, Schritte zum Abhaken mit Timern wie bei den festen Rezepten
  (Zeiten im Text), das Tempo lernt mit, zum Schluss das Tier. Bearbeiten,
  Löschen (mit Rückfrage und Rückgängig – ihre Zutaten gehen mit von der
  Liste). Auf der Liste steht als Herkunft „♡ Kokos-Curry“, antippen öffnet es.
- **Tags:** Im Editor vergibt sie eigene Tags („bauchfreundlich“,
  „gesund“ …) – antippen aus Vorschlägen (ihre schon benutzten zuerst) oder
  eintippen, Enter oder Komma macht den Tag fertig, × nimmt ihn weg,
  höchstens acht. Jeder Tag hat immer dieselbe von sechs Pastellfarben. Über
  ihren Rezepten filtert sie danach (mehrere Tags: Rezepte mit allen) und
  sortiert: neueste, Name, schnellste, günstigste oder **nach Tags** (ein
  Abschnitt je Tag). Ein Tag im Rezept antippen zeigt alle Rezepte damit.
  Filter und Sortierung merkt sich das Handy.
- **Im Internet suchen** (ganz oben im Editor): Amy tippt, worauf sie Lust
  hat („Kürbissuppe mit Kokosmilch“), Claude sucht mit der Websuche bis zu
  drei passende Rezepte (lieber deutschsprachige Rezeptseiten und gute
  Foodblogs), liest ihre Seiten und schreibt sie in ihr Format – Nährwerte
  spielen keine Rolle. Die Treffer zeigen Seite, Zeit, Portionen, einen Satz
  dazu und, was sie nicht oder nur wenig verträgt („✗ Geht nicht für dich:
  Zwiebel“); „Nehmen“ füllt den Editor (mit Rückgängig), die Quelle steht dann
  in der Notiz, „Seite ansehen“ öffnet das Original. Der Haken „Ohne, was ich
  nicht vertrage“ (gleich an, je Gerät gemerkt) schickt nur die Namen dieser
  Zutaten mit, nie die Notizen. Ein Rezept, dessen Adresse in keinem
  Suchergebnis vorkam, fällt weg – das wäre ausgedacht. Das macht dasselbe
  Modell wie bei den Rezepten (`claude-opus-5-5` mit Berater) mit den Werkzeugen
  `web_search` (Standort Deutschland) und `web_fetch`, ohne Strom
  (`kiMitWerkzeugen` in `js/ki.js`: unterbricht der Server eine lange Suche
  mit `pause_turn`, geht die Antwort unverändert zurück; ist die Websuche in
  der Console aus, sagt sie, wo man sie einschaltet). Kosten vom
  API-Guthaben: 1 Cent je Suchanfrage plus die gelesenen Seiten als Eingabe –
  und zwar in jeder Runde des Servers neu (suchen, lesen, weitersuchen,
  schreiben); mit dem Zwischenspeicher liest jede weitere Runde das schon
  Gefundene für ein Zwanzigstel (siehe Einrichten → Zwischenspeicher).
  Nur mit dem
  Claude-Schlüssel – Googles Bedingungen für die Suche erlauben nicht, Treffer
  zu ändern und dauerhaft aufzuheben; mit dem Google-Schlüssel sagt die App,
  dass ein Link bei „Rezept übernehmen“ geht.
- **Rezept übernehmen** (im Editor, bei einem neuen Rezept gleich
  offen): ein Foto einer Kochbuchseite (bis zu drei), ein Link (Chefkoch &
  Co.) oder kopierter Text – die KI (derselbe Schlüssel wie bei der
  Resteverwertung) überträgt es in ihr Format: eine Zutat je Zeile mit der
  Menge vorn, ein Schritt je Zeile mit „20 Min.“, Abschnitte mit
  Doppelpunkt, Portionen, Dauer, Notiz, bis zu drei Tags (`js/amy-import.js`).
  Gespeichert ist erst, was sie sich angeschaut hat; „Rückgängig“ in der
  Meldung holt den Editor zurück. Links liest Gemini mit dem Werkzeug
  `url_context`, Claude mit `web_fetch` (ohne Strom, wie die Suche).
- **Gespeichert** in `liste.json` unter `amy` (für beide, höchstens 60), so
  wie sie es getippt hat, die Tags daneben unter `amyTags`. Schreibt eine
  ältere App-Fassung die Liste ohne diese Teile, legt das Handy, das sie
  kennt, sie wieder dazu (`js/speicher.js`).
- **Zeilen lesen** versteht auch, wie sie wirklich schreibt: „1 kleine
  Flasche Ceasar Salad Dressing“ (Flasche erkannt, „klein“ als Zusatz), „1
  großen (Dürüm)Wrap“ (Wrap, Zusatz „Dürüm, groß“).
- **Aufs iPad:** Die Anleitung kommt bei ihr auf dem iPhone einmal von
  selbst, danach über „Auch auf dem iPad ♡“ in ihrem Reiter (und „Aufs iPad
  oder Tablet“ in den Einstellungen): Link kopieren (mit derselben Apple-ID gleich
  auf dem iPad einsetzen), auf dem iPad in Safari öffnen, über Teilen „Zum
  Home-Bildschirm“ mit „Als Web-App öffnen“, dort einmal einrichten – Name
  und den Link ins Feld „Schlüssel“. Dann zeigen beide dasselbe – auch die
  Haken beim Kochen und laufende Timer (Kochstand pro Person); nur ein
  ungespeicherter Entwurf bleibt auf dem Gerät (`js/ansicht-tablet.js`).

### Essensplan

Der Reiter „Essensplan“ (`js/essensplan.js` rechnet, `js/ansicht-essensplan.js`
zeichnet; am Rechner die Kachel, direkt mit `#plan`), für alle, die die Liste
teilen – in `liste.json` unter `essensplan.tage`. Oben die Woche mit ‹ ›
(zwei Wochen zurück, ein halbes Jahr voraus, „Zu heute“) und wie viel
geplant ist, darunter Montag bis Sonntag, heute markiert, vorbei blasser.

- **Mittag und Abend:** je Mahlzeit mehrere Einträge, jeder mit „wer“
  (beide, Tobi oder Amy) – damit Tobi seine Box isst und Amy etwas anderes.
  „+“ öffnet ein Suchfeld mit Vorschlägen: Boxen von Kochtagen der letzten
  zwei Wochen (noch übrig: 4), Rezepte (ohne Suche die, die gerade laufen oder
  auf der Liste stehen, und Amys neueste), **Ideen aus Amys Notizen** – oder
  einfach Text („Pizza bestellen“, Enter). Antippen: wer isst mit, Rezept
  öffnen, Austragen (mit Rückgängig).
- **Kochtage:** „Kochtag eintragen“ – ein Rezept mit so vielen Boxen, wie die
  Liste kocht (−/+). Danach gleich **Boxen verteilen**: für wen (für beide
  zwei je Mahlzeit), Mittag oder Abend, nur Werktage oder jeden Tag, ab dem
  Tag danach oder schon am selben – mit Vorschau („Di, Mi, Do, Fr · Mittag für
  euch beide“). Was schon belegt ist, bleibt; der Kochtag zeigt, wie viele
  verplant sind. Austragen nimmt seine Boxen mit (Rückgängig bringt beides).
- **Ohne festen Tag:** Über den Tagen „Diese Woche essen – ohne festen
  Tag“, so wie Amy in ihren Notizen plant („Diese Woche futtern“): Rezepte,
  Text oder Ideen aus ihren Notizen, ohne sich auf einen Tag festzulegen. Liegt
  am Montag der Woche (`essensplan.tage[montag].woche`).
- **Die Woche auf die Einkaufsliste:** die Rezepte der Kochtage dieser Woche,
  der Liste ohne festen Tag und was frisch gekocht wird (ein Rezept ohne Box,
  etwa Amys) – nur, was
  noch fehlt, mit Zahl am Knopf; danach „Alles für diese Woche steht auf der
  Liste“.
- **Was Amy nicht verträgt:** ✗ bzw. ~ an jedem Eintrag, den sie mitisst,
  schon in den Vorschlägen; offen steht, was genau.

Alte Tage (über drei Wochen her) räumt die App beim Lesen weg. Im Commit
steht „Essensplan“, ohne Push.

### Angebote der Woche

Vierter Reiter (auf dem Handy unten, am Rechner über die Karte bei den
Rezepten). Ganz oben **Diese Woche / Nächste Woche** (KW und wie viele
Rezeptzutaten im Angebot sind): Angebote gelten Montag bis Samstag; „diese
Woche“ heißt ab dem nächsten Einkaufstag (sonntags schon die neue Woche),
und was Donnerstag bis Mittwoch läuft, steht in beiden (`woche`, `inWoche`
in `js/angebote.js`; „ab Do.“ am Angebot, wenn es später beginnt). Fehlen
die Angebote der nächsten Woche noch, sagt der Reiter, wann sie kommen. Die
Einkaufsliste und die Zahl am Reiter rechnen immer mit dieser Woche. Dann
die **Empfehlung**, wo sich der Einkauf lohnt (siehe unten). Darunter „Wo gehst du hin?“: Mit einem Laden gewählt (die
Läden aus dem Abruf – und jeder, für den eigene Angebote eingetragen
sind) zeigt der Reiter nur dessen Angebote, und auch „Passt zu euren
Rezepten“, das neue Rezept der KI und die Hinweise auf der Einkaufsliste
rechnen nur mit denen; die Wahl bleibt auf dem jeweiligen Handy
(localStorage). Dann die Liste: **Hähnchen** (ein Tipp, und die App springt
direkt zu den Hähnchen-Angeboten), Rezeptzutaten oder alle Lebensmittel,
Suche, sortiert **nach Laden** oder **„Beste zuerst“**. **Die App holt die Angebote selbst:** montags und donnerstags
früh und sonntags vormittags (dann sind die Angebote der nächsten Woche
überall online) läuft bei GitHub `werkzeug/angebote.mjs` (`.github/workflows/angebote.yml`)
und schreibt `daten/angebote.json` – diese und nächste Woche zusammen, jedes
Angebot mit `von` und `bis` –, die App lädt die Datei beim Start und
merkt sie sich fürs Offline-Lesen. Quellen – nur öffentliche Seiten, mit
ehrlicher Kennung, dreimal die Woche:

| Laden | Woher | Wie |
|---|---|---|
| Aldi (Nord) | `aldi-nord.de/angebote.html`, `…/angebote-vorschau.html` | alle Artikel der Woche als eingebettetes JSON: Preis, Packung, Grundpreis, gültig von/bis; die Vorschau auf die nächste Woche ist ab Donnerstag da |
| Kaufland | `filiale.kaufland.de/angebote/uebersicht.html` (und `?kloffer-week=next`) | Artikelkacheln im HTML, nach Warengruppen, Gültigkeit je Gruppe (bundesweit); die nächste Woche ist anfangs nur Vorwerbung, die Lebensmittel kommen zum Wochenende |
| Penny | `penny.de/.rest/offers/by-category/<Jahr>-<KW>/<Gruppe>` | JSON je Warengruppe, diese und nächste Kalenderwoche (die nächste antwortet ab dem Wochenende) |
| Lidl | Aktionsprospekt (`lidl.de/l/prospekte`, Seitenbilder) | Eine KI liest die Lebensmittel-Seiten (die mit Rezept-Links oder ohne Links; Werkzeug, Kleidung, Wein bleiben weg), sechs je Anfrage. Mit dem Secret `ANTHROPIC_API_KEY` ist das Claude (das Modell der App, `claude-opus-5-5` mit Fable 5.2 als Berater, über die Messages-API, gestreamt, drei Stapel nebeneinander; bei Überlastung nach zwei Pausen Sonnet 5.5; ein anderes Modell über die Variable `CLAUDE_MODELL`; im Protokoll je Stapel Tokens, Zwischenspeicher und wie oft der Berater gefragt wurde) – mit einem Claude-Abo (Max, Ultra) aus dessen Monatsguthaben, etwa 3 $ je Prospekt. Mit `GEMINI_KEY` ist es Gemini (`generateContent`, kostenlos): Im Gratis-Kontingent hängt mal das eine, mal das andere Modell, nach 60 s ohne Antwort, bei Überlastung oder am Kontingent geht es reihum weiter (3.8-flash → 3.7 → 3.6 → 3.5-flash → 3.5-flash-lite), das Modell, das geantwortet hat, kommt beim nächsten Lauf zuerst dran. Sind beide Secrets da, nimmt der Lauf Claude; ohne eins fällt Lidl aus. Hängende Stapel bekommen einen zweiten Durchgang. Ein Prospekt, den der letzte Lauf schon ganz gelesen hat, wird nicht noch einmal gelesen – auch nicht, wenn Lidl ihn mit neuer Kennung am Ende neu hochlädt (gleicher Name ohne Kennung, gleicher Zeitraum) – er gilt die ganze Woche, seine Angebote kommen aus der alten Datei (`quellen[].prospekte` in `daten/angebote.json`); so liest der Lauf meist nur sonntags den Prospekt der nächsten Woche. Das Modell steht in `daten/angebote.json`. Probelauf: Actions → Angebote → Run workflow mit `quellen` = `lidl` und `lidl_seiten` = `8` (zählt nicht als ganz gelesen) |
| Rewe, Edeka | kaufDA, **privat** (siehe unten) | Die eigenen Seiten sperren automatische Abrufe (rewe.de: Cloudflare-Abfrage auf allen Seiten, Edeka: 403 mit Scherzantwort). Ihre Angebote kommen über kaufDA und landen nur im privaten Daten-Repo |

**Rewe und Edeka über kaufDA – nur privat.** kaufDA (Bonial, der
Prospektdienst der Händler) zeigt deren Angebote auf öffentlichen Seiten je
Stichwort und Stadt (`kaufda.de/<Stadt>/Angebote/<Stichwort>`), mit Produkt,
Marke, Preis, Packung und Gültigkeit als Daten in der Seite; die robots.txt
erlaubt diese Seiten (Crawl-Delay 2 s, der Lauf wartet 4 s). Je Seite sind
höchstens 16 Angebote zu sehen, darum fragt der Lauf gezielt 38 Stichwörter
der Rezeptzutaten ab (`KAUFDA_WORTE`) – also nicht das ganze Prospekt, das
steht auch in der App. Dasselbe Angebot aus den Prospektvarianten zählt
einmal; was kaufDA nicht unter Lebensmittel führt, fliegt raus. Antwortet
kaufDA zwischendurch nicht (503), wartet der Lauf und macht weiter, nach
dreimal hintereinander hört er auf und behält, was er hat.

kaufDA erlaubt die Nutzung nur privat, **nicht das Veröffentlichen** (AGB
§ 3 e). Darum ist das ein eigener Lauf, `KAUFDA_STADT=… node
werkzeug/angebote.mjs --privat --ziel <pfad>/angebote-privat.json`, dessen
Datei nur im privaten Daten-Repo neben `liste.json` liegt; die Stadt steht
nicht im Code. Die App liest sie mit dem Schlüssel aus `zugang.js`
(`privatLesen` in `js/speicher.js`) und legt sie mit `daten/angebote.json`
zusammen; ohne Schlüssel oder ohne die Datei bleibt es bei Aldi, Lidl,
Kaufland und Penny, und Rewe und Edeka stehen als „gesperrt“ da. Beim
Trennen vergisst das Handy die privaten Angebote.

**Wie günstig ist ein Angebot?** Jede Rezeptzutat hat einen Richtpreis (siehe
Kosten), den üblichen Discounter-Preis. Daran misst die App jedes Angebot
(`angebotRabatt` in `js/angebote.js`): bei gleicher Einheit je Einheit, sonst
je Gramm über das Kaufgewicht (Zucchini 300 g das Stück, Zitrone 110 g statt
der 30 g Saft aus den Nährwerten, Dosen mit der Füllmenge von 400 g statt
abgetropft). Glas gegen Gramm oder ein Karton Milch lassen sich nicht ehrlich
vergleichen und bekommen keinen Wert. Ab 5 % günstiger steht die Plakette
„−24 %“ am Angebot, bei Packungen in Gramm oder Litern dazu der Preis je kg
oder l. „Beste zuerst“ ist eine Liste über alle Läden, danach sortiert
(Unvergleichbares unten); „Nach Laden“ sortiert innerhalb jedes Ladens
danach; die Wahl merkt sich das Handy. „Hähnchen“ heißt: Brust und Keule aus
dem Katalog und anderes rohes Hähnchen (Schenkel, Flügel, Minutenschnitzel),
nichts Paniertes oder Fertiges (`istHaehnchen`).

**Empfehlung:** Für die offenen Einträge der Einkaufsliste rechnet die App je
Laden, was dessen Angebote sparen – Rabatt mal Richtpreis der gebrauchten
Menge (`ladenWahl`) – und nennt den Laden mit der größten Ersparnis, die
Zutaten dazu und die nächsten zwei Läden; „Zu Aldi“ wählt ihn. Darunter
**„Nur in einen Laden?“**: je Laden das beste Rezept, wenn man nur dort
einkauft – das mit den meisten Zutaten dort im Angebot, bei Gleichstand das,
was am meisten spart (`besteJeLaden`). Antippen (oder einen Laden bei „Wo
gehst du hin?“ wählen) macht daraus „Nur Aldi – das beste Rezept diese
Woche“: das Rezept mit seinen Zutaten im Angebot und der Ersparnis pro Box,
„Auf die Liste“, zwei weitere und was eure Liste dort spart. Ohne Liste:
der Laden, der für eure Rezepte im Schnitt am meisten spart. Gerechnet ist
nur mit den Angeboten; ist es Rewe, Edeka oder Kaufland, steht dabei, dass
der Rest beim Discounter meist weniger kostet. Oben im Reiter springt
**„Passt zu euren Rezepten“** (mit der Zahl der Rezepte) direkt dorthin.

**Auf der Einkaufsliste** steht oben, in welchem Laden die offenen Einträge
mit den Angeboten am günstigsten sind (dieselbe Rechnung, mit den nächsten
zwei Läden). Unter jedem offenen Eintrag, der gerade irgendwo im Angebot ist
(`angeboteJeZutat`): wo er am günstigsten ist („−24 % am günstigsten bei
Aldi: 600 g 5,19 € · 8,65 €/kg“ – „am günstigsten“ nur, wenn es wirklich
günstiger ist als der übliche Discounter-Preis, sonst „im Angebot bei …,
teurer als sonst“), beim gewählten Laden, wenn der ihn auch im Angebot hat
(„Bei Lidl: 400 g 3,79 € · 9,48 €/kg −16 %“), und wo sonst noch („Auch:
Edeka 9,90 €/kg · Rewe 9,99 €/kg“). Eigene Einträge erkennt die App am
Namen („Hähnchenbrust“). „Passt zu euren Rezepten“ rechnet mit demselben
Vergleich.

**Preisalarm:** Die Glocke an einem Angebot setzt einen Wunschpreis – den
Preis dieses Angebots je kg, l oder Stück; in der aufgeklappten Zeile der
Einkaufsliste lässt er sich eintippen. Rezeptzutaten erkennt der Alarm am
Katalog-Schlüssel, Eigenes am Namen („Dino Nuggets“). Oben im Reiter stehen
die Angebote dieser und der nächsten Woche, die darunter liegen, je Alarm
das günstigste („Hähnchenbrustfilet 8,65 €/kg bei Aldi · Wunsch höchstens
9,00 €/kg“); kommen neue, gibt es eine Push-Nachricht (siehe unten).
Gespeichert für beide unter `preisalarm` (höchstens 60, `preisalarmTreffer`
in `js/angebote.js`).

**Preisverlauf:** Bei jedem Angebots-Lauf schreibt
`werkzeug/preisverlauf.mjs` aus der Git-Historie von `daten/angebote.json`
nach `daten/preisverlauf.json`, wie günstig jede Rezeptzutat in jeder
Kalenderwoche im Angebot war (je kg, l oder Stück, das günstigste, die
letzten 26 Wochen – nur die öffentlichen Angebote, nichts von kaufDA). Daraus
steht am Angebot und auf der Liste „Tiefstpreis seit 8 Wochen“ oder „so
günstig wie seit 5 Wochen nicht“ (`js/preisverlauf.js`; ab drei Wochen, und
nicht, wenn es teurer ist als das, was ihr sonst zahlt). Der Verlauf
wächst mit jeder Woche – am Anfang steht dort noch nichts.

Getränke, Süßes, Drogerie,
Fisch und Putenhack fliegen raus (Schweinefleisch zum Kochen bleibt, Wurst,
Fleischkäse und Aufschnitt nicht; gemischtes Hack zählt nie als Rinderhack);
jedes Angebot bekommt, wenn es eine
Rezeptzutat ist, den Katalog-Schlüssel (`schluesselRaten` in
`js/angebote.js`, mit Sperre für Verarbeitetes wie Saucen und Chips). Die
Ansicht zeigt erst die Rezeptzutaten, auf Wunsch nur Hähnchen oder alle
Lebensmittel, mit Suche; abgelaufene verschwinden von selbst. Fällt eine Quelle aus, bleiben
ihre alten Angebote, solange sie gelten.

Dazu **eigene Angebote**: Prospektseite fotografieren oder Screenshot aus
der Supermarkt-App, die KI (derselbe Schlüssel wie bei der Resteverwertung)
liest sie aus – oder eine getippte Zeile je Angebot („Aldi Hähnchenbrustfilet
1 kg 7,49“), die liest die App selbst. Die liegen in `liste.json` unter
`angebote` (für beide, mit Name und Datum).

Darunter **„Passt zu euren Rezepten“**: die Rezepte, deren Zutaten im
Angebot sind, mit der Ersparnis pro Box gegen die Richtpreise, antippen
öffnet das Rezept. Und **„Neues Rezept aus den Angeboten“**: die
Resteverwertung im Modus „angebote“ – die KI baut ein Rezept um die
Angebote herum (alles zu kaufen, nichts „vorhanden“), die App rechnet es
auf die Ziele, „Neuer Vorschlag“ bringt das nächste.

### Belohnung

Ist Vorbereiten oder Kochen komplett abgehakt, kommt unten ein Satz („Mise
en place steht – ab jetzt wird's entspannt“), ebenso beim letzten Haken auf
der Einkaufsliste. **Fällt das letzte Häkchen eines Rezepts** (oder „Heute
gekocht“), läuft ein Tier auf den Bildschirm: ein echtes Foto oder ein kurzer
Clip aus freien Quellen ohne Schlüssel (random.dog – auch Videos –, dog.ceo,
thecatapi, cataas, randomfox, bunnies.io, capy.lol), dazu Konfetti,
Vibration, ein kurzes Klingeln und ein Spruch aus rund 55 (`js/lob.js`).
Tier und Spruch wechseln: Was zuletzt dran war, merkt sich das Handy, dasselbe
Rezept wird frühestens nach 8 Stunden wieder belohnt. „Noch ein Tier“ holt
das nächste. Das Tier wird vorgeladen, sobald ein Rezept offen ist; ohne
Netz kommt ein gemaltes. Im Datensparmodus gibt es nur Fotos, keine Clips.

### Bilder

**Rezepte** haben ein Foto – von einer KI gemacht, nicht fotografiert (im
Rezept steht „KI-Bild“ dran): Cloudflare Workers AI mit FLUX.1 [schnell] im
Gratis-Kontingent (10 000 „Neurons“ am Tag, ein Foto braucht gut 75).
`werkzeug/bilder.mjs` beschreibt je Rezept auf Englisch, was in der Box ist
(`MOTIVE`; immer eine Glasbox von oben auf hellem Holz, kein Text, keine
Hände), und legt das Foto 800 × 600 als WebP nach `bilder/rezepte/<id>.webp`
(30–50 KB); `werkzeug/rezepte.py` trägt es mit Prüfsumme als `bild` ein
(`bilder/rezepte/chili.webp?v=…`). Das läuft als GitHub Action
„Rezeptfotos“ (`.github/workflows/bilder.yml`), sobald sich
`daten/rezepte.json` ändert – ein neues Rezept bekommt sein Foto also von
selbst, bis dahin zeigt die Karte Bildchen seiner Hauptzutaten. Gefällt
eins nicht: Actions → Rezeptfotos → Run workflow mit der Rezept-id, dann
kommt ein neues. Der Lauf braucht die Secrets `CF_ACCOUNT_ID` und
`CF_API_TOKEN` (API-Token mit dem Recht „Workers AI“).

**Gewünschte, KI- und Amys Rezepte** (seit v91) bekommen ihr Foto von der
Action „Fotos für Wünsche“ (`.github/workflows/eigene-fotos.yml`,
`werkzeug/eigene-fotos.mjs`): Sie läuft stündlich, liest `katalog.json` und
`liste.json` (`ki`, `amy`) aus dem Daten-Repo mit dem Secret `DATEN_TOKEN`
(Fine-grained Token, nur Boxenstopp-Daten, *Contents: Read-only*) und macht
mit demselben Modell ein Foto für jedes Rezept, das noch keins hat. Das Motiv
sind Name, Beschreibung (bis zum ersten Gedankenstrich) und die sichtbaren
Zutaten – ohne Vorrat, Salz, Öl und Wasser; bei Amy ein Teller statt der Box,
ihre Notizen nie. Die Fotos liegen öffentlich unter `bilder/eigene/<id>.webp`
(Tobi, 19.11.2026: „wir können alle unsere Infos ruhig veröffentlichen“),
`daten/fotos.json` verzeichnet sie (`{ v, fotos: { <id>: { bild, q } } }`,
`q` hängt am Namen: Heißt ein Rezept anders, kommt ein neues Foto; ist es weg,
fliegt sein Foto raus). Höchstens 25 je Lauf, ins Protokoll kommen nur ids.
Die App lädt `daten/fotos.json` beim Start mit (`fotoVon` in `js/bilder.js`):
Katalogkarte, Rezept, „Läuft gerade“, Essensplan und Amys Kreis zeigen das
Foto, solange es fehlt oder nicht lädt, die Bildchen. Ein Foto neu machen:
Actions → Fotos für Wünsche → Run workflow mit der id. Ohne `DATEN_TOKEN`
tut die Action nichts. Ein Rezept aus der Resteverwertung bekommt ein Foto
erst, wenn es behalten ist.

**Zutaten** haben auf der Einkaufsliste und im Rezept ein Bildchen: Fluent
Emoji von Microsoft (MIT-Lizenz, `bilder/zutaten/LIZENZ.txt`), als SVG aus
dem npm-Paket `@iconify-json/fluent-emoji`. Welche Zutat welches bekommt,
steht in `js/bilder.js` – erst der Katalog-Schlüssel, dann Stichwörter im
Namen (für eigene Einträge wie „Bananen“ oder „Zahnpasta“), sonst die
Abteilung. Ein neues Bildchen: dort eintragen, dann `npm install && node
werkzeug/zutaten-bilder.mjs`.

**Angebote** zeigen das Produktfoto, das in den Daten des Ladens steht
(Aldi, Kaufland, Penny, kaufDA; bei Lidl liest die KI nur Text aus den
Seitenbildern). Die App holt es direkt vom Bildserver des Ladens, ohne
Referrer; fehlt es oder lädt es nicht, steht das Bildchen der Zutat da.

Offline (`sw.js`): Ohne Netz soll alles da sein, was man zuletzt sehen
konnte.

| was | wie |
| --- | --- |
| **die App** | Seite und Code beim Installieren ganz (SHELL) und danach nur aus dem Vorrat ihrer Fassung (seit v120, siehe „Seite und Code aus einer Fassung“); fehlt beim Update eine Datei (schlechtes Netz) oder läuft die Auslieferung noch, gilt das Update nicht – die alte, vollständige Fassung bleibt, der Browser versucht es später noch einmal |
| **Bildchen** | kommen schon beim Installieren mit (Liste in `bilder/zutaten/alle.json`), damit die Liste auch im Laden ohne Netz vollständig ist |
| **Rezepte, Angebote, Preisverlauf** | `daten/*.json` in einem eigenen Vorrat, der Updates der App übersteht (bis v39 lagen sie im Vorrat der Fassung und waren nach einem Update weg, bis die App sie neu lud – beim Update ziehen sie um); gefragt wird mit „no-cache“: unverändert nur ein kurzes 304 statt 600 KB |
| **Rezeptfotos** | alle 50 (und die aus `daten/fotos.json`) in einem eigenen Vorrat, der Updates übersteht – der Worker holt sie von selbst nach jedem frischen `rezepte.json`, nicht erst beim Ansehen (vorher fehlten ohne Netz 40 von 50); ein neues Foto hat eine neue Adresse, das alte fliegt raus; fehlt doch eins, steht das Ersatzbild aus den Zutaten-Bildchen da |
| **schlechtes Netz** | die App geht sofort auf, sie fragt dafür kein Netz (seit v120; vorher wartete die Seite bis zu 4 s). Daten: erst das Netz, aber nach 4 s ohne Antwort aus dem Vorrat (die späte Antwort kommt trotzdem noch hinein) |
| **Links** | eine Seite, die mit `#zugang=…` oder `#bildschirmzeit=…` geöffnet wird, kommt aus dem Vorrat, abgelegt wird davon nichts (v78 bis v119 ohne den Teil hinter `#`; vorher stand dort die Adresse samt Schlüssel bzw. Kennung, bis die App das nächste Mal ohne Link mit Netz geladen wurde) |
| **die Liste** | wie zuletzt gesehen aus dem localStorage (`js/speicher.js`), Änderungen warten, bis wieder Netz da ist |
| **Fotos der Sachen** | einmal geholt in einem eigenen Vorrat (`boxenstopp-sachen-v1`), der Updates übersteht (`js/ansicht-inventar.js`) – seit v83 teilen ihn Boxenstopp und die Sachen-App, keiner der beiden Worker räumt ihn weg; die eines Gasts im Dashboard nur, solange es offen ist |
| **die Sachen-App** | hat seit v83 ihren eigenen Worker (`sachen/sw.js`, Bereich `/Boxenstopp/sachen/`, Vorräte `sachen-…`, siehe `sachen/README.md`) – der gibt die App nur aus seinem Vorrat, immer als Ganzes, eine neue Fassung nur mit neuer `VERSION`. Dieser hier fasst unter `sachen/` nichts an – vor allem bekommt `/Boxenstopp/sachen/` ohne Netz nie Boxenstopps Seite (bis ihr eigener Worker da ist, geht es ans Netz) – und lässt beim Aufräumen alles stehen, was nicht mit „boxenstopp-“ beginnt; ein Fenster der Sachen-App zählt beim Antippen einer Mitteilung nicht als Boxenstopp |

Auffrischen: Beim Öffnen sowieso; kommt die App nach einer halben Stunde
oder mehr wieder nach vorn, holt der Worker Rezepte, Angebote,
Preisverlauf und fehlende Fotos frisch in den Vorrat und schaut nach einer
neuen Fassung – fürs nächste Öffnen ohne Netz. Auf Android (Chrome, als App
installiert) darf er das auch im Hintergrund (Periodic Background Sync,
`boxenstopp-aktualisieren`, wie oft entscheidet Chrome – meist ein paarmal
am Tag oder seltener); iPhone und iPad lassen das bei Web-Apps nicht zu.
Die gemeinsame Liste frischt sich nicht im Hintergrund auf: Dafür bräuchte
der Worker den GitHub-Schlüssel, und der bleibt im localStorage der Seite.

### Seite und Code aus einer Fassung

Seit v120 (30.12.2026). Claude, nach einem Fehler in Tobis Tutto: „‚Meine
Apps‘ holt Updates noch auf dieselbe anfällige Art, deine anderen Apps
vermutlich auch. Soll ich das dort auch beheben?“ – Tobi: „Jo“.

**Vorher** holte `sw.js` die Seite frisch vom Netz, den Code aber aus dem
Vorrat, und erneuerte dabei jede Datei nebenbei einzeln. Beim ersten Öffnen
nach einem Update lief also die neue Seite mit dem alten Code, bis der neue
Worker übernahm und die App neu lud. Meistens merkt man das nicht. Heißt aber
in der neuen Seite etwas anders, das der alte Code beim Start braucht, bricht
er ab, bevor er auf den neuen Worker hört, und die App bleibt stehen, bis man
sie noch einmal öffnet. In Tutto ist das passiert. Hier ging es beim
Nachstellen glimpflich aus (umbenanntes `#grid`: eine Sekunde leere Seite,
dann lud die App neu), aber nur, weil der Fehler erst nach dem Anmelden kam.

**Jetzt** kommt beides immer aus derselben Fassung:

- **`sw.js` liefert auch die Seite aus dem Vorrat.** Die App geht dadurch
  sofort auf, auch bei schlechtem Netz im Laden. Neue Fassungen kommen wie
  bisher von selbst: Der Browser sieht beim Öffnen nach, der neue Worker
  richtet sich im Hintergrund ein, die Seite lädt einmal neu.
- **Eingerichtet wird nur eine ganze Fassung** (`fuellen()`): erst alles aus
  `SHELL` holen, dann prüfen, dass Seite und Code zu `VERSION` gehören, dann
  ablegen. Die Bildchen der Zutaten kommen danach; fehlt eins, gilt das
  Update trotzdem.
- **Fehlt die Seite im Vorrat, füllt er sich neu.** Eine andere App unter
  derselben Adresse kann ihn weggeräumt haben, oder der Browser brauchte
  Platz. v120 sah nur nach, ob es ihn gibt – war er leer wieder da, weil eben
  noch eine Anfrage unterwegs war, blieb er leer. Behoben in v121, eine Stunde
  später: Der Test war ab und zu rot.
- **Geräte mit einem Worker bis v119** bekommen die neue Seite noch von dem
  alten. Das Skript ganz oben in `index.html` merkt das (im Vorrat liegt noch
  eine ältere Fassung) und zeigt die alte Seite, die zum alten Code gehört,
  bis der neue Worker übernimmt. Es muss stehen bleiben: Wer die App lange
  nicht geöffnet hat, kommt mit einem alten Worker zurück.
- **Sicherheitsnetz:** Läuft eine Fassung gar nicht an, lädt die Seite von
  selbst neu, sobald die nächste da ist.
- **Einmal neu laden je Fassung, nicht je Sitzung.** Die App vom
  Startbildschirm bleibt tagelang dieselbe Sitzung; kamen darin zwei
  Fassungen, lud sie nur für die erste von selbst neu.

Die Fassung steht damit an drei Stellen, die zusammen hochgezählt werden:
`VERSION` in `sw.js`, `FASSUNG` in `js/app.js` und oben in `index.html`
(`test-offline.mjs` vergleicht sie). Die Sachen-App ist nicht betroffen: Ihr
Worker gibt sie seit v83 nur als Ganzes heraus.

### Haushalt

> „Lass uns unten noch nen tab "Haushalt" einbauen wo sie sagen kann was sie
> so für haushaltssachen brauch und auf die Einkaufsliste packen kann, dann je
> Raum oder je putztag oder so ne abhakbare Auflistung was man alles machen
> muss und regelmäßige Wiederholung der putztage mit Push Nachricht zb "heute
> ist Küche dran" und Verbindung mit ihrem Microsoft to do"

Der Reiter `js/ansicht-haushalt.js`, die Rechnung ohne DOM in `js/haushalt.js`
(welcher Tag dran ist – dieselbe für die App, die Push-Nachricht und To Do).

**Putzplan.** Ein Putztag hat einen Namen, einen Raum (mit Bildchen,
Aufgaben und Material zum Anfangen: Küche, Bad, Wohnzimmer, Schlafzimmer,
Flur, Arbeitszimmer, Wäsche, Balkon, ganze Wohnung, Sonstiges), seine
Aufgaben (je Aufgabe: jedes Mal oder nur jedes 2., 3. oder 4. Mal), was man
dafür braucht (Material), die Wochentage, wie oft (jede Woche, alle 2, 3
oder 4 Wochen – ab dem ersten Mal), wer ihn macht (ihr beide oder einer; die Namen kommen aus `leute` in
liste.json, jedes Gerät trägt sich einmal ein) und wann die Erinnerung
kommt (morgens gegen 7:30, mittags gegen 12, abends gegen 17:30 oder
keine). Ohne Wochentag steht er unter „Zwischendurch“ – eine Liste zum
Abhaken, wann es passt; erledigt bleibt sie, bis jemand neu anfängt.

| oben | was |
| --- | --- |
| **Heute** | was heute dran ist, mit Fortschritt (3/7); erledigt mit Haken und von wem |
| **Noch offen** | dran gewesen, nicht fertig („seit Do offen“) – bis der nächste Tag kommt, dann fängt er frisch an |
| **Demnächst** | wann als Nächstes („morgen“, „Mi“, „So 8.11.“); abhaken geht schon vorher – das gilt dann für den nächsten Tag |
| **Zwischendurch** | ohne festen Tag |

> „Wenn man zb das bad machen will dann soll das als eigenes Fenster geöffnet
> sein, nicht so eingebettet – man soll auch selbst einzige Bestandteile einer
> Aufgabe hinzufügen können und austauschen usw – wenn man zb bad putzen macht
> soll am anfang stehen was für Materialien man alle brauch – man soll
> einstellen können dass bestimmte Bestandteile nur jedes zweite mal gemacht
> werden müssen zb amatruren putzen oder so“

Die Putztage stehen als Karten da; antippen öffnet den Putztag im **eigenen
Fenster** (wie der Kochmodus, `dialog#putzmodus`):

| im Fenster | was |
| --- | --- |
| **oben** | Raum, Name, wann („Heute · jeden Samstag · ihr beide“), Fortschritt, ×  |
| **Das brauchst du** | das Material – antippen: liegt bereit (je Gerät und Putztag); der Wagen: fehlt, auf die Einkaufsliste (und unter die Haushaltssachen), nochmal: wieder runter. Ohne Material: „Vorschlag für Bad übernehmen“ |
| **Aufgaben** | was an dem Tag dran ist, zum Abhaken; darunter eingeklappt „Diesmal nicht dran“ (jedes 2. Mal – wieder am Sa 15.11.), abhaken geht trotzdem |
| **unten** | „Alles erledigt“ (bzw. „Doch nicht erledigt“, ohne festen Tag „Neu anfangen“) und „Bearbeiten“ |

Das letzte Häkchen schließt das Fenster, dann kommt das Tier. **Bearbeiten**
zeigt im selben Fenster den Editor (auch für einen neuen Putztag): Raum,
Name, Material (✕ weg, Feld + „Dazu“, Vorschläge des Raums), Aufgaben (✕
weg, „+ Aufgabe“, Enter springt in die nächste Zeile, ↑ ↓ umstellen, je
Aufgabe „jedes Mal“ bis „jedes 4. Mal“, Vorschläge), Tage, Wer, Erinnerung.
Ein anderer Raum tauscht Aufgaben und Material, solange sie noch die Vorlage
sind. Abbrechen (und Esc) führt zurück zum Putztag; Speichern auch, ein
neuer Putztag schließt das Fenster. Was das andere Handy abhakt, kommt im
offenen Fenster an; der Editor bleibt dabei stehen.

**Jedes 2. Mal** zählt nach dem Kalender (`durchgang` in `js/haushalt.js`:
der wievielte Putztag seit dem ersten Mal, verpasste mit): beim ersten Mal
alles, dann im Wechsel. Erledigt ist ein Tag, wenn abgehakt ist, was an ihm
dran ist („Alles erledigt“ hakt genau das ab); die Erinnerung und To Do
zählen ebenso nur, was dran ist. Eine ältere App-Fassung kennt Material und
„jedes“ nicht und ließe beides beim Schreiben weg – die neue legt es dann
wieder dazu (`planNachtrag` in `js/liste.js`, wie bei den anderen neueren
Teilen von liste.json).

Der Titel sagt, was los ist: „Heute ist Küche dran“, „Heute sind Küche und
Bad dran“, „Für heute ist alles geputzt“, „Heute ist nichts dran“ mit „Als
Nächstes: Bad am Sa“. Unten am Reiter die Zahl der Putztage, die bei dir
heute dran oder offen sind. Das letzte Häkchen bringt ein Tier mit eigenen
Sprüchen („Blitzblank. Du bist ein Profi.“, `PUTZ_SPRUECHE` in
`js/lob.js`), je Putztag und Tag einmal. Leer gibt es zum Anfangen die
Räume und **einen Vorschlag** (Küche Mo und Do, Wohnzimmer Mi, Bad Sa,
Schlafzimmer alle 2 Wochen So, ganze Wohnung alle 4 Wochen Sa – ab morgen,
alles änderbar).

Abhaken gilt für den Tag, der gerade dran ist (`stand` je Putztag in
liste.json: `datum`, `haken`, `fertig`, `verlauf` der letzten sechs
erledigten Tage). Ein neuer Tag fängt frisch an, ein älterer ändert nichts
mehr; fallen Aufgaben im Editor weg, fallen ihre Haken mit.

**Haushaltssachen.** Nach Bereichen (Küche, Bad & Pflege, Putzen, Wäsche,
Sonstiges) eure eigenen und Vorschläge (gestrichelt). Antippen setzt es auf
die Einkaufsliste (Abteilung Haushalt, wenn die App sie nicht besser kennt),
nochmal antippen nimmt es wieder runter – ein Vorschlag wird dabei zu einer
eigenen Sache. Oben ein Feld für Neues („Kackbürste“ landet unter Putzen),
„Eigene bearbeiten“ vergisst einzelne. Steht etwas schon offen auf der
Liste, kommt es nicht doppelt – das gilt jetzt auch für das Feld unter der
Einkaufsliste („Steht schon drauf“).

**Erinnerung „Heute ist Küche dran“** – eine Push-Nachricht (Art
„Putzplan“) an den, der eingetragen ist, sonst an beide, mit dem, was noch
offen ist; antippen öffnet den Reiter. Sie kommt aus `haushalt.yml` im
Daten-Repo (`werkzeug/push.mjs --haushalt`): je Tageszeit zwei Läufe (einer
für Sommer-, einer für Winterzeit), es schickt der erste, der in die
Berliner Stunden fällt (morgens 7–11, mittags 12–16, abends 17–22); was
gemeldet ist, steht in `push.json` (`putz|<id>|<tag>`). Schon vorher
erledigt: keine Erinnerung. Ältere Abos (vor dem Putzplan gewählt)
bekommen sie mit (`kennt` in push.json: die Arten, die es beim Wählen gab).

**Microsoft To Do** (`werkzeug/todo.mjs`, `js/ansicht-todo.js`). Ist ein
Putztag dran (heute oder noch offen), steht er in To Do als Aufgabe, fällig
an seinem Tag (Mitternacht UTC – To Do zeigt den Tag ohne Umrechnung), seine
Aufgaben als Schritte. Abhaken geht in beide Richtungen, auch die ganze
Aufgabe; was beide zugleich ändern, kommt beides an. Steht Material am
Putztag, steht es oben in der Notiz der Aufgabe („Das brauchst du: …“);
Schritte sind nur die Aufgaben, die an dem Tag dran sind.

> „Wir haben ja gemeinsame to do Liste. Kann ich nicht also selbst machen und
> es wird ihr immer zugeordnet oder so?“

Wohin, wählt man nach dem Verbinden (`haushalt.todoZiel` je Person; der
Lauf schreibt die Listen der Person nach `todo.json`, die App zeigt sie):
**eine neue Liste „Haushalt“** – dann stehen dort die eigenen Putztage
(eingetragen oder beide) – oder **eine vorhandene**. Ist die geteilt
(`isShared`), stehen dort **alle** Putztage, und wer eingetragen ist, steht
im Titel („Bad · Amy“, „Küche“ für beide): Zuweisen kann eine App in To Do
nicht, Graph kennt kein „zugewiesen an“. Dann reicht es, wenn einer
verbunden ist – die andere sieht die gemeinsame Liste in ihrem To Do und
hakt dort ab; die App sagt ihr „für dich ist hier nichts zu tun“. Wer in
der gemeinsamen Liste abgehakt hat, verrät Graph nicht: Die App nimmt den,
der eingetragen ist (bei „beide“ ohne Namen). Eine andere Liste wählen
räumt die offenen Aufgaben aus der alten; gibt es die gewählte nicht mehr,
fragt die App neu, statt woanders anzulegen. Die Wahl gilt auch nach einem
neuen Verbinden.

| Fall | in To Do |
| --- | --- |
| Putztag dran | eine Aufgabe mit Schritten (in der eigenen Liste die eigenen, in der gemeinsamen alle) – „Zwischendurch“ und „demnächst“ nicht |
| in der App abgehakt | der Schritt hakt sich ab, erledigt: die Aufgabe |
| in To Do abgehakt | kommt in die App, mit Namen; erledigt: der Putztag ist erledigt (auch beim anderen und in seinem To Do) |
| nächster Tag, erledigt | eine neue Aufgabe; die erledigte bleibt |
| nächster Tag, nicht fertig | dieselbe Aufgabe rückt weiter und fängt frisch an |
| in To Do gelöscht | bleibt an diesem Tag weg, am nächsten kommt sie wieder |
| Liste gelöscht | wird neu angelegt, mit dem, was gerade dran ist |
| Putztag geändert, gelöscht, jetzt beim anderen | Titel, Schritte und Notiz ziehen nach; offen weg |
| Microsoft bremst oder ist weg | nichts kaputt, der nächste Lauf holt es nach |
| Anmeldung gilt nicht mehr | „abgelaufen“ – kein Aufruf mehr, bis neu verbunden |
| Trennen | offene Aufgaben weg, erledigte und die Liste bleiben |

Abgeglichen wird in `haushalt.yml` (sechsmal am Tag, mit den Erinnerungen)
und gleich, wenn die App „· To Do“ an die Commit-Nachricht hängt
(`todoNoetig` in `js/liste.js`: jemand will verbinden, trennen oder
abgleichen, oder am Putzplan hat sich etwas getan und jemand ist
verbunden). Wie bei der Workout-App: Anmeldung mit Gerätecode, nur
persönliche Konten (`consumers`), eine eigene App-Registrierung bei
Microsoft mit öffentlichen Clientflows und `Tasks.ReadWrite` – ihre App-ID
trägt einer von euch einmal in den Einstellungen ein (`haushalt.todoApp`,
kein Geheimnis). „Verbinden“ schreibt den Wunsch in liste.json; der Lauf holt
einen Code, legt ihn mit der Adresse in `todo.json` (die App zeigt ihn, mit
„Kopieren“ und „Code bei Microsoft eingeben“) und wartet, bis die Anmeldung
durch ist (höchstens 15 Minuten); danach die Wahl der Liste. Der Erneuerungs-Token – Microsoft gibt
bei jedem Gebrauch einen neuen aus – steht nur verschlüsselt in `todo.json`
(AES-256-GCM, Schlüssel per HKDF aus dem Secret `VAPID_PRIVATE_KEY`, das nur
Actions kennt); den Gerätecode und die Zugänge sieht nie jemand, auch nicht
das Protokoll. Was aus To Do kommt, legt der Lauf wie die App auf
liste.json (`rev` + 1), `todoAn` sagt der App, wer verbunden ist. Ohne
Wunsch und ohne Verbundene ruft er Microsoft gar nicht erst.

### Einstellungen

Der sechste Reiter, ganz rechts (breit mit der Liste daneben: das Regler-Symbol oben; der Punkt
„Geteilt“ / „Nur lokal“ oben führt auch hin) – alles, was man einmal
einstellt, an einem Ort (`js/ansicht-einstellungen.js`):

- **Ziel pro Box**, **Boxen pro Rezept** und **Gäste & Überblick:** siehe dort (die Gäste nur in
  der Liste von Tobi und Amy). In einer eigenen Liste fehlen Push und To Do,
  die Karte oben heißt „Deine Liste“, mit „Einführung zeigen“.
- **Gemeinsame Liste:** nicht eingerichtet gleich das Formular (Name,
  Schlüssel), sonst wer du bist, der Stand, „Link für Amy kopieren“, „An Amy
  per WhatsApp“ (bei Amy: für Tobi), „Aufs iPad oder Tablet“ (auf dem iPad:
  „Link für dein Handy kopieren“), „Trennen“. Die Links tragen den Namen
  (`&fuer=`), dort reicht „Einfügen“; kennt die Liste noch niemand anderen,
  heißen sie „Link fürs zweite Handy“ und fragen dort nach dem Namen.
  Über der Einkaufsliste steht nur noch ein Hinweis, solange sie nicht
  eingerichtet ist oder der Schlüssel klemmt – sein „Einrichten“ führt
  hierher. Ein Link mit Schlüssel öffnet die Einstellungen, nach dem
  Verbinden geht es zur Liste.
- **Push-Nachrichten:** siehe unten; GitHub wird erst gefragt, wenn man die
  Einstellungen öffnet.
- **Microsoft To Do:** einmal die App-ID von Microsoft (mit Anleitung), dann
  je Person „Mit Microsoft To Do verbinden“ → Code → „Verbunden“, „Jetzt
  abgleichen“, „Trennen“ (siehe Haushalt). Solange ein Code kommt oder
  angezeigt wird, sieht die App alle paar Sekunden in `todo.json` nach.
- **KI-Schlüssel:** welcher eingetragen ist (Google oder Anthropic, Modell),
  ändern, entfernen (mit Rückgängig); mit Zugang zur Liste „Für alle Handys
  dieser Liste freigeben“ bzw. „Nicht mehr teilen“ (siehe Resteverwertung →
  Einrichten).
- **Darstellung:** die Farbe der App (Blau oder Lila, für die ganze Liste:
  `profil.farbe`); wie das Gerät, hell oder dunkel – je Gerät
  (`boxenstopp.design.v1`, ein kleines Skript im Kopf von `index.html` setzt
  `html[data-design]` schon vor dem ersten Bild, damit nichts flackert; jeder
  dunkle Farbsatz in `css/styles.css` gilt für „wie das Gerät“ und „dunkel“).
  Wo es breit werden kann (ab 980 px, etwa das iPad quer), dazu **Liste
  rechts daneben** oder **Liste als Reiter**: daneben steht die
  Einkaufsliste immer rechts neben allem anderen, ohne Leiste unten; als
  Reiter ist es wie auf dem Handy, nur mittig in Lesebreite und die Rezepte
  zu dritt. Von selbst als Reiter auf dem iPad und anderen Geräten nur zum
  Tippen (Amy fand die Liste rechts unnötig), daneben am Rechner mit Maus. Je
  Gerät (`boxenstopp.liste-daneben.v1`); das Skript im Kopf von `index.html`
  setzt `html[data-breit]` schon vor dem ersten Bild, `kern.js` danach bei
  jedem Drehen und jeder Wahl – alles Breite in `css/styles.css` hängt an
  diesem Merkmal statt an `@media`.
- **Reiter unten:** Rezepte, Amys Rezepte, Einkaufsliste, Angebote und
  Haushalt lassen sich ausblenden (einer bleibt) und mit ↑ ↓ umsortieren – oben in der
  Liste heißt links in der Leiste; die Einstellungen sind immer da, ganz
  rechts. Je Gerät (`boxenstopp.reiter.v1`: `aus`, `reihe`; ein Skript
  gleich hinter der Leiste in `index.html` ordnet sie vor dem ersten Bild; ein neuer Reiter kommt hinten
  dazu). Ausgeblendet heißt auf dem Handy weg – zurück geht es nur hier.
  Bei den Rezepten stehen auf dem Handy nur vier schmale Knöpfe
  „Neues Rezept“, „Resteverwertung“, „Zwei auf einmal“ und „Speisekarte“ (sie haben keinen Reiter); breit, ohne Leiste unten,
  führen dort acht Kacheln zu diesen vier, Amys Bereich, dem Essensplan,
  Haushalt und Angeboten (mit den Zahlen wie am Reiter). Passen die
  Beschriftungen nicht nebeneinander, zeigt die Leiste die Kurzform („Amy“,
  „Plan“, „Liste“); reicht auch das nicht (sieben Reiter auf 360 px), schreibt
  sie etwas kleiner und rückt enger zusammen.
- **Gelernt und gemerkt:** dein Tempo („Tempo vergessen“), die Wege durch
  die Läden (je Laden „Vergessen“), die Preisalarme und eure Preise vom Bon
  (je löschen) – alles mit Rückgängig.
- **Bildschirmzeit:** nur auf einem Gerät, das mit Tobis Widget verbunden
  ist – sonst gibt es die Karte nicht (siehe „Bildschirmzeit“ gleich unten).
- **Über die App:** die laufende Fassung (aus dem Vorrat des Service Workers)
  und „Nach Updates suchen“; hakte in den letzten zwei Wochen etwas, steht
  hier „Zuletzt hakte etwas …“ mit „Fehler kopieren“ (Fassung, Gerät, je
  Fehler Zeit, Teil, Text, Stelle – für iPhone und iPad, die keine Konsole
  haben) und „Vergessen“ (`js/fehler.js`, `boxenstopp.fehler.v1`).

### Bildschirmzeit

Tobi: „Ich will ein eigenes Bildschirmzeit-Widget für meinen Startbildschirm
(Samsung Galaxy S24), weil Androids Bildschirmzeit meine Web-Apps Boxenstopp,
Freizeit und Workout nur als „Chrome“ zählt.“ Und: „Push, Daten und alles
andere in den drei Apps müssen weiter funktionieren wie bisher.“

**Vorher** wusste nur Chrome, dass Boxenstopp offen war – Androids
Bildschirmzeit zählte die App als „Chrome“, zusammen mit Freizeit, Workout und
allem anderen im Browser.

**Jetzt** (v78) meldet Boxenstopp auf einem Gerät, das mit dem Widget
verbunden ist, wie lange es heute zu sehen war. Die Widget-App (Repo
Finanzdienste/Bildschirmzeit) holt das bei Supabase, zieht die drei Web-Apps
bei Chrome ab und zeigt sie mit eigenem Namen und Symbol im Ring.

- **Ohne Verbinden-Link passiert nichts:** keine Anfrage, kein Eintrag im
  Speicher, keine Uhr – und in der App kein Wort davon; die Karte in den
  Einstellungen gibt es dann nicht, auch nicht versteckt. Für Amy, Marielle
  und alle anderen bleibt Boxenstopp, wie es war.
- **Verbunden wird aus der Widget-App** (je App ein Knopf „Verbinden“), die
  `https://finanzdienste.github.io/Boxenstopp/#bildschirmzeit=<Kennung>`
  öffnet. Boxenstopp nimmt den Link als Erstes aus der Adresse – `app.js`
  startet das Modul gleich nach den Importen, vor `start()`, das danach
  `#zugang=`, `#ki=`, `#gaeste=`, Reiter und Rezept liest – und startet, als
  wäre er nie da gewesen; unten steht kurz „Bildschirmzeit verbunden …“. Das
  geht auch bei offener App (`hashchange`; sonst hört kein Teil der App
  darauf). Die bisherigen Links wirken wie vorher, und der neue löst keinen
  davon aus.
- **Die Kennung** (43 Zeichen, von der Widget-App zufällig erzeugt) liegt nur
  im localStorage dieses Geräts unter `bildschirmzeit.boxenstopp`, mit den
  Sekunden der letzten acht Tage, was davon gemeldet ist, wann zuletzt und dem
  letzten Fehler. Sie geht nur an Supabase – nie in `liste.json`, einen Link
  (fürs zweite Handy, Gäste, Umzug), ein Repo oder den Fehlerbericht
  (`js/fehler.js` macht `bildschirmzeit=…` unkenntlich); kein Teil der App
  sammelt den ganzen Speicher ein. Auch der Service Worker legt vom Aufruf
  mit dem Link nichts ab (v78 bis v119 ohne den Teil hinter `#`; davor stand
  dort die ganze Adresse samt Kennung – und bei `#zugang=` samt Schlüssel –,
  bis die App wieder ohne Link geladen wurde). Freizeit und Workout liegen auf derselben
  Adresse (finanzdienste.github.io) und teilen sich den Speicher; ihre
  Einträge (`bildschirmzeit.freizeit`, `bildschirmzeit.workout`) fasst
  Boxenstopp nicht an.
- **Gemessen** wird nur, solange die App zu sehen ist (alle 15 s; eine Lücke
  zählt höchstens 60 s, falls das Handy schlief, ohne dass die Seite es
  merkte; an Mitternacht geteilt). Geschickt wird der Tagesstand an
  `bildschirmzeit_melden` (dasselbe Supabase-Projekt wie die Kosten für
  „Frag mal“, der öffentliche Schlüssel im Kopf `apikey`): alle 5 Minuten,
  beim Zurückkommen und beim Wegschalten (mit `keepalive`, gut 100 Byte),
  gleich nach dem Verbinden auch mit 0, damit die Widget-App „verbunden“
  sieht. Supabase nimmt je Tag den größeren Wert – doppelt schicken schadet
  nicht. Die lila Fassung (Marielle) ist derselbe Code und meldet genauso als
  `boxenstopp`. Der Service Worker fasst die Anfragen nicht an (fremde
  Adresse, POST).
- **In den Einstellungen**, nur verbunden: die Karte **Bildschirmzeit** nach
  der Waage – „Verbunden mit deinem Widget. Heute 1 Std. 5 Min. offen,
  zuletzt gemeldet um 14:05.“ (vor der ersten Meldung „noch nichts
  gemeldet“; war die letzte an einem anderen Tag, mit Datum), kam die letzte
  nicht durch, darunter „Zuletzt nicht durchgekommen: kein Netz.“ (oder
  „Fehler 503“), und **Trennen**. Sie zeichnet sich neu, wenn das Modul etwas
  meldet und die Einstellungen offen sind.
- **Trennen:** der Knopf auf der Karte – die App misst und schickt nichts
  mehr, `bildschirmzeit.boxenstopp` ist weg; die Zahlen bei Supabase bleiben
  (löschen kann sie die Widget-App). Hat die Widget-App ihre Daten gelöscht,
  antwortet Supabase `false`, dann trennt sich Boxenstopp von selbst
  („Bildschirmzeit getrennt: Die Widget-App kennt diese Verbindung nicht
  mehr.“). Wieder verbinden: in der Widget-App noch einmal „Verbinden“.

**Warum so:** Android sieht in Chrome nicht, welche Web-App gerade vorn ist –
das weiß nur die App selbst (`visibilityState`). Verbunden wird über einen
Link aus der Widget-App, damit niemand außer Tobi etwas einrichten muss und
die App ohne ihn still bleibt. Gemeldet wird der Tagesstand statt eines
Zuwachses, damit nichts doppelt zählt, wenn eine Meldung zweimal ankommt.

**Wo der Code liegt:** `js/bildschirmzeit.js` ist eine wortgleiche Kopie aus
dem Repo **Finanzdienste/Bildschirmzeit** (`web/bildschirmzeit.js`, dort mit
eigenen Tests und dem SQL für Supabase) – dieselbe Datei in Boxenstopp,
Freizeit, Workout und der Bewerbungszentrale; geändert wird nur dort, dann in
alle vier kopiert. Seit v87 die Fassung, die die Bewerbungszentrale als vierte
App kennt (Tobi, 19.11.: „Hab nh zusätzliche App die noch nicht connected
ist. Geht um die Bewerbungs app“) – für Boxenstopp ändert sich nichts.
`js/ansicht-bildschirmzeit.js` bindet sie hier ein (Start, Karte, Trennen).

**Geprüft** in `tests/test-bildschirmzeit.mjs`, gegen eine nachgebaute
Supabase-API (`BILDSCHIRMZEIT` in `tests/hilfe.mjs` lässt keinen Test an die
echte) und mit erfundenen Kennungen – siehe „Tests“.

### Für Tobis „Meine Apps“ (v100)

Tobi, 26.11.2026: „Boxenstopp soll natürlich auch marielle und Amy melden“.
Gemeint ist seine Übersicht über alle Apps
(<https://finanzdienste.github.io/Apps/>, Repo Finanzdienste/Apps). Dort sah
man bis dahin nur ihn, über die Bildschirmzeit.

**Neu erhoben wird nichts.** Das Dashboard (Einstellungen → Gäste & Überblick
→ Aktivität) liest auf Tobis Handy schon aus den Commits der Listen, wer wann
etwas ändert. Amy und den Gästen hat die App das einmal gesagt („Tobi hat
jetzt ein Dashboard … wann du was änderst“, `DASH_HINWEIS`).

`js/aktiv-melden.js` schickt davon an Tobis Supabase-Projekt
(`boxenstopp_aktiv_melden`, SQL im Repo Apps, `tools/apps-uebersicht.sql`):
- **Was:** nur die Zahl der Änderungen je Person, Liste und Tag, für 31 Tage
  (`zeilenFuerUebersicht()` in `js/gaeste.js`), etwa „Amy, haupt, 26.11.,
  3“. Nie, was geändert wurde, nie einen Schlüssel.
- **Wer schickt:** nur Tobis Gerät, also eure Liste und der Name „Tobi“
  (`meldetHier()`). Amys Gerät und das eines Gasts schicken nichts, auch wenn
  es sich „Tobi“ nennt.
- **Wann:** 20 s nach dem Abgleich (`__aktivPause` in den Tests), bei `online`
  und beim Zurückkommen, höchstens stündlich, und nur, wenn sich etwas
  geändert hat (`boxenstopp.aktivgemeldet.v1`).
- **Ohne Netz:** nichts gemerkt; es geht beim nächsten Mal.
- **Kommt der Verlauf einer Liste nicht** (Schlüssel abgelaufen, GitHub
  hakt), steht sie nicht in `p_listen`. Die Übersicht behält dann ihre Tage,
  statt sie zu leeren. Seit v111 gilt das auch, wenn nur der Verlauf der
  zweiten Datei fehlt (`sachen.json` – eure oder die eines Gasts).
- **Liste:** „haupt“ für eure, „gast:<Name>“ für die eines Gasts.
- **Die Sachen-App für sich (v113):** Tobi, 20.12.2026: *„Lass mal Sachen
  und Listen noch ergänzen“* – gemeint ist die Sachen-App („Sachen – Amys
  Listen“). Bis v112 zählten ihre Commits (`sachen.json`, „Amy: Sachen,
  2 Änderungen“) bei der Liste mit, also auf der Karte Boxenstopp. Jetzt
  kommen sie getrennt als „sachen:haupt“ und „sachen:gast:<Name>“
  (`SACHEN` in `js/gaeste.js`, `zSachen` aus `aktivitaetFuerUebersicht()`),
  und „Meine Apps“ zeigt sie als eigene Karte **Sachen**. Fehlt der Verlauf
  nur einer der beiden Dateien, fehlt in `p_listen` nur sie – die andere
  wird gemeldet (bis v112 fehlte dann die ganze Liste). Weil Tobis Gerät die
  letzten 31 Tage jedes Mal neu schickt, sind diese Tage nach dem ersten Lauf
  von v113 auch rückwirkend getrennt. Das Dashboard in der App zählt weiter
  beides zusammen.

Wer Boxenstopp nur öffnet und nichts ändert, taucht so nicht auf. Das ist
Absicht, denn mehr als „wann du was änderst“ wurde niemandem gesagt.

**Die Sachen-App meldet selbst, wann sie offen ist (Sachen v27, v116):**
Tobi, 21.12.2026: *„Marielle war drin aber hier wirds nicht angezeigt“* (mit
einem Bild der leeren Karte Sachen). Zwei Gründe: Tobis Boxenstopp hatte seit
dem 20.12. 17:56 nichts mehr gemeldet (es meldet nur, solange es auf seinem
Handy offen ist), und Öffnen allein zählte nie. Jetzt schickt die Sachen-App
selbst, wann sie offen ist (`sachen/lebenszeichen.js`, Einzelheiten in
`sachen/README.md` „Für Tobis Übersicht“); die Commits aus Tobis Boxenstopp
kommen wie bisher dazu. Über den Listen steht für Amy und die Gäste jetzt
auch: „… und in seiner Übersicht, wann die Sachen-App offen ist“
(`hinweisHTML()` in `js/ansicht-inventar.js`) – darum auch die neue
`VERSION` von Boxenstopp.

**Geprüft** in `tests/test-aktiv.mjs`:
- **In Node:** Zeilen je Person und Tag, Automatik zählt nicht, Marielle
  immer Marielle, nur Zahlen.
- **Im Browser,** gegen die GitHub-Attrappe und eine nachgebaute
  Supabase-Funktion (`AKTIV` in `tests/hilfe.mjs` lässt keinen Test an die
  echte):
  - Tobis Gerät meldet Amy, Marielle und sich
  - nicht noch einmal binnen einer Stunde
  - ohne Marielles Verlauf nur eure Liste und eure Sachen; fehlt nur der
    Verlauf ihrer Sachen-App, fehlen nur ihre Sachen (v113)
  - die Sachen-App für sich: „sachen:haupt“, „sachen:gast:Marielle“, nicht
    mehr bei der Liste mitgezählt (v113)
  - ohne Netz nichts gemerkt, mit `online` nachgeholt
  - Amys und Marielles Gerät schicken nichts

**Was in der Sachen-App passiert – nach „Okay“ (Sachen v29, v119):** Tobi,
25.12.2026, mit einem Bild von „Uhrzeiten von Marielle“: *„Kann man nicht
machen dass ich genau sehen kann was sie so macht?“* Die Sachen-App fragt
Amy und die Gäste einmal „Darf Tobi sehen, was du hier machst?“ (später unten
„Was Tobi sieht“) und schickt erst nach „Okay“, welche Listen und Sachen
geöffnet und was angelegt, geändert (nur welche Felder) oder gelöscht wird –
nie Notizen, nie Suchwörter (`sachen/tun.js`, Einzelheiten in
`sachen/README.md` „Für Tobis Übersicht“). Der Satz über den Listen sagt es
auch („… und, wenn du dort „Okay“ gesagt hast, was du darin öffnest und
änderst“, `hinweisHTML()`) – darum v119. Warum fragen statt nur sagen: Die
Uhrzeiten waren angekündigt, jeder Schritt in ihren Listen geht weiter (wie
Uwes Essen in Mahlzeit). Geprüft in `tests/test-sachen-tun.mjs`.

## Speisekammer

Seit v93 (Marielle: „alles einmal einspeichern, und dann behält er die Sachen“):
oben in Rezepte → **Speisekammer** (früher „Resteverwertung“) steht über dem
Formular, was zu Hause ist – in `liste.json` unter `speisekammer`, für alle an
der Liste (`js/speisekammer.js`, ohne DOM; Ansicht `js/ansicht-speisekammer.js`).
Je Sache: Name, Menge (oder nur „ist da“), seit wann, „muss bald weg“.
Damit sie niemand von Hand pflegen muss:

- **Abhaken auf der Einkaufsliste** legt hinein, was gekauft wurde – ganze
  Packungen, wie bei den Resten (125 g Hack gebraucht, 500 g gekauft); der
  Haken zurück nimmt es wieder heraus. Haushaltssachen nicht.
- **„Heute gekocht“** zieht ab, was das Rezept braucht (auch Öl und Gewürze);
  was auf null geht, ist weg, was ohne Menge da ist, bleibt. Einmal am Tag.
- **Von Hand:** tippen („500 g Hackfleisch, 6 Eier, 1 Packung Feta“ – gelesen
  wie Amys Zutaten, in der Einheit der Rezepte: eine Packung Feta sind 150 g,
  „Hackfleisch“ ist das Rinderhack aus dem Katalog), ein **Foto** von Regal
  oder Kühlschrank (mit KI-Schlüssel: die KI liest Sorte und ungefähre Menge
  ab, `js/kammer-ki.js`), **Strichcode scannen** (v97: derselbe Scanner wie bei
  den Sachen; Open Food Facts nennt Name und Packungsgröße, „Kokosmilch 400 ml“
  kommt so als 1 Dose hinein – kennt keine Datenbank die Nummer, sagt die App
  es und lässt tippen), die Menge antippen und ändern, ☆ „muss bald weg“,
  ✓ „ist alle“ (mit Rückgängig).
- **Muss bald weg** sind angetippte – und Frisches (Fleisch, Kühlregal,
  Gemüse), das seit 4 Tagen da ist. Das steht oben, rot hinterlegt.
- **Kochen damit:** Sachen antippen und „Rezept mit dem Angetippten“ – oder
  nichts antippen und „Mach mir einfach was“. Die Resteverwertung schickt die
  Speisekammer mit: „Unbedingt verwenden: …“ (angetippt), „Am besten
  verwenden (muss bald weg): …“, „Außerdem in der Speisekammer: …“, dazu, was
  im Feld steht. Danach ist nichts mehr angetippt.
- **Auf der Einkaufsliste** steht bei einer offenen Zeile, was schon zu Hause
  ist („zu Hause: 4 Stk“) – vielleicht muss es gar nicht mit.

Im Commit steht nur „Speisekammer“, nie, was drin ist. Höchstens 300 Sachen.
Ohne KI-Schlüssel geht alles außer dem Foto und dem Rezept.

## Resteverwertung

Oben im Reiter Rezepte: aufschreiben oder fotografieren, was im Kühlschrank
und im Vorrat liegt (bis zu 4 Fotos), Portionen wählen (2, 4, 6 oder 8),
sagen, ob dazugekauft werden darf, und Wünsche. Die KI macht daraus **ein**
Rezept im selben Format wie alle anderen – Mise en place mit Schalen, ein
Schritt pro Zeile, Minuten – und mit denselben Regeln: kein Fisch, kein
Putenhack (Schwein und Hüttenkäse gehen – Hüttenkäse, Quark und Skyr in
warmen Saucen nur glatt püriert, sonst werden sie körnig), nicht zu
fleischig – als Richtwert etwa 90 g rohes Fleisch pro Box, mit einem höheren
Eiweißziel anteilig mehr (`fleischJeBox` in `js/ki.js`); wo es passt, bringen
Skyr, Hüttenkäse, Quark, Eier oder Hülsenfrüchte den Rest an Eiweiß, dazu
reichlich Sauce und Gemüse; Geschmack geht vor, ein Fleischgericht darf eins
bleiben –, ordentlich gewürzt. Was ihr mit Daumen hoch oder runter bewertet habt, geht als
Geschmackshinweis mit.

**Damit die Werte wirklich stimmen**, rechnet die App selbst
(`js/ki-rezept.js`): Die KI liefert zu jeder Zutat die Nährwerte pro 100 g und
für Fleisch, Reis, Nudeln, Öl, Käse usw. einen Bereich (min–max, bei
Vorhandenem höchstens, was da ist). Die App verschiebt diese Mengen, bis eine
Box möglichst genau auf 443 kcal / 33 g P / 39 g KH / 15,4 g F kommt
(kleinste gewichtete Abweichung, Fett zählt 1,5-fach), rundet auf schöne
Mengen und setzt sie in die Schritte ein – Claude schreibt Mengen dort als
Platzhalter `{reis}`. Die Leiste über dem Rezept zeigt, was verschoben wurde
(„Basmatireis 250 → 280 g“), und warnt, wenn das Ziel mit dem, was da ist,
nicht erreichbar ist.

Ein Vorschlag steht erst nur auf diesem Handy. **Behalten** legt ihn in
`liste.json` unter `ki` ab, dann sehen ihn beide (Filter „Resteverwertung“,
höchstens 12, das älteste fällt raus). Wer etwas davon auf die Liste setzt,
einen Daumen gibt oder „Heute gekocht“ drückt, behält ihn automatisch. Auf
die Liste kommt nur, was fehlt; Zutaten, die es im Katalog mit derselben
Einheit gibt, teilen sich die Zeile mit den festen Rezepten.

### Neue Rezepte für den gemeinsamen Katalog

Nicht nur die 50: Kachel **Neues Rezept** bei den Rezepten – oder in der
Suche, wenn es etwas nicht gibt („„Kürbissuppe“ als neues Rezept machen“,
startet gleich). Ein Wort reicht, ein ganzer Text auch („was Cremiges mit
Hähnchen und Spinat, ohne Ofen, mit Reis“). Die KI schreibt **ein** Rezept
für 8 Boxen nach denselben Regeln wie bei der Resteverwertung (`js/ki.js`,
modus `wunsch`): Ist der Wunsch nur ein Gericht, wird es eine ganze Mahlzeit
– fehlen ihm fürs Ziel Protein oder Sättigungsbeilage, kommen sie passend dazu
(Kürbissuppe mit Hähnchen, roten Linsen und Baguette; was dazukam, steht im
Rezept). Alles wird eingekauft, in ganzen Supermarkt-Packungen, und die KI gibt
den Mengen mit `anpassbar` großzügig Spielraum.

Das Rezept kommt **gleich in den Katalog, für alle**, die die App nutzen –
Tobi und Amy, Marielle, weitere Gäste – und **jede Liste rechnet es auf ihr
Ziel pro Box und ihre Boxen** (`js/katalog.js`): gespeichert wird es im
KI-Format mit den Mengen, wie die KI sie vorgeschlagen hat; beim Anzeigen
schiebt `mengenAnpassen` die Mengen mit `anpassbar` aufs Ziel der Liste (der
Spielraum wächst mit, wenn das Ziel weit weg ist, wie bei den festen
Rezepten), dann `aufBoxen` auf ihre Boxen. Die Kürbissuppe hat bei Tobi und
Amy 442 kcal pro Box für 8 Boxen, bei Marielle (380 kcal, 2 Boxen) 383 kcal
mit 180 g Hähnchen.

Im Raster stehen neue Rezepte vorn, zwei Wochen lang mit „Neu · von Tobi“,
und der Chip **„Neu dazu“** zeigt alle aus dem Katalog. Im Rezept die Leiste:
wer es sich wann gewünscht hat (der Wunsch selbst steht nicht da – nur
in katalog.json für den nächsten Vorschlag), **Neuer Vorschlag** (derselbe
Wunsch, „diesmal anders als“ das bisherige – es ersetzt das alte) und **Aus
dem Katalog nehmen** (für alle; was davon auf der eigenen Liste steht, geht
mit, „Rückgängig“ holt beides zurück). Anpassen und „Mit KI ändern“ ändern
ein Katalogrezept selbst – an seiner Stelle, für alle („Speichern, für
alle“: dieselbe id mit neuem Datum, der Wunsch von damals und wer es sich
gewünscht hat bleiben, `app.katalogAendern` in `js/ansicht-katalog.js`); was
davon auf der Liste steht, zieht mit. Ohne gemeinsame Liste wird es ein
Vorschlag wie bei der Resteverwertung (Behalten).

**Wo es liegt:** `katalog.json` im Daten-Repo jeder Liste –
`{ v: 1, rezepte: { 'kat-…': { k, wunsch, by, at, ziel } }, weg: { 'kat-…':
{ at, kurz } } }`, höchstens 100 Rezepte. Jedes Gerät liest die Datei seiner
Liste beim Start, wenn die App wieder nach vorn kommt, und solange sie offen
ist jede Minute (mit ETag, unverändert kostet das nichts), und merkt sich den
letzten Stand (`boxenstopp.katalog.v1`). Zwischen den Listen gleicht das
Handy ab, das die Gäste eingeladen hat – nur dort liegen ihre Schlüssel
(`js/ansicht-katalog.js`): alle `katalog.json` lesen, mischen (`katalogMischen`:
was neuer ist, gilt; Herausgenommenes bleibt mit Datum unter `weg`, damit es
nicht aus einer anderen Liste zurückkommt), zurückschreiben, wo etwas fehlt –
beim Start, nach jeder eigenen Änderung und alle fünf Minuten, solange die App
offen ist. Was Marielle sich wünscht, sehen Tobi und Amy also, sobald Tobis
Handy die App offen hat; was Tobi oder Amy sich wünschen, kommt bei Marielle
genauso an. Commits: „Tobi: Katalog – „Kürbissuppe“ dazu“, „… raus“,
„Tobi: Katalog abgeglichen – Kürbissuppe dazu“ (nicht im Dashboard, das liest
nur `liste.json`).

### Speisekarte

Kachel **Speisekarte** bei den Rezepten: Fotos (bis sechs), ein PDF, der Text
oder – mit Gemini – der Link einer Karte. Die KI liest die Gerichte und
schätzt je Portion kcal, Protein, KH und Fett, so wie sie im Restaurant kommt
(mit Beilage und Sauce, Restaurantfett ehrlich mitgerechnet) – bewertet wird
jedes Gericht genau so, wie es auf der Karte steht: Seit v102 gibt es keinen
Tipp zum Bestellen mehr (Tobi: „Ich will nie was an der Bestellung ändern“);
bietet die Karte selbst eine Wahl, ist jede Wahl ein eigener Eintrag – auch
Zusätze, die die Karte zu einem Gericht anbietet („Level up your protein:
Grilled Chicken +2,90 €“ beim Salat, seit v108). Was am nächsten
am Ziel pro Box liegt, rechnet die App (`js/speisekarte.js`, dieselbe
Abweichung wie beim Anpassen) – oben das Gericht, darunter die nächsten zwei,
dann alle; Desserts und Beilagen nie oben, Fisch und Putenhack für sich
(„Esst ihr nicht“; Schwein und Hüttenkäse sind ganz normal). Das Ergebnis merkt sich das Gerät (`boxenstopp.speisekarte.v1`,
nicht in liste.json): Im Restaurant ohne Netz ist es noch da, und mit einem
anderen Ziel sortiert die App neu, ohne die KI. Restaurantportionen
schwanken – die App sagt ±20 %. PDFs bis 15 MB (Gemini: `type: document`,
Claude: `document`-Block).

**Veranstaltung** (Umschalter oben, das Gerät merkt sich die Wahl): Statt
einer Karte sagt man, wohin man geht und wann (Standard heute) – ein Basar,
ein Weihnachtsmarkt, ein Fest. Claude sucht sie im Netz (Websuche bis sechs
Mal, bis vier Seiten lesen): offizielle Seite, Programm, Stände, Speisen,
Preise, Berichte vom letzten Mal – und schätzt, was nicht dasteht, als
„typisch“ für so eine Veranstaltung. Oben die Veranstaltung mit dem Bild ihrer
Seite (über die Supabase-Funktion `produkt-bild`, nur mit einem Schlüssel von
Anthropic, nur im Speicher), Ort, Zeit und „Im Netz gefunden“ oder „Nicht
gefunden – geschätzt“; dann wie bei der Karte das Gericht, das dem Ziel am
nächsten kommt – mit Stand und „laut Seite“ oder „vermutlich“ –, die Stände
mit ihren Gerichten, alle weiteren, „Esst ihr nicht“ und „Gefunden auf“.
„Laut Seite“ zählt nur mit einer Adresse, deren Website in den Such- oder
Leseergebnissen vorkam (sonst wäre sie ausgedacht). Bilder: je Gericht das
Bild seines deutschen Wikipedia-Artikels (eine Anfrage für alle an
`de.wikipedia.org/w/api.php` mit `origin=*`, nur frei lizenzierte Bilder, mit
der Kennung der App als `Api-User-Agent`; gemerkt wird die Adresse), ohne
Bild ein Bildchen der App nach Name oder Art. Mit Gemini sucht die App nicht
(Google-Suche ist tabu) – dann ist alles geschätzt. An die KI geht nur, was
man getippt hat, der Tag und das Ziel; gemerkt wird nur das Ergebnis, nicht
die Frage.

### Rezept anpassen

Im Rezept „Anpassen“: Jede Zutat mit Menge, Schloss und ✕. Nur 200 g Brokkoli
da statt 1 kg? Menge eintippen – was man anfasst, ist fest (🔒). TK-Erbsen
dazu? Aus der Liste wählen, Gramm eintippen. „Auf Ziel rechnen“ schiebt die
freien Zutaten (Fleisch, Reis, Öl, Käse …), bis die Box wieder bei
443 / 33 / 39 / 15,4 liegt; die Werte stehen live darunter. Beim Speichern
sagt eine Zeile unter den Knöpfen, wohin es kommt: Ein festes Rezept bleibt,
wie es ist – „Speichern, für beide“ legt das Ergebnis als eigenes Rezept ab
(„… (angepasst)“, Filter „Eigene“, Leiste „Angepasst von …“ mit den
Änderungen in Worten), und im Raster steht es direkt vor dem Original. Ein
Rezept aus dem Katalog ändert sich selbst („Speichern, für alle“, siehe
oben). Eigene Rezepte ohne Original (Resteverwertung, oder das Original ist
aus dem Katalog genommen) stehen im Raster vorn, die neuesten zuerst. Die
Schritte bekommen die neuen Mengen, weggelassene Zutaten sind in ihren
Schritten durchgestrichen, eine neue Zutat bekommt eine eigene Schale und
einen Schritt im Vorbereiten.

Dafür tragen die festen Rezepte je Zutat `pro100`, `g`, `anpassbar`, `min`
und `max` (aus `werkzeug/naehrwerte.py`, Zuordnung `NK`, Gramm je Einheit
`EINHEIT_G`, verschiebbare Zutaten `ANPASSBAR`), die Nährwerttabelle ist
daraus gerechnet (plus `pauschal` für Gewürze und Brühpulver), und
`daten/rezepte.json` hat unter `naehrwerte` die Werte aller Katalogzutaten –
auch von denen, die in keinem Rezept vorkommen (Erbsen, Kichererbsen,
Blumenkohl …). Die Mengen in den Schritten stehen als Platzhalter
(`{brokkoli} Brokkoli in Röschen teilen`), `werkzeug/rezepte.py` setzt sie
beim Erzeugen (`platzhalter()`, nur wenn der Name der Zutat danebensteht),
die App beim Anzeigen (`platzhalter()` in `js/format.js`). `festAlsKi()`
bringt ein festes Rezept ins KI-Format, dann rechnet dieselbe
`mengenAnpassen()` wie für die Resteverwertung.

**Mit KI ändern** (im Rezept neben „Anpassen“, oben im Anpassen): hinschreiben,
was anders sein soll – „fertige Teriyaki-Sauce statt selbst gemacht“, „ohne
Ofen“, „mit Reis statt Nudeln“. Die KI (derselbe Schlüssel wie bei der
Resteverwertung) bekommt das Rezept, wie es gerade steht, im Format ihrer
Antwort (`alsVorlage()` in `js/ki-rezept.js`; Auftrag im Modus `aendern` in
`js/ki.js`): Sie ändert nur, was verlangt ist, und lässt alles andere mit
denselben ids, Mengen und Schritten stehen. Die App prüft die Antwort wie jedes
KI-Rezept (kein Fisch, kein Putenhack),
schließt sie ans Original an (`aenderungUebernehmen()`: neue Zutaten „neu“,
verschwundene „weggelassen“, mit „zurück“ wiederzuholen) und rechnet die
Mengen wieder auf die Ziele – im Beispiel 441 kcal / 33,0 P / 39,2 KH /
15,5 F mit 40 g mehr Hähnchen und 4 g mehr Öl. Genauer geht es nicht, weil
die vier Werte nicht alle zugleich aufs Gramm passen und die Mengen auf
5 g oder 10 g gerundet werden. Danach steht alles im Editor wie jede andere
Änderung: ansehen, nachbessern, noch einen Wunsch hinterher, speichern. Was
man der KI geschrieben hat, steht danach nirgends – im Rezept stehen unter
„Geändert“ nur die Änderungen selbst, dazu der Hinweis der KI.

### Einrichten

Die App ruft die KI direkt vom Handy aus auf (`js/ki.js`), mit einem
API-Schlüssel, den der Anfang des Schlüssels einem Anbieter zuordnet:

| Schlüssel | Anbieter, Modell | Kosten | Antwort |
| --- | --- | --- | --- |
| `AQ.…` (älter: `AIza…`) | Google, `gemini-3.8-flash` über die Interactions-API (`/v1beta/interactions`, `store: false`) | kostenlos, ohne Kreditkarte; dafür darf Google die Anfragen zum Verbessern seiner Produkte nutzen | JSON mit `response_format` und Schema |
| `sk-ant-…` | Anthropic, `claude-opus-5-5` mit Aufwand mittel (Messages-API); bei schwierigen Stellen fragt Opus `claude-fable-5-2` um Rat (Advisor-Werkzeug, Beta `advisor-tool-2026-03-01`, so oft es will; beim großen Rezept-Schema lehnt die API den Berater ab, dann geht die Anfrage ohne ihn; Prompt Caching nur, wo es sich lohnt – siehe unten) | etwa 15–20 Cent pro Rezept, vom Guthaben der Console; mit einem Claude-Abo Max oder Ultra aus dessen Monatsguthaben (100 bzw. 200 $ im Monat, verfällt monatlich) | JSON nach Schema über `output_config` (Structured Outputs; das Schema geht durch `schemaFuerClaude`, weil Anthropic `minimum`/`maximum`, `title` und Längen nicht kennt) |

Der Weg ohne Abo ist Google: auf
[aistudio.google.com/apikey](https://aistudio.google.com/apikey) mit dem
Google-Konto anmelden, „Create API key“, den Schlüssel in der App unter
Einstellungen → KI-Schlüssel (oder gleich in der Resteverwertung) einfügen.
Mit einem Claude-Abo (Max, Ultra) lieber Claude: Auf claude.ai unter Settings →
Billing → API credits die Console-Organisation verknüpfen, dort unter API
Keys einen Schlüssel anlegen und ihn genauso in die App einfügen. Beide
Antworten werden gestreamt.

**Gemini reihum** (v96): Ist Gemini im Gratis-Kontingent überlastet (503,
auch erst im Strom) oder hat ein Modell sein Kontingent erreicht (429) oder
gibt es ein Modell nicht (404), nimmt `kiAnfragen` das nächste aus
`GEMINI_MODELLE` (3.8-flash → 3.7 → 3.6 → 3.5-flash → 3.5-flash-lite, wie die
Angebots-Action); das Modell, das zuletzt geantwortet hat, kommt beim nächsten
Mal zuerst dran. Erst wenn alle abwinken, kommt die Meldung.

**Ersatz, wenn das Claude-Guthaben leer ist** (v94, Tobi): Unter
Einstellungen → KI-Schlüssel steht bei einem Anthropic-Schlüssel ein zweites
Feld für einen kostenlosen Gemini-Schlüssel (nur AQ.… oder AIza…,
`ladeKiErsatz` in `js/zugang.js`). Sagt Anthropic „kein Guthaben“ (`guthaben`,
`artVonStatus`), schickt `kiAnfragen` dieselbe Anfrage an Gemini – umgebaut
mit `alsGemini` (Systemtext, Text, Fotos, Schema ohne
`additionalProperties`) – und meldet „Claude-Guthaben leer – Gemini springt
ein“. Eine Stunde lang geht danach alles gleich an Gemini
(`ERSATZ_PAUSE`), dann wird Claude wieder gefragt. Das gilt für alles, was
nicht im Internet sucht: Resteverwertung und Speisekammer, neue Rezepte,
„Mit KI ändern“, Fotos (Speisekammer, Sachen), Amys Nährwerte, Rezepte aus
Text und Foto, die Speisekarte. Die Suche im Internet (Amys Suche,
Nachschlagen per Strichcode, Veranstaltung) geht ohne Claude über **Tavily**
(v95, `js/web.js` `mitWebsuche`): Die Supabase-Funktion `rezept-web` (Repo
Amy, Secret `TAVILY_API_KEY`, Tavily hat die private Nutzung erlaubt) sucht,
Gemini schreibt aus den Treffern – ohne selbst zu suchen; Gemini mit
Google-Suche wird nicht benutzt. Das gilt mit dem Google-Schlüssel immer und
mit Claude, sobald das Guthaben leer ist. **Ein Rezept aus einem Link** liest
`rezept-web` zuerst ganz ohne KI: Die meisten Rezeptseiten haben es als
Angaben eingebaut (JSON-LD „Recipe“) – dann stehen Name, Zutaten, Schritte,
Portionen und Zeit sofort im Editor, mit der Quelle in der Notiz. Sonst geht
der Text der Seite an die KI; geht die Funktion nicht, liest die KI die Seite
selbst wie bisher. robots.txt gilt: Verbietet sie die Seite, holt die App
nichts und sagt es. Ist der Hauptschlüssel für die Liste
freigegeben, steht der Ersatz mit in `ki.json` (`ersatz`, `ersatzStand`) und
kommt so auf die anderen Handys.

**Kosten melden (nur Claude, `kostenMelden` in `js/ki.js`):** Nach jeder
Anfrage meldet die App – und die Angebots-Action – die ungefähren Kosten an
die Supabase-Funktion `api-kosten` (Repo Amy). Dort zählt „Frag mal“
zusammen, wie viel vom monatlichen API-Guthaben schon weg ist. Gemeldet
werden nur App-Name, Modell und Betrag. Den Schlüssel bekommt die Funktion
nicht: Im Kopf `x-schluessel-hash` steht nur seine Prüfsumme (SHA-256,
`schluesselPruefsumme` in `js/ki.js`), und die Funktion nimmt Meldungen nur,
wenn sie zu ihrem eigenen Schlüssel passt oder im Supabase-Secret
`ERLAUBTE_SCHLUESSEL` steht – der Schlüssel selbst geht nur an Anthropic. Ist
der Schlüssel hier ein anderer als bei „Frag mal“: Einstellungen →
KI-Schlüssel → „Prüfsumme kopieren“ und dort eintragen (für den der Action,
`ANTHROPIC_API_KEY` in den Secrets dieses Repos, am Rechner mit
`printf %s "$SCHLUESSEL" | sha256sum`). Eingeschaltet nur auf
finanzdienste.github.io und in der Action, nie in den Tests.

**Zwischenspeicher (Prompt Caching, nur Claude, `mitZwischenspeicher` in
`js/ki.js`):** Was Claude schon einmal gelesen hat, kann die API 5 Minuten
aufheben. Hineinschreiben kostet das 1,25-Fache (Opus 5 $ statt 4 $ je
Million Tokens), daraus lesen ein Zwanzigstel (0,20 $) – es lohnt sich also
nur, wenn derselbe Anfang wirklich wiederkommt. Das tut er, wenn der Server
in Runden arbeitet: bei der Suche (jede Runde schickt alle Suchergebnisse und
gelesenen Seiten noch einmal), nach einem Rat des Beraters (Opus liest danach
alles noch einmal, Fotos eingeschlossen) und bei einer Fortsetzung nach
`pause_turn`. Darum bekommt jede Anfrage mit Werkzeugen des Servers
(Berater, Suche, Seiten lesen) `cache_control` oben im Rumpf – die API setzt
dann nach jedem Such- und Leseergebnis selbst einen weiteren Punkt – und
einen am Ende des Systemtexts, den Anfragen derselben Art teilen (die Stapel
des Lidl-Prospekts, eine zweite Suche); der kostet nichts extra. Ohne
Werkzeug – die Rezepte, deren Schema dem Berater zu groß ist – läuft eine
Anfrage in einem Zug durch, und ihr Ende ist jedes Mal anders, auch beim
„Neuen Vorschlag“: Dort bekäme sie keinen Treffer, nur den Aufpreis fürs
Schreiben, und bei den Rezepten zählt ohnehin vor allem die Ausgabe. Der
Berater hat keinen eigenen Zwischenspeicher (`caching`): Der lohnt sich
laut Anthropic erst ab etwa drei Fragen an ihn in einem Gespräch, hier ist
jede Anfrage ein eigenes. Ob er sich bei den Anfragen mit Berater lohnt,
hängt davon ab, wie oft Opus fragt (ab etwa jeder vierten Anfrage) – das
Protokoll des Lidl-Laufs zeigt es je Stapel.

Der Schlüssel steht nur im localStorage (`boxenstopp.ki.v1`), nirgends im Code
oder im App-Repo. Aufs zweite Handy kommt er mit dem Link fürs zweite Handy in den
Einstellungen (`…#zugang=<GitHub>&ki=<KI>`) oder mit „Link fürs zweite Handy kopieren“ im
Einrichten – oder für alle Handys einer Liste auf einmal: „Für alle Handys
dieser Liste freigeben“ in den Einstellungen legt ihn als `ki.json`
(`{ schluessel, von, stand }`) ins Daten-Repo der Liste, und jedes Handy mit
dem Zugang holt ihn beim Start (`app.js`, `zugang.js kiUebernehmen`): Es nimmt
ihn, wenn es keinen eigenen hat, wenn seiner selbst aus `ki.json` kam oder wenn
seiner älter ist (ein Eintrag ohne Stand gilt als alt); ein selbst eingetragener,
neuerer bleibt. „Nicht mehr teilen“ leert `ki.json` – wer den Schlüssel hat,
behält ihn. Eine eigene Liste (Gast, eigenes Repo) hat ihre eigene `ki.json`;
von eurer Liste aus geht die Freigabe auch an die Listen der Gäste, die dieses
Gerät eingeladen hat (es kennt ihre Schlüssel, `ansicht-gaeste.js`).
Fotos werden vorher auf 1280 px verkleinert und gehen nur mit der
einen Anfrage an den Anbieter, gespeichert werden sie nicht.

## Die gemeinsame Liste

GitHub Pages kann Dateien nur ausliefern, nicht speichern. Die Liste liegt
deshalb als `liste.json` im **privaten** Repo
[Finanzdienste/Boxenstopp-Daten](https://github.com/Finanzdienste/Boxenstopp-Daten).
Die App liest und schreibt sie über die GitHub-API mit einem Schlüssel, der
nur dieses eine Repo darf. Ohne Schlüssel läuft die App auch – dann liegt die
Liste nur auf dem einen Handy („Nur lokal“).

### Einmal einrichten

1. Repo **Boxenstopp-Daten** anlegen: privat, mit README.
2. Schlüssel anlegen: GitHub → Settings → Developer settings → Personal access
   tokens → **Fine-grained tokens** → Generate new token.
   - Repository access: *Only select repositories* → nur **Boxenstopp-Daten**
   - Permissions → Repository permissions → **Contents: Read and write**
   - Ablauf so lange wie möglich
3. In der App: Einstellungen → **Gemeinsame Liste** (oder über der Liste
   „Einrichten“) → Name und Schlüssel → Verbinden. Was schon lokal auf der
   Liste stand, kommt mit (Sachen seit v83 nach `sachen.json`, siehe „Der
   Umzug der Sachen“); danach zeigt die App die Liste.
4. Zweites Handy: in den Einstellungen **„Link fürs zweite Handy kopieren“**
   (oder „Per WhatsApp schicken“). Der Link öffnet die App in den
   Einstellungen mit eingetragenem Schlüssel, dort fehlt nur noch der Name.
   Ist der andere schon dabei, heißen die Knöpfe „Link für Amy kopieren“ und
   „An Amy per WhatsApp“: Der Link trägt ihren Namen, dort verbindet er ohne
   Tippen. War auf dem Gerät zuletzt jemand anderes verbunden (Trennen merkt
   sich den Namen), verbindet er nicht von selbst – im Formular steht der
   bisherige Name mit einem Hinweis, verbunden wird erst auf „Verbinden“.
   - iPhone und iPad: Eine App auf dem Home-Bildschirm hat dort einen eigenen
     Speicher, getrennt von Safari, und Links öffnen immer Safari. Also erst zum
     Home-Bildschirm hinzufügen, die App von dort öffnen und den ganzen Link
     ins Schlüsselfeld einfügen. Die App sagt das selbst: vom Home-Bildschirm
     „Nur auf diesem iPhone/iPad“ mit „Einfügen“, in Safari „Nur hier in
     Safari“ – die App auf dem Home-Bildschirm ist dann oft schon verbunden.
     Wer mal Safari, mal das Symbol öffnet, sieht sonst scheinbar „Geteilt“
     und „Nur lokal“ im Wechsel.
   - Ganz von selbst geht es dort darum nicht – aber fast
     (`js/ansicht-iphone.js`): Ein Tipp auf den Link mit Namen verbindet
     Safari, danach sagt ein Popup „Jetzt noch deine App“ mit „Link kopieren“
     (mit deinem Namen). Die App vom Home-Bildschirm fragt ohne Liste beim
     Öffnen selbst nach dem Link: „Einfügen“, und sie ist verbunden
     („Später“ hält sie einen Tag still). Auf Android teilen Chrome und die
     installierte App den Speicher – dort reicht der Tipp auf den Link.

Mit Schlüssel steht oben schon beim Öffnen „Geteilt“ (ein Skript in
`index.html` sieht vor dem ersten Bild nach, `kern.js` beginnt damit) – vorher
stand dort „Nur lokal“, bis die Rezepte geladen waren, auf langsamem Netz ein
paar Sekunden lang, nach jedem Update noch einmal. Und der Abgleich startet
auf jeden Fall: Jeder Teil des Starts läuft für sich (`sicher` in
`js/fehler.js`); hakt einer, laufen die anderen weiter, statt dass die App
ohne Abgleich stehen bleibt. Was hakte, merkt sich das Gerät (die letzten
fünf, mit Teil und Stelle im Code, Schlüssel unkenntlich) und zeigt es unter
Einstellungen → Über die App: „Fehler kopieren“ zum Weiterschicken,
„Vergessen“.

Der Schlüssel steht nur im Speicher der beiden Handys, nirgends im Code. Wer
den Link hat, kann die Liste ändern – mehr nicht. Ist er abgelaufen oder
verloren: in GitHub löschen, neuen anlegen, in der App neu eintragen (die
App zeigt dann „Schlüssel prüfen“ und behält, was noch nicht gespeichert ist).

### Eigene Listen für Gäste

Will jemand die App mit **eigener** Liste (Marielle: eigene Einkaufsliste,
eigene Makros, eigene Rezepte), bekommt sie ein eigenes privates Repo und
einen Schlüssel nur dafür – an Tobis und Amys Liste kommt sie damit nicht.
Eingeladen wird auf Tobis Handy, Einstellungen → **Gäste & Überblick** →
„Jemanden einladen“:

1. Name und Farbe (Lila oder Blau).
2. **Repo anlegen** – der Knopf öffnet GitHub mit allem vorausgefüllt
   (`Boxenstopp-<Name>`, privat); Häkchen bei „Add a README file“, anlegen.
3. **Schlüssel anlegen** – der Knopf öffnet die Seite für einen Fine-grained
   Token, vorausgefüllt mit Name, Besitzer, ohne Ablauf und *Contents: Read
   and write*. Bei *Repository access* noch „Only select repositories“ →
   das neue Repo wählen. Erzeugen, kopieren.
4. Den Schlüssel einfügen, **Prüfen und Link machen**. Die App prüft ihn –
   auch, dass er *nicht* an Boxenstopp-Daten kommt (sonst nimmt sie ihn
   nicht) –, legt `liste.json` mit Name und Farbe im neuen Repo an
   („Tobi: Einladung für Marielle“) und macht den Link:
   `…/Boxenstopp/#zugang=<Schlüssel>&daten=Finanzdienste/Boxenstopp-Marielle&fuer=Marielle&farbe=lila&ki=<KI>`
   (den KI-Schlüssel nur, wenn das Häkchen dafür an ist).

Öffnet sie den Link, verbindet die App gleich (ohne Formular), wird lila –
samt Symbol und Manifest für den Home-Bildschirm – und begrüßt sie einmal
(`js/ansicht-willkommen.js`): was die App kann, ihre Makros pro Box, aufs
Handy (auf dem iPhone mit „Link kopieren“, die App vom Home-Bildschirm hat
ihren eigenen Speicher; dort reicht „Einfügen“ über der Liste), und wem die
Liste gehört – ehrlich: Tobi sieht in seinem Dashboard, was in ihrer Liste
steht und wann sie was ändert, nur zum Ansehen; was sie der KI schreibt und
was sie verträgt, nicht.
In ihrer Liste heißt der eigene Reiter „Marielles Rezepte“; Push, To Do und
die privaten Angebote (Rewe, Edeka) gibt es dort nicht, die laufen über die
Abläufe in Boxenstopp-Daten. Ihr zweites Gerät bekommt sie über „Link fürs
zweite Gerät“ (mit Repo, Name und Farbe). Eine eigene Liste hat **eine
Person**, auf jedem Gerät: Tippt sie auf dem nächsten einen anderen Namen ein
(Marielle hat auf ihrem zweiten Gerät „Marielli“ getippt), kommt der
nicht als Zweite in `leute` (kein zweites „zum ersten Mal dabei“, kein „Wer“
mit „Ihr beide“ im Putzplan, dort heißt es „Dein Putzplan“). Das Gerät heißt
dann wie die Liste (`profil.person`), auch in den Commits. Was ein Gerät schon
unter dem anderen Namen gemacht hat, führt die App einmal zusammen
(`opEinePerson`: leute, by und wer, Putzplan-Verlauf, Kochstand, „Mehr davon“)
– Commit „Marielle: … – Marielli heißt jetzt Marielle“. Wo die Liste liegt, merkt sich
jedes Gerät im Zugang (`daten`); der zwischengespeicherte Stand gilt nur für
dieselbe Liste.

**Der Link zur Sachen-App** (v112): Tobi: „sie soll es nicht per Boxenstopp
installieren sondern ich will ihr nen link schicken“. In der Liste der Gäste
steht neben „Link“ jetzt **„Sachen“**: derselbe Teil hinter `#` (Schlüssel,
Repo, Name, Farbe, KI), nur unter `sachen/` –
`…/Boxenstopp/sachen/#zugang=<Schlüssel>&daten=…&fuer=Marielle&farbe=lila&ki=<KI>`
(`sachenLinkFuer()` in `js/ansicht-gaeste.js`), mit „Link kopieren“ und „Per
WhatsApp schicken“ („Hallo Marielle, hier ist deine Sachen-App … Aufs Handy:
Android – in Chrome öffnen, dann ⋮ → „App installieren“. iPhone – in Safari
öffnen, die App zeigt dir den Rest.“). Öffnet sie ihn, ist die Sachen-App
gleich mit ihrer Liste verbunden, in Lila (siehe Amys Bereich → „Auch für
Marielle“); den Knopf in ihrem Bereich in Boxenstopp braucht sie dafür nicht.
Dabei auch behoben: Der farbige Punkt vor dem Namen wurde zum Oval gezogen
(`.e-liste li>span{flex:1}` traf auch ihn).

**Dashboard** (dasselbe Menü, Knopf „Dashboard“). Oben Reiter: **Aktivität**
und je Person einer (siehe unten). Die Aktivität: wer wann was gemacht hat, in eurer Liste und
in denen der Gäste, die dieses Gerät eingeladen hat – je Person zuletzt
aktiv, Änderungen je Tag (7 oder 30 Tage), Bereiche, und ein Verlauf mit
Sitzungen („18:38–18:58 Amy: 9 abgehakt, Reis auf die Liste“). Gelesen wird
nichts aus den Listen, sondern die Commits an `liste.json`: Jede Nachricht
der App sagt seit v41, was passiert ist („Amy: Einkaufsliste, 3 Änderungen –
Chili auf die Liste; 2 abgehakt“), ältere nur wie viel. In der Liste eines
Gasts zählt alles für den Gast, mit dem Namen aus der Einladung – auch was
von einem Gerät kommt, auf dem er sich anders nennt; nur die Einladung bleibt
bei Tobi. „Zum ersten Mal dabei“ steht je Person einmal, das nächste heißt
„auf einem weiteren Gerät dabei“. Gezählt wird, was
gespeichert wird, nicht wer die App nur anschaut. Das Gerät merkt sich, was
es schon geholt hat (`boxenstopp.verlauf.v1`), und holt beim Öffnen nur das
Neue.

Eure Liste sind seit v83 **zwei Dateien**: `liste.json` und `sachen.json`
(Amys Sachen-App, „Amy: Sachen, 2 Änderungen“ – nie, was es ist). Die
Aktivität liest die Commits an beiden – eine Liste, zwei Verläufe: Jede Datei
hat ihren eigenen (in `boxenstopp.verlauf.v1` unter `haupt` und
`haupt:sachen`, je mit eigenem „bis hier geholt“), für Personen, Sitzungen
und Bereiche zählen sie gemischt als eure Liste – Amy steht einmal da, ein
Commit der Sachen-App im Bereich Sachen, in derselben Sitzung wie ihre
Einkaufsliste („Äpfel auf die Liste, Sachen“). Vorher (bis v82) gab es nur
die Commits an `liste.json`. Der Umzug der Sachen (siehe unten) ist ein
Ablauf wie Push und Angebote, niemandes Arbeit: je ein Commit an beiden
Dateien, gezählt einmal – über den an `sachen.json` („Umzug: Sachen aus der
Liste – …“, `Umzug` in `AUTOMATIK`, `js/gaeste.js`): „Eure Liste,
automatisch: 1× Sachen umgezogen“. Der an `liste.json` heißt „Umzug der
Sachen nach sachen.json“, ohne „Name:“ vorn – so übergeht ihn jedes
Dashboard (`nachrichtLesen`: niemand, kein Ablauf), auch das von v82, das
„Umzug“ noch nicht als Ablauf kennt und sonst eine Person „Umzug“ mit
lauter gelöschten Sachen zeigte. Die nachgeholten Löschungen („Umzug:
Sachen – 1 Löschung von vorher“) zählen dort ebenfalls als „Sachen
umgezogen“. Seit v111 hat auch die Liste eines Gasts diese zwei Dateien –
`liste.json` und `sachen.json` in seinem Repo („Marielle: Sachen, 1
Änderung“): je Gast ein zweiter Verlauf (`<repo>:sachen` in
`boxenstopp.verlauf.v1`, `teilVon` in `listen()` in `js/ansicht-gaeste.js`),
gezählt als seine Liste – Marielle steht einmal da, keine eigene Karte für
ihre Sachen. Die Schlüssel der Gäste stehen nur in Tobis localStorage
(`boxenstopp.gaeste.v1`); „Entfernen“ vergisst den Gast auf diesem Gerät,
seine Liste bleibt.

**Neues Handy:** Weil die Schlüssel der Gäste nur auf dem Gerät stehen, das
eingeladen hat, wären sie mit dem alten Handy weg. Deshalb steht unter
„Gäste & Überblick“ **Aufs neue Handy**: Die App packt die Gäste (Name, Repo,
Schlüssel, Farbe) als base64url-JSON in einen Link
`…/Boxenstopp/#gaeste=<…>` (`gaesteFuerLink` in `js/gaeste.js`) – hinter `#`,
er geht an keinen Server – zum Teilen oder Kopieren. Auf dem neuen Gerät
öffnet der Link die Einstellungen und fragt einmal nach („Vom alten Handy:
Marielle. Übernehmen?“). Landet er im Browser statt in der App (der hat einen
eigenen Speicher), fügt man ihn in der App unter **Vom alten Handy
übernehmen** ein – das Feld steht da, solange das Gerät noch keine Gäste
kennt, und nimmt auch Text um den Link herum. Eure eigene Liste kommt nie als
Gast herein; steht ein Gast schon da, gilt der Schlüssel aus dem Link. Verlauf
und Einzelheiten holt das neue Gerät beim ersten Öffnen des Dashboards selbst. Im Link
stecken die Schlüssel: nur an sich selbst schicken und die Nachricht danach
löschen.

**Einzelheiten:** Unter jeder Sitzung steht, was genau passiert ist – nicht
aus der Commit-Nachricht, sondern aus dem Vergleich von `liste.json` vor und
nach jedem Commit (`js/einzelheiten.js`), deshalb auch bei älteren Einträgen,
die nur „1 Änderung“ sagen: „Für Chili auf die Liste: 500 g Rinderhackfleisch,
200 g Zwiebeln …“, „Abgehakt: Spinat, Penne, Passata“, „Kocht Bueno Kuchen (10
Schritte): 3. Eier und Zucker aufschlagen …“, „Neues Rezept: „Bueno Kuchen“ –
5 Zutaten, 10 Schritte“, „Putzplan Küche: ✓ Arbeitsflächen abwischen“, „Ziel
pro Box: 400 kcal … → 420 kcal …“, dazu Mengen, wieder Geöffnetes,
Weggeräumtes, verschobene Abteilungen, Bons, Notizen mit Text, Daumen,
Timer, Sachen („Dazu: Sommerkleid (Zara) – Kleidung“, „Geändert: Rock: Notiz,
Tags“ – welche Felder, nicht der Text). Die Stände holt das Gerät mit `GET …/contents/liste.json?ref=<sha>`
(`speicher.js fassungLesen`): den Stand nach dem Commit und als Stand davor
den nächstälteren im Verlauf – wenn dessen `rev` genau eins kleiner ist, sonst
`<sha>~1`. Für einen Commit an `sachen.json` (seit v83) ebenso aus
`sachen.json` – welche Datei, sagt der Verlauf, in dem die sha steht;
bereinigt wie `liste.json` bleiben davon `rev` und die Sachen, verglichen
werden also nur die Sachen. Vor dem ersten Commit an `sachen.json` (dem
Umzug) gab es sie nicht – dann zählt der Vergleich mit einer leeren Liste.
Je Commit einmal; was herauskommt, merkt sich das Gerät
(`boxenstopp.einzelheiten.v1`, nur für Commits, die noch im Verlauf stehen).
Geholt wird nur für die Sitzungen, die gerade zu sehen sind, höchstens vier
zugleich; lange Zeilen zeigen zwölf Sachen und „+ … weitere“. Oben über dem
Verlauf lässt er sich auf eine Person beschränken (Alle, Amy, Marielle,
Tobi).

**Je Person ein Reiter** (`js/dashboard.js` rechnet, `js/ansicht-gaeste.js`
zeichnet): oben ihre Karte aus der Aktivität, Kacheln mit Zahlen, dann, was
gerade in der Liste steht – bei einem **Gast** (Marielle) die Sachen in ihren
Listen mit Foto, Marke, Tags und Notiz (seit v111 aus der `sachen.json` in
ihrem Repo, geholt nach ihrer `liste.json` – dazu, was dort noch nicht
umgezogen ist; ist `sachen.json` nicht zu lesen, ein Satz dazu, der Rest
steht trotzdem), die offene Einkaufsliste, der
Essensplan der nächsten sieben Tage, die eigenen Rezepte und die Titel der
Notizen; bei **Amy** (in eurer Liste, auf einem Gerät, das nicht ihres ist)
ihr Bereich wie in der App – Notiztitel, Rezepte und wie viele Vorschläge
offen sind – und ihre Sachen aus der Sachen-App. Die stehen seit v83 in
`sachen.json`: Ihr Reiter holt die Datei, wie sie jetzt ist
(`GET …/contents/sachen.json` ohne `?ref=`), beim Öffnen und mit „Neu holen“;
bis sie da ist, steht „Holt Amys Sachen …“ und auf der Kachel „…“. Dazu
kommt, was in `liste.json` noch nicht umgezogen ist (je Sache die neuere
Fassung, Gelöschtes bleibt weg – wie beim Umzug). Was gerade umzieht – erst
nach `sachen.json`, dann aus `liste.json` heraus –, bleibt im Reiter stehen,
bis `sachen.json` neu geholt ist. Eine veraltete Kopie von GitHub (kleineres
`rev`, direkt nach dem Schreiben auch ein 404) ersetzt den bekannten Stand
nicht, und was in `liste.json` stand, bleibt dann dazu gemerkt – sonst
verschwände gerade Umgezogenes kurz. Gibt es `sachen.json` noch nicht (nichts
umgezogen), steht „Noch keine Sachen.“; ist sie nicht zu holen, ein Satz
dazu im Teil Sachen, der Rest steht trotzdem. Auch das bleibt nur, solange
das Dashboard offen ist (vorher, bis v82, kamen ihre Sachen aus
`liste.json` wie der Rest). Darunter ihre letzten Sitzungen mit Einzelheiten und
„Ganzer Verlauf“. Lange Listen zeigen die ersten und „+ … weitere“. Die Liste
eines Gasts holt das Gerät erst, wenn ihr Reiter offen ist, so wie sie jetzt
ist (`GET …/contents/liste.json` ohne `?ref=`), die Fotos mit dem Schlüssel des
Gasts aus seinem Repo, höchstens drei zugleich; beides bleibt nur, solange
das Dashboard offen ist, und kommt beim nächsten Öffnen neu. Nur zum Ansehen –
ändern lässt sich von dort nichts. Nicht dabei: was jemand verträgt, der Text
der Notizen und was jemand der KI geschrieben hat. Amys Reiter zieht mit,
wenn sich eure Liste ändert.

**Direkt von „Meine Apps“ (v114/v115):** Tobi, 20.12.2026: *„Auch bei marielles
Sachen app will ich genau sehen können was sie alles eingetragen hat“* – das
steht schon in ihrem Reiter (oben, seit v111). Damit es von der Karte Sachen
in Tobis „Meine Apps“ ein Tipp ist, öffnet `…/Boxenstopp/#dashboard=Marielle`
das Dashboard gleich in ihrem Reiter (`dashboardAusLink()` in
`js/ansicht-gaeste.js`, der Name ohne Rücksicht auf groß und klein); wer
keinen Reiter hat (Tobi), landet in der Aktivität mit nur seinem Verlauf.
Darunter stehen die Einstellungen, der Link ist danach aus der Adresse (neu
laden öffnet es nicht noch einmal). Ohne Netz geht der Reiter trotzdem auf,
mit dem Satz, dass ihre Liste gerade nicht kommt. Ohne Liste auf dem Gerät
passiert nichts. Geprüft in `tests/test-gaeste.mjs`. Ausgeliefert als v115:
Eine andere Sitzung hatte zur selben Zeit eine andere v114 gepusht (Sachen nach
Marielles Skizze) – ein Handy mit deren v114 hätte diese sonst nie bekommen.

**Wer es erfährt:** Wem das Dashboard etwas zeigt, dem sagt es die App einmal
je Gerät, sobald die Liste abgeglichen ist und kein anderes Fenster offen
(„Gut zu wissen“, `boxenstopp.dashboard.hinweis.v1`): einem Gast, was Tobi
sieht (Sachen mit Fotos, Einkaufsliste, Essensplan, Rezepte, Notiztitel, wann
er was ändert) und was nicht, Amy in Rosa, dass Tobi ihren Bereich auf einen
Blick sieht – wie in der App – und sie die Aktivität selbst unter Einstellungen
→ Gäste & Überblick → Dashboard findet. Ein neuer Gast liest es schon im
Willkommen, der Hinweis kommt dann nicht extra; auf Tobis Gerät kommt keiner.
Auch über den Listen der Sachen-App steht es. Bei Amy (seit v83) und einem
Gast (seit v111) kommt danach noch einmal der Hinweis, dass Sachen jetzt
eine eigene App ist – nie zwei Fenster zugleich (siehe Amys Bereich).

### Wie der Abgleich funktioniert (js/speicher.js)

- Jede Änderung ist ein kleines Objekt aus `js/liste.js` („Teil dazu“,
  „abhaken“, „löschen“ …). Sie wird sofort angezeigt und vorgemerkt – auch
  im localStorage, damit offline nichts verloren geht.
- Nach ~0,7 s geht alles Vorgemerkte als **ein** Commit nach GitHub, mit der
  sha der Datei, auf die es sich bezieht. Nur der Umzug der Sachen
  (`inventarUmgezogen`, siehe unten) geht immer als eigener Commit, nie mit
  eigenen Änderungen in einem Paket (`senden`): Verglichen sieht er aus wie
  lauter gelöschte Sachen und stünde sonst in den Einzelheiten des
  Dashboards bei dieser Person. Stünde doch ein gemischtes Paket an, zählt
  und beschreibt die Nachricht nur die eigenen Änderungen.
- War das andere Handy schneller, antwortet GitHub mit 409. Die App holt den
  neuen Stand und wendet ihre Änderungen darauf noch einmal an. Abhaken nennt
  dabei die Teile, die beim Tippen da waren: Hat das andere Handy inzwischen
  Chili-Reis dazugelegt, bleibt der Reis offen.
- Solange die App offen ist, schaut sie alle 8 s nach (mit ETag, ein 304
  kostet nichts), und sofort, wenn man zurück in die App kommt.
- `rev` zählt jeden Commit hoch. Eine Antwort mit kleinerem `rev` ist eine
  veraltete Kopie von GitHub und wird ignoriert.
- **`sachen.json`** (seit v83, Amys Sachen-App) gleicht dieselbe Maschine ab:
  `github()` bekommt eine `art` – welche Datei, wie ein leerer Stand
  aussieht, wie bereinigt und angewendet wird, was in der Commit-Nachricht
  steht, was eine ältere Fassung weggelassen haben kann, und unter welchen
  Schlüsseln das Gerät Stand und Offenes merkt (`ART_LISTE` in
  `js/speicher.js`, `ART_SACHEN` in `js/sachen.js`; ohne `art` ist es
  `liste.json` wie immer). `sachen.json` hat eigene Speicher-Schlüssel
  (`boxenstopp.sachen.github.v1`, `boxenstopp.sachen.offen.v1`), getrennt von
  denen der Liste – auf Android teilen sich Boxenstopp und die Sachen-App
  den localStorage; „Trennen“ in Boxenstopp vergisst auch diese beiden.
  Offenes gehört zur Liste des gemerkten Stands: Ist der von einer anderen
  Liste (ein Gerät, das bis v110 die Liste wechselte, ohne Stand und Offenes
  der Sachen zu vergessen), verwirft `github()` das Offene, statt es in diese
  zu schicken (seit v111) – sonst landeten Amys Sachen in Marielles
  `sachen.json`. Die Sachen-App zählt einen solchen Stand auch ohne Netz
  nicht als „schon gelesen“ („Ohne Netz – …“ statt leerer Vorschläge).
  Sonst alles wie oben: sofort angezeigt, ein Commit nach ~0,7 s, 409 → neu
  holen, alle 8 s nachsehen, `rev` + 1. Die Nachricht sagt
  nur „Amy: Sachen, 2 Änderungen“ – nie, was es ist, ohne „· Bescheid“ und
  „· To Do“ (keine Push-Nachricht, kein To Do). Gelöschtes merkt sich die
  Datei unter `weg`, damit eine ältere Fassung einer Sache (von einem Gerät,
  das offline war) nicht zurückkommt.

### Der Umzug der Sachen (v83)

Bis v82 standen Amys Sachen in `liste.json` unter `inventar`, seit v83 in
`sachen.json` (siehe Amys Bereich). Was in der gemeinsamen Liste noch unter
`inventar` steht – von vor v83 oder von einer älteren App-Fassung wieder
hingeschrieben –, zieht dorthin um (`js/sachen.js`, in Boxenstopp
`sachenUmzug` in `js/app.js`). Seit v111 genauso in der eigenen Liste eines
Gasts: von seiner `liste.json` in die `sachen.json` im **selben Repo**
(seinem) – alles unten gilt dort ebenso, mit seinem Schlüssel und von seinen
Geräten; die gemerkten Schlüssel (`boxenstopp.sachen.umzug.v1`,
`….weg.v1`) tragen bei einem Gast sein Repo hinten dran (`…:Finanzdienste/
Boxenstopp-Marielle`, `jeListe()` in `js/app.js`), damit nichts in die
falsche Liste umzieht:

- **Zusammenführen** (`umzugZusammen`): je Liste und Sache nach `id` – fehlt
  sie in `sachen.json`, kommt sie dazu; ist die aus der Liste neuer
  (`geaendert`), ersetzt sie die alte, sonst bleibt die aus `sachen.json`.
  Ist sie dort nach dieser Fassung gelöscht worden (Grabstein in `weg`),
  bleibt sie gelöscht – ebenso eine Sache, deren Liste dort nach ihrer
  Fassung gelöscht wurde: Sie ging mit der Liste und kommt nicht als „Ohne
  Liste“ zurück (zählt aber als umgezogen). Ist `sachen.json` voll (30
  Listen, 400 Sachen), bleibt der Rest in der Liste, bis Platz ist. Die Fotos bleiben, wo sie
  sind (`sachen/…` im selben Repo).
- **Erst `sachen.json`, dann `liste.json`:** `umzugInSachen` holt
  `sachen.json`, führt zusammen und schreibt mit sha und `rev` + 1 zurück
  (war jemand schneller: noch einmal) – nur, wenn etwas Neues dabei ist.
  Commit „Umzug: Sachen aus der Liste – 2 Listen, 5 Sachen“ (gezählt wird
  nur das Neue). Erst danach nimmt Boxenstopp genau das Umgezogene aus
  `liste.json` (`opUmgezogen` in `js/inventar.js`, Commit „Umzug der Sachen
  nach sachen.json“ – immer für sich, nie mit eigenen Änderungen zusammen,
  siehe Wie der Abgleich funktioniert) – und nur in der Fassung, die
  umgezogen ist: Was eine ältere Fassung inzwischen dort noch geändert hat,
  bleibt für den nächsten Umzug.
  Klappt `sachen.json` nicht, bleibt `liste.json`, wie sie ist; der Fehler
  steht unter Einstellungen → Über die App („Umzug der Sachen“).
- **Beliebig oft ohne Schaden:** Schreibt eine ältere App-Fassung (bis v82 auf
  einem Handy ohne Update) wieder Sachen in `liste.json`, zieht das nächste
  Gerät mit der neuen Fassung sie wieder um – eine inzwischen geänderte
  Sache gewinnt, eine in `sachen.json` gelöschte bleibt weg, nichts kommt
  doppelt. Dieselben Sachen noch einmal: `liste.json` räumt wieder auf,
  `sachen.json` bleibt, wie sie ist (kein Commit).
- **Nie zurück** (`ohneInventar`): Lässt eine ältere Fassung `inventar` beim
  Schreiben weg, legt Boxenstopp es in der gemeinsamen Liste nicht wieder
  dazu (`listeNachtrag` in `js/speicher.js`) – bis v82 tat es das wie für
  jeden Teil, den es kannte. Was das Gerät davon kannte, geht stattdessen an
  den Umzug: In jeder Liste (seit v111 auch der eines Gasts) ist `ohneInventar` eine Funktion
  (`sachenVormerken` in `js/app.js`), die es in `boxenstopp.sachen.umzug.v1`
  vormerkt und nach `sachen.json` bringt. So gehen die Sachen nicht verloren, wenn eine
  Fassung vor v70 (die `inventar` gar nicht kennt) sie weglässt, bevor sie
  umgezogen sind; was `sachen.json` schon hat, bleibt (die neuere Fassung
  gewinnt). In `liste.json` kommen sie nie zurück. Für alles andere (Amys
  Rezepte, Wege …) bleibt der Nachtrag, wie er war (bis v110 in der eigenen
  Liste eines Gasts auch für `inventar`).
- **Löschungen von vorher:** Hat ein Gerät mit einer älteren Fassung
  (bis v82) Sachen gelöscht und das noch nicht abgeschickt (`dingWeg`,
  `invListeWeg` in `boxenstopp.offen.v1`), gehen diese Änderungen weiter an
  `liste.json` – sind die Sachen dort schon umgezogen, liefen sie ins Leere.
  Darum merkt Boxenstopp sie beim Start (jede Liste) auch in
  `boxenstopp.sachen.umzug.weg.v1` vor und wendet sie vor dem Umzug auf
  `sachen.json` an (`wegInSachen` in `js/sachen.js`, mit Grabstein; Commit
  „Umzug: Sachen – 1 Löschung von vorher“, nur wenn sich etwas ändert). Was
  gelöscht ist, bleibt so auch beim nächsten Umzug weg. Steht danach im
  selben Offenen ein „Rückgängig“ (die Sache oder Liste per `zusammen`
  zurück), gilt die Löschung nicht und wird nicht vorgemerkt (seit v111 –
  vorher bekam die Sache einen Grabstein und verschwand trotz Rückgängig).
- **Wann:** bei jeder Änderung und jedem Abgleich, aber erst, wenn die Liste
  in dieser Sitzung einmal frisch gelesen ist (der zwischengespeicherte
  Stand kann veraltet sein und Gelöschtes wiederbringen); in jeder Liste
  (bis v110 nur in der gemeinsamen), nie zweimal gleichzeitig, und mit denselben Sachen wie
  beim letzten Versuch frühestens nach **60 s** wieder – nach einem Fehler,
  und damit eine ältere Fassung, die sie zurückschreibt, nicht alle paar
  Sekunden zwei Commits auslöst (für die Tests kürzer: `__umzugPause` im
  localStorage). Ist das Gerät inzwischen getrennt oder mit einer anderen
  Liste verbunden, nimmt es dort nichts heraus.
- **Sachen nur auf dem Gerät:** Verbindet sich ein Gerät, auf dem schon
  Sachen lokal standen, mit der gemeinsamen Liste, kommen sie nicht nach
  `liste.json`: Das Gerät merkt sie sich (`boxenstopp.sachen.umzug.v1`, die
  lokale Liste ist danach weg) und bringt sie nach `sachen.json`, sobald die
  Liste gelesen ist; was dort nicht mehr hineinpasst, bleibt gemerkt, bis
  Platz ist. Geht es nicht, sagt die App „Die Sachen von diesem Gerät sind
  noch nicht in der Sachen-App: … Die App versucht es gleich noch einmal.“
  Seit v111 auch in eine eigene Liste (Gast) – bis v110 kamen sie dort in
  ihre `liste.json`.
  Dasselbe beim Start, wenn ein Zugang da ist und noch eine lokale Liste
  (`boxenstopp.liste.lokal.v1`): So ist es, wenn die Sachen-App auf Android
  verbunden hat (derselbe Speicher) – Boxenstopp übernimmt sie wie beim
  Verbinden (`lokalUebernehmen`: der Rest in die Liste, die Sachen nach
  `sachen.json`, danach ist die lokale Liste leer).
- **Trennen** vergisst auch Stand und Offenes der Sachen-App
  (`boxenstopp.sachen.github.v1`, `boxenstopp.sachen.offen.v1` – auf Android
  derselbe Speicher); was nur auf dem Gerät auf den Umzug wartet
  (`boxenstopp.sachen.umzug.v1`), bleibt.
- **Die Sachen-App führt nur zusammen:** Nach dem ersten Abgleich je Start
  liest sie `liste.json` (nur lesen, nie schreiben) und bringt, was dort
  noch unter `inventar` steht, nach `sachen.json` (`umzugAusListe`); kam
  etwas Neues, holt sie `sachen.json` gleich frisch. Geht das schief, beim
  nächsten Abgleich noch einmal (frühestens nach einer Minute). Aus
  `liste.json` heraus nimmt es nur Boxenstopp.
- **Marielle** (seit v111): Ihre Sachen ziehen aus ihrer `liste.json` in
  die `sachen.json` in ihrem Repo – von ihren Geräten mit der neuen Fassung
  (Boxenstopp oder Sachen-App), so oft nötig. Tobis Geräte ziehen bei ihr
  nichts um (er liest ihre Liste nur im Dashboard); in Boxenstopp-Daten
  kommt nichts von ihr an. Bis v110 blieb bei ihr alles in `liste.json`.
- Im Dashboard ist der Umzug ein Ablauf („Sachen umgezogen“), einmal
  gezählt über den Commit an `sachen.json`; den an `liste.json` übergeht es
  (ohne „Name:“, siehe Eigene Listen für Gäste).

Geprüft in `tests/test-umzug.mjs`; die Rechnung in Node auch in
`tests/test-sachen.mjs`.

### Push-Nachrichten

Bescheid aufs Handy oder iPad, auch wenn die App zu ist: „Amy hat 6 Sachen
auf die Liste gesetzt: …“, „Tobi hat alles eingekauft ✓“, „Neues Rezept von
Amy: Kokos-Curry ♡“, eine neue Notiz zu einem Rezept, „Preisalarm:
Hähnchenbrustfilet 8,65 €/kg bei Aldi“, „Heute ist Küche dran“ – nie an den,
der es war. Antippen öffnet den passenden Reiter.

Verschickt werden sie nicht vom Handy, sondern von GitHub Actions im
privaten Daten-Repo (`werkzeug/push.mjs` aus diesem Repo, Web Push mit
VAPID über das npm-Paket `web-push`):

- **Liste:** Die App hängt an die Commit-Nachricht „· Bescheid“, wenn eine
  Änderung eine Nachricht wert ist (`bescheidNoetig` in `js/liste.js`: etwas
  Neues auf der Liste, ein neues Rezept von Amy, eine Notiz, das Letzte im
  Wagen) – abhaken, kochen, verschieben nicht. Nur dann läuft
  `benachrichtigen.yml` im Daten-Repo; es liest, was diese Commits gebracht
  haben, und merkt sich in `push.json`, bis wohin gemeldet ist (nichts
  doppelt, beim ersten Lauf nur, was höchstens zwei Stunden alt ist).
- **Preisalarm:** nach jedem privaten Angebots-Lauf (`angebote.yml` im
  Daten-Repo) mit den öffentlichen und den privaten Angeboten; was gemeldet
  ist, steht in `push.json` und kommt nicht noch einmal.
- **Putzplan:** `haushalt.yml` im Daten-Repo, zur Tageszeit des Putztags
  (siehe Haushalt).
- Wer was bekommt, steht in `push.json` im Daten-Repo: der öffentliche
  Schlüssel und je Person ihre Geräte (Adresse beim Push-Dienst von Google
  oder Apple, Gerät, was ankommen soll). Ein Gerät, das sich abgemeldet hat
  (410), fällt beim nächsten Senden raus. Die Läufe geben nie Schlüssel oder
  Adressen aus.

**Einmal einrichten** (einer von euch):

1. In der App: Einstellungen → Push-Nachrichten → **Einrichten**. Das Gerät
   erzeugt ein Schlüsselpaar (WebCrypto, P-256).
   Das geht auf jedem Gerät, auch wenn es selbst gerade keine Mitteilungen
   darf. Bis „Fertig“ oder „Abbrechen“ liegt das Paar im Speicher des
   Geräts (höchstens zwei Stunden) – falls Android die App schließt, während
   man zum Kopieren bei GitHub ist.
2. Auf GitHub: Boxenstopp-Daten → Settings → Secrets and variables → Actions
   → New repository secret: `VAPID_PUBLIC_KEY` mit dem öffentlichen
   Schlüssel („Öffentlichen kopieren“), dann `VAPID_PRIVATE_KEY` mit dem
   privaten („Privaten kopieren“). Der private gehört nur dorthin – nicht in
   einen Chat, nicht ins Repo; die App behält ihn nicht.
3. „Fertig – Push einschalten“: Der öffentliche Schlüssel kommt nach
   `push.json`, dieses Gerät meldet sich an.
4. Jedes weitere Gerät: dort „Push-Nachrichten einschalten“ – die App fragt
   von selbst einmal danach („Neu: Push-Nachrichten“ mit „Einschalten“ und
   „Nicht jetzt“, bei Amy in Rosa), sobald Push eingerichtet ist und das
   Gerät es könnte, aber noch nicht angemeldet ist
   (`boxenstopp.push.hinweis.v1`). Auf iPhone und
   iPad geht das nur in der App vom Home-Bildschirm (iOS 16.4 oder neuer).
   Sind Mitteilungen für Boxenstopp verboten, sagt die App, wo man sie
   erlaubt (Android: Symbol lange drücken → App-Info → Benachrichtigungen;
   im Chrome-Tab über die Website-Einstellungen; iPhone/iPad: Einstellungen →
   Mitteilungen → Boxenstopp), und merkt es, sobald man zurückkommt.
   Häkchen wählen, was ankommt (Einkaufsliste, Amys Rezepte, Preisalarm, Putzplan);
   „Probe schicken“ lässt den Lauf eine Probe schicken (ca. eine Minute).

#### Mitteilungen in der Sachen-App (Sachen v26)

Tobi (20.12.2026), nachdem Marielles Skizze eingebaut war: „Gut, dann lass
ihr ne push Nachricht schicken dass alles eingebaut ist“ – ging nicht:
Marielles Liste hatte keine Push-Nachrichten (`push.json` gibt es nur im
Daten-Repo, und an das kommt sie mit ihrem Schlüssel nicht heran). Dann: „Ja,
bau Push für ihre Sachen-App ein“.

Die Sachen-App schickt darum nicht über GitHub, sondern über Supabase (das
Projekt von „Frag mal“; Funktion `sachen-push` und
`supabase/sql/sachen-push.sql` im Repo Finanzdienste/Amy, das Schlüsselpaar
das von Freizeit). Unten auf der Seite „Mitteilungen“ (`sachen/push.js`):
Einschalten meldet das Gerät mit seinem Abo, dem Namen (klein, „marielle“)
und der Farbe an; Ausschalten meldet ab (ohne Netz kommt das nach). Einmal
fragt die App von selbst („Neu: Mitteilungen“,
`boxenstopp.sachen.push.hinweis.v1`) – bis Sachen v27 nur in einer eigenen
Liste (Marielle; Amy und Tobi haben Boxenstopps eigene Push-Nachrichten),
seit Sachen v28 auch bei Amy. Tobi (21.12.2026): „Amy will übrigens alles
ganz genauso. Deren beiden Apps können ja einfach identisch sein“ – sonst
war schon alles derselbe Code. Nur auf Tobis Handy fragt sie nicht (er
schreibt die Nachrichten). Angemeldet wird, wer das Gerät benutzt: in einer
eigenen Liste der Gast, in der gemeinsamen der Name beim Verbinden (wie das
Lebenszeichen) – bis Sachen v27 hieß dort jedes Gerät „amy“, auch Tobis,
und hätte Amys Nachrichten bekommen. Was
ankommt, schreibt nur Tobi (über Claude, per SQL in `sachen_nachricht`):
Eine Nachricht geht an alle Geräte dieser Person, nie doppelt, und wartet 14
Tage auch auf ein Gerät, das sich erst später anmeldet. Die App selbst
schickt nichts – auch nicht, wenn jemand etwas einträgt. Geprüft in
`tests/test-sachen-push.mjs` (Seite und Service Worker, mit nachgebautem
Supabase) und im Repo Amy in `tests/sachen-push.test.mjs` (das Senden).

### `liste.json`

```json
{
 "version": 1,
 "rev": 12,
 "items": {
  "reis": {
   "name": "Basmati- oder Jasminreis", "cat": "trocken",
   "parts": {
    "butter-chicken": { "q": 280, "u": "g", "h": "", "done": false },
    "teriyaki": { "q": 240, "u": "g", "h": "", "done": true },
    "x-amy": { "q": 500, "u": "g", "h": "", "done": false }
   },
   "custom": false, "checked": false, "by": "Amy", "at": "2026-10-26T17:05:00.000Z", "added": "…"
  },
  "c-mh8k2x1abcd": { "name": "Bananen", "cat": "obst", "parts": {}, "custom": true, "checked": false, "by": null, "at": "…", "added": "…" }
 },
 "cooked": { "chili": { "at": "2026-10-26", "by": "Tobi" } },
 "bewertung": { "chili": { "wert": "hoch", "by": "Amy", "at": "2026-10-26T19:10:00.000Z" } },
 "ki": { "ki-mh9x2k1a7f": { "r": { "name": "Hähnchen-Reispfanne mit Feta", "portionen": 8, "zutaten": […], "ablauf": […], "…": "…" }, "by": "Amy", "at": "…" } },
 "notizen": { "chili": [{ "id": "n-mh9x…", "text": "Nächstes Mal weniger Chili", "by": "Amy", "at": "…" }] },
 "gepinnt": { "chili": { "by": "Tobi", "at": "2026-10-28T19:20:00.000Z" } },
 "amy": { "amy-kokos-curry-x7k2": { "name": "Kokos-Curry", "bild": "curry-rice", "portionen": 4, "zeit": 0, "zutaten": ["500 g Hähnchenbrust", "2 Zwiebeln"], "schritte": ["Zwiebeln würfeln", "15 Min. köcheln"], "notiz": "", "by": "Amy", "at": "…", "geaendert": "…" } },
 "angebote": { "stand": "…", "von": "Tobi", "eintraege": [{ "id": "a-mh9x…", "laden": "Aldi", "name": "Hähnchenbrustfilet", "preis": 7.49, "menge": 1, "einheit": "kg", "bis": "2026-11-01", "k": "haehnchenbrust" }] },
 "kochen": { "amy": { "at": "2026-10-29T18:05:00.000Z", "schritte": { "chili": [0, 1, 2] }, "tempo": { "offen": {}, "proben": […], "gesamt": {} }, "timer": [{ "id": "t-…", "rid": "chili", "schritt": 5, "label": "Chili: köcheln", "minuten": 20, "ende": 1793304000000, "…": "…" }] } },
 "fehlt": { "haehnchenbrust": { "laden": "Aldi", "by": "Amy", "at": "…" } },
 "bons": { "haehnchenbrust": [{ "eur": 5.49, "q": 1000, "u": "g", "laden": "Aldi", "by": "Amy", "at": "…" }] },
 "preisalarm": { "haehnchenbrust": { "max": 7.5, "u": "kg", "name": "Hähnchenbrustfilet", "by": "Tobi", "at": "…" } },
 "haushalt": {
  "sachen": { "hs-mh9x…": { "name": "Spülmittel", "bereich": "kueche", "by": "Amy", "at": "…" } },
  "plaene": { "pp-mh9x…": { "name": "Küche", "raum": "kueche", "aufgaben": [{ "id": "a-mh9x…", "t": "Arbeitsflächen abwischen" }, { "id": "a-mh9y…", "t": "Backofen putzen", "jedes": 2 }], "material": ["Spülmittel", "Schwamm"], "wdh": { "tage": [1, 4], "wochen": 1, "ab": "2026-11-02" }, "wer": "", "erinnern": "morgens", "by": "Tobi", "at": "…" } },
  "stand": { "pp-mh9x…": { "datum": "2026-11-02", "haken": ["a-mh9x…"], "fertig": null, "verlauf": [["2026-10-29", "Amy"]] } },
  "todoApp": "<App-ID bei Microsoft>", "todoWunsch": { "amy": { "art": "verbinden", "at": "…", "name": "Amy" } }, "todoAn": { "tobi": "…" },
  "todoZiel": { "tobi": { "id": "<Liste bei Microsoft> | neu", "name": "Wir zwei", "geteilt": true, "at": "…" } }
 },
 "leute": { "amy": "Amy", "tobi": "Tobi" },
 "profil": { "ziel": { "kcal": 380, "p": 30, "kh": 35, "f": 12, "by": "Tobi", "at": "…" }, "waage": { "url": "https://xyz.supabase.co", "key": "eyJ…", "kanal": "waage", "by": "Tobi", "at": "…" } }
}
```

Schlüssel aus dem Katalog (`reis`, `haehnchenbrust` …) sorgen dafür, dass
Rezepte sich eine Zeile teilen. Eigene Einträge heißen `c-…`. Ein Teil hat
entweder eine Menge (`q`, `u`, Packungshinweis `h`) oder einen Text (`t`,
z. B. „2 EL“ bei Vorrat und Gewürzen). Erledigt ist eine Zeile, wenn alle
Teile `done` sind (eigene Einträge: `checked`). Teile `x-<name>` sind kein
Rezept, sondern „Mehr davon“ einer Person (siehe Abteilung, Zusammenlegen, im
Laden). `by` ist der Name aus dem
Einrichten. `bewertung` hat pro Gericht einen Daumen (`hoch`, `mittel`,
`runter`) – wer zuletzt drückt, überschreibt ihn für beide. Unter `ki` liegen
die behaltenen Rezepte aus der Resteverwertung im KI-Format (ki-rezept.js);
ihre Zutaten stehen auf der Liste unter dem Katalog-Schlüssel oder als
`ki-<zutat>`. `gepinnt` sind die Rezepte, die gerade laufen (höchstens vier,
das älteste fällt raus). `angebote` sind die Angebote der Woche (höchstens 120), `k`
ist der Katalog-Schlüssel der Zutat, wenn es eine ist. `amy` sind Amys Rezepte
(`{ "amy-kokos-curry-x7k2": { "name", "bild", "portionen", "zeit", "zutaten": ["500 g Hähnchenbrust", …], "schritte": […], "notiz", "by", "at", "geaendert" } }`);
ihre Zutaten liegen auf der Liste unter dem Katalog-Schlüssel oder als
`amyz-<zutat>`, mit der amy-id als Teil; ihre Tags stehen unter `amyTags`
(`{ "amy-kokos-curry-x7k2": ["gesund", "bauchfreundlich"] }`). `abteilungen`
sind verschobene Zeilen (`{ "amyz-dino-nuggets": "tk", "n:kackbuerste": "haushalt" }`),
`gleich` zusammengelegte (`{ "amyz-leckere-dino-nuggies": "amyz-dino-nuggets" }`),
`ungleich` die Paare mit „Nein, verschieden“ (`["n:hafermilch|n:hafermilch-barista"]`). `wege` ist je Laden der Weg durch
den Markt: `{ "Aldi": { "n": 3, "at": "…", "k": { "zwiebeln": { "c": "obst", "p": [0.1, 0.05] }, "n:bananen": { "c": "obst", "p": [0.2] } } } }`
– `p` die Stellen (0 vorn, 1 hinten) der letzten Einkäufe, `n` wie viele es waren. `kochen` ist der
Kochstand je Person (Name klein, höchstens sechs; die neueste Fassung `at` gewinnt), `fehlt` was in einem
Laden nicht da war, `bons` die letzten fünf Preise je Zutat (höchstens 200 Zutaten), `preisalarm` die
Wunschpreise (`u`: kg, l oder Stk), `haushalt` Haushaltssachen und Putzplan (Wochentage 1 = Mo … 7 = So,
`wer` leer: beide; siehe Haushalt), `leute` wer die Liste teilt, `profil` was die Liste festlegt: `ziel`
(Makros pro Box, siehe Ziel pro Box), `boxen` (1–8, siehe Boxen pro Rezept; gespeichert wird es immer
ausdrücklich, auch 8 – lässt eine ältere Fassung es weg, kommt es wieder dazu), in einer eigenen Liste auch `person` (wessen Rezepte der eigene Reiter
zeigt) und `farbe` (`lila`); `inventar` die Sachen in eigenen Listen (`{ listen: { "sl-…": { name, bild, reihe, at, geaendert, by } }, dinge: { "sd-…": { liste, name, marke, notiz, tags, code, foto: { pfad, sha }, quelle: { name, url }, reihe, at, geaendert, by } } }`, siehe Amys Bereich → Sachen) – seit v83 in eurer gemeinsamen Liste, seit v111 auch in der eines Gasts leer: Die Sachen liegen in `sachen.json` (unten) im selben Repo, und was hier noch steht, zieht dorthin um (siehe Der Umzug der Sachen). Von Hand bearbeiten geht, die App bereinigt beim Lesen alles, was
nicht passt; schreibt eine ältere App-Fassung die Liste ohne die neueren Teile, legt das Handy, das sie
kennt, sie wieder dazu (`js/speicher.js`) – außer `inventar` (in eurer Liste seit v83, in der eines Gasts seit v111): Das geht an den
Umzug nach `sachen.json` (siehe Der Umzug der Sachen, „Nie zurück“). Jeder Start liest die Datei einmal
ganz frisch, bevor er schreibt: Der zwischengespeicherte Stand kann von einer älteren App-Fassung
stammen, die beim Lesen weggeräumt hat, was sie nicht kannte – darauf weiterzuschreiben löschte es (so
ging am 29.10. Amys „Chicken Ceasar Wrap“ verloren; am 1.11. wiederhergestellt).

**`sachen.json`** (seit v83, `js/sachen.js`) liegt neben `liste.json` im
selben privaten Repo und hält die Sachen für die Sachen-App – Amys in
Boxenstopp-Daten, seit v111 die eines Gasts in seinem Repo
(Boxenstopp-Marielle; `sachenOrt()` sagt, wo):

```json
{
 "version": 1,
 "rev": 7,
 "inventar": {
  "listen": { "sl-mh9x2k1a": { "id": "sl-mh9x2k1a", "name": "Kleidung", "bild": "dress", "reihe": 1, "at": "…", "geaendert": "…", "by": "Amy" } },
  "dinge": { "sd-mh9x3b7c": { "id": "sd-mh9x3b7c", "liste": "sl-mh9x2k1a", "name": "Sommerkleid", "marke": "Testmarke", "notiz": "Größe S", "tags": ["Sommer"], "code": "4006381333931", "foto": { "pfad": "sachen/sd-mh9x3b7c-k2.jpg", "sha": "…" }, "quelle": null, "reihe": 1, "at": "…", "geaendert": "…", "by": "Amy" } }
 },
 "weg": { "sd-mh9x0a1b": "2026-11-15T09:00:00.000Z" }
}
```

`inventar` hat dasselbe Format wie in `liste.json`, die Fotos liegen wie
bisher unter `sachen/` im Repo. `rev` zählt jedes Schreiben um genau 1
hoch, wie bei `liste.json`; JSON mit 1 Leerzeichen Einrückung und
Zeilenumbruch am Ende. `weg` sind die Grabsteine: was gelöscht ist und wann
(höchstens 1000, die neuesten) – eine ältere Fassung einer Sache, von einem
Gerät, das offline war, oder aus `liste.json`, wo eine ältere App-Fassung
sie wieder hingeschrieben hat, kommt dann nicht zurück; eine neuere schon
(dann ist sie nicht mehr gelöscht), und Rückgängig nimmt den Grabstein
wieder heraus. Es schickt die Zeit der Löschung mit, die es zurücknimmt
(`at`): Hat ein anderes Gerät die Sache danach noch einmal gelöscht (es war
offline, sein Grabstein ist neuer), bleibt sie weg. Von Hand bearbeiten geht
auch hier, die App bereinigt beim Lesen (fehlt die Datei oder ist sie
kaputt, gilt ein leerer Stand). Ihre
Commits: „Amy: Sachen, 2 Änderungen“ (beim Gast „Marielle: Sachen, …“) aus der Sachen-App, „Umzug: Sachen
aus der Liste – …“ vom Umzug und „Umzug: Sachen – 1 Löschung von vorher“
für Löschungen, die eine ältere Fassung nicht mehr abgeschickt hatte.

Daneben liegen im Daten-Repo `angebote-privat.json` (Rewe und Edeka über
kaufDA), `push.json` (Push-Nachrichten: `schluessel`, `abos` je Person,
`zuletzt`, `gemeldet`, eine bestellte Probe `test`) und – sobald jemand To
Do will – `todo.json` (je Person `status`: code, verbunden, abgelaufen,
fehler, getrennt; der Code zum Anmelden mit Adresse und Frist, der
verschlüsselte Erneuerungs-Token, ihre Listen zum Wählen (Name, geteilt), die
gewählte und je Putztag die Aufgabe in To Do mit ihren Schritten; schreibt
nur `werkzeug/todo.mjs`).

## Rezepte ändern

Die Rezepte stehen in `werkzeug/rezepte.py`, die Werte pro 100 g in
`werkzeug/naehrwerte.py`:

```sh
python3 werkzeug/rezepte.py      # schreibt daten/rezepte.json und zeigt kcal/P/KH/F pro Box
node tests/test-rezepte.mjs      # prüft Grenzen, Katalog und Einheiten
```

Mengen in Supermarkt-Packungen denken (400 g Hähnchen, 500 g Hack, Dosen,
Becher), 8 Portionen, ordentlich gewürzt. Jede Zutat der Einkaufsliste
braucht einen Schlüssel im Katalog `CAT`, und ein Schlüssel hat in allen
Rezepten dieselbe Einheit – sonst lassen sich Mengen nicht addieren. Die
Nährwerte kommen je Zutat aus `naehrwerte.py` (Schlüssel wie im Katalog oder
über `NK`); was nicht in Gramm gekauft wird, bekommt über `EINHEIT_G` Gramm
je Dose, Stück, Zehe. Weicht die verwendete Menge ab (Kartoffeln geschält,
halbe Zitrone), steht `g=` an der Zutat; Gewürze und Brühpulver sind
`pauschal`. Eine neue Zutat braucht also `CAT` und `N`.

Nicht zu fleischig, aber ohne Dogma: Richtwert etwa 90 g rohes Fleisch pro
Box. Wo es zum Gericht passt, bringen Hülsenfrüchte (Linsen in Bolognese,
Cottage Pie und Moussaka, Kichererbsen in der Shawarma-Bowl, Kidneybohnen im
Jambalaya), Edamame (Teriyaki Bowl), Ei (gebratener Reis), Quark
(Frikadellen, Köttbullar-Püree, Kräuterquark) oder Skyr (Honig-Senf-Dip,
Coleslaw, Biryani-Marinade) den Rest an Eiweiß; Gulasch, Schaschlik und Co.
bleiben Fleischgerichte. Zwei Fleischsorten mit derselben Menge (400 g Keule
und 400 g Brust) gehen nicht: Die Platzhalter in den Schritten können die
beiden „400 g“ nicht auseinanderhalten.

Im Vorbereiten steht jede Zutat mit ihrer Menge („3 Zwiebeln (300 g) schälen
und fein würfeln → Schale 1“); beim Kochen wird nichts mehr abgewogen,
abgemessen oder ausgepresst – außer eine Zutat geht als ganze Packung in den
Topf („500 g Rinderhack“). tests/test-rezepte.mjs prüft das, dazu: jede Schale
wird gefüllt, bevor sie gebraucht wird, die Nummern folgen der Reihenfolge
beim Kochen, jedes Gewürz kommt in den Schritten vor, „währenddessen“ passt
in die Zeit daneben, und die Zeiten aus Python und `js/zeiten.js` stimmen
überein. Das Skript selbst bricht ab, wenn eine Schale fehlt oder nie
gebraucht wird. Die App hebt Mengen mit Einheit automatisch hervor. Verbrauchsmaterial (Backpapier,
Döschen, Spieße) kommt mit `H(...)` ins Rezept und steht dann unter
„Extras“. Die Abteilung im Katalog entscheidet den Bereich der Liste:
`obst` → Frisches, `fleisch`/`kuehl` → Tierisches,
`trocken`/`konserven`/`vorrat`/`tk` → Trockenes, `gewuerz` → Gewürze,
`haushalt` → Extras (js/bereiche.js).
`daten/rezepte.json` steht nicht im Offline-Vorrat von `sw.js`: Für ein
neues Rezept muss dort nichts geändert werden. Dafür braucht es ein Motiv
fürs Foto in `werkzeug/bilder.mjs` (`MOTIVE`, auf Englisch, ohne Fisch –
`test-bilder.mjs` prüft das); das Foto selbst macht nach dem Push
die Action „Rezeptfotos“.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `index.html`, `css/styles.css` | Gerüst und Aussehen, Schriften in `schrift/` (OFL bzw. Apache 2.0, Lizenzen daneben) |
| `js/app.js` | Start, Speicher wählen, Klicks verteilen, Service Worker; der Umzug der Sachen nach `sachen.json` (`sachenUmzug`, `sachenVormerken` für `ohneInventar`, Löschungen von vorher), eine lokale Liste beim Verbinden oder Start übernehmen (`lokalUebernehmen`) |
| `js/kern.js` | gemeinsamer Zustand, Meldung unten, Reiter |
| `js/fehler.js` | Fehler merken (nur auf dem Gerät), `sicher` für die Teile des Starts |
| `js/essensplan.js`, `js/ansicht-essensplan.js` | Essensplan: Tage, Kochtage, Boxen verteilen, Einkauf der Woche – und der Reiter |
| `js/notizbuch.js`, `js/ansicht-notizen.js` | Amys Notizen: Blätter mit Farbe und Tags, Ideen fürs Planen |
| `js/vertraeglich.js`, `js/ansicht-vertraeglich.js` | Was Amy verträgt: Liste, Abgleich mit Rezepten, Hinweise |
| `js/wuensche.js`, `js/ansicht-wuensche.js` | Vorschläge für Tobi: schreiben, abhaken, antworten |
| `js/inventar.js`, `js/ansicht-inventar.js` | Sachen in eigenen Listen: Listen, Sachen, Ordnen, Suchen, Strichcode, `opUmgezogen` – und die Ansicht mit Fotos im Daten-Repo, in der Sachen-App (bis v110 auch im Bereich eines Gasts) |
| `js/sachen.js` | Die Sachen in `sachen.json` (Amys in Boxenstopp-Daten, die eines Gasts in seinem Repo – `sachenOrt()`): bereinigen, anwenden, Grabsteine (`weg`), Commit-Nachricht, `ART_SACHEN` für den Abgleich, der Umzug aus `liste.json` (`umzugZusammen`, `umzugInSachen`, `umzugAusListe`) und Löschungen von vorher (`wegInSachen`) – ohne DOM |
| `js/ansicht-sachen-app.js` | In Amys Bereich (gemeinsame Liste) und seit v111 im Bereich eines Gasts: der Knopf zur Sachen-App mit dem Tipp zum Home-Bildschirm, der einmalige Hinweis für Amy und den Gast |
| `js/foto.js` | Fotos verkleinern, als JPEG und base64 – für die Sachen-App ohne den Rest; `js/ansicht-ki.js` gibt es weiter |
| `js/bildzoom.js` | Ein Foto groß und zum Zoomen (zwei Finger, doppelt tippen, Mausrad, + und −) – für die Sachen, ohne DOM der App (der Dialog entsteht selbst) |
| `sachen/` | Die Sachen-App für Amy und (seit v111) Gäste (siehe `sachen/README.md`): `index.html` (mit dem Skript für den ersten Besuch unter einem fremden Worker), `app.js` (Zugang, Abgleich, Umzug, Service Worker anmelden), `sw.js` (eigener Worker, Vorrat `sachen-<VERSION>`, gibt die App nur ganz aus dem Vorrat), `manifest.webmanifest` (Kennung `/Boxenstopp/sachen/`), `icon.svg` und die PNGs, für eine lila Liste `manifest-lila.webmanifest` und `icon-lila*` (dieselbe Kennung), `sachen.css` – den Rest lädt sie aus `js/` und `css/styles.css` |
| `js/inventar-ki.js` | Sachen erkennen: das Foto an die KI (Name, Marke, Liste, Tags, Strichcode) – ohne DOM |
| `js/scanner.js` | Der Scanner für Strichcodes: Kamera in der App mit Rahmen, Taschenlampe, Live-Lesen (BarcodeDetector) oder „Auslösen“, sonst die Kamera-App |
| `js/inventar-netz.js` | Sachen nachschlagen: die Nummer in Open Beauty Facts & Co. (Name, Marke, Bild, Quelle), sonst Claudes Websuche – Anfrage und Treffer bereinigen; das Bild der Shopseite über die Supabase-Funktion `produkt-bild` – ohne DOM |
| `js/liste.js` | die Liste als Daten und alle Änderungen – ohne DOM, in Node getestet |
| `js/bereiche.js` | Bereiche in Einkaufsreihenfolge und der Text zum Kopieren |
| `js/speicher.js` | lokal oder GitHub, Abgleich, Konflikte, offline – mit `art` auch für `sachen.json` (`ART_LISTE`, `ohneInventar`); der Umzug geht als eigener Commit |
| `js/zugang.js` | Schlüssel, Name und wo die Liste liegt (eigene Listen), Einladungslink |
| `js/zielrechner.js` | Ziel pro Box: die festen Rezepte auf andere Makros rechnen (Mengen, Packungen, Texte, Nährwerte, Kosten) – ohne DOM |
| `js/ansicht-ziel.js` | Ziel pro Box: anwenden (danach die Boxen), Einstellungen, oben bei den Rezepten, im Rezept, die Liste nachziehen |
| `js/boxen.js` | Boxen pro Rezept: ein Rezept auf 1–8 Boxen rechnen – Zutaten, Gewürze, Mengen in Schritten, Geräte, Nährwerte, Kosten, Zeiten – ohne DOM |
| `js/ansicht-boxen.js` | Boxen pro Rezept: Einstellungen, der Hinweis in einer eigenen Liste, die Zahlen zum Antippen |
| `js/reste.js` | Was von den Packungen übrig bleibt: Packungsgrößen, was schnell verdirbt, welche Rezepte es aufbrauchen – ohne DOM |
| `js/katalog.js` | Der gemeinsame Katalog: Einträge bereinigen, mischen, herausnehmen, jedes Rezept auf Ziel und Boxen einer Liste – ohne DOM |
| `js/ansicht-katalog.js` | Der Katalog in der App: katalog.json lesen und schreiben, zwischen den Listen abgleichen (Gastgeber-Handy), die Leiste im Rezept |
| `js/ansicht-reste.js` | „Bleibt übrig“ im Rezept und auf der Liste, „Auf die Liste“, Theke und Einfrieren, KI-Rezept aus den Resten |
| `js/doppel.js` | Zwei auf einmal: Arbeit und Warten je Schritt, der Plan für zwei Rezepte (ein Koch, ein Ofen), Partner und beste Paare, Schalen, Geräte – ohne DOM |
| `js/ansicht-doppel.js` | Zwei auf einmal in der App: die Partner im Rezept, der Plan mit Ablauf, je halbe Boxen, beide auf die Liste, Kochmodus für beide |
| `js/profil.js` | wessen Liste: eigene Liste, Name am eigenen Reiter, Farbe samt Symbol und Manifest, Link fürs zweite Gerät |
| `js/gaeste.js`, `js/ansicht-gaeste.js` | Gäste mit eigener Liste: einladen, merken; das Dashboard – die Aktivität aus den Commits (an `liste.json` und `sachen.json`), je Person ein Reiter (Amys Sachen aus `sachen.json`, die eines Gasts aus der in seinem Repo), der Hinweis für Gäste und Amy |
| `js/einzelheiten.js` | Dashboard: was ein Commit genau getan hat, aus liste.json (oder sachen.json) davor und danach – ohne DOM |
| `js/dashboard.js` | Dashboard: was in einer Liste steht (Sachen, Einkaufsliste, Essensplan, Rezepte, Notiztitel, Vorschläge) – ohne Gesundheit, ohne KI-Texte, ohne DOM |
| `js/ansicht-willkommen.js` | das Willkommen für einen Gast (Makros, aufs Handy, wem die Liste gehört) |
| `js/bildschirmzeit.js` | Bildschirmzeit fürs Widget: messen, solange sichtbar, an Supabase melden, trennen – wortgleiche Kopie aus Finanzdienste/Bildschirmzeit (`web/bildschirmzeit.js`), nur dort ändern |
| `js/ansicht-bildschirmzeit.js` | Bildschirmzeit in Boxenstopp: als Erstes beim Start, die Karte in den Einstellungen (nur verbunden), Trennen |
| `js/aktiv-melden.js` | für Tobis „Meine Apps“: aus dem Dashboard die Zahl der Änderungen je Person und Tag an Supabase – nur auf Tobis Gerät, höchstens stündlich (v100) |
| `js/speisekarte.js`, `js/ansicht-speisekarte.js` | Speisekarte: Anfrage, Antwort bereinigen, sortieren nach dem Ziel; Veranstaltung (Claude sucht Stände und Gerichte, Bilder aus Wikipedia) – und die Ansicht |
| `icon-lila*.png`, `icon-lila.svg`, `manifest-lila.webmanifest` | Symbol und Manifest einer lila Liste |
| `js/ansicht-rezepte.js`, `js/ansicht-liste.js` | Rezepte (mit Preis und Sortierung) und Einkaufsliste |
| `js/amy.js` | Amys Rezepte: Zeilen lesen, Einkaufsliste, Nährwerte, Kosten (mit der Schätzung der KI), Schritte – ohne DOM |
| `js/amy-werte.js` | Werte schätzen: die Anfrage an die KI für unbekannte Zutaten und ihre Antwort – ohne DOM |
| `js/ansicht-amy.js` | Reiter Amys Rezepte: Liste mit Tags zum Filtern und Sortieren, Rezept, Editor; der Schalter oben (ohne Sachen – die sind in der Sachen-App, seit v111 auch für Gäste) |
| `js/ansicht-tablet.js` | Popup: die App aufs iPad oder Tablet |
| `js/ansicht-iphone.js` | iPhone/iPad: nach dem Link in Safari „Jetzt noch deine App“, in der App vom Home-Bildschirm ohne Liste gleich „Einfügen“ |
| `js/amy-import.js` | Rezept übernehmen: Anfrage aus Foto, Link oder Text, Antwort als Entwurf; Im Internet suchen: Anfrage, Treffer bereinigen, Quelle in die Notiz – ohne DOM |
| `js/kochmodus.js` | Kochmodus: ein Schritt groß, Wischen, Tasten, Timer, Bildschirm an |
| `js/kochstand.js` | Haken, Tempo und Timer je Person über ihre Geräte (`kochen` in liste.json) |
| `js/anpinnen.js` | Wann ein angepinntes Rezept nicht mehr läuft: drei Haken nach dem Anpinnen, oder seit über einer Woche und nichts mehr offen dafür – ohne DOM |
| `js/push.js`, `js/ansicht-push.js` | Push-Nachrichten: Schlüsselpaar, An- und Abmelden in push.json, der Bereich in den Einstellungen |
| `js/ansicht-einstellungen.js` | Reiter Einstellungen: welche Reiter unten stehen, KI-Schlüssel, Gelerntes vergessen, Fassung und Updates |
| `js/haushalt.js` | Haushalt: Räume, Vorlagen, Vorschläge, welcher Tag dran ist, Wiederholung in Worten – ohne DOM |
| `js/ansicht-haushalt.js` | Reiter Haushalt: Putzplan (Heute, Offen, Demnächst, Zwischendurch, Editor) und Haushaltssachen |
| `js/ansicht-todo.js` | Einstellungen → Microsoft To Do: App-ID, verbinden, Code, trennen |
| `werkzeug/todo.mjs` | Microsoft To Do abgleichen (läuft im Daten-Repo: `haushalt.yml`) |
| `js/preisverlauf.js` | Preisverlauf je Zutat und Woche, „Tiefstpreis seit …“ – ohne DOM |
| `js/gleich.js` | dasselbe Produkt unter zwei Namen: Namen vergleichen, Vorschläge, wohin zusammenlegen – ohne DOM |
| `js/tempo.js` | euer Tempo: aus den Haken lernen, Zeiten umrechnen – ohne DOM |
| `js/weg.js` | der Weg durch den Laden: Stellen aus den Haken, Liste in dieser Reihenfolge – ohne DOM |
| `js/format.js` | Mengen, Zahlen, Abteilung raten |
| `js/zeiten.js` | Zeiten aus den Schritten: Abschnitte, Gesamtzeit, „währenddessen“; welcher Schritt einen Timer braucht |
| `js/timer.js` | Küchentimer: starten, Stufen, Leiste oben, Alarm, überlebt Neuladen |
| `js/lob.js` | Belohnung: Sprüche, Tierquellen, Vorladen, Overlay mit Konfetti |
| `js/kosten.js` | Richtpreise auf Mengen: Liste, eigene Rezepte, Euro-Format |
| `js/angebote.js` | Angebote: Zeilen lesen, Schlüssel raten, Treffer und Ersparnis, Anfrage an die KI – ohne DOM |
| `js/ansicht-angebote.js` | Reiter Angebote: automatischer Abruf, eigene Angebote, passende Rezepte, Rezept daraus |
| `js/bilder.js` | Bildchen je Zutat (Schlüssel, Stichwort, Abteilung) und für Rezepte ohne Foto – ohne DOM; die Sachen-App setzt `bildBasis('../')` |
| `werkzeug/bilder.mjs`, `.github/workflows/bilder.yml` | Rezeptfotos per KI (Cloudflare Workers AI) → bilder/rezepte |
| `werkzeug/eigene-fotos.mjs`, `.github/workflows/eigene-fotos.yml` | Fotos für gewünschte, KI- und Amys Rezepte → bilder/eigene, daten/fotos.json |
| `werkzeug/zutaten-bilder.mjs` | Bildchen aus Fluent Emoji → bilder/zutaten (mit alle.json für den Offline-Vorrat) |
| `werkzeug/angebote.mjs` | holt die Angebote mit Produktfoto (Aldi, Kaufland, Penny; Lidl liest Claude oder Gemini aus dem Prospekt) → daten/angebote.json |
| `.github/workflows/angebote.yml` | Montag, Donnerstag und Sonntag: Angebote holen, Preisverlauf rechnen, einchecken |
| `werkzeug/preisverlauf.mjs` | aus der Git-Historie von daten/angebote.json → daten/preisverlauf.json |
| `werkzeug/push.mjs` | Push-Nachrichten verschicken (läuft im Daten-Repo: `benachrichtigen.yml`, `angebote.yml`, `haushalt.yml`) |
| `werkzeug/preise.py` | Richtpreise je Katalogschlüssel (Packung, Menge, Einheit) |
| `js/ki.js` | Resteverwertung: Auftrag an die KI, Anfrage für Gemini oder Claude, Antwortstrom lesen, Fehler |
| `js/ki-rezept.js` | Resteverwertung: Antwort prüfen, Mengen auf die Ziele rechnen, als Rezept der App – ohne DOM |
| `js/ansicht-ki.js` | Resteverwertung: Formular, Fotos, Fortschritt, Leiste im Rezept, Behalten |
| `js/speisekammer.js`, `js/kammer-ki.js`, `js/ansicht-speisekammer.js` | Speisekammer: Daten, Einkauf und Kochen, Getipptes und Fotos lesen, die Ansicht |
| `js/ansicht-anpassen.js` | Rezept anpassen: Mengen, Zutaten tauschen, auf Ziel rechnen, als eigenes Rezept speichern |
| `sw.js` | Offline-Betrieb; `VERSION` hochzählen, wenn sich eine Datei aus `SHELL` ändert – zusammen mit `FASSUNG` in `js/app.js` und der Fassung oben in `index.html` (seit v120, sonst richtet sich das Update auf keinem Gerät ein). Lässt `sachen/` in Ruhe (seit v83). Ändert sich eine Datei, die die Sachen-App mitlädt (`js/…`, `css/styles.css`), zählen **beide** `VERSION` hoch – hier und in `sachen/sw.js` (dazu `tests/daten/sachen-fassung.json` nachziehen, `test-sachen.mjs` nennt die Werte); ohne neue `VERSION` bekommt kein Handy die Änderung in der Sachen-App, und sie zählt nur hoch |

## Tests

```sh
npm ci
npx playwright install chromium
npm test            # alle; npm test -- sync  nur test-sync
npm run lint
```

`test-plan.mjs` rechnet den Essensplan in Node (Tage, Bereinigen, Boxen
verteilen, belegte Mahlzeiten, Einkauf der Woche) und spielt ihn im Browser
durch (Kochtag, verteilen, Text, Idee aus den Notizen, wer, was Amy nicht
verträgt, Woche auf die Liste, Austragen mit Rückgängig, Tobi sieht alles).
`test-sync.mjs` spielt zwei Handys gegen eine nachgebaute GitHub-API durch
(Einrichten, Link, Abhaken beim anderen, gleichzeitiges Schreiben, veraltete
Antwort, offline, falscher Schlüssel, Trennen, mit Schlüssel gleich „Geteilt“
auch bei langsamen Rezepten, ein Teil hakt beim Start – der Abgleich läuft
trotzdem, „Über die App“ zeigt den Fehler). `test-ki.mjs` prüft die
Resteverwertung erst ohne Browser (Antwort bereinigen, verbotene Zutaten,
Mengen aufs Ziel, Anfragen und Antwortströme beider Anbieter, Fehler) und
dann mit einer nachgebauten Gemini-API und zwei Handys – Beispielantwort in
`tests/daten/ki-antwort.json`. `test-bilder.mjs` prüft ohne Browser, dass
jede Zutat ein Bildchen hat und jedes Foto zu seinem Rezept passt
(Prüfsumme). `test-tempo.mjs` prüft ohne Browser, welche Schritte einen
Timer bekommen, und spielt einen Kochabend mit vorgestellter Uhr durch.
`test-amy.mjs` liest Amys Zeilen in Node und spielt ihren Reiter dann auf
zwei Handys durch (Editor, Entwurf, Liste zusammen mit einem festen Rezept,
Timer, Tags mit Filter und Sortierung, Löschen, eine ältere App-Fassung ohne
`amy`, `amyTags` und `wege`; oben der Schalter Rezepte · Notizen ·
Verträglich · Vorschläge mit dem Knopf zur Sachen-App, kein Teil „Sachen“). `test-gleich.mjs` vergleicht Namen und legt in
Node zusammen, dann im Browser auf zwei Handys (Kackbürste zum Haushalt,
„leckere Dino nuggies“ und „Dino nuggets“ zusammen, Rückgängig, von Hand,
gemerkt fürs nächste Mal, „Nein, verschieden“). `test-tablet.mjs` spielt das
iPad-Popup durch (von selbst nur bei Amy auf dem iPhone, Link kopieren,
damit ein iPad einrichten, hin und her), die Links mit Namen, den Link in
Safari („Jetzt noch deine App“), „Einfügen“ beim Öffnen der App vom
Home-Bildschirm und die Rückfrage bei einem fremden Namen. `test-weg.mjs` lernt
den Weg durch Aldi in Node und im Browser (abhaken, nächster Einkauf
sortiert, vergessen, lange Pause). `test-kochen.mjs` spielt den Kochmodus auf
dem iPad durch und den Kochstand über iPad, iPhone und Tobis Handy.
`test-einkauf.mjs` prüft „nicht bekommen“, Bons, Preisalarm, Preisverlauf und
„Mehr davon“ (addiert, abgehakt, bleibt ohne Rezept, kg → g, eigene Einträge)
in Node (auch `werkzeug/preisverlauf.mjs` auf einer Git-Historie) und im
Browser. `test-push.mjs` lässt `werkzeug/push.mjs` auf einem Daten-Repo zum
Probieren laufen (an wen, nichts doppelt, Preisalarm, Probe, Nachtragen,
Senden über eine web-push-Attrappe) und spielt dann im ganzen Chromium
(nur dort lassen sich Mitteilungen erlauben) Einrichten, An/Aus, den
einmaligen Hinweis auf weiteren Geräten und die Mitteilung aus dem
Service Worker durch. `test-offline.mjs` lädt die App einmal und
schaltet dann den Server ab: alle Rezepte, alle Fotos (auch nie gesehene),
das Ersatzbild für ein fehlendes; ein Update, während die Rezepte nicht zu
holen sind (samt Umzug aus dem alten Vorrat), ein Update mit fehlender
Datei (gilt nicht), Auffrischen ohne Neustart und schlechtes Netz (die
Rezepte nach gut 4 s aus dem Vorrat statt nach 20 s). `test-update.mjs` (seit
v120) spielt Updates der App selbst: von einem Worker alter Bauart, auf die
nächste Fassung, eine halbe Auslieferung, ein weggeräumter Vorrat, ohne Netz,
eine Fassung, die nicht anläuft – gegen v119 rot. Der gemeinsame Teil
`tests/update-probe.mjs` ist in Meine Apps, Workout, Boxenstopp, Freizeit und
Body Check dieselbe Datei. `test-import.mjs` prüft den
Rezept-Import mit nachgebauten APIs von Google und Anthropic (auch Claude
liest einen Link) und „Im Internet suchen“: die Anfrage mit und ohne
Unverträgliches, ausgedachte Treffer fallen weg, Nehmen, Rückgängig,
Speichern mit Quelle, `pause_turn`, Ausweichen ohne Seiten lesen,
Websuche aus, Abbrechen und der Hinweis mit Googles
Schlüssel. `test-inventar.mjs` prüft die Sachen in Node (Bereinigen, Änderungen von zwei Geräten, eine gelöschte Liste, höchstens 400, Sortieren, Suchen, Prüfziffern, die Anfrage an die KI, Fotos hochladen, holen, löschen) und spielt im Browser Marielle durch: eine Liste aus dem Vorschlag, eine Sache mit Name, Marke, Notiz und Tag, das Foto ins Repo, den Strichcode (das Handy selbst), sortieren, ordnen, filtern, suchen, „Hab ich das schon?“, ihr zweites Gerät ohne Leser (die KI liest Foto und Code, eine falsche Prüfziffer nicht), Löschen mit Rückgängig (das Foto kommt danach weg) – seit v111 in der Sachen-App mit ihrem Zugang („Marielles Sachen“, `sachen.json` in ihrem Repo, ihre `liste.json` bekommt keine Sachen); Amys Sachen spielt seit v83 `test-sachen.mjs` durch. In Amys Bereich der gemeinsamen Liste kein Teil „Sachen“, nur der Knopf zur Sachen-App. Dazu das Nachschlagen gegen nachgebaute Datenbanken (Open Beauty Facts & Co., `DATENBANK_HOSTS` in `tests/hilfe.mjs` – die echten fragt kein Test) und eine nachgebaute Claude-Suche: Adressen, Bilder nur von den Datenbanken, der Verweis auf eine andere Datenbank, die Kennung im Kopf, mehr Daten (Kategorie, Siegel, Menge, Haltbarkeit, Inhaltsstoffe; bei Claude Angaben, Preis, Beschreibung), Claudes Treffer nur mit einer Seite oder Website aus Suche oder Lesen, die Quelle in der Sache; im Browser „Scannen“ in einer Liste (gleich angelegt, das Bild als Foto im Repo, noch einmal gescannt „Hast du schon“), „Hab ich das schon?“ mit Namen und „Eintragen“, mit Gemini keine Suche, mit Anthropic Claude (ohne Berater), eine ausgedachte Seite zählt nicht, „Im Netz nachschlagen“ fragt beide und schreibt nichts doppelt in die Notiz; der Hinweis beim Scannen bleibt stehen (auch nach ein paar Sekunden), ein Foto am neu gezeichneten Feld kommt an, der Scanner mit nachgebauter Kamera (Live-Bild, Taschenlampe an und aus, das Handy liest den Code von selbst; ohne Leser und Taschenlampe „Auslösen“ an die KI und der Tipp mit dem Blitz, ohne zu suchen; mehrere Kameras hinten wie bei Samsung – die App wechselt von der Weitwinkel-Kamera zur Hauptkamera mit Licht, merkt sie sich und nimmt sie beim nächsten Mal gleich, die vorn nie; × macht die Kamera aus – ohne Kamera geht das Foto über „Mit der Kamera-App“), „Abbrechen“ und „Anlegen“ im Formular „Neue Liste“; das Bild der Shopseite über die nachgebaute Funktion (an sie nur Seite und Prüfsumme, ohne Bild auch ohne Fehlermeldung – `FUNKTIONEN` in `tests/hilfe.mjs` lässt keinen Test an die echten Supabase-Funktionen). `test-werte.mjs` prüft das Schätzen unbekannter Zutaten: erst
keine Zahlen auf der Karte, die Anfrage nur mit den offenen Zeilen, danach
kcal und Preis, die Schätzung in der Liste und bei Tobi ohne eigene Anfrage,
nach dem Bearbeiten nur die neue Zeile und nicht gleich noch einmal.
`test-einstellungen.mjs`
spielt den Reiter Einstellungen durch (Leiste mit Kurzform, Reiter
ausblenden, umsortieren und merken, hell und dunkel, Einrichten über Hinweis und Link, KI-Schlüssel,
Gelerntes vergessen und wiederholen, breit mit dem Zahnrad, die Liste daneben oder
als Reiter – am Rechner umgestellt, auf dem iPad von selbst, gedreht –, die Fassung).
`test-haushalt.mjs` rechnet den Putzplan in Node (Wochentage, jede 2. Woche,
ohne festen Tag, abhaken, neuer Tag, bereinigen, „· To Do“), lässt die
Erinnerung trocken laufen (wann, an wen, nichts doppelt, schon erledigt)
und spielt den Reiter im Browser durch (Vorschlag, Editor, Lob, Rückgängig,
Haushaltssachen auf die Liste, ausgeblendet, breit, zu zweit mit „Wer“).
`test-todo.mjs` lässt `werkzeug/todo.mjs` gegen eine Attrappe von Microsoft
laufen (`tests/microsoft-attrappe.mjs`: Gerätecode, Erneuerungs-Token, die
nur einmal gelten, To Do je Konto, geteilte Listen) – verbinden, Liste wählen,
hin und her, erledigt, nächster Tag, verpasst, gelöscht, Liste weg, geändert,
429, abgelaufen, zwei Personen, trennen, ohne Secret, „Öffentliche
Clientflows“ aus, Tobi allein mit der gemeinsamen Liste („Bad · Amy“, Amy
hakt ab, umziehen); kein Token im Protokoll – und die Karte in den
Einstellungen (Wahl, „für dich ist hier nichts zu tun“). `test-ziel.mjs` rechnet alle Rezepte in
Node auf vier Ziele (wie viele treffen, Tabelle und Werte pro Box passen, ganze
Dosen, Platzhalter, Kosten, gemerkte Mengen), prüft Texte, Formular und das
Profil der Liste und spielt im Browser Ziel setzen, Liste nachziehen, das
zweite Handy, Neuladen, eine ältere Fassung ohne Profil und zurück zum
Standard durch. `test-boxen.mjs` rechnet Texte und Rezepte in Node (Löffel,
Viertel, ganze Zehen, Gemüse in ganzen Stück mit Gramm, Nährwerten und
Kosten, Tipps Satz für Satz, was pro Box bleibt, ein Blech, eine Box, alle 50
Rezepte für 1–7 Boxen, mit eigenem Ziel) und spielt im Browser Marielles
Liste durch: der Hinweis, 2 Boxen, das Chili, die Liste (1 Dose kaufen), 4
Boxen ziehen nach, eine ältere Fassung ohne `boxen`, zurück auf 8.
`test-katalog.mjs` prüft in Node die Anfrage nach Wunsch (ein Wort, ein ganzer
Text, für Marielle) und den Katalog (bereinigen, höchstens 100, mischen in jeder
Reihenfolge, herausnehmen und Rückgängig, neuer Vorschlag, die Kürbissuppe auf
drei Ziele und 2 Boxen) und spielt im Browser durch: Tobi wünscht sich eine
Kürbissuppe (nachgebaute Gemini-API), sie steht in eurer und – über sein Handy
– in Marielles `katalog.json`, vorn im Raster mit „Neu · von dir“ und „Neu
dazu“, die Suche ohne und mit Treffer, „Neuer Vorschlag“ ersetzt sie; bei
Marielle auf ihr Ziel und 2 Boxen gerechnet, sie nimmt sie heraus, Tobis Handy
gleicht das ab; ohne gemeinsame Liste ein Vorschlag.
`test-reste.mjs` rechnet in Node Packungen, was verdirbt, die Reste von
Chili für 2 und 8 und Frikassee, den Plan (nachgerechnet, ohne Ausgenommenes)
und die Posten der Liste, und spielt im Browser Marielle durch: die Karte im
Chili, „Beide auf die Liste“, die Karte auf der Liste, noch ein Rezept dazu,
das KI-Rezept aus den Resten (mit nachgebauter API), dazu Tobi mit 8 Boxen.
`test-doppel.mjs` prüft in Node Arbeit und Warten (schmoren, Ofen, abgießen),
alle 1225 Paare (ein Koch, jeder Schritt einmal und in seiner Reihenfolge,
Abschnitte, ein Ofen, nie länger als nacheinander, pünktlich), Gulasch und
Moussaka (der Ofen erst spät an), für beide auf einmal (was ein Schritt
schneidet, was für sich steht, die Zwiebeln in einem Rutsch, nie länger),
Partner und beste Paare, Reste für 2 Boxen, je 4 Boxen, Schalen und Geräte, und
spielt im Browser durch: die Partner im Gulasch, der Plan, je 4 Boxen, beide
auf die Liste, der Kochmodus für beide (ein Schritt für beide, Haken im
jeweiligen Rezept, kein Tempo, Timer, eins fertig), zurück, die Kachel. `test-gaeste.mjs` liest Commit-Nachrichten und fasst die
Aktivität in Node zusammen und spielt dann die Einladung durch (euer
Schlüssel, ein Schlüssel für alles, fehlendes Repo, dann richtig), den Link
zu ihrer Sachen-App (seit v112: derselbe Teil hinter `#` unter `sachen/`, der
WhatsApp-Text, geöffnet gleich „Marielles Sachen“ in Lila), Marielles
ersten Start mit Willkommen und Makros, ihre getrennte Liste, ihr zweites
Gerät, ein drittes als „Marielli“ (heißt dann Marielle, die alten Einträge
werden zusammengeführt) und Tobis Dashboard (Einzelheiten aus den Ständen
mit `?ref=`, nur eine Person, lange Zeilen, das Neue beim nächsten Öffnen ohne
alles neu zu holen; die Reiter Aktivität, Amy und Marielle: ihre Liste erst
mit dem Reiter und ohne `?ref=`, Sachen mit Foto aus ihrem Repo (seit v111
auch aus ihrer `sachen.json`, ihr Commit der Sachen-App in ihrer Aktivität;
ist `sachen.json` kaputt, ein Satz dazu und der Rest steht), Einkaufsliste, Essensplan, Rezepte, Notiztitel ohne Text, nichts, was sie
verträgt, beim nächsten Öffnen neu geholt; Amys Bereich) – dazu
`inhaltVon` in Node und der Hinweis: im Willkommen statt extra, für einen Gast
mit älterer App einmal (in ihrem Bereich seit v111 nur der Knopf zur Sachen-App), für Amy in Rosa, für Tobi keiner.
Seit v83 auch das Dashboard mit `sachen.json`: in Node die Nachricht der
Sachen-App („Amy: Sachen, 2 Änderungen“ → Amy, 2 Änderungen, Bereich
Sachen), der Umzug als Automatik, beide Dateien als eine Liste (Amy einmal,
eine Sitzung, der Umzug einmal gezählt, sein Commit an `liste.json` bei
niemandem im Verlauf); im Browser Tobis Gerät, das umzieht, Amys Karte mit
dem Commit der Sachen-App, die Einzelheiten aus beiden Dateien in einer
Sitzung (die zur Sachen-App aus `sachen.json` mit `?ref=`, nur Sachen, nicht
der Text der Notiz), „1× Sachen umgezogen“, der Verlauf je Datei gemerkt,
Amys Reiter mit den Sachen aus `sachen.json` und dem, was noch in
`liste.json` steht (auch, solange `sachen.json` nicht zu schreiben ist, und
während es umzieht), „Neu holen“ – liefert GitHub danach eine ältere Fassung
(kleineres `rev`) oder ein 404, bleibt alles stehen –, ohne `sachen.json`
„Noch keine Sachen.“ ohne Fehler; der Hinweis auf die Sachen-App kommt bei
Amy erst nach dem aufs Dashboard, Tobi bekommt ihn nie.
Damit die Hinweise nicht mitten in andere Tests fallen, setzt `handy()` sie als gesehen
(`hinweise: true` lässt sie kommen). `test-einzelheiten.mjs` rechnet die Einzelheiten in
Node: Einkauf (mit Mengen, abgehakt, wieder offen, weggeräumt, Abteilung, Bon,
Preisalarm), Kochen (Schritte fester und eigener Rezepte, Timer), Rezepte,
Putzplan, Sachen (Liste angelegt, umbenannt, gelöscht; Sache dazu, geändert –
nur welche Felder –, in eine andere Liste, gelöscht, umsortiert), Ziel, eine
zusammengeführte eigene Liste und eine Sitzung aus mehreren Commits – dazu
Sachen aus `sachen.json` (bereinigt wie `liste.json`, der erste Commit gegen
eine leere Liste, dazu, geändert, gelöscht, ohne `inventar` kein Fehler) und der Umzug als Commit für sich
(der eigene davor zeigt nur „Auf die Liste: Tomaten“, der Umzug nur Sachen-Zeilen, die wie gelöschte
aussehen). `test-speisekarte.mjs` prüft Anfragen (PDF, Fotos,
Link, Claude), Bereinigen und Sortieren in Node und im Browser PDF wählen,
Ergebnis, gemerkt, neu sortiert mit einem anderen Ziel – und die
Veranstaltung: die Anfrage (Websuche und Seiten lesen bei Claude, bei Gemini
ohne Werkzeuge), „laut Seite“ nur mit einer Adresse aus der Suche, Stände aus
den Gerichten, dasselbe Gericht an zwei Ständen, Bilder aus Wikipedia
(Weiterleitungen, nur upload.wikimedia.org, ohne Bild ein Bildchen, nicht noch
einmal gefragt), im Browser mit nachgebautem Claude, Wikipedia (`WIKI_HOSTS` in
`tests/hilfe.mjs` – kein Test fragt die echten) und `produkt-bild`: Kopf mit
Bild der Seite, Stände, „Gefunden auf“, gemerkt ohne neue Anfrage, mit Gemini
alles geschätzt.
`test-bildschirmzeit.mjs` prüft ohne Browser, dass das Modul seinen Link
nimmt, bevor die App die Adresse liest (es ist die erste Anweisung in
`app.js`; kein anderes Modul hört auf `hashchange` oder liest die Adresse
beim Laden – der Code wird dafür zerlegt, auch Rückrufe, die gleich laufen,
und Funktionen, die beim Laden über Importe aufgerufen werden, zählen mit;
an drei Gegenbeispielen prüft die Prüfung sich selbst), und dass kein Teil
der App den ganzen Speicher einsammelt; im Browser gegen eine nachgebaute
Supabase-API: ohne Link nichts (keine Anfrage, kein Speicher, kein Wort in
der App), der Link (Startansicht wie ohne, Adresse sauber, Hinweis, die
Karte nach der Waage, `p_app`, `apikey` ohne Authorization, heute mit 0),
die Zeit nur sichtbar, Wegschalten mit `keepalive`, ein Fehler auf der
Karte und wieder weg, „false“ trennt von selbst, ein Link bei offener App,
„Trennen“ (die Einträge von Freizeit und Workout bleiben), die bisherigen
Links `#zugang=`, `#ki=`, `#gaeste=`, `#einkauf` wie vorher, die Kennung
weder in GitHub noch im Link fürs zweite Handy noch im Fehlerbericht, die
lila Fassung, und mit Service Worker: Der Aufruf mit dem Link füllt einen
weggeräumten Vorrat wieder, die Kennung steht in keinem.

Seit v83, für Amys Sachen-App: `test-sachen.mjs` prüft ohne Browser
`sachen.json` (bereinigen – kaputt gibt einen leeren Stand, `weg` nur mit
ids und Zeitpunkt, höchstens 1000 –, Änderungen anwenden: Löschen setzt den
Grabstein, eine ältere Fassung kommt danach nicht zurück, eine neuere schon,
eine Liste nimmt ihre Sachen mit, Rückgängig), die Commit-Nachricht (nie,
was es ist), die eigenen Speicher-Schlüssel, den Umzug (`umzugZusammen`,
`opUmgezogen`, sachen.json voll) und die beiden Service Worker in einer
nachgebauten Worker-Umgebung: `SHELL` nennt jedes Modul, das `sachen/app.js`
über seine Importe lädt, jeden Eintrag gibt es, Schriften und Bildchen sind
dabei, aufgeräumt werden nur alte `sachen-…`, ein Seitenaufruf ohne Netz
bekommt `./index.html` der Sachen-App, Boxenstopps Worker beantwortet unter
`sachen/` nichts und lässt `sachen-…` und `boxenstopp-sachen-v1` stehen. Dazu
die **Versionspflicht**: ein Abdruck (SHA-256) über alle Dateien aus `SHELL`
und die Bildchen gegen `tests/daten/sachen-fassung.json`
(`{ "version", "abdruck" }`) – ändert sich eine davon, auch unter `js/` oder
`css/styles.css`, ohne dass `VERSION` in `sachen/sw.js` hochzählt, schlägt
er fehl und nennt die neuen Werte zum Eintragen; `VERSION` zählt nur hoch
(`vN` als Zahl): kleiner oder gleich groß (`v01`) schlägt fehl, ohne je
vorzuschlagen, die gemerkte zurückzusetzen, eine größere bleibt rot, bis
die Datei nachgezogen ist. Manifest (eigene Kennung,
die Symbole mit ihrer Größe laut PNG-Kopf) und Seite (nichts aus Boxenstopps
Wurzel). Im Browser unter `sachen/index.html` gegen die nachgebaute
GitHub-API: ohne Zugang die Karte, Links ohne und mit Namen, der
KI-Schlüssel aus dem Link, seit v111 Marielle mit ihrem Link (verbunden mit
`sachen.json` in ihrem Repo, ihre Sachen ziehen aus ihrer `liste.json` um,
ohne dass die App sie schreibt, in Lila mit Manifest und Symbol, „Marielles
Sachen“, ihr Commit in ihr Repo, `ki.json` aus ihrem Repo, keine Anfrage an
Boxenstopp-Daten, ohne Netz ihre Sachen in Lila, Offenes kommt bei
`online` an; ein Gast mit blauer Liste bleibt rosa; Stand und Offenes, die
noch von eurer Liste auf dem Gerät liegen, gehen nicht in ihr Repo), Amy legt eine Liste aus dem Vorschlag und Sachen an (in
`sachen.json`, „Amy: Sachen, n Änderungen“, `rev` je Schreiben + 1, 1
Leerzeichen Einrückung, `liste.json` nie geschrieben), sortiert, sucht, „Hab
ich das schon?“, ein Foto ins Repo, Tobis Handy sieht alles samt Foto,
Löschen mit Rückgängig (`weg`), Scannen mit Kamera, Taschenlampe, Open
Beauty Facts, Claude und dem Bild der Shopseite, „Mit KI ausfüllen“ (alles
nachgebaut), das iPhone (das Popup in Safari, „Link kopieren“, „Einfügen“
vom Home-Bildschirm), der Umzug beim Start (ein Commit an `sachen.json`,
`liste.json` nur gelesen, ein zweiter Start schreibt nichts doppelt; schlägt
er zweimal fehl, klappt er im selben Start beim dritten Versuch, nach der
Pause), der erste Start ohne Netz (der Satz statt der Vorschläge, mit Netz
dann die Sachen, wieder ohne Netz der gemerkte Stand) und „Verbinden“ nach
einem Gast (was von dessen Liste offen war, ist weg, `liste.json` bleibt
ungeschrieben). Dann mit Service Worker gegen einen eigenen Server auf Port 8137, der
abgeschaltet wird (Playwrights Offline-Schalter trifft den Worker nicht):
eigener Worker und Vorrat, ohne Netz die Sachen-App aus dem Vorrat (auch
unter einer anderen Adresse darunter), ohne ihren Worker nie Boxenstopps
Seite, mit beiden Workern über ein Update von Boxenstopp (ihr Vorrat und die
Fotos bleiben), Boxenstopp selbst geht ohne Netz weiter; ein Deploy, während
der Worker läuft – ohne neue `VERSION` bleiben Seite, `app.js` und
`js/format.js` alt, auch nach `update()` und Neuladen, mit neuer kommt alles
neu, der alte Vorrat ist weg, die Seite lädt genau einmal neu –, und der
erste Besuch unter Boxenstopps Worker: unter dem heutigen (genau ein
Neuladen, danach hält der eigene; mit einem Link, dessen Verbinden beim
Neuladen noch unterwegs war, ist Amy danach verbunden) und unter dem von
v79 (`git archive 382449e`, in einem flachen Checkout erst mit `git fetch
--depth=1` geholt: ein Neuladen, dann läuft die Sachen-App). `test-umzug.mjs`
spielt den Umzug in Node durch – ein ganzer Durchgang, dann schreibt eine
ältere App-Fassung die Sachen zurück (eine inzwischen geändert, eine in
`sachen.json` gelöscht), und der zweite räumt wieder auf: die geänderte
gewinnt, die gelöschte bleibt weg, nichts geht verloren, dreimal dasselbe
ändert nichts, was inzwischen in `liste.json` geändert wurde, bleibt für den
nächsten; eine Sache, deren Liste in `sachen.json` danach gelöscht wurde,
kommt nicht zurück; Rückgängig mit `at` lässt einen späteren Grabstein
stehen; der Nachtrag legt `inventar` mit `ohneInventar` nie wieder dazu
(als Funktion bekommt es die bekannten Sachen), ohne schon (bis v110 die
Gästeliste); die Nachricht nur des Umzugs ohne „Name:“ (niemand, kein
Ablauf), gemischt nur die eigene Änderung, gezählt einmal über den Commit an
`sachen.json` – und im Browser (Boxenstopp): Tobis Gerät zieht um (erst
`sachen.json`, dann `liste.json`, je `rev` + 1), eine eigene Änderung im
selben Augenblick geht als eigener Commit vor dem Umzug, eine ältere Fassung
schreibt zurück und es zieht wieder um (in der Nachricht nur das Neue), ein
Gerät kennt `inventar` noch aus dem Zwischenspeicher und legt nichts zurück,
eine Fassung vor v70 lässt `inventar` ganz weg (die Sachen kommen trotzdem
nach `sachen.json`, nie zurück in `liste.json`), eine Löschung aus einer älteren Fassung
wartet noch auf dem Gerät (sie kommt auf `sachen.json`, „Umzug: Sachen – 1
Löschung von vorher“; mit „Rückgängig“ danach kein Grabstein), Trennen vergisst auch Stand und Offenes der
Sachen-App, `sachen.json` geht kurz nicht (mehrere Versuche, höchstens einer je Pause –
im Test `__umzugPause` –, `liste.json` bleibt, der Fehler unter „Über die
App“, der Hinweis wartet), dann klappt es; Amy bekommt danach den Hinweis
(„Sachen öffnen“ öffnet die Sachen-App, gemerkt, nach dem Neuladen nicht
wieder), im Schalter kein Teil „Sachen“ (ein gemerkter zeigt die Rezepte),
der Knopf mit dem Tipp öffnet `…/sachen/` ohne `#`, auf dem iPhone mit dem
Link, der auch in der Zwischenablage liegt; seit v111 Marielle: ihre Sachen
ziehen in die `sachen.json` in ihrem Repo (Boxenstopp-Daten bleibt
unberührt), eine ältere Fassung schreibt zurück und es zieht wieder um, ihr
Bereich ohne Teil „Sachen“, mit dem Knopf, der Hinweis einmal, auf ihrem
iPhone der Link mit `daten=` und `farbe=lila`; Sachen nur auf dem Gerät kommen beim Verbinden nach
`sachen.json`, nie in `liste.json` (geht es nicht: eine Meldung, gemerkt bis
danach), ebenso beim Start, wenn die Sachen-App auf Android verbunden hat
(Zugang da, die lokale Liste noch voll), und bei voller `sachen.json`
bleibt, was nicht passt, gemerkt, bis Platz ist. `tests/hilfe.mjs` hat dafür `SACHEN_URL` (die Sachen-App auf
demselben Testserver), `handy({ adresse: SACHEN_URL })` wartet auf
`html[data-bereit]` statt auf die Boxen (`bereit`: ein anderer Selektor oder
`false`), `githubAttrappe()` liefert `?ref=` auch für weitere Textdateien
(`sachen.json`, `push.json` … – je Commit in `zustand.fassungen`; strenger
als GitHub: eine sha, die die Datei nicht anfasst, gibt 404), zählt die
PUTs je Datei (`zustand.schreiben`) und liest eine weitere mit
`datei('sachen.json')`; `handy()` setzt auch den Hinweis auf die Sachen-App
als gesehen. Der Workflow „Prüfung“ lässt
Linter (auch über `sachen/`) und alle Tests bei jedem Push laufen.
