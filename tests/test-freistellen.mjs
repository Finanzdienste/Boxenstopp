/*
 * Freistellen (js/freistellen.js): Produktbilder ohne Hintergrund. In Node
 * maskeRechnen mit selbst gebauten Pixeln – Rechteck und geglätteter Kreis
 * auf Weiß, weiße Schrift im Produkt, Rauschen am Rand, fast leer, zu voll,
 * grauer Verlauf, durchsichtiger Grund, Produkt am Rand, Lücke in der
 * Kontur, weicher Schatten, Krümel, die Toleranz; im Browser freistellen mit
 * einem JPEG wie aus einem Shop: PNG, zugeschnitten, Ecken durchsichtig,
 * kein heller Saum, unruhiger Grund → null. Nur erfundene Bilder.
 */
import { performance } from 'node:perf_hooks';
import { chromium } from 'playwright';
import { pruefer, APP_URL } from './hilfe.mjs';
import { maskeRechnen, TOLERANZ, RAND_ANTEIL, ANTEIL_MIN, ANTEIL_MAX } from '../js/freistellen.js';

const { check, ende } = pruefer();

/* ------------------------------------------------------------------ Node */

/** Gleichbleibender Zufall (mulberry32) – jeder Lauf sieht dieselben Bilder. */
function zufall(saat) {
  let s = saat >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Ein Bild aus einer Farbfunktion (x, y) → [r, g, b, a?]. */
function bild(b, h, farbe) {
  const px = new Uint8ClampedArray(b * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < b; x++) {
      const [r, g, bl, a = 255] = farbe(x, y);
      const k = (y * b + x) * 4;
      px[k] = r; px[k + 1] = g; px[k + 2] = bl; px[k + 3] = a;
    }
  }
  return px;
}

/** Deckung eines Kreises in einem Pixel (4 × 4 Unterabtastung) – so glättet jeder Shop seine Bilder. */
function kreisDeckung(x, y, cx, cy, r) {
  let drin = 0;
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const dx = x + (i + 0.5) / 4 - cx;
      const dy = y + (j + 0.5) / 4 - cy;
      if (dx * dx + dy * dy < r * r) drin++;
    }
  }
  return drin / 16;
}

const mischen = (a, f, g) => f.map((c, k) => Math.round(a * c + (1 - a) * g[k]));
const abstand = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) / Math.sqrt(3);
const an = (m, b, x, y) => m.alpha[y * b + x];
const etwa = (a, b, um) => Math.abs(a - b) <= um;
const rahmenText = (r) => (r ? `${r.x},${r.y} ${r.b}×${r.h}` : 'keiner');

check(TOLERANZ === 20 && RAND_ANTEIL === 0.7 && ANTEIL_MIN === 0.03 && ANTEIL_MAX === 0.97, 'Schwellen: Toleranz 20, 70 % des Rands einfarbig, Produkt 3 bis 97 % der Fläche');

// --- Rechteck auf Weiß
{
  const b = 200; const h = 160;
  const px = bild(b, h, (x, y) => (x >= 50 && x < 130 && y >= 40 && y < 100 ? [200, 40, 40] : [255, 255, 255]));
  const vorher = px.slice();
  const m = maskeRechnen(px, b, h);
  check(m && m.alpha.length === b * h && m.rgba.length === b * h * 4 && px.every((v, i) => v === vorher[i]), 'Rechteck auf Weiß: eine Maske kommt, die Pixel bleiben unverändert');
  check(m && an(m, b, 0, 0) === 0 && an(m, b, b - 1, h - 1) === 0 && an(m, b, 20, 80) === 0 && an(m, b, 90, 70) === 255 && an(m, b, 52, 42) === 255, 'Hintergrund durchsichtig, das Produkt nicht');
  check(m && etwa(m.rahmen.x, 50, 1) && etwa(m.rahmen.y, 40, 1) && etwa(m.rahmen.b, 80, 2) && etwa(m.rahmen.h, 60, 2), `der Rahmen sitzt um das Rechteck, höchstens ein Pixel Saum (${rahmenText(m && m.rahmen)})`);
  check(m && etwa(m.anteil, 0.15, 0.005) && m.hintergrund.join() === '255,255,255', `Anteil 15 %, Hintergrund weiß (${m && m.anteil.toFixed(3)}, ${m && m.hintergrund})`);
  // Ohne Glättung im Bild: ein Pixel Übergang, kein harter Treppenrand
  const innen = an(m, b, 70, 40); const aussen = an(m, b, 70, 39);
  check(innen > 128 && innen < 255 && aussen > 0 && aussen < 128, `die harte Kante wird weich: innen ${innen}, außen ${aussen}`);
  check(m.rgba[(39 * b + 70) * 4] === 200 && m.rgba[(39 * b + 70) * 4 + 1] === 40, 'das halb durchsichtige Pixel außen hat die Farbe des Produkts, nicht Weiß');
}

