/*
 * Freistellen: den Hintergrund eines Produktbilds entfernen, damit nur das
 * Produkt bleibt. Marielle: „Ich finde es richtig hässlich, wenn da noch so
 * ein komischer Hintergrund dahinter ist … ich will nur das Produkt haben.“
 *
 * Ohne Bibliothek, ohne Netz, ohne KI – nur Canvas. Das reicht für das, was
 * am häufigsten kommt: Bilder aus Shops und Produktdatenbanken (Open Beauty
 * Facts) auf weißem oder einfarbigem Grund. Ist der Rand des Bilds nicht
 * einfarbig (ein Foto auf dem Tisch, in der Hand), gibt das Modul null –
 * lieber das Bild, wie es ist, als ein zerschnittenes.
 *
 * maskeRechnen (rein, ohne DOM, tests/test-freistellen.mjs prüft es in Node):
 *   1. Hintergrund aus dem Rand schätzen – Median der Randpixel, dann eine
 *      Ebene je Farbkanal (ein leichter Verlauf, Studiolicht) – und prüfen,
 *      ob genug vom Rand dazu passt.
 *   2. Von allen Randpixeln aus füllen, was dieser Farbe nahe ist. Damit eine
 *      helle Lücke in der Kontur eines weißen Produkts den Hintergrund nicht
 *      hineinlässt, läuft die Füllung erst um die verdickte Kontur herum und
 *      wächst danach ein paar Pixel nach (bei 900 px schließt das Lücken bis
 *      4 Pixel).
 *   3. Weiche Schatten (abgedunkelter Grund): in kleinen Farbschritten
 *      weiter – eine scharfe Produktkante hält das auf. Verläuft sich das
 *      ins Produkt (graues Produkt auf seinem Schatten), bleibt der Schatten.
 *   4. Krümel (einzelne Pixel im Grund) weg. Was nicht mit dem Rand verbunden
 *      ist (weiße Schrift, Glanzlichter), bleibt Produkt.
 *   5. Kanten (zwei Pixel tief): Deckung aus dem Farbabstand, einen Pixel
 *      weich gezeichnet, und die Hintergrundfarbe aus den halb durchsichtigen
 *      Pixeln herausgerechnet – sonst bleibt ein heller Saum.
 *
 * freistellen (im Browser): Bild laden, verkleinern, maskeRechnen, auf das
 * Produkt zuschneiden, als PNG – PNG, weil Safari (iOS) kein WebP schreibt.
 */
import { blobZuB64 } from './foto.js';

/** Farbabstand (0–255, wie ein Grauwert-Unterschied), bis zu dem ein Pixel als Hintergrund gilt. JPEG-Rauschen auf Weiß liegt meist unter 10. */
export const TOLERANZ = 20;
/** So viel vom Rand muss zur geschätzten Hintergrundfarbe passen – ein Produkt darf den Rand berühren, ein Tisch oder eine Hand nicht. */
export const RAND_ANTEIL = 0.7;
/** Weniger als das ist kein Produkt (Staub, ein Logo), mehr als das: Es war kein Hintergrund da. */
export const ANTEIL_MIN = 0.03;
export const ANTEIL_MAX = 0.97;
/**
 * Schatten: ein abgedunkelter Hintergrund (Farbe = k · Grund, k ab SCHATTEN, Abweichung bis GRAU), dem die
 * Füllung folgt, solange jeder Schritt zum Nachbarn höchstens SCHRITT ist – eine Produktkante springt weiter.
 */
const SCHATTEN = 0.25;
const GRAU = 8;
const SCHRITT = 4;
/**
 * Ein Schatten ist kleiner als das Produkt. Nimmt die Schattensuche mehr als diesen Anteil dessen weg, was
 * übrig bleibt, hat sie sich ins Produkt verlaufen (ein graues Produkt mit Verlauf steht auf seinem Schatten
 * und hat irgendwo dieselbe Farbe) – dann bleibt der Schatten lieber stehen.
 */
