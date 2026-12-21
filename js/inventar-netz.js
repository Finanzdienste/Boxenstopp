/*
 * Sachen nachschlagen: Zur Nummer unter dem Strichcode holt die App Name,
 * Marke und Bild aus dem Netz – so legt ein Scan die Sache gleich an. Ohne
 * DOM; tests/test-inventar.mjs prüft es (mit nachgebautem Netz).
 *
 * Zuerst die offenen Datenbanken von Open Food Facts (DATENBANKEN): Open
 * Beauty Facts – Kosmetik, Make-up, Pflege, bei den Sachen das Meiste –, Open
 * Food Facts, Open Products Facts und Open Pet Food Facts. Frei, ohne
 * Schlüssel, mit CORS: Das Handy fragt selbst, eine Nummer auf einmal und
 * nur, wenn jemand scannt. So sieht Open Food Facts das für Apps vor (die
 * Grenze von 15 Abfragen in der Minute gilt dann je Nutzer); robots.txt
 * sperrt /api für Crawler, und ein Crawler ist die App nicht. Sie nennt sich
 * im Kopf X-User-Agent (KENNUNG) – den echten User-Agent darf ein Browser
 * nicht setzen. Eine Nummer steht nur in einer der Datenbanken; fragt man
 * eine andere, sagt sie, in welcher (product_found_with_a_different_
 * product_type). Daten unter ODbL, Bilder unter CC BY-SA: Die Sache merkt
 * sich die Quelle (quelle) und zeigt sie mit Link an. Mitgenommen wird, was
 * da ist: Name, Marke, Bild, Kategorie und Siegel (als Tags), Menge,
 * Haltbarkeit nach dem Öffnen und Inhaltsstoffe (in die Notiz).
 *
 * Kennt keine die Nummer, sucht – nur mit einem Schlüssel von Anthropic, die
 * Internetsuche läuft nur über Claude – Claude im Internet und liest die
 * Produktseite (rumpfNachschlagen): Name, Marke, Farbe, Größe, Material,
 * Preis, eine kurze Beschreibung. Ein Treffer zählt nur, wenn seine Seite
 * (oder wenigstens die Website) in den Such- oder Leseergebnissen stand
 * (gesuchtBereinigen). Das Bild der Shopseite kann der Browser nicht holen
 * (CORS), und Claude bekommt Seiten nur als Text – das holt die
 * Supabase-Funktion produkt-bild (Repo Amy) wie eine Linkvorschau
 * (shopBild): Sie bekommt die Adresse der Seite und die Prüfsumme des
 * Schlüssels, nie den Schlüssel.
 *
 * Der Preis (seit v118, Tobi, 21.12.2026: „Lass noch den Preis automatisch
 * einfügen“) kommt ins eigene Feld preis, als „4,95 € bei dm (Dez. 2026)“:
 * erst aus Open Prices (prices.openfoodfacts.org, frei, mit CORS – Preise,
 * die Leute in Läden fotografiert haben; nur aus Deutschland, der neueste,
 * kein Angebotspreis – preisAusPreisen), sonst mit dem KI-Schlüssel aus einer
 * kurzen Websuche nur nach dem Preis (rumpfPreis, preisBereinigen; mit Claude
 * höchstens drei Suchen und zwei gelesene Seiten, ohne Claude Tavily und
 * Gemini wie in web.js). Hat Claude die Sache ohnehin gesucht
 * (rumpfNachschlagen), bringt diese Suche den Preis mit (gesuchtBereinigen).
 * Ein Preis zählt nur mit Euro-Betrag und mit einer Seite, die in den Such-
 * oder Leseergebnissen stand.
 */
import { ANBIETER, schluesselPruefsumme } from './ki.js';
import { WEBSUCHE, SEITE_LESEN, sichereUrl, urlSchluessel } from './amy-import.js';
import { tagsBereinigen } from './amy.js';
import { codeBereinigen, quelleBereinigen, MAX_NAME, MAX_MARKE, MAX_NOTIZ, MAX_FARBE, MAX_PREIS } from './inventar.js';
import { MAX_LISTEN_KI } from './inventar-ki.js';