// --- Geglätteter Kreis mit Rauschen wie im JPEG: weiche Kante, kein heller Saum
{
  const b = 240; const h = 240; const r = 70; const z = zufall(1);
  const gruen = [40, 110, 60];
  const px = bild(b, h, (x, y) => mischen(kreisDeckung(x, y, 120, 120, r), gruen, [255, 255, 255]).map((c) => Math.max(0, Math.min(255, c + Math.round((z() - 0.5) * 8)))));
  const m = maskeRechnen(px, b, h);
  let hgFalsch = 0; let innenFalsch = 0; let teil = 0; let saumAlt = 0; let saumNeu = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < b; x++) {
      const e = Math.hypot(x + 0.5 - 120, y + 0.5 - 120);
      const a = m ? an(m, b, x, y) : -1;
      if (e > r + 2.5 && a !== 0) hgFalsch++;
      if (e < r - 2.5 && a !== 255) innenFalsch++;
      if (a > 0 && a < 255) {
        teil++;
        const k = (y * b + x) * 4;
        saumAlt += abstand([px[k], px[k + 1], px[k + 2]], gruen);
        saumNeu += abstand([m.rgba[k], m.rgba[k + 1], m.rgba[k + 2]], gruen);
      }
    }
  }
  check(m && !hgFalsch && !innenFalsch, `Kreis: außerhalb ganz durchsichtig, innen ganz deckend (${hgFalsch} / ${innenFalsch} falsch)`);
  check(teil > 2 * Math.PI * r, `an der Kante ein weicher Übergang (${teil} halb durchsichtige Pixel)`);
  check(teil && saumNeu / teil < 20 && saumAlt / teil > 50, `kein heller Saum: Kantenfarben im Mittel ${Math.round(saumNeu / teil)} vom Grün entfernt (im Bild ${Math.round(saumAlt / teil)})`);
  check(m && etwa(m.rahmen.x, 50, 2) && etwa(m.rahmen.b, 140, 3) && etwa(m.rahmen.y, 50, 2) && etwa(m.rahmen.h, 140, 3), `Rahmen um den Kreis (${rahmenText(m && m.rahmen)})`);
}

// --- Weiß im Produkt (Schrift, Glanzlicht) bleibt Produkt
{
  const b = 220; const h = 180;
  const px = bild(b, h, (x, y) => {
    if (x < 50 || x >= 170 || y < 30 || y >= 150) return [255, 255, 255];
    if (x >= 70 && x < 82 && y >= 50 && y < 62) return [255, 255, 255]; // weißer Fleck
    if (y >= 100 && y < 104 && x >= 70 && x < 150 && x % 10 < 6) return [255, 255, 255]; // Schrift
    const glanz = Math.max(0, 1 - Math.hypot(x - 140, y - 60) / 15); // Glanzlicht bis Weiß
    return mischen(glanz, [255, 255, 255], [20, 40, 120]);
  });
  const m = maskeRechnen(px, b, h);
  const alle = (x0, y0, x1, y1) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (an(m, b, x, y) !== 255) return false; return true; };
  check(m && alle(70, 50, 82, 62) && alle(70, 100, 150, 104) && alle(130, 50, 150, 70), 'weißer Fleck, weiße Schrift und Glanzlicht im Produkt bleiben deckend');
  check(m && an(m, b, 10, 10) === 0 && etwa(m.anteil, (120 * 120) / (b * h), 0.005), `nur der Grund außen ist weg (Anteil ${m && m.anteil.toFixed(3)})`);
}