const SCHATTEN_HOECHSTENS = 0.5;
/** Krümel: kleinere Stücke als dieser Anteil der Fläche fallen weg (bei 900 × 900: 81 Pixel). */
const KRUEMEL = 0.0001;
/** Luft um das zugeschnittene Produkt, je Seite (Anteil seiner längeren Seite). */
const LUFT = 0.04;
/** Standard für freistellen: so groß bleibt die lange Kante höchstens. */
const KANTE = 900;

/** Gewichteter RGB-Abstand („redmean“), auf 0–255 gebracht: Ein reiner Grau-Unterschied von 10 ergibt 10. */
function abstand(r1, g1, b1, r2, g2, b2) {
  const rm = (r1 + r2) / 2;
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(((512 + rm) * dr * dr) / 256 + 4 * dg * dg + ((767 - rm) * db * db) / 256) / 3;
}

/** Die äußersten zwei Pixelringe (der äußerste allein hat oft Kantenfehler vom Verkleinern). */
function randPixel(b, h) {
  const liste = [];
  for (let k = 0; k < 2; k++) {
    for (let x = k; x < b - k; x++) liste.push(k * b + x, (h - 1 - k) * b + x);
    for (let y = k + 1; y < h - 1 - k; y++) liste.push(y * b + k, y * b + b - 1 - k);
  }
  return liste;
}

function median(werte) {
  const s = Float64Array.from(werte).sort();
  return s.length ? s[s.length >> 1] : 0;
}

/** Hintergrundfarbe an (x, y) nach der Ebene: je Kanal a + bu·u + bv·v mit u, v von 0 bis 1. */
function grundAn(ebene, c, u, v) {
  return ebene[c * 3] + ebene[c * 3 + 1] * u + ebene[c * 3 + 2] * v;
}

function abstandZuEbene(rgba, i, ebene, b, h) {
  const u = (i % b) / (b - 1);
  const v = Math.floor(i / b) / (h - 1);
  const k = i * 4;
  return abstand(rgba[k], rgba[k + 1], rgba[k + 2], grundAn(ebene, 0, u, v), grundAn(ebene, 1, u, v), grundAn(ebene, 2, u, v));
}

/** Kleinste Quadrate: je Kanal eine Ebene durch die Randpixel. null, wenn sie nicht bestimmt ist (alle auf einer Linie). */
function ebeneAnpassen(rgba, auswahl, b, h) {
  let n = 0; let su = 0; let sv = 0; let suu = 0; let suv = 0; let svv = 0;
  const sy = [0, 0, 0]; const suy = [0, 0, 0]; const svy = [0, 0, 0];
  for (const i of auswahl) {
    const u = (i % b) / (b - 1);
    const v = Math.floor(i / b) / (h - 1);
    n++; su += u; sv += v; suu += u * u; suv += u * v; svv += v * v;
    for (let c = 0; c < 3; c++) {
      const y = rgba[i * 4 + c];
      sy[c] += y; suy[c] += u * y; svy[c] += v * y;
    }
  }
  // Cramersche Regel für [[n su sv] [su suu suv] [sv suv svv]] · p = [sy suy svy]
  const det3 = (a, b1, c, d, e, f, g, hh, k) => a * (e * k - f * hh) - b1 * (d * k - f * g) + c * (d * hh - e * g);
  const det = det3(n, su, sv, su, suu, suv, sv, suv, svv);
  if (!(Math.abs(det) > 1e-9 * n * n * n)) return null;
  const ebene = new Float64Array(9);
  for (let c = 0; c < 3; c++) {
    ebene[c * 3] = det3(sy[c], su, sv, suy[c], suu, suv, svy[c], suv, svv) / det;
    ebene[c * 3 + 1] = det3(n, sy[c], sv, su, suy[c], suv, sv, svy[c], svv) / det;
    ebene[c * 3 + 2] = det3(n, su, sy[c], su, suu, suy[c], sv, suv, svy[c]) / det;
  }
  return ebene;
}