export const DATENBANKEN = {
  beauty: { name: 'Open Beauty Facts', web: 'https://world.openbeautyfacts.org' },
  food: { name: 'Open Food Facts', web: 'https://world.openfoodfacts.org' },
  product: { name: 'Open Products Facts', web: 'https://world.openproductsfacts.org' },
  petfood: { name: 'Open Pet Food Facts', web: 'https://world.openpetfoodfacts.org' },
};
/** Wo die App zuerst fragt – bei den Sachen ist es meist Kosmetik. */
export const ZUERST = 'beauty';
/** So nennt sich die App den Datenbanken (Open Food Facts bittet darum). */
export const KENNUNG = 'Boxenstopp (https://github.com/Finanzdienste/Boxenstopp)';
const FELDER = ['code', 'product_name', 'product_name_de', 'generic_name', 'generic_name_de', 'brands', 'image_front_url', 'product_type', 'quantity', 'periods_after_opening', 'periods_after_opening_tags', 'labels_tags', 'categories_tags', 'ingredients_text', 'ingredients_text_de', 'nutriments', 'product_quantity', 'product_quantity_unit'];
const INHALT = 700; // so viel von den Inhaltsstoffen kommt in die Notiz

/** Siegel der Datenbanken → Tags. */
const SIEGEL = {
  'en:vegan': 'vegan', 'en:the-vegan-society': 'vegan', 'en:vegetarian': 'vegetarisch',
  'en:cruelty-free': 'tierversuchsfrei', 'en:not-tested-on-animals': 'tierversuchsfrei', 'en:leaping-bunny': 'tierversuchsfrei', 'en:peta-cruelty-free': 'tierversuchsfrei',
  'en:organic': 'bio', 'en:eu-organic': 'bio', 'en:natural-cosmetics': 'Naturkosmetik', 'en:natrue': 'Naturkosmetik', 'en:bdih': 'Naturkosmetik',
  'en:cosmos-natural': 'Naturkosmetik', 'en:cosmos-organic': 'Naturkosmetik', 'en:ecocert': 'Naturkosmetik', 'en:fair-trade': 'fair',
  'en:palm-oil-free': 'ohne Palmöl', 'en:silicone-free': 'ohne Silikone', 'en:paraben-free': 'ohne Parabene', 'en:no-parabens': 'ohne Parabene', 'en:microplastic-free': 'ohne Mikroplastik',
};
/** Häufige Kategorien auf Englisch → deutsch (die deutschen, de:…, nimmt die App so). */
const KATEGORIEN = {
  'en:lipsticks': 'Lippenstift', 'en:lip-glosses': 'Lipgloss', 'en:lip-balms': 'Lippenpflege', 'en:mascaras': 'Mascara', 'en:eyeliners': 'Eyeliner',
  'en:eyeshadows': 'Lidschatten', 'en:eye-shadows': 'Lidschatten', 'en:foundations': 'Foundation', 'en:concealers': 'Concealer', 'en:powders': 'Puder',
  'en:blushes': 'Rouge', 'en:nail-polishes': 'Nagellack', 'en:perfumes': 'Parfüm', 'en:eaux-de-toilette': 'Eau de Toilette', 'en:eaux-de-parfum': 'Eau de Parfum',
  'en:shampoos': 'Shampoo', 'en:conditioners': 'Spülung', 'en:hair-masks': 'Haarkur', 'en:hair-sprays': 'Haarspray', 'en:shower-gels': 'Duschgel',
  'en:soaps': 'Seife', 'en:deodorants': 'Deo', 'en:antiperspirants': 'Deo', 'en:body-lotions': 'Bodylotion', 'en:body-creams': 'Körpercreme',
  'en:hand-creams': 'Handcreme', 'en:face-creams': 'Gesichtscreme', 'en:day-creams': 'Tagescreme', 'en:night-creams': 'Nachtcreme', 'en:serums': 'Serum',
  'en:face-cleansers': 'Reinigung', 'en:micellar-waters': 'Mizellenwasser', 'en:sunscreens': 'Sonnenschutz', 'en:after-sun': 'After Sun',
  'en:toothpastes': 'Zahnpasta', 'en:mouthwashes': 'Mundspülung', 'en:shaving-foams': 'Rasierschaum', 'en:razors': 'Rasierer',
};
/** Zu allgemein für einen Tag. */
const ZU_ALLGEMEIN = /^de:(?:drogerie|kosmetik|pflege|beauty|non-food|produkt|sonstig)/;
const BILD_HOST = /^images\.open(?:beauty|food|products|petfood)facts\.org$/;
const WARTEN = 9000;