// --- Was nicht taugt: null
{
  const z = zufall(2);
  const rauschen = bild(200, 200, (x, y) => (x >= 60 && x < 140 && y >= 60 && y < 140 ? [30, 30, 30] : [z() * 255, z() * 255, z() * 255]));
  check(maskeRechnen(rauschen, 200, 200) === null, 'unruhiger Rand (Rauschen) → null');
  const holz = bild(200, 200, (x, y) => (x >= 60 && x < 140 && y >= 60 && y < 140 ? [240, 240, 240] : [150 + 40 * Math.sin(x / 3 + y / 17), 100 + 25 * Math.sin(x / 3 + y / 17), 60]));
  check(maskeRechnen(holz, 200, 200) === null, 'gemaserter Tisch als Grund → null');
  const fastLeer = bild(200, 200, (x, y) => (x >= 97 && x < 103 && y >= 97 && y < 103 ? [0, 0, 0] : [255, 255, 255]));
  check(maskeRechnen(fastLeer, 200, 200) === null, 'fast leeres Bild (ein Punkt) → null');
  const leer = bild(100, 100, () => [255, 255, 255]);
  check(maskeRechnen(leer, 100, 100) === null, 'ganz leeres Bild → null');
  const voll = bild(400, 400, (x, y) => (x >= 2 && x < 398 && y >= 2 && y < 398 ? [90, 20, 20] : [255, 255, 255]));
  check(maskeRechnen(voll, 400, 400) === null, 'Produkt füllt 98 % (nur ein dünner Rahmen) → null');
  check(maskeRechnen(new Uint8ClampedArray(16), 2, 2) === null && maskeRechnen(new Uint8ClampedArray(10), 100, 100) === null && maskeRechnen(null, 10, 10) === null, 'zu klein oder zu wenige Pixel → null');
}

// --- Leicht grauer, leicht verlaufender Hintergrund (Studiolicht)
{
  const b = 240; const h = 200; const z = zufall(3);
  const orange = [230, 120, 20];
  const px = bild(b, h, (x, y) => {
    const t = (x / b + y / h) / 2;
    const grund = [236 - 24 * t, 236 - 24 * t, 236 - 18 * t].map((c) => c + Math.round((z() - 0.5) * 6));
    return mischen(Math.max(0, Math.min(1, 60 - Math.hypot((x - 120) / 60, (y - 100) / 45) * 60)), orange, grund);
  });
  const m = maskeRechnen(px, b, h);
  let rest = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) if (Math.hypot((x - 120) / 60, (y - 100) / 45) > 1.06 && m && an(m, b, x, y)) rest++;
  check(m && !rest && an(m, b, 120, 100) === 255 && an(m, b, 0, h - 1) === 0 && an(m, b, b - 1, 0) === 0, `grauer Verlauf: der ganze Grund ist weg, die Ellipse bleibt (${rest} Reste)`);
  check(m && etwa(m.rahmen.x, 60, 2) && etwa(m.rahmen.b, 120, 3) && etwa(m.rahmen.y, 55, 2) && etwa(m.rahmen.h, 90, 3), `Rahmen um die Ellipse (${rahmenText(m && m.rahmen)})`);
  const steil = bild(b, h, (x, y) => ((x - 120) ** 2 + (y - 100) ** 2 < 50 ** 2 ? [60, 20, 140] : [250 - (60 * y) / h, 250 - (60 * y) / h, 250 - (60 * y) / h]));
  const ms = maskeRechnen(steil, b, h);
  check(ms && an(ms, b, 5, 5) === 0 && an(ms, b, 5, h - 5) === 0 && an(ms, b, 120, 100) === 255 && etwa(ms.anteil, (Math.PI * 2500) / (b * h), 0.005), `auch ein kräftiger Verlauf von oben nach unten (250 → 190) geht (Anteil ${ms && ms.anteil.toFixed(3)})`);
}

// --- Durchsichtiger Grund (PNG): Durchsichtiges zählt als Hintergrund, auch mit Farbe darunter
{
  const b = 160; const h = 160; const z = zufall(4);
  const px = bild(b, h, (x, y) => (x >= 40 && x < 120 && y >= 30 && y < 130 ? [250, 250, 250, 255] : [z() * 255, z() * 255, z() * 255, 0]));
  const m = maskeRechnen(px, b, h);
  check(m && m.hintergrund === null && an(m, b, 80, 80) === 255 && an(m, b, 41, 31) === 255 && an(m, b, 10, 10) === 0 && m.rahmen.x === 40 && m.rahmen.b === 80 && m.rahmen.y === 30 && m.rahmen.h === 100, `durchsichtiger Grund: ein weißes Produkt bleibt ganz, der Rahmen sitzt genau (${rahmenText(m && m.rahmen)})`);
}