/**
 * Wie sieht der Hintergrund aus, und ist er einfarbig genug? Durchsichtige
 * Randpixel passen immer. Ist der Rand fast ganz durchsichtig (ein PNG ohne
 * Grund), zählt nur die Durchsichtigkeit (ebene null).
 */
function hintergrundSchaetzen(rgba, b, h, rand, T) {
  const deckend = [];
  let durch = 0;
  for (const i of rand) {
    if (rgba[i * 4 + 3] < 128) durch++;
    else deckend.push(i);
  }
  if (deckend.length < rand.length * 0.1) return { ebene: null, median: null, passt: durch / rand.length };
  const med = [0, 1, 2].map((c) => median(deckend.map((i) => rgba[i * 4 + c])));
  let ebene = Float64Array.from([med[0], 0, 0, med[1], 0, 0, med[2], 0, 0]);
  // Erst grob um den Median, dann eng um die erste Ebene – so stört ein Produkt am Rand die Schätzung nicht.
  for (const grenze of [3 * T, 1.5 * T]) {
    const auswahl = deckend.filter((i) => abstandZuEbene(rgba, i, ebene, b, h) <= grenze);
    if (auswahl.length >= 12) ebene = ebeneAnpassen(rgba, auswahl, b, h) || ebene;
  }
  let passend = durch;
  for (const i of deckend) if (abstandZuEbene(rgba, i, ebene, b, h) <= T) passend++;
  return { ebene, median: med.map(Math.round), passt: passend / rand.length };
}

/** Sperre (1) um r Pixel verdicken – ein Quadrat, getrennt nach Zeilen und Spalten mit gleitender Summe. */
function verdicken(sperre, b, h, r) {
  const zeilen = new Uint8Array(b * h);
  for (let y = 0; y < h; y++) {
    const o = y * b;
    let summe = 0;
    for (let x = 0; x < Math.min(r, b); x++) summe += sperre[o + x];
    for (let x = 0; x < b; x++) {
      if (x + r < b) summe += sperre[o + x + r];
      if (x - r - 1 >= 0) summe -= sperre[o + x - r - 1];
      zeilen[o + x] = summe > 0 ? 1 : 0;
    }
  }
  const dick = new Uint8Array(b * h);
  for (let x = 0; x < b; x++) {
    let summe = 0;
    for (let y = 0; y < Math.min(r, h); y++) summe += zeilen[y * b + x];
    for (let y = 0; y < h; y++) {
      if (y + r < h) summe += zeilen[(y + r) * b + x];
      if (y - r - 1 >= 0) summe -= zeilen[(y - r - 1) * b + x];
      dick[y * b + x] = summe > 0 ? 1 : 0;
    }
  }
  return dick;
}

/**
 * Die Maske eines Produkts auf einfarbigem Grund. rgba: die Pixel (RGBA,
 * Zeile für Zeile), wird nicht verändert. Zurück kommt
 *   { alpha: Uint8Array(breite·hoehe) 0–255, rahmen: { x, y, b, h } (alles
 *     mit alpha > 0), anteil (Produkt an der Fläche), hintergrund: [r, g, b]
 *     (Median des Rands; null bei durchsichtigem Grund), rgba: die fertigen
 *     Pixel (Uint8ClampedArray, Kanten ohne Hintergrundfarbe) }
 * oder null, wenn es nicht taugt: Rand nicht einfarbig, Produkt unter 3 %
 * oder über 97 % der Fläche. toleranz: Farbabstand für „Hintergrund“.
 */