const zeile = (v, n) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '');
const klein = (s) => s === s.toLocaleLowerCase('de');
/** Ganz klein geschrieben („lippenstift rot“)? Dann vorn groß. */
const vornGross = (s) => (s && klein(s) ? s.charAt(0).toLocaleUpperCase('de') + s.slice(1) : s);
/** Marken stehen oft klein und mit Komma da („nivea,beiersdorf“): die erste, ganz klein geschrieben dann jedes Wort vorn groß. */
function markeVon(s) {
  const m = zeile(String(s || '').split(',')[0], MAX_MARKE);
  return m && klein(m) ? m.replace(/(^|[\s-])(\p{L})/gu, (_, a, b) => a + b.toLocaleUpperCase('de')) : m;
}
const seiteVon = (url) => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; } };
const hostVon = (url) => { try { return new URL(url).hostname.replace(/^(?:www|m)\./, '').toLowerCase(); } catch { return ''; } };
const liste = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);

/** Die Kategorie als Tag: die genaueste deutsche (de:…), sonst eine bekannte englische. */
function kategorieVon(tags) {
  const de = tags.filter((t) => /^de:[\p{L}0-9-]{3,}$/u.test(t) && !ZU_ALLGEMEIN.test(t)).at(-1);
  if (de) return vornGross(de.slice(3).replace(/-/g, ' '));
  return tags.map((t) => KATEGORIEN[t.toLowerCase()]).filter(Boolean).at(-1) || '';
}

/** Wie lange es nach dem Öffnen hält („12 months“, en:12-months) – in Monaten, sonst 0. */
function monateVon(p) {
  const t = [String(p.periods_after_opening || ''), ...liste(p.periods_after_opening_tags)].join(' ');
  const m = t.match(/(\d{1,2})\s*-?\s*(?:months?|m\b|monate?)/i);
  return m ? Number(m[1]) : 0;
}

/** Was in die Notiz kommt: Menge, Haltbarkeit nach dem Öffnen, Inhaltsstoffe – Zeile für Zeile. */
function notizVon(p) {
  const zeilen = [];
  const menge = zeile(p.quantity, 60);
  if (menge) zeilen.push(`Menge: ${menge}`);
  const monate = monateVon(p);
  if (monate) zeilen.push(`Nach dem Öffnen ${monate} ${monate === 1 ? 'Monat' : 'Monate'} haltbar`);
  const inhalt = zeile(p.ingredients_text_de, 4000) || zeile(p.ingredients_text, 4000);
  if (inhalt) zeilen.push(`Inhaltsstoffe: ${inhalt.length > INHALT ? `${inhalt.slice(0, INHALT).replace(/[\s,;]+\S*$/, '')} …` : inhalt}`);
  return zeilen.join('\n').slice(0, MAX_NOTIZ);
}

/** Die Adresse der Schnittstelle (API v3) für eine Nummer in einer der Datenbanken. */
export const nachschlagenAdresse = (code, art = ZUERST) => `${DATENBANKEN[art].web}/api/v3/product/${encodeURIComponent(codeBereinigen(code))}?fields=${FELDER.join(',')}&lc=de`;
/** Die Seite des Produkts zum Anschauen (die Quelle in der Sache). */
export const produktSeite = (code, art = ZUERST) => `${DATENBANKEN[art].web}/product/${encodeURIComponent(codeBereinigen(code))}`;

/**
 * Das Bild einer Datenbank: in voller Größe (die App verkleinert selbst auf
 * 1200 px) – mit sparen das kleine (400 px). Nur JPEGs von den Bildern der
 * Datenbanken, sonst ''.
 */
export function bildAdresse(url, { sparen = false } = {}) {
  let u;
  try { u = new URL(String(url || '')); } catch { return ''; }
  if (u.protocol !== 'https:' || !BILD_HOST.test(u.hostname) || !/\.jpg$/i.test(u.pathname)) return '';
  if (!sparen) u.pathname = u.pathname.replace(/\.(?:100|200|400)\.jpg$/i, '.full.jpg');
  return u.href;
}

/**
 * Die Antwort einer Datenbank als Treffer: { name, marke, liste: '', tags,
 * notiz, bild, klein, quelle } – tags Kategorie und Siegel, notiz Menge,
 * Haltbarkeit und Inhaltsstoffe, bild in voller Größe, klein mit 400 px
 * (beide '' ohne Bild). null, wenn nichts Brauchbares darin steht.
 */