// --- Das Produkt reicht bis an den Rand (Flasche unten abgeschnitten)
{
  const b = 200; const h = 200;
  const px = bild(b, h, (x, y) => (x >= 80 && x < 120 && y >= 40 ? [20, 80, 160] : [255, 255, 255]));
  const m = maskeRechnen(px, b, h);
  check(m && m.rahmen.y + m.rahmen.h === h && an(m, b, 100, h - 1) === 255 && an(m, b, 10, h - 1) === 0, `Produkt am unteren Rand: bleibt bis zur Kante (${rahmenText(m && m.rahmen)})`);
}

// --- Weißes Produkt mit dünner grauer Kontur und einer Lücke darin: der Grund läuft nicht hinein
{
  const b = 220; const h = 180;
  const px = bild(b, h, (x, y) => {
    const drin = x >= 60 && x < 160 && y >= 50 && y < 130;
    const kontur = drin && (x < 62 || x >= 158 || y < 52 || y >= 128);
    if (kontur && y < 52 && x >= 100 && x < 102) return [255, 255, 255]; // Lücke, 2 Pixel breit
    return kontur ? [150, 150, 150] : [255, 255, 255];
  });
  const m = maskeRechnen(px, b, h);
  check(m && an(m, b, 110, 90) === 255 && an(m, b, 100, 53) === 255 && etwa(m.anteil, 8000 / (b * h), 0.01), `weiße Dose mit Lücke in der Kontur: innen bleibt deckend (Anteil ${m && m.anteil.toFixed(3)})`);
}

// --- Weicher Schatten unter dem Produkt geht mit weg
{
  const b = 240; const h = 200;
  const px = bild(b, h, (x, y) => {
    if (x >= 80 && x < 160 && y >= 40 && y < 120) return [60, 60, 60];
    const r2 = ((x - 120) / 80) ** 2 + ((y - 135) / 24) ** 2;
    const tief = r2 < 1 ? 45 * (1 - r2) ** 2 : 0;
    return [255 - tief, 255 - tief, 255 - tief].map(Math.round);
  });
  const m = maskeRechnen(px, b, h);
  check(m && an(m, b, 120, 135) === 0 && an(m, b, 60, 135) === 0 && an(m, b, 120, 80) === 255 && m.rahmen.y + m.rahmen.h <= 122, `weicher Schatten: weg, das Produkt bleibt (${rahmenText(m && m.rahmen)})`);
}

// --- Krümel im Grund (Staub, JPEG-Fehler) ziehen den Rahmen nicht auf
{
  const b = 300; const h = 300;
  const px = bild(b, h, (x, y) => {
    if ((x === 10 && y === 12) || (x === 290 && y === 280) || (x === 150 && y === 15)) return [0, 0, 0];
    return x >= 100 && x < 200 && y >= 100 && y < 220 ? [180, 30, 120] : [255, 255, 255];
  });
  const m = maskeRechnen(px, b, h);
  check(m && an(m, b, 10, 12) === 0 && etwa(m.rahmen.x, 100, 1) && etwa(m.rahmen.y, 100, 1) && etwa(m.rahmen.b, 100, 2) && etwa(m.rahmen.h, 120, 2), `einzelne dunkle Pixel im Grund fallen weg (${rahmenText(m && m.rahmen)})`);
}

// --- Toleranz: ein sehr blasses Produkt geht mit 20 unter, mit 8 nicht
{
  const b = 200; const h = 200;
  const px = bild(b, h, (x, y) => (x >= 50 && x < 150 && y >= 50 && y < 150 ? [245, 242, 236] : [255, 255, 255]));
  const m8 = maskeRechnen(px, b, h, { toleranz: 8 });
  check(maskeRechnen(px, b, h) === null && m8 && an(m8, b, 100, 100) === 255 && etwa(m8.anteil, 0.25, 0.01), 'blasses Produkt: mit Toleranz 20 → null, mit 8 bleibt es');
}