export function maskeRechnen(rgba, breite, hoehe, { toleranz } = {}) {
  const b = Math.floor(breite);
  const h = Math.floor(hoehe);
  if (!(b >= 8 && h >= 8) || !rgba || rgba.length < b * h * 4) return null;
  const T = Number.isFinite(toleranz) && toleranz > 0 ? Math.min(toleranz, 128) : TOLERANZ;
  const n = b * h;

  // 1. Hintergrund aus dem Rand
  const rand = randPixel(b, h);
  const { ebene, median: hintergrund, passt } = hintergrundSchaetzen(rgba, b, h, rand, T);
  if (passt < RAND_ANTEIL) return null;

  // Abstand jedes Pixels zum Hintergrund an seiner Stelle; Durchsichtiges zählt als Hintergrund
  const d = new Uint8Array(n);
  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    for (let x = 0; x < b; x++) {
      const i = y * b + x;
      const k = i * 4;
      const a = rgba[k + 3];
      if (!a) continue;
      let wert = 255;
      if (ebene) {
        const u = x / (b - 1);
        wert = abstand(rgba[k], rgba[k + 1], rgba[k + 2], grundAn(ebene, 0, u, v), grundAn(ebene, 1, u, v), grundAn(ebene, 2, u, v));
      }
      if (a < 255) wert = (wert * a) / 255;
      d[i] = wert >= 255 ? 255 : Math.round(wert);
    }
  }

  // 2. Füllen vom Rand aus – erst um die um `dicke` verdickte Kontur herum, dann `dicke` Schritte nach
  const dicke = Math.max(1, Math.round(Math.min(b, h) / 400));
  const sperre = new Uint8Array(n);
  for (let i = 0; i < n; i++) if (d[i] > T) sperre[i] = 1;
  const dick = verdicken(sperre, b, h, dicke);
  const grund = new Uint8Array(n); // 1 = Hintergrund
  const schlange = new Int32Array(n);
  let ende = 0;
  for (const i of rand) {
    if (!dick[i] && !grund[i]) { grund[i] = 1; schlange[ende++] = i; }
  }
  for (let q = 0; q < ende; q++) {
    const i = schlange[q];
    const x = i % b;
    if (x > 0 && !grund[i - 1] && !dick[i - 1]) { grund[i - 1] = 1; schlange[ende++] = i - 1; }
    if (x < b - 1 && !grund[i + 1] && !dick[i + 1]) { grund[i + 1] = 1; schlange[ende++] = i + 1; }
    if (i >= b && !grund[i - b] && !dick[i - b]) { grund[i - b] = 1; schlange[ende++] = i - b; }
    if (i < n - b && !grund[i + b] && !dick[i + b]) { grund[i + b] = 1; schlange[ende++] = i + b; }
  }
  // Nachwachsen: Schicht für Schicht ab schlange[von] in Pixel innerhalb der Toleranz, höchstens `schritte` tief
  const nachwachsen = (von, schritte) => {
    for (let schritt = 0; schritt < schritte && von < ende; schritt++) {
      const bis = ende;
      for (let q = von; q < bis; q++) {
        const i = schlange[q];
        const x = i % b;
        if (x > 0 && !grund[i - 1] && d[i - 1] <= T) { grund[i - 1] = 1; schlange[ende++] = i - 1; }
        if (x < b - 1 && !grund[i + 1] && d[i + 1] <= T) { grund[i + 1] = 1; schlange[ende++] = i + 1; }
        if (i >= b && !grund[i - b] && d[i - b] <= T) { grund[i - b] = 1; schlange[ende++] = i - b; }
        if (i < n - b && !grund[i + b] && d[i + b] <= T) { grund[i + b] = 1; schlange[ende++] = i + b; }
      }
      von = bis;
    }
  };
  nachwachsen(0, dicke);

  // 3. Weiche Schatten: nur durch Pixel über der Toleranz (sonst ginge es doch durch die Lücke), die wie
  // abgedunkelter Grund aussehen, in kleinen Schritten.
  // Der Schatten selbst war Sperre: Der helle Streifen zwischen ihm und dem Produkt wächst danach noch zu
  // (2 × dicke Schritte – höchstens so tief käme der Grund auch durch eine Lücke).
  if (ebene) {
    const schatten = (i, j) => {
      const k = j * 4;
      if (d[j] <= T || abstand(rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2], rgba[k], rgba[k + 1], rgba[k + 2]) > SCHRITT) return false;
      const u = (j % b) / (b - 1);
      const v = Math.floor(j / b) / (h - 1);
      const gr = grundAn(ebene, 0, u, v); const gg = grundAn(ebene, 1, u, v); const gb = grundAn(ebene, 2, u, v);
      const f = (rgba[k] * gr + rgba[k + 1] * gg + rgba[k + 2] * gb) / Math.max(1, gr * gr + gg * gg + gb * gb);
      if (f < SCHATTEN || f > 1.02) return false;
      return Math.hypot(rgba[k] - f * gr, rgba[k + 1] - f * gg, rgba[k + 2] - f * gb) / Math.sqrt(3) <= GRAU;
    };
    const vorher = ende;
    for (let q = 0; q < ende; q++) {
      const i = schlange[q];
      const x = i % b;
      if (x > 0 && !grund[i - 1] && schatten(i, i - 1)) { grund[i - 1] = 1; schlange[ende++] = i - 1; }
      if (x < b - 1 && !grund[i + 1] && schatten(i, i + 1)) { grund[i + 1] = 1; schlange[ende++] = i + 1; }
      if (i >= b && !grund[i - b] && schatten(i, i - b)) { grund[i - b] = 1; schlange[ende++] = i - b; }
      if (i < n - b && !grund[i + b] && schatten(i, i + b)) { grund[i + b] = 1; schlange[ende++] = i + b; }
    }
    nachwachsen(vorher, 2 * dicke);
    // Jedes Pixel im Grund steht genau einmal in der Schlange: n − ende ist, was vom Produkt bleibt
    if (ende - vorher > SCHATTEN_HOECHSTENS * (n - ende)) {
      for (let q = vorher; q < ende; q++) grund[schlange[q]] = 0;
      ende = vorher;
    }
  }

  // 4. Zusammenhängende Stücke des Produkts (Achter-Nachbarschaft); Krümel werden Hintergrund
  const marke = new Int32Array(n);
  const groessen = [0];
  for (let s = 0; s < n; s++) {
    if (grund[s] || marke[s]) continue;
    const id = groessen.length;
    let e = 0;
    schlange[e++] = s;
    marke[s] = id;
    for (let q = 0; q < e; q++) {
      const i = schlange[q];
      const x = i % b;
      const y = (i - x) / b;
      for (let dy = -1; dy <= 1; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= h) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx;
          if (xx < 0 || xx >= b) continue;
          const j = yy * b + xx;
          if (!grund[j] && !marke[j]) { marke[j] = id; schlange[e++] = j; }
        }
      }
    }
    groessen.push(e);
  }
  const kruemel = Math.max(4, Math.round(n * KRUEMEL));
  let produkt = 0;
  for (let i = 0; i < n; i++) {
    if (grund[i]) continue;
    if (groessen[marke[i]] < kruemel) grund[i] = 1;
    else produkt++;
  }
  const anteil = produkt / n;
  if (anteil < ANTEIL_MIN || anteil > ANTEIL_MAX) return null;

  // 5. Kanten. Stufe je Produktpixel: 1 = ein Nachbar im Hintergrund, 2 = ein Nachbar auf Stufe 1, 3 = innen
  // (Pixel außerhalb des Bilds zählen nicht). Zwei Stufen, weil eine geglättete schräge Kante – und ein JPEG
  // erst recht – über zwei Pixel mischt; sonst bliebe dort ein heller Strich.
  const nebenan = (feld, wert, x, y) => {
    for (let dy = -1; dy <= 1; dy++) {
      const yy = y + dy;
      if (yy < 0 || yy >= h) continue;
      for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx;
        if ((dx || dy) && xx >= 0 && xx < b && feld[yy * b + xx] === wert) return true;
      }
    }
    return false;
  };
  const stufe = new Uint8Array(n);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < b; x++) {
      const i = y * b + x;
      if (!grund[i]) stufe[i] = nebenan(grund, 1, x, y) ? 1 : 3;
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < b; x++) {
      const i = y * b + x;
      if (stufe[i] === 3 && nebenan(stufe, 1, x, y)) stufe[i] = 2;
    }
  }

  // Deckung: 255 im Produkt, 0 im Hintergrund; an der Kante der Abstand im Verhältnis zum Produkt gleich
  // dahinter (Median der inneren Pixel im 5×5-Fenster) – ein halb gemischtes Pixel liegt halb so weit weg.
  // Auf Stufe 2 nie weniger als die Nachbarn auf Stufe 1: Eine Mischkante wird nach innen dichter, ein
  // heller Fleck hinter einer dichten Kante (Etikett, Glanzlicht) ist Produkt.
  const deck = new Uint8Array(n);
  for (let i = 0; i < n; i++) if (!grund[i]) deck[i] = 255;
  const werte = new Float64Array(25);
  const deckung = (x, y, i) => {
    let k = 0;
    let hoechst = 0;
    for (let dy = -2; dy <= 2; dy++) {
      const yy = y + dy;
      if (yy < 0 || yy >= h) continue;
      for (let dx = -2; dx <= 2; dx++) {
        const xx = x + dx;
        if (xx < 0 || xx >= b) continue;
        const j = yy * b + xx;
        if (grund[j]) continue;
        if (stufe[j] === 3) werte[k++] = d[j];
        if (d[j] > hoechst) hoechst = d[j];
      }
    }
    const bezug = Math.max(k >= 3 ? werte.subarray(0, k).sort()[k >> 1] : hoechst, T + 1);
    return d[i] >= bezug ? 255 : Math.round((255 * d[i]) / bezug);
  };
  if (ebene) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < b; x++) {
        const i = y * b + x;
        if (stufe[i] === 1) deck[i] = deckung(x, y, i);
      }
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < b; x++) {
        const i = y * b + x;
        if (stufe[i] !== 2) continue;
        let a = deckung(x, y, i);
        for (let dy = -1; dy <= 1 && a < 255; dy++) {
          const yy = y + dy;
          if (yy < 0 || yy >= h) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            const j = yy * b + xx;
            if (xx >= 0 && xx < b && stufe[j] === 1 && deck[j] > a) a = deck[j];
          }
        }
        deck[i] = a;
      }
    }
  }

  // Weich zeichnen (3×3, 1-2-1) – nur am Saum: Stufe 1 und der Hintergrund direkt daneben
  const alpha = new Uint8Array(n);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < b; x++) {
      const i = y * b + x;
      let a = deck[i];
      if (ebene && (stufe[i] === 1 || (grund[i] && nebenan(grund, 0, x, y)))) {
        let summe = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const yy = y + dy;
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            const gewicht = (dx ? 1 : 2) * (dy ? 1 : 2);
            summe += gewicht * (yy < 0 || yy >= h || xx < 0 || xx >= b ? deck[i] : deck[yy * b + xx]);
          }
        }
        a = Math.round(summe / 16);
      }
      const original = rgba[i * 4 + 3];
      alpha[i] = original === 255 ? a : Math.round((a * original) / 255);
    }
  }

  // Farben: innen wie gehabt; an der Kante die Hintergrundfarbe herausgerechnet (F = (C − (1 − a)·G) / a);
  // wo dafür zu wenig Produkt im Pixel steckt, die Farbe der Nachbarn (lieber von innen)
  const aus = new Uint8ClampedArray(n * 4);
  const sicher = new Uint8Array(n);
  let x0 = b; let y0 = h; let x1 = -1; let y1 = -1;
  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    for (let x = 0; x < b; x++) {
      const i = y * b + x;
      if (!alpha[i]) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      const k = i * 4;
      aus[k + 3] = alpha[i];
      if (grund[i]) continue;
      if (deck[i] === 255) {
        aus[k] = rgba[k]; aus[k + 1] = rgba[k + 1]; aus[k + 2] = rgba[k + 2];
        sicher[i] = 1;
      } else if (deck[i] >= 102) {
        const a = deck[i] / 255;
        const u = x / (b - 1);
        for (let c = 0; c < 3; c++) aus[k + c] = (rgba[k + c] - (1 - a) * grundAn(ebene, c, u, v)) / a;
        sicher[i] = 1;
      }
    }
  }
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const i = y * b + x;
      if (!alpha[i] || sicher[i]) continue;
      const summe = [0, 0, 0, 0, 0, 0, 0, 0]; // innen r, g, b, Zahl; alle sicheren r, g, b, Zahl
      for (let dy = -2; dy <= 2; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= h) continue;
        for (let dx = -2; dx <= 2; dx++) {
          const xx = x + dx;
          if (xx < 0 || xx >= b) continue;
          const j = yy * b + xx;
          if (!sicher[j]) continue;
          const o = stufe[j] === 3 ? 0 : 4;
          summe[o] += aus[j * 4]; summe[o + 1] += aus[j * 4 + 1]; summe[o + 2] += aus[j * 4 + 2]; summe[o + 3]++;
        }
      }
      const k = i * 4;
      const o = summe[3] ? 0 : 4;
      if (summe[o + 3]) for (let c = 0; c < 3; c++) aus[k + c] = summe[o + c] / summe[o + 3];
      else for (let c = 0; c < 3; c++) aus[k + c] = rgba[k + c];
    }
  }

  return { alpha, rahmen: { x: x0, y: y0, b: x1 - x0 + 1, h: y1 - y0 + 1 }, anteil, hintergrund, rgba: aus };
}