export function produktAus(json, code, art = ZUERST) {
  const p = json && json.status === 'success' ? json.product : null;
  if (!p || typeof p !== 'object') return null;
  const name = vornGross(zeile(p.product_name_de, MAX_NAME) || zeile(p.product_name, MAX_NAME) || zeile(p.generic_name_de, MAX_NAME) || zeile(p.generic_name, MAX_NAME));
  const marke = markeVon(p.brands);
  if (!name && !marke) return null;
  const typ = DATENBANKEN[p.product_type] ? p.product_type : art;
  const siegel = liste(p.labels_tags).map((t) => SIEGEL[t.toLowerCase()]).filter(Boolean);
  return {
    name,
    marke,
    liste: '',
    tags: tagsBereinigen([kategorieVon(liste(p.categories_tags)), ...siegel].filter(Boolean)).slice(0, 4),
    notiz: notizVon(p),
    bild: bildAdresse(p.image_front_url),
    klein: bildAdresse(p.image_front_url, { sparen: true }),
    seite: '',
    quelle: quelleBereinigen({ name: DATENBANKEN[typ].name, url: produktSeite(code, typ) }),
  };
}

/** Steht die Nummer in einer anderen der Datenbanken? Dann in welcher – sonst ''. */
export function andereDatenbank(json) {
  const f = (Array.isArray(json?.errors) ? json.errors : []).find((e) => e?.message?.id === 'product_found_with_a_different_product_type');
  const art = String(f?.field?.value || '');
  return DATENBANKEN[art] ? art : '';
}

const zeitlimit = (ms = WARTEN) => (typeof globalThis.AbortSignal?.timeout === 'function' ? globalThis.AbortSignal.timeout(ms) : undefined);

/**
 * Eine Nummer nachschlagen: erst in Open Beauty Facts – steht sie in einer
 * anderen der Datenbanken, dann dort. Gibt den Treffer zurück (produktAus)
 * oder null, wenn keine sie kennt. Ohne Netz, oder wenn eine nicht richtig
 * antwortet, ein Fehler. holen ist fetch (die Tests geben ihr eigenes).
 */
export async function nachschlagen(code, { holen = (...a) => fetch(...a), signal, zuerst = ZUERST } = {}) {
  const c = codeBereinigen(code);
  if (!/^\d{8,14}$/.test(c)) return null;
  const frage = async (art) => {
    const res = await holen(nachschlagenAdresse(c, art), { headers: { 'X-User-Agent': KENNUNG }, signal: signal || zeitlimit() });
    // „Nicht gefunden“ kommt als 404 mit JSON
    if (!res.ok && res.status !== 404) throw new Error(`HTTP ${res.status}`);
    return res.json().catch(() => null);
  };
  let art = DATENBANKEN[zuerst] ? zuerst : ZUERST;
  let json = await frage(art);
  const dort = andereDatenbank(json);
  if (dort && dort !== art) {
    art = dort;
    json = await frage(art);
  }
  const t = produktAus(json, c, art);
  if (t) Object.defineProperty(t, 'naehrwerte', { value: naehrwerteAus(json), enumerable: false });
  return t;
}

const zahl100 = (x, max) => {
  const n = Number(x);
  return Number.isFinite(n) && n >= 0 && n <= max ? Math.round(n * 10) / 10 : null;
};

/**
 * Die Nährwerte von der Packung (Open Food Facts, je 100 g oder 100 ml):
 * { kcal, p, kh, f, menge } – menge die Packung in g oder ml, sonst null.
 * null, wenn kcal, Eiweiß, Kohlenhydrate oder Fett fehlen.
 */
export function naehrwerteAus(json) {
  const p = json && json.status === 'success' ? json.product : null;
  const n = p && typeof p.nutriments === 'object' ? p.nutriments : null;
  if (!n) return null;
  const kj = zahl100(n['energy-kj_100g'] ?? n.energy_100g, 4000); // energy_100g steht immer in kJ
  const kcal = zahl100(n['energy-kcal_100g'], 950) ?? (kj !== null ? Math.round(kj / 4.184) : null);
  const w = { kcal, p: zahl100(n.proteins_100g, 100), kh: zahl100(n.carbohydrates_100g, 100), f: zahl100(n.fat_100g, 100) };
  if (Object.values(w).some((x) => x === null) || w.kcal > 950 || w.p + w.kh + w.f > 105) return null;
  const m = Number(p.product_quantity);
  const einheit = String(p.product_quantity_unit || 'g').toLowerCase();
  w.menge = Number.isFinite(m) && m > 0 && m <= 10000 && (einheit === 'g' || einheit === 'ml') ? Math.round(m) : null;
  return w;
}