// --- Schnell genug: 1200 × 1200
{
  const n = 1200; const z = zufall(5);
  const px = bild(n, n, (x, y) => mischen(kreisDeckung(x, y, 600, 620, 420), [200, 30, 90], [252, 252, 252]).map((c) => c + Math.round((z() - 0.5) * 6)));
  maskeRechnen(px, n, n); // einmal warm
  const t0 = performance.now();
  const m = maskeRechnen(px, n, n);
  const ms = performance.now() - t0;
  check(m && etwa(m.anteil, (Math.PI * 420 * 420) / (n * n), 0.01) && ms < 1500, `1200 × 1200 in ${Math.round(ms)} ms (Node)`);
}

/* --------------------------------------------------------------- Browser */

const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  // Eine leere HTML-Seite vom Testserver (icon.svg wäre ein SVG-Dokument – dort macht createElement kein <canvas>)
  const leer = new URL('freistellen-probe.html', APP_URL).href;
  await ctx.route(leer, (r) => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: '<!doctype html><meta charset="utf-8"><title>Probe</title>' }));
  await page.goto(leer, { waitUntil: 'load' });

  const r = await page.evaluate(async () => {
    const { freistellen, maskeRechnen: rechnen } = await import('/js/freistellen.js');
    const leinwand = (b, h) => { const c = document.createElement('canvas'); c.width = b; c.height = h; return c; };
    const alsBlob = (c, typ, q) => new Promise((ok) => { c.toBlob(ok, typ, q); });
    const lesen = async (blob) => {
      const bmp = await createImageBitmap(blob);
      const c = leinwand(bmp.width, bmp.height);
      const g = c.getContext('2d');
      g.drawImage(bmp, 0, 0);
      return { b: bmp.width, h: bmp.height, px: g.getImageData(0, 0, bmp.width, bmp.height).data };
    };
    const zeit = () => globalThis.performance.now();

    // Wie aus einem Shop: 1200 × 1000, weißer Grund, blaue Dose (Kreis) mit weißer Schrift, als JPEG
    const c = leinwand(1200, 1000);
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, 1200, 1000);
    g.fillStyle = 'rgb(30, 90, 200)';
    g.beginPath();
    g.arc(600, 500, 300, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#fff';
    g.fillRect(480, 470, 240, 60); // weißes Etikett mitten auf der Dose
    const jpeg = await alsBlob(c, 'image/jpeg', 0.85);
    const t0 = zeit();
    const f = await freistellen(jpeg);
    const dauer = zeit() - t0;
    const bildDa = await new Promise((ok) => { const img = new Image(); img.onload = () => ok(img.naturalWidth); img.onerror = () => ok(0); img.src = f.url; });
    const aus = await lesen(f.blob);
    const a = (x, y) => aus.px[(y * aus.b + x) * 4 + 3];
    // halb durchsichtige Pixel: wie viel Rot (Weiß hätte viel, das Blau wenig)
    let teil = 0; let rot = 0;
    for (let i = 0; i < aus.b * aus.h; i++) {
      const al = aus.px[i * 4 + 3];
      if (al > 0 && al < 255) { teil++; rot += aus.px[i * 4]; }
    }
    const mx = aus.b >> 1; const my = aus.h >> 1;
    const ergebnis = {
      typ: f.typ, blobTyp: f.blob.type, kopf: f.b64.slice(0, 11), url: f.url.slice(0, 5), bildDa,
      b: aus.b, h: aus.h, breite: f.breite, hoehe: f.hoehe, dauer,
      ecken: [a(0, 0), a(aus.b - 1, 0), a(0, aus.h - 1), a(aus.b - 1, aus.h - 1)],
      // die Ecken des Rahmens um den Kreis gehören zum Grund
      rahmenEcken: [a(Math.round(aus.b * 0.1), Math.round(aus.h * 0.1)), a(Math.round(aus.b * 0.9), Math.round(aus.h * 0.9))],
      mitte: a(mx, my), etikett: a(mx - 80, my), saumRot: teil ? rot / teil : 999, teil,
    };

    // 900 × 900 als PNG (verlustfrei, kein Verkleinern): wie lange dauert es?
    const c9 = leinwand(900, 900);
    const g9 = c9.getContext('2d');
    g9.fillStyle = '#f4f4f4';
    g9.fillRect(0, 0, 900, 900);
    g9.fillStyle = 'rgb(200, 40, 90)';
    g9.beginPath();
    g9.ellipse(450, 460, 260, 330, 0, 0, Math.PI * 2);
    g9.fill();
    const png9 = await alsBlob(c9, 'image/png');
    // jeweils das Beste aus drei Läufen (der erste ist noch kalt)
    let f9 = null;
    ergebnis.dauer900 = Infinity;
    for (let lauf = 0; lauf < 3; lauf++) {
      const t9 = zeit();
      f9 = await freistellen(png9);
      ergebnis.dauer900 = Math.min(ergebnis.dauer900, zeit() - t9);
    }
    const pixel9 = g9.getImageData(0, 0, 900, 900).data;
    ergebnis.dauerMaske900 = Infinity;
    for (let lauf = 0; lauf < 3; lauf++) {
      const tm = zeit();
      rechnen(pixel9, 900, 900);
      ergebnis.dauerMaske900 = Math.min(ergebnis.dauerMaske900, zeit() - tm);
    }
    ergebnis.groesse900 = f9 ? [f9.breite, f9.hoehe] : null;

    // Groß (2400 × 1800) → höchstens kante
    const cg = leinwand(2400, 1800);
    const gg = cg.getContext('2d');
    gg.fillStyle = '#fff';
    gg.fillRect(0, 0, 2400, 1800);
    gg.fillStyle = '#333';
    gg.fillRect(200, 200, 2000, 1400);
    const fg = await freistellen(await alsBlob(cg, 'image/png'), { kante: 600 });
    ergebnis.gross = fg ? [fg.breite, fg.hoehe] : null;

    // Unruhiger Grund (ein Foto auf dem Tisch) → null
    const cr = leinwand(400, 300);
    const gr = cr.getContext('2d');
    const rausch = gr.createImageData(400, 300);
    let s = 7;
    for (let i = 0; i < rausch.data.length; i += 4) {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      rausch.data[i] = s & 255; rausch.data[i + 1] = (s >> 8) & 255; rausch.data[i + 2] = (s >> 16) & 255; rausch.data[i + 3] = 255;
    }
    gr.putImageData(rausch, 0, 0);
    gr.fillStyle = '#123';
    gr.fillRect(150, 100, 100, 100);
    ergebnis.unruhig = await freistellen(await alsBlob(cr, 'image/jpeg', 0.9));
    return ergebnis;
  });

  check(r.typ === 'image/png' && r.blobTyp === 'image/png' && r.kopf === 'iVBORw0KGgo' && r.url === 'blob:' && r.bildDa > 0, `Browser: ein PNG kommt zurück – typ, Blob, b64 ohne „data:“ (${r.kopf}…), Objekt-URL lädt`);
  // Kreis 300 px Radius bei 1200 → auf 900 verkleinert: 450 px, dazu 4 % Luft je Seite (18) und ein Pixel Saum
  check(r.b === r.breite && r.h === r.hoehe && etwa(r.b, 450 + 2 * 18, 6) && etwa(r.h, 450 + 2 * 18, 6), `auf das Produkt zugeschnitten, mit etwas Luft: ${r.b} × ${r.h} (erwartet etwa 486 × 486)`);
  check(r.ecken.every((x) => x === 0) && r.rahmenEcken.every((x) => x === 0), `Ecken durchsichtig (${r.ecken.join(', ')}; im Rahmen ${r.rahmenEcken.join(', ')})`);
  check(r.mitte === 255 && r.etikett === 255, `die Mitte und das weiße Etikett sind deckend (${r.mitte}, ${r.etikett})`);
  check(r.teil > 500 && r.saumRot < 90, `weiche Kante ohne hellen Saum: ${r.teil} halb durchsichtige Pixel, Rot im Mittel ${Math.round(r.saumRot)} (Blau hat 30, Weiß 255)`);
  check(r.dauer900 < 1500 && r.groesse900 && etwa(r.groesse900[0], 520 + 2 * 26, 8), `900 × 900: freistellen ${Math.round(r.dauer900)} ms (Laden, Maske, PNG), maskeRechnen allein ${Math.round(r.dauerMaske900)} ms; JPEG 1200 × 1000 mit Verkleinern, kalt: ${Math.round(r.dauer)} ms`);
  check(r.gross && Math.max(...r.gross) <= 600, `ein großes Bild wird auf kante verkleinert (${r.gross && r.gross.join(' × ')})`);
  check(r.unruhig === null, 'unruhiger Grund im Browser → null (das Bild bleibt, wie es ist)');
  check(!fehler.length, `keine Fehler auf der Seite${fehler.length ? `: ${fehler.join(' | ')}` : ''}`);
} finally {
  await browser.close();
}
ende();