/** Wie bildLaden in foto.js – eigene Kopie, damit foto.js (im Vorrat der Sachen-App) unverändert bleibt. */
async function bildLaden(datei) {
  if (typeof createImageBitmap === 'function') {
    try { return await createImageBitmap(datei); } catch { /* weiter mit <img> */ }
  }
  const url = URL.createObjectURL(datei);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Ein Bild (Blob/File) freistellen: auf höchstens `kante` verkleinern, den
 * Hintergrund entfernen, auf das Produkt zuschneiden (LUFT je Seite) und als
 * PNG mit Durchsichtigkeit zurück – { url (Objekt-URL), b64 (ohne „data:…,“),
 * typ: 'image/png', blob, breite, hoehe }. null, wenn das Bild keinen
 * einfarbigen Hintergrund hat (dann bleibt es, wie es ist).
 */
export async function freistellen(datei, { kante = KANTE, toleranz } = {}) {
  const bild = await bildLaden(datei);
  const b0 = bild.width || bild.naturalWidth;
  const h0 = bild.height || bild.naturalHeight;
  const s = Math.min(1, kante / Math.max(b0, h0));
  const b = Math.max(1, Math.round(b0 * s));
  const h = Math.max(1, Math.round(h0 * s));
  const quelle = document.createElement('canvas');
  quelle.width = b;
  quelle.height = h;
  const qctx = quelle.getContext('2d', { willReadFrequently: true });
  qctx.drawImage(bild, 0, 0, b, h);
  if (typeof bild.close === 'function') bild.close();
  const pixel = qctx.getImageData(0, 0, b, h).data;
  // Safari rechnet jede Leinwand gegen ein Speicherlimit – gleich wieder freigeben
  quelle.width = 0;
  quelle.height = 0;
  const maske = maskeRechnen(pixel, b, h, { toleranz });
  if (!maske) return null;

  const { x, y, b: rb, h: rh } = maske.rahmen;
  const luft = Math.round(Math.max(rb, rh) * LUFT);
  const ziel = document.createElement('canvas');
  ziel.width = rb + 2 * luft;
  ziel.height = rh + 2 * luft;
  const zctx = ziel.getContext('2d');
  const ausschnitt = zctx.createImageData(rb, rh);
  for (let zeile = 0; zeile < rh; zeile++) {
    const start = ((y + zeile) * b + x) * 4;
    ausschnitt.data.set(maske.rgba.subarray(start, start + rb * 4), zeile * rb * 4);
  }
  zctx.putImageData(ausschnitt, luft, luft);
  const blob = await new Promise((ok) => { ziel.toBlob(ok, 'image/png'); });
  const breite = ziel.width;
  const hoehe = ziel.height;
  ziel.width = 0;
  ziel.height = 0;
  if (!blob) throw new Error('kein Bild');
  return { url: URL.createObjectURL(blob), b64: await blobZuB64(blob), typ: 'image/png', blob, breite, hoehe };
}