/**
 * Für eine Zutat im Rezept: die Nummer erst in Open Food Facts nachschlagen
 * und die Nährwerte von der Packung holen – { name, marke, kcal, p, kh, f,
 * menge } oder null (unbekannt oder ohne Nährwerte). Ohne Netz ein Fehler.
 */
export async function naehrwerteNachschlagen(code, opt = {}) {
  const t = await nachschlagen(code, { ...opt, zuerst: 'food' });
  if (!t?.naehrwerte) return null;
  return { name: t.name, marke: t.marke, ...t.naehrwerte };
}

/* ------------------------------------------- Kennt sie keine: Claude sucht */

/** Die Websuche für den Strichcode (höchstens fünf Suchen) und das Lesen der Produktseite (höchstens drei). */
export const SUCHE_STRICHCODE = { ...WEBSUCHE, max_uses: 5 };
export const LESEN_STRICHCODE = { ...SEITE_LESEN(3), max_content_tokens: 12000 };

export function nachschlagenSystem({ listen = [] } = {}) {
  const namen = listen.filter(Boolean).slice(0, MAX_LISTEN_KI);
  return `Du schlägst für eine App mit eigenen Listen (Kleidung, Make-up, Schmuck und so weiter) nach, welches Produkt zu einer Nummer unter einem Strichcode gehört (EAN, GTIN oder UPC). Such mit der Websuche nach genau dieser Nummer – auf Shopseiten, bei Herstellern oder in Verzeichnissen für Strichcodes – und lies die beste Produktseite mit dem Werkzeug zum Lesen von Seiten, damit du möglichst viel über das Produkt weißt.

Ein Treffer zählt nur, wenn auf einer Seite genau diese Nummer zu dem Produkt steht. Nichts raten, nichts aus ähnlichen Nummern schließen: Findest du sie nicht, ist gefunden false.

So soll die Antwort aussehen – je mehr davon, desto besser, aber nur, was wirklich dasteht:
- name: was es ist, kurz und auf Deutsch, wie man es selbst nennen würde – mit Farbe oder Sorte, wenn sie dasteht: „Lippenstift Ruby Woo“, „Weiße Sneaker Air Force 1“.
- marke: die Marke.
- farbe: der Farbton oder die Nuance, wenn es eine gibt – Nummer und Name, etwa „19 Frosted Fairy“. Sonst leer.
- liste: ${namen.length ? `welche dieser Listen passt – genau so geschrieben: ${namen.join(', ')}. Mit › sind Unterlisten gemeint – nimm die genaueste, die passt. Passt keine, leer.` : 'leer.'}
- tags: bis zu vier kurze Tags, etwa Art, Farbe, Stoff oder Anlass.
- details: kurze Angaben als „Feld: Wert“, etwa „Farbe: Schwarz“, „Größe: M“, „Material: 100 % Baumwolle“, „Inhalt: 50 ml“, „Nuance: 102“, „Passform: Regular Fit“ – höchstens acht.
- preis: der normale Preis in Euro auf einer deutschen Shopseite, etwa „29,99 €“ – kein Angebot, kein Grundpreis je Liter oder Kilo; sonst leer.
- beschreibung: ein, zwei Sätze, was es ist, auf Deutsch – sonst leer.
- url: die Adresse der Seite, auf der die Nummer steht – genau so, wie sie in den Such- oder Leseergebnissen stand.
- seite: die Seite, kurz, etwa „douglas.de“.

Antworte zum Schluss nur mit diesem JSON, ohne Text davor oder danach:
{"gefunden": true, "name": "", "marke": "", "farbe": "", "liste": "", "tags": [], "details": [], "preis": "", "beschreibung": "", "url": "", "seite": ""}
Alles auf Deutsch.`;
}

/** Die Anfrage an Claude (kiMitWerkzeugen, ohne Berater): nur die Nummer und die Namen der Listen. */
export function rumpfNachschlagen({ code, listen = [] }) {
  return {
    model: ANBIETER.anthropic.modell,
    max_tokens: 8000,
    system: nachschlagenSystem({ listen }),
    tools: [SUCHE_STRICHCODE, LESEN_STRICHCODE],
    messages: [{ role: 'user', content: [{ type: 'text', text: `Die Nummer unter dem Strichcode: ${codeBereinigen(code)}` }] }],
  };
}

/** Stand die Seite (oder wenigstens ihre Website) in einem Such- oder Leseergebnis (quellen aus kiMitWerkzeugen)? */
function belegt(url, quellen) {
  const qs = (Array.isArray(quellen) ? quellen : []).map((q) => sichereUrl(q?.url)).filter(Boolean);
  return !!url && (qs.some((q) => urlSchluessel(q) === urlSchluessel(url)) || qs.some((q) => hostVon(q) === hostVon(url)));
}

/**
 * Was Claude gefunden hat, als Treffer wie bei produktAus (ohne Bild; in der
 * Notiz die Angaben und die Beschreibung, der Preis mit Seite und Monat in
 * preis) – oder null: nichts gefunden, oder weder die Seite noch ihre Website
 * kam in einem Such- oder Leseergebnis vor (quellen aus kiMitWerkzeugen) –
 * das wäre ausgedacht. listen: [{ id, name }]; heute für den Monat beim Preis.
 */
export function gesuchtBereinigen(roh, { quellen = [], listen = [], heute = new Date() } = {}) {
  const r = roh && typeof roh === 'object' ? roh : {};
  if (r.gefunden === false) return null;
  const url = sichereUrl(r.url);
  if (!belegt(url, quellen)) return null;
  const name = zeile(r.name, MAX_NAME);
  const marke = zeile(r.marke, MAX_MARKE);
  if (!name && !marke) return null;
  const wunsch = zeile(r.liste, 300).toLocaleLowerCase('de');
  const listeId = wunsch ? (listen.find((l) => String(l.name || '').trim().toLocaleLowerCase('de') === wunsch)?.id || '') : '';
  const seite = zeile(r.seite, 40) || seiteVon(url);
  const details = liste(r.details).map((d) => zeile(d, 80)).filter((d) => /^[^:]{2,30}:\s*\S/.test(d)).slice(0, 8);
  const betrag = preisBetrag(r.preis);
  const zeilen = [details.join(' · '), zeile(r.beschreibung, 400)].filter(Boolean);
  return {
    name,
    marke,
    farbe: zeile(r.farbe, MAX_FARBE),
    liste: listeId,
    tags: tagsBereinigen(liste(r.tags).slice(0, 4)),
    notiz: zeilen.join('\n').slice(0, MAX_NOTIZ),
    preis: betrag ? preisText(betrag, seite, heute) : '',
    bild: '',
    klein: '',
    seite: url,
    quelle: quelleBereinigen({ name: seite, url }),
  };
}

/* -------------------------------------------------------------- Der Preis */

const MONATE = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sep.', 'Okt.', 'Nov.', 'Dez.'];
/** Andere Währungen als Euro – so ein Preis zählt nicht. */
const FREMD = /[$£¥₹₽]|\b(?:USD|GBP|CHF|SFr|Fr\.|PLN|zł|SEK|NOK|DKK|kr|CZK|Kč|HUF|Ft|JPY|CAD|AUD|TRY)\b/i;
const tausender = (s) => s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/**
 * Ein Euro-Betrag als „4,95 €“ (über 999 mit Punkt: „1.299,00 €“) – aus 4.95
 * oder einem Text mit Euro wie „4,95 €“, „€ 4.95“, „ab 29,99 EUR“,
 * „1.299,00 €“. '' ohne Betrag, ohne „€“ oder „EUR“ im Text, mit einer
 * anderen Währung oder bei 0 und über 20.000 €.
 */
export function preisBetrag(v) {
  let n = typeof v === 'number' ? v : NaN;
  if (typeof v === 'string') {
    const t = v.replace(/\u00a0/g, ' ');
    if (FREMD.test(t) || !/€|\bEUR\b|\bEuro\b/i.test(t)) return '';
    const m = t.match(/\d{1,3}(?:[.,\s]\d{3})+(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,2})?/);
    if (!m) return '';
    let z = m[0].replace(/\s/g, '');
    const letzt = Math.max(z.lastIndexOf(','), z.lastIndexOf('.'));
    // Ein Trennzeichen mit ein oder zwei Ziffern dahinter ist das Komma, die anderen trennen die Tausender
    if (letzt >= 0 && z.length - letzt - 1 <= 2) z = `${z.slice(0, letzt).replace(/[.,]/g, '')}.${z.slice(letzt + 1)}`;
    else z = z.replace(/[.,]/g, '');
    n = Number(z);
  }
  if (!Number.isFinite(n) || n <= 0 || n > 20000) return '';
  const [ganz, rest] = (Math.round(n * 100) / 100).toFixed(2).split('.');
  return `${tausender(ganz)},${rest} €`;
}

/** „4,95 € bei dm (Dez. 2026)“ – wo und wann, so kurz, dass es ins Feld passt. */
export function preisText(betrag, wo = '', wann = new Date()) {
  const d = wann instanceof Date && !Number.isNaN(wann.getTime()) ? wann : new Date();
  const ort = zeile(wo, 30);
  return `${betrag}${ort ? ` bei ${ort}` : ''} (${MONATE[d.getMonth()]} ${d.getFullYear()})`.slice(0, MAX_PREIS);
}

/** Open Prices: Preise, die Leute in Läden fotografiert oder online gesehen haben (Open Food Facts, frei, mit CORS). */
export const PREISE = 'https://prices.openfoodfacts.org';
export const preiseAdresse = (code) => `${PREISE}/api/v1/prices?product_code=${encodeURIComponent(codeBereinigen(code))}&size=100&order_by=-date`;
/** Älter als zwei Jahre zählt ein Preis nicht mehr. */
const PREIS_ALTER = 730 * 86400000;

/**
 * Der neueste Preis aus Deutschland in der Antwort von Open Prices – als Text
 * (preisText) oder ''. Nur Produktpreise in Euro, aus einem Laden in
 * Deutschland oder einem Shop mit .de; im Angebot der Preis ohne Rabatt (fehlt
 * er, zählt der Preis nicht); höchstens zwei Jahre alt.
 */
export function preisAusPreisen(json, { heute = new Date() } = {}) {
  const items = Array.isArray(json?.items) ? json.items : [];
  const da = [];
  for (const it of items) {
    if (!it || typeof it !== 'object' || (it.type && it.type !== 'PRODUCT')) continue;
    const l = it.location && typeof it.location === 'object' ? it.location : {};
    const online = l.type === 'ONLINE';
    const deutsch = String(l.osm_address_country_code || '').toUpperCase() === 'DE' || /^(?:deutschland|germany)$/i.test(String(l.osm_address_country || '').trim()) || (online && /\.de$/.test(hostVon(l.website_url)));
    if (!deutsch || (it.currency && String(it.currency).toUpperCase() !== 'EUR')) continue;
    const betrag = preisBetrag(it.price_is_discounted ? Number(it.price_without_discount) : Number(it.price));
    const wann = new Date(String(it.date || it.created || ''));
    if (!betrag || Number.isNaN(wann.getTime()) || heute - wann > PREIS_ALTER || wann - heute > 2 * 86400000) continue;
    da.push({ betrag, wann, wo: zeile(l.osm_brand || l.osm_name || (online ? hostVon(l.website_url) : ''), 30) });
  }
  da.sort((a, b) => b.wann - a.wann);
  return da.length ? preisText(da[0].betrag, da[0].wo, da[0].wann) : '';
}

/**
 * Den Preis zur Nummer bei Open Prices nachsehen: der Text (preisAusPreisen)
 * oder '' (keiner bekannt). Ohne Netz, oder wenn sie nicht richtig antwortet,
 * ein Fehler. holen ist fetch (die Tests geben ihr eigenes).
 */
export async function preisNachschlagen(code, { holen = (...a) => fetch(...a), signal } = {}) {
  const c = codeBereinigen(code);
  if (!/^\d{8,14}$/.test(c)) return '';
  const res = await holen(preiseAdresse(c), { headers: { 'X-User-Agent': KENNUNG }, signal: signal || zeitlimit() });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return preisAusPreisen(await res.json().catch(() => null));
}

/** Für den Preis reicht weniger: höchstens drei Suchen und zwei gelesene Seiten (Rossmann nicht, CLAUDE.md). */
export const SUCHE_PREIS = { ...WEBSUCHE, max_uses: 3 };
export const LESEN_PREIS = { ...SEITE_LESEN(2), max_content_tokens: 8000, blocked_domains: ['rossmann.de'] };

export const preisSystem = () => `Du suchst für eine App den Preis eines Produkts in Deutschland. Such mit der Websuche nach genau diesem Produkt – mit der Nummer unter dem Strichcode, wenn es eine gibt, sonst mit Marke und Name – auf deutschen Shopseiten (etwa dm, Müller, Douglas, Flaconi, Notino, Amazon.de oder dem Shop der Marke) und lies, wenn nötig, eine Produktseite mit dem Werkzeug zum Lesen von Seiten.

Ein Preis zählt nur, wenn er auf einer Seite genau zu diesem Produkt steht – dieselbe Marke, dieselbe Sorte oder Farbe, dieselbe Größe – und in Euro. Nimm den normalen Preis: kein Angebot, keinen Preis im Abo oder im Set, keinen Grundpreis je Liter oder Kilo, keine gebrauchte Ware. Nichts raten, nichts schätzen: Findest du keinen, ist gefunden false.

Antworte zum Schluss nur mit diesem JSON, ohne Text davor oder danach:
{"gefunden": true, "preis": "", "url": "", "seite": ""}
- preis: der Preis mit Währung, etwa „4,95 €“.
- url: die Adresse der Seite mit dem Preis – genau so, wie sie in den Such- oder Leseergebnissen stand.
- seite: der Laden kurz, etwa „dm.de“.`;

/** Was die Suche über das Produkt weiß: Marke, Name, Farbe und die Nummer – nie die Notiz. */
const preisWas = ({ code = '', name = '', marke = '', farbe = '' } = {}) => [['Marke', zeile(marke, MAX_MARKE)], ['Name', zeile(name, MAX_NAME)], ['Farbe oder Sorte', zeile(farbe, MAX_FARBE)], ['Nummer unter dem Strichcode', codeBereinigen(code)]].filter(([, w]) => w);

/** Lässt sich danach suchen? Mit einer Nummer oder wenigstens Name oder Marke. */
export const preisSuchbar = (d) => preisWas(d).some(([k]) => k !== 'Farbe oder Sorte');

/** Die Anfrage an Claude (kiMitWerkzeugen, ohne Berater) nur nach dem Preis. */
export function rumpfPreis(d) {
  return {
    model: ANBIETER.anthropic.modell,
    max_tokens: 4000,
    system: preisSystem(),
    tools: [SUCHE_PREIS, LESEN_PREIS],
    messages: [{ role: 'user', content: [{ type: 'text', text: `Das Produkt:\n${preisWas(d).map(([k, w]) => `${k}: ${w}`).join('\n')}` }] }],
  };
}

/** Die Suche ohne Claude (Tavily, web.js): Marke und Name mit „Preis“, sonst die Nummer. */
export function preisSuche(d) {
  const w = Object.fromEntries(preisWas(d));
  const text = [w.Marke, w.Name, w['Farbe oder Sorte']].filter(Boolean).join(' ');
  return { q: text ? `${text} Preis` : w['Nummer unter dem Strichcode'] || '', max: 5, seiten: true };
}

/** Die Antwort der Preissuche als Text (preisText) – '' ohne Euro-Betrag oder ohne belegte Seite. */
export function preisBereinigen(roh, { quellen = [], heute = new Date() } = {}) {
  const r = roh && typeof roh === 'object' ? roh : {};
  if (r.gefunden === false) return '';
  const url = sichereUrl(r.url);
  const betrag = preisBetrag(r.preis);
  if (!betrag || !belegt(url, quellen)) return '';
  return preisText(betrag, zeile(r.seite, 30) || seiteVon(url), heute);
}

/* --------------------------------------------- Das Bild von der Shopseite */

/** Die Supabase-Funktion, die das Hauptbild einer Produktseite holt (Repo Amy, produkt-bild). */
export const PRODUKT_BILD = 'https://vjyohppohmvhhxgwouti.supabase.co/functions/v1/produkt-bild';

/**
 * Das Hauptbild der Shopseite, die Claude gefunden hat: als Blob – oder
 * null, wenn es keins gibt, die Seite die Funktion abweist oder kein Netz
 * da ist. Nur mit einem Schlüssel von Anthropic (seine Prüfsumme weist aus).
 * holen ist fetch (die Tests geben ihr eigenes).
 */
export async function shopBild(seite, { schluessel, adresse = PRODUKT_BILD, holen = (...a) => fetch(...a) } = {}) {
  if (!sichereUrl(seite).startsWith('https://') || !/^(?:sk-ant-|AQ\.|AIza)/.test(String(schluessel || ''))) return null;
  try {
    const res = await holen(adresse, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-schluessel-hash': await schluesselPruefsumme(schluessel) },
      body: JSON.stringify({ seite }),
      signal: zeitlimit(30000),
    });
    if (!res.ok || !/^image\//.test(res.headers.get('content-type') || '')) return null;
    const b = await res.blob();
    return b.size ? b : null;
  } catch {
    return null;
  }
}
