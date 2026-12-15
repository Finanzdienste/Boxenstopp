/*
 * Angebote der Woche ohne Browser: getippte Zeilen lesen, Einheiten und
 * Katalog-Schlüssel raten, bereinigen, Treffer in den Rezepten und die
 * Ersparnis gegen die Richtpreise, der Text für die KI, die Anfragen.
 */
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { pruefer, ROOT } from './hilfe.mjs';
import { istTabu, zeileLesen, einheitNorm, schluesselRaten, ladenName, angebotBereinigen, angeboteBereinigen, angebotJeG, rezeptTreffer, topRezepte, aktuelle, angebotMenge, angeboteText, rumpfAngebote, systemTextAngebote, ANGEBOTE_SCHEMA, MAX_ANGEBOTE, angebotRabatt, grundpreis, istHaehnchen, nachRabatt, besteJeZutat, ladenWahl, rabattText, angeboteJeZutat, woche, giltIn, inWoche, abText, besteJeLaden, stabileId, kalenderwoche as kwVon } from '../js/angebote.js';
import { leer, anwenden, bereinigen, opAngebote, opAngeboteDazu, opAngebotWeg, opTeil, opHaken } from '../js/liste.js';
import { offenJeZutat } from '../js/kosten.js';
import { systemText, nutzerText } from '../js/ki.js';
import { aldiLesen, kauflandLesen, pennyLesen, lidlProspekte, lidlSeitenWahl, lidlStapelLesen, lidlKi, lidlSchonGelesen, geminiRumpf, geminiAnfragen, claudeRumpf, claudeAnfragen, mitAusweichen, kaufdaLesen, kaufdaDoppelt, kaufdaMenge, kalenderwoche } from '../werkzeug/angebote.mjs';

const { check, ende } = pruefer();
const daten = JSON.parse(readFileSync(path.join(ROOT, 'daten', 'rezepte.json'), 'utf8'));
const { katalog } = daten;

// --- Zeilen lesen
const z1 = zeileLesen('Aldi Hähnchenbrustfilet 1 kg 7,49', katalog);
check(z1 && z1.laden === 'Aldi' && z1.name === 'Hähnchenbrustfilet' && z1.preis === 7.49 && z1.menge === 1 && z1.einheit === 'kg' && z1.k === 'haehnchenbrust', `„Aldi Hähnchenbrustfilet 1 kg 7,49“ → ${JSON.stringify(z1)}`);
const z2 = zeileLesen('Lidl: Paprika rot 500g 1.29 €', katalog);
check(z2 && z2.laden === 'Lidl' && z2.name === 'Paprika rot' && z2.preis === 1.29 && z2.menge === 500 && z2.einheit === 'g' && z2.k === 'paprika', 'Doppelpunkt, 500g ohne Leerzeichen, Punkt statt Komma, Euro-Zeichen');
const z3 = zeileLesen('REWE Center Skyr 500 g 0,99 EUR', katalog);
check(z3 && z3.laden === 'Rewe' && z3.k === 'skyr' && z3.preis === 0.99, 'REWE Center → Rewe, EUR hinten');
const z4 = zeileLesen('Kokosmilch 3 Dosen 2,49', katalog);
check(z4 && z4.laden === 'Sonstige' && z4.menge === 3 && z4.einheit === 'Dose' && z4.k === 'kokosmilch', 'ohne Laden: Sonstige; „3 Dosen“ → 3 Dose');
check(zeileLesen('Aldi Hähnchen', katalog) === null && zeileLesen('', katalog) === null && zeileLesen('7,49', katalog) === null, 'ohne Preis oder ohne Produkt: nichts');
const z5 = zeileLesen('Kaufland Rinderhackfleisch 5 % Fett 400 g 4,49', katalog);
check(z5 && z5.k === 'rinderhack-mager' && z5.name === 'Rinderhackfleisch 5 % Fett', 'Hack mit 5 % → mageres Hack');
check(zeileLesen('Penny Gummibärchen 200 g 0,99', katalog).k === '', 'Süßkram: kein Katalog-Schlüssel');
check(schluesselRaten('Dulano Delikatess Puten-/ Hähnchenbrust XXL', katalog) === '' && schluesselRaten('Geflügel-Aufschnitt', katalog) === '' && schluesselRaten('Frisches Hähnchen-Geschnetzeltes', katalog) === 'haehnchenbrust', 'Aufschnitt ist keine Hähnchenbrust, Geschnetzeltes schon');
check(einheitNorm('Stück') === 'Stk' && einheitNorm('Packung') === 'Pck' && einheitNorm('Liter') === 'l' && einheitNorm('kg') === 'kg' && einheitNorm('Quatsch') === '', 'Einheiten normiert');
check(schluesselRaten('Basmati Reis', katalog) === 'reis' && schluesselRaten('Tomatenmark', katalog) === 'tomatenmark' && schluesselRaten('Stückige Tomaten', katalog) === 'tomaten-dose' && schluesselRaten('Rote Zwiebeln', katalog) === 'rote-zwiebeln' && schluesselRaten('Zwiebeln', katalog) === 'zwiebeln', 'Schlüssel raten: Reis, Tomatenmark vor Tomaten, rote Zwiebeln vor Zwiebeln');
check(schluesselRaten('Barilla Pesto Rosso vegan', katalog) === '' && schluesselRaten('Pesto alla Genovese', katalog) === 'pesto' && schluesselRaten('Asia Green Garden Sushi-Reis', katalog) === '' && schluesselRaten('Risotto Reis', katalog) === '' && schluesselRaten('Langkorn-Reis', katalog) === 'reis', 'Pesto Rosso ist kein Genovese, Sushi- und Risottoreis sind kein Basmati');
check(ladenName('ALDI Nord') === 'Aldi' && ladenName('Edeka Meyer') === 'Edeka' && ladenName('Bio Company') === 'Bio Company', 'Ladennamen: bekannte Ketten vereinheitlicht');

// --- bereinigen
const roh = JSON.parse(readFileSync(path.join(ROOT, 'tests', 'daten', 'ki-angebote.json'), 'utf8')).angebote;
const sauber = angeboteBereinigen(roh, katalog);
check(sauber.length === 4 && sauber.filter((a) => a.name === 'Brokkoli').length === 1 && !sauber.find((a) => a.name === 'Ohne Preis'), `KI-Antwort bereinigt: doppelter Brokkoli einmal, ohne Preis raus (${sauber.length})`);
check(sauber.every((a) => /^a-[a-z0-9]{4,16}$/.test(a.id)) && sauber[0].k === 'haehnchenkeule' && sauber[3].k === '', 'jedes bekommt eine id, Katalog-Schlüssel geprüft');
check(angebotBereinigen({ name: 'X', preis: 1, k: 'gibtsnicht' }, katalog).k === '' && angebotBereinigen({ name: 'X', preis: 1, k: 'gibtsnicht' }).k === 'gibtsnicht', 'mit Katalog wird der Schlüssel geprüft, ohne (liste.js) nur die Form');
check(angeboteBereinigen(Array.from({ length: 200 }, (_, i) => ({ name: `A${i}`, preis: 1 + i }))).length === MAX_ANGEBOTE, `höchstens ${MAX_ANGEBOTE}`);
check(aktuelle([{ bis: '2000-01-01', name: 'alt' }, { bis: '', name: 'ohne' }, { bis: '2099-01-01', name: 'neu' }]).map((a) => a.name).join() === 'ohne,neu', 'abgelaufene fallen weg, ohne Datum bleibt');

// --- Preise und Treffer
const preisDaten = { preise: daten.preise, naehrwerte: daten.naehrwerte };
check(Math.abs(angebotJeG(z1, daten.naehrwerte) - 0.00749) < 1e-6 && Math.abs(angebotJeG(z4, daten.naehrwerte) - 2.49 / 1200) < 1e-6 && angebotJeG({ preis: 1, menge: null, einheit: '' }, daten.naehrwerte) === null, 'Euro je Gramm: kg, Dosen über die Nährwert-Einheit, ohne Menge null');
const thai = daten.rezepte.find((r) => r.id === 'thai-curry');
const tr = rezeptTreffer(thai, [z1, z2], preisDaten);
const huhn = thai.items.find((it) => it.k === 'haehnchenbrust');
const erwartet = ((daten.preise.haehnchenbrust.je_g - 0.00749) * huhn.g + (daten.preise.paprika.je_g - 1.29 / 500) * thai.items.find((it) => it.k === 'paprika').g) / 8;
check(tr.treffer.length === 2 && Math.abs(tr.ersparnisBox - erwartet) < 0.001 && tr.ersparnisBox > 0.3, `Thai-Curry: Hähnchen und Paprika im Angebot, spart ≈ ${tr.ersparnisBox.toFixed(2)} €/Box`);
check(rezeptTreffer(thai, [{ ...z2, preis: 9 }], preisDaten).ersparnisBox === 0, 'teurer als der Richtpreis: Treffer, aber keine Ersparnis');
const top = topRezepte(daten.rezepte, [z1, z2, z5], preisDaten);
check(top.length === 12 && top[0].treffer.length >= 2 && top.every((x, i) => !i || x.treffer.length <= top[i - 1].treffer.length), 'Top-Rezepte: nach Treffern sortiert, höchstens 12');
check(topRezepte(daten.rezepte, [], preisDaten).length === 0, 'ohne Angebote keine Treffer');
check(angebotMenge(z1) === '1 kg 7,49 €' && angebotMenge({ preis: 0.99, menge: null }) === '0,99 €', 'Mengentext');
check(angeboteText([z1, z2, z5]) === 'Aldi: Hähnchenbrustfilet 1 kg 7,49 €\nLidl: Paprika rot 500 g 1,29 €\nKaufland: Rinderhackfleisch 5 % Fett 400 g 4,49 €', 'Text für die KI: eine Zeile je Laden');

// --- Rabatt gegen den Richtpreis (der übliche Discounter-Preis), Grundpreis, Hähnchen, Sortierung, Empfehlung
const rab = (a) => angebotRabatt(a, preisDaten);
const nah = (x, y) => x !== null && Math.abs(x - y) < 0.005;
check(nah(rab({ k: 'haehnchenbrust', preis: 5.19, menge: 600, einheit: 'g' }), 1 - 5.19 / 600 / (6.79 / 600)) && nah(rab({ k: 'haehnchenbrust', preis: 7.99, menge: 1, einheit: 'kg' }), 1 - 7.99 / 1000 / (6.79 / 600)) && rabattText(rab({ k: 'haehnchenbrust', preis: 5.19, menge: 600, einheit: 'g' })) === '−24 %', 'Rabatt: Gramm gegen Gramm, Kilo gegen Gramm; „−24 %“');
check(nah(rab({ k: 'zucchini', preis: 1.11, menge: 1, einheit: 'kg' }), 1 - 1.11 / 1000 / (0.79 / 300)) && nah(rab({ k: 'zucchini', preis: 0.59, menge: 1, einheit: 'Stk' }), 1 - 0.59 / 0.79), 'Zucchini: Kilo über das Stückgewicht (300 g), Stück gegen Stück');
check(nah(rab({ k: 'zitrone', preis: 1.29, menge: 750, einheit: 'g' }), 1 - 1.29 / 750 / (0.39 / 110)), 'Zitronen mit 110 g je Stück – nicht mit den 30 g Saft aus den Nährwerten');
check(nah(rab({ k: 'kidney', preis: 0.59, menge: 400, einheit: 'g' }), 1 - 0.59 / 0.69) && nah(rab({ k: 'kidney', preis: 0.59, menge: 1, einheit: 'Dose' }), 1 - 0.59 / 0.69), 'Kidneybohnen: 400 g sind eine Dose (Füllmenge, nicht abgetropft)');
check(rab({ k: 'getr-tomaten', preis: 1.29, menge: 280, einheit: 'g' }) === null && rab({ k: '', preis: 1, menge: 1, einheit: 'kg' }) === null && rab({ k: 'haehnchenbrust', preis: 5, menge: null, einheit: '' }) === null && rab({ k: 'milch', preis: 8.5, menge: 12, einheit: 'Pck' }) === null, 'nicht vergleichbar: Glas gegen Gramm, keine Rezeptzutat, keine Menge, Packungen Milch');
check(grundpreis({ preis: 5.19, menge: 600, einheit: 'g' }) === '8,65 €/kg' && grundpreis({ preis: 2.49, menge: 750, einheit: 'ml' }) === '3,32 €/l' && grundpreis({ preis: 7.99, menge: 1, einheit: 'kg' }) === '' && grundpreis({ preis: 1, menge: 3, einheit: 'Stk' }) === '', 'Grundpreis je kg oder l – nicht bei genau 1 kg und nicht bei Stück');
const h = (name, k = '') => istHaehnchen({ name, k });
check(h('Hähnchenbrustfilet', 'haehnchenbrust') && h('Mais-Hähnchenschenkel') && h('Frische Freiland-Hähnchen-Minutenschnitzel') && h('K-Purland Hähnchenflügel'), 'Hähnchen: Brust, Schenkel, Minutenschnitzel, Flügel');
check(!h('Crunchy Chicken Patties XXL') && !h('VOSSKO Hähnchen Schnitzel') && !h('Hähnchen-Nuggets') && !h('Hähnchen-Hacksteaks') && !h('Freilandeier Hühnereier') && !h('Puten-Schnitzel') && !h('Poké Bowl Hähnchen'), 'kein Hähnchen: Paniertes, Fertiges, Eier, Pute');
const reihe = [
  { id: 'a-1', name: 'ohne', k: '', preis: 1, menge: 1, einheit: 'kg' },
  { id: 'a-2', name: 'Hähnchen', k: 'haehnchenbrust', preis: 5.19, menge: 600, einheit: 'g' },
  { id: 'a-3', name: 'Zucchini', k: 'zucchini', preis: 1.11, menge: 1, einheit: 'kg' },
  { id: 'a-4', name: 'teures Gulasch', k: 'rindergulasch', preis: 7.79, menge: 500, einheit: 'g' },
  { id: 'a-5', name: 'auch ohne', k: '', preis: 2, menge: 1, einheit: 'kg' },
];
check(nachRabatt(reihe, preisDaten).map((a) => a.id).join() === 'a-3,a-2,a-4,a-1,a-5', 'Beste zuerst: Zucchini, Hähnchen, das teurere Gulasch; ohne Vergleich unten in alter Reihenfolge');
const ang = [
  { laden: 'Aldi', k: 'haehnchenbrust', name: 'H A', preis: 5.19, menge: 600, einheit: 'g' },
  { laden: 'Lidl', k: 'haehnchenbrust', name: 'H L', preis: 3.79, menge: 400, einheit: 'g' },
  { laden: 'Lidl', k: 'zucchini', name: 'Z L', preis: 1.11, menge: 1, einheit: 'kg' },
  { laden: 'Rewe', k: 'rinderhack', name: 'R R', preis: 5.69, menge: 500, einheit: 'g' },
];
const beste = besteJeZutat(ang, preisDaten);
check(beste.get('haehnchenbrust').a.laden === 'Aldi' && beste.get('zucchini').a.laden === 'Lidl' && !beste.has('rinderhack') && besteJeZutat(ang, preisDaten, { laden: 'Lidl' }).get('haehnchenbrust').a.name === 'H L', 'je Zutat das beste Angebot ab 5 % – auf Wunsch nur aus einem Laden');
const empf = ladenWahl({ haehnchenbrust: 9.05, zucchini: 0.79, rinderhack: 5.79 }, ang, preisDaten);
check(empf.length === 2 && empf[0].laden === 'Aldi' && nah(empf[0].ersparnis, rab(ang[0]) * 9.05) && empf[1].laden === 'Lidl' && empf[1].treffer.length === 2 && nah(empf[1].ersparnis, rab(ang[1]) * 9.05 + rab(ang[2]) * 0.79), `Empfehlung: Aldi spart am meisten (${empf.map((w) => `${w.laden} ${w.ersparnis.toFixed(2)} €`).join(', ')}), Rewe ohne nennenswerten Rabatt fällt raus`);
const jeZ = angeboteJeZutat([...ang, { laden: 'Aldi', k: 'haehnchenbrust', name: 'H A2', preis: 9.99, menge: 1, einheit: 'kg' }, { laden: 'Penny', k: 'haehnchenbrust', name: 'H P', preis: 8.5, menge: 12, einheit: 'Pck' }], preisDaten);
check(jeZ.get('haehnchenbrust').map((x) => x.a.name).join() === 'H A,H L,H P' && jeZ.get('zucchini').length === 1 && !jeZ.has('reis'), 'für die Liste: je Zutat alle Läden, je Laden das beste, das günstigste zuerst, Unvergleichbares hinten');
check(grundpreis({ preis: 7.99, menge: 1, einheit: 'kg' }, { immer: true }) === '7,99 €/kg' && grundpreis({ preis: 3.79, menge: 400, einheit: 'g' }, { immer: true }) === '9,48 €/kg', 'Grundpreis auf Wunsch auch bei genau 1 kg');
const listeStand = anwenden(leer(), [opTeil('haehnchenbrust', 'chili', { q: 800, u: 'g' }, katalog.haehnchenbrust), opTeil('haehnchenbrust', 'gyros', { q: 400, u: 'g' }, katalog.haehnchenbrust), opTeil('reis', 'chili', { q: 240, u: 'g' }, katalog.reis)]);
const offen = offenJeZutat(anwenden(listeStand, opHaken(listeStand, 'reis', true, 'Tobi')), preisDaten);
check(nah(offen.haehnchenbrust, 1200 * daten.preise.haehnchenbrust.je_g) && !offen.reis, 'offen je Zutat zum Richtpreis: Hähnchen aus zwei Rezepten, Abgehaktes nicht');
const chiliR = daten.rezepte.find((r) => r.id === 'chili');
const bohnen = rezeptTreffer(chiliR, [{ laden: 'Aldi', k: 'kidney', name: 'Kidneybohnen', preis: 0.59, menge: 400, einheit: 'g' }], preisDaten);
check(nah(bohnen.ersparnisBox * 8, (1 - 0.59 / 0.69) * daten.preise.kidney.je_g * chiliR.items.find((it) => it.k === 'kidney').g), `Dosen nicht schöngerechnet: 0,59 statt 0,69 € je Dose spart im Chili ${(bohnen.ersparnisBox * 8).toFixed(2)} €`);

// --- Stand (liste.json)
let st = anwenden(leer(), opAngeboteDazu([z1, z2], 'Tobi', '2026-10-27T20:00:00.000Z'));
check(st.angebote.eintraege.length === 2 && st.angebote.von === 'Tobi' && st.angebote.stand === '2026-10-27T20:00:00.000Z', 'dazulegen: zwei Angebote, von Tobi');
st = anwenden(st, opAngeboteDazu([z2, z5], 'Amy'));
check(st.angebote.eintraege.length === 3 && st.angebote.von === 'Amy', 'nochmal dazulegen: doppelte Paprika nur einmal');
st = anwenden(st, opAngebotWeg(z1.id));
check(st.angebote.eintraege.length === 2 && !st.angebote.eintraege.find((a) => a.id === z1.id), 'eins weg');
st = anwenden(st, opAngebote([], 'Amy'));
check(st.angebote.eintraege.length === 0, 'alle weg');
const kaputt = bereinigen({ angebote: { stand: 5, von: 'x', eintraege: [{ name: 'Gut', preis: '2,50', laden: 'lidl' }, 'müll', { name: '', preis: 3 }] } });
check(kaputt.angebote.eintraege.length === 1 && kaputt.angebote.eintraege[0].preis === 2.5 && kaputt.angebote.eintraege[0].laden === 'Lidl' && kaputt.angebote.stand === '', 'bereinigen: Preis als Text geht, Müll fällt weg');
check(JSON.stringify(bereinigen({}).angebote) === JSON.stringify({ stand: '', von: null, eintraege: [] }), 'alter Stand ohne Angebote: leer');

// --- Anfragen
const rg = rumpfAngebote('gemini', { fotos: ['abc'], text: 'Aldi', katalog, modell: { gemini: 'g', anthropic: 'a' } });
check(rg.model === 'g' && rg.response_format.schema === ANGEBOTE_SCHEMA && rg.input.length === 2 && rg.input[0].type === 'image' && /Prospekt/.test(rg.system_instruction) && /haehnchenbrust=/.test(rg.system_instruction), 'Gemini-Anfrage: Bild, Text, Schema, Katalog im Auftrag');
const ra = rumpfAngebote('anthropic', { fotos: [], text: 'Aldi Hähnchen 1 kg 7,49', katalog, modell: { gemini: 'g', anthropic: 'a' } });
check(ra.model === 'a' && ra.output_config.format.type === 'json_schema' && ra.output_config.format.schema.title === undefined && ra.output_config.format.schema.properties.angebote.items.additionalProperties === false && !ra.tools && ra.messages[0].content.length === 1 && /Antworte nur mit dem JSON/.test(ra.system), 'Claude-Anfrage: JSON nach dem Schema, ohne title, Objekte geschlossen');
check(/Fleisch \(auch Schwein\)/.test(systemTextAngebote({ katalog })) && /Keinen Fisch, kein Putenhack/.test(systemTextAngebote({ katalog })) && /Wurst, Aufschnitt/.test(systemTextAngebote({ katalog })) && !/salz=/.test(systemTextAngebote({ katalog })), 'Auftrag: Fleisch auch vom Schwein, kein Fisch, kein Putenhack, keine Wurst; Gewürze nicht im Katalog');
const sys = systemText({ portionen: 8, ziel: daten.ziel, dazukaufen: true, katalog, anbieter: 'gemini', modus: 'angebote' });
check(/Angeboten der Woche/.test(sys) && /quelle: kaufen/.test(sys) && !/Kühlschrank und im Vorrat ist, machst/.test(sys), 'Rezept aus Angeboten: eigener Auftrag, alles zu kaufen');
check(nutzerText({ text: 'Aldi: X', portionen: 8, dazukaufen: true, modus: 'angebote' }).startsWith('Das ist diese Woche im Angebot:'), 'und der Nutzertext sagt, dass es Angebote sind');

// --- das Werkzeug, das die Angebote holt (werkzeug/angebote.mjs) – an kleinen Ausschnitten der echten Seiten
const fix = (f) => readFileSync(path.join(ROOT, 'tests', 'daten', 'angebote', f), 'utf8');
const bezug = new Date('2026-10-28T06:00:00Z');
const aldiA = aldiLesen(fix('aldi.html'), bezug);
const aldiNamen = aldiA.map((a) => a.name);
check(aldiNamen.includes('Hähnchenbrustfilet-Teilstücke') && aldiNamen.includes('Zucchini') && aldiNamen.includes('Rinderhackfleisch XXL') && !aldiNamen.includes('Retropants'), `Aldi: Lebensmittel aus dem eingebetteten JSON, Non-Food nicht (${aldiNamen.join(', ')})`);
const aldiHuhn = aldiA.find((a) => a.name === 'Hähnchenbrustfilet-Teilstücke');
check(aldiHuhn && aldiHuhn.laden === 'Aldi' && aldiHuhn.preis === 5.19 && aldiHuhn.menge === 600 && aldiHuhn.einheit === 'g' && aldiHuhn.k === 'haehnchenbrust' && /^\d{4}-\d{2}-\d{2}$/.test(aldiHuhn.bis) && /^a-[a-z0-9]{4,16}$/.test(aldiHuhn.id), `Aldi: Preis, Packung, Schlüssel, Gültigkeit, feste id (${JSON.stringify(aldiHuhn)})`);
const aldiZuc = aldiA.find((a) => a.name === 'Zucchini');
check(aldiZuc && aldiZuc.menge === 1 && aldiZuc.einheit === 'kg', '„kg-Preis“ → 1 kg');
const mentos = aldiA.find((a) => /Mentos/.test(a.name));
check(!mentos, 'Süßes fliegt raus');
check(aldiA.find((a) => a.name === 'Speisekartoffeln')?.menge === 5, 'Aldi: „5-kg-Netz“ → 5 kg');

const kl = kauflandLesen(fix('kaufland.html'), bezug);
check(kl.length >= 3 && kl.every((a) => a.laden === 'Kaufland' && a.preis > 0) && kl.some((a) => a.k === 'aepfel'), `Kaufland: ${kl.length} Kacheln aus Fleisch und Obst/Gemüse (${kl.map((a) => a.name).join(' · ')})`);
check(!kl.some((a) => /fisch|lachs|bier|pils/i.test(a.name)), 'Kaufland: Fisch- und Getränkegruppen bleiben draußen');
check(kl.some((a) => a.bis === '2026-10-31') || kl.some((a) => a.bis === '2026-10-28'), `Kaufland: Gültigkeit aus der Gruppenzeile (${[...new Set(kl.map((a) => a.bis))].join(', ')})`);
check(kl.some((a) => a.menge && a.einheit), 'Kaufland: Packung aus „je 250-g-Packg.“');

const pe = pennyLesen([['fleisch-und-wurst', JSON.parse(fix('penny-fleisch-und-wurst.json'))], ['obst-und-gemuese', JSON.parse(fix('penny-obst-und-gemuese.json'))]], bezug);
const peNamen = pe.map((a) => a.name);
check(peNamen.includes('Zitronen') && peNamen.some((n) => /Schweine-Filet/.test(n)) && !peNamen.some((n) => /Käsefleischkäse|Kaffee|Coca|Pringles/i.test(n)), `Penny: Zitronen und Schweinefilet ja – Fleischkäse, Kaffee, Cola, Chips nein (${peNamen.join(' · ')})`);
check(pe.find((a) => a.name === 'Zitronen')?.k === 'zitrone' && pe.every((a) => a.bis === '2026-10-31'), 'Penny: Schlüssel, Gültigkeit bis Samstag der Woche');
// --- Produktfotos der Händler
const alH = aldiLesen(fix('aldi.html'), bezug).find((a) => /Hähnchen/.test(a.name));
check(alH?.bild === 'https://s7g10.scene7.com/is/image/aldinord/test_haehnchen?wid=200&hei=200', `Aldi: das Hauptbild (primary), klein angefragt (${alH?.bild})`);
const klB = kauflandLesen(fix('kaufland.html'), bezug);
check(klB.length && klB.every((a) => /^https:\/\/kaufland\.media\.schwarz\/is\/image\/schwarz\/test\d+\?klein$/.test(a.bild)), `Kaufland: das kleinste Bild aus dem srcset (${klB.map((a) => a.bild).slice(0, 2).join(', ')})`);
const peB = pennyLesen([['obst-und-gemuese', JSON.parse(fix('penny-obst-und-gemuese.json'))]], bezug).find((a) => a.name === 'Zitronen');
check(peB?.bild === 'https://cdn.penny.de/dam/jcr:test/zitronen.png?impolicy=penny&imwidth=120', `Penny: das Bild der Kachel, 120 px breit angefragt (${peB?.bild})`);
const bb = (bild) => angebotBereinigen({ name: 'X', preis: 1, bild }, katalog)?.bild;
check(bb('https://cdn.example.de/a.jpg') === 'https://cdn.example.de/a.jpg' && bb('http://cdn.example.de/a.jpg') === undefined && bb('javascript:alert(1)') === undefined && bb('https://x.de/a.jpg" onerror="x') === undefined && bb(42) === undefined, 'Bereinigen: nur https-Bilder ohne Anführungszeichen; sonst kein Feld bild');

check(kalenderwoche(bezug) === '2026-44' && kalenderwoche(new Date('2027-01-01T12:00:00Z')) === '2026-53' && kalenderwoche(new Date('2026-01-01T12:00:00Z')) === '2026-01', 'Kalenderwoche nach ISO');

const lp = lidlProspekte(fix('lidl-prospekte.html'));
check(lp.length === 2 && lp[0].von === '2026-10-26' && lp[0].bis === '2026-10-31' && lp[1].von === '2026-11-02' && lp[0].id.startsWith('aktionsprospekt-26-10-2026'), `Lidl: Prospekte mit Datum aus der Übersicht, doppelte einmal (${lp.map((p) => p.id).join(', ')})`);

// --- kaufDA: Rewe und Edeka von einer Stichwortseite (Testseite im Aufbau von kaufDA, Angebote ausgedacht)
const kd = kaufdaLesen(fix('kaufda-stichwort.html'));
const kdNamen = kd.map((a) => `${a.laden}: ${a.name}`);
check(kd.length && kd.every((a) => ['Rewe', 'Edeka'].includes(a.laden)) && !kdNamen.some((n) => /Musterhof|Hackfleisch vom Hähnchen/i.test(n)), `kaufDA: nur Rewe und Edeka – Penny haben wir direkt, Netto nicht (${kdNamen.join(' · ')})`);
check(!kdNamen.some((n) => /Aufschnitt|Puten Hack/.test(n)) && kdNamen.includes('Rewe: Gut Beispiel Schweine-Hackfleisch') && kdNamen.includes('Rewe: Hausmarke Bio Hackfleisch gemischt') && kd.filter((a) => /gemischt|Schwein/.test(a.name)).every((a) => a.k !== 'rinderhack') && kdNamen.includes('Rewe: Rinder-Hackfleisch') && kdNamen.includes('Edeka: Hofgut Muster Rinder-Hackfleisch'), 'kaufDA: Schwein und gemischtes Hack sind dabei (aber nicht als Rinderhack), Putenhack und Aufschnitt bleiben draußen');
const rh = kd.find((a) => a.laden === 'Rewe' && a.name === 'Rinder-Hackfleisch');
check(rh && rh.preis === 1.49 && rh.menge === 100 && rh.einheit === 'g' && rh.k === 'rinderhack' && rh.von === '2026-10-26' && rh.bis === '2026-10-31', `kaufDA: Preis je 100 g, Schlüssel, Gültigkeit in Berliner Tagen (${JSON.stringify(rh)})`);
const ed = kd.find((a) => a.laden === 'Edeka' && /Mastortehof/.test(a.name));
check(ed && ed.name === 'Mastortehof Food Group Frisches Hähnchenbrustfilet' && ed.k === 'haehnchenbrust' && ed.bis === '2026-10-30', `kaufDA: Marke in Großbuchstaben schön geschrieben, „…torte…“ im Markennamen ist keine Torte, Edeka-Woche endet Freitag (${ed?.name}, ${ed?.k}, ${ed?.bis})`);
const inn = kd.find((a) => a.laden === 'Rewe' && /Innenfilet/.test(a.name));
check(inn && inn.menge === 400 && inn.einheit === 'g' && inn.k === 'haehnchenbrust', `kaufDA: „bis zu 23g Protein pro 100g 400 g“ → 400 g (${inn?.menge} ${inn?.einheit})`);
check(!kd.some((a) => /Zitrone/.test(a.name)), 'kaufDA: ohne Preis (0) kein Angebot');
check(kd.find((a) => a.laden === 'Rewe' && a.name === 'Rinder-Hackfleisch')?.bild === 'https://content-media.bonial.biz/test/hack.jpg?impolicy=SEO-offer-thumbnails' && !kd.find((a) => a.laden === 'Edeka' && /Hofgut/.test(a.name))?.bild, 'kaufDA: Vorschaubild des Angebots, ohne keins');
const kdN = (n) => kd.find((a) => a.name === n);
check(kdN('Musterland Beste Butter')?.k === 'butter' && kdN('Speise-Kartoffeln')?.menge === 5 && kdN('Speise-Kartoffeln')?.einheit === 'kg' && kdN('Speise-Kartoffeln')?.k === 'kartoffeln', `kaufDA: Marke nicht doppelt, Anführungszeichen weg, Titel in Großbuchstaben normal (${kd.map((a) => a.name).slice(-8).join(' · ')})`);
check(kdN('Hausmarke Kidneybohnen')?.menge === 400 && kdN('Hausmarke Kidneybohnen')?.k === 'kidney' && kdN('Süßkartoffeln')?.menge === 1 && kdN('Süßkartoffeln')?.einheit === 'Stk', 'kaufDA: die verkaufte Menge ist die letzte (Abtropfgewicht nicht); „St.“ → 1 Stück');
check(!kd.some((a) => /Zuckerdose|Kräuterschale/.test(a.name)), 'kaufDA: was kaufDA nicht unter Lebensmittel führt, und Deko fliegen raus');
check(kdN('Holsteiner Muster Putenbrustfilet')?.k === '' && kdN('Rewe Beste Wahl Rote Speisezwiebeln')?.k === 'rote-zwiebeln' && kdN('Mustermühle Weizenmehl')?.k === 'mehl' && kdN('Mustermühle Weizenmehl')?.menge === 1, 'kaufDA: geräuchert ist keine Rezeptzutat; rote Speisezwiebeln, Weizenmehl erkannt');
check(['Teilstück 1000-g-Pckg.', '4 x 115-g-Becher-Pckg.', '1,5-kg-Btl.', 'versch. Sorten 200 - 250 g', 'ca. 2,5 kg 1 kg', '450 g + 50 g gratis = 500 g', 'XXL 15 Stück', '1 L'].map((x) => { const r = kaufdaMenge(x); return `${r.menge} ${r.einheit}`; }).join(', ') === '1000 g, 460 g, 1.5 kg, 200 g, 1 kg, 500 g, 15 Stk, 1 l', `kaufDA: Packungen (${['Teilstück 1000-g-Pckg.', '4 x 115-g-Becher-Pckg.', '1,5-kg-Btl.', 'versch. Sorten 200 - 250 g', 'ca. 2,5 kg 1 kg', '450 g + 50 g gratis = 500 g', 'XXL 15 Stück', '1 L'].map((x) => { const r = kaufdaMenge(x); return `${r.menge} ${r.einheit}`; }).join(', ')})`);
{
  const liste = [];
  let doppelt = 0;
  for (const a of kd) { if (kaufdaDoppelt(liste, a)) { doppelt++; continue; } liste.push(a); }
  const hb = liste.filter((a) => a.laden === 'Rewe' && /Brustfilet/.test(a.name));
  check(doppelt >= 3 && hb.length === 1 && hb[0].menge === 1000 && liste.filter((a) => a.laden === 'Edeka' && /Rinder-Hack/.test(a.name)).length === 1, `kaufDA: dasselbe Angebot aus den Prospektvarianten nur einmal (${doppelt} doppelte, Hähnchen-Brustfilet ${hb.length}×)`);
}
check(istTabu('Puten Hackfleisch') && istTabu('Putenhack') && istTabu('Hackfleisch von der Pute') && !istTabu('Putenbrust') && !istTabu('Puten-Geschnetzeltes'), 'Putenhack ist tabu, Putenbrust nicht');

// --- Lidl: welche Seiten gelesen werden, wie ein Stapel gelesen wird
const seite = (number, ...arten) => ({ number, image: `https://bild/${number}.jpg`, links: arten.map((displayType) => ({ displayType })) });
const prospekt = [
  ...Array.from({ length: 14 }, (_, i) => seite(i + 1, 'recipe', 'standard')), // Lebensmittel
  seite(15), seite(16), // Frische ohne Links
  seite(17, 'product', 'product'), seite(18, 'standard'), seite(19, 'product', 'recipe'), seite(20, 'product'), // Werkzeug, Reise, Käse neben Wein, Buch
];
const wahl = lidlSeitenWahl(prospekt).map((s) => s.number);
check(wahl.length === 17 && !wahl.includes(17) && !wahl.includes(18) && wahl.includes(19) && !wahl.includes(20) && wahl.includes(15), `Lidl: Seiten mit Rezept-Link oder ohne Links, Onlineshop- und Reiseseiten nicht (${wahl.join(',')})`);
check(lidlSeitenWahl(prospekt, 10).length === 10 && lidlSeitenWahl(prospekt.map((s) => seite(s.number, 'product'))).length === 20 && lidlSeitenWahl(prospekt.map((s) => ({ ...s, image: '' }))).length === 0, 'Lidl: Obergrenze; erkennt es zu wenig, die ersten Seiten; ohne Bild nichts');

const stapel = Array.from({ length: 4 }, (_, i) => ({ number: i + 1, b64: 'x' }));
const anfragenMock = (zuViel) => {
  const ruempfe = [];
  const anfragen = async (rumpf) => {
    ruempfe.push(rumpf);
    const n = rumpf.contents[0].parts.filter((t) => t.inline_data).length;
    if (n > zuViel) { const e = new Error('zu lang'); e.art = 'zulang'; throw e; }
    return { eingabe: { angebote: Array.from({ length: n }, (_, i) => ({ laden: 'Lidl', name: `Ware ${ruempfe.length}-${i}`, preis: 1 + i })) }, usage: { ein: 100, aus: 50, denken: 7 } };
  };
  return { anfragen, ruempfe };
};
{
  const { anfragen, ruempfe } = anfragenMock(2);
  const meldungen = [];
  const roh = await lidlStapelLesen(stapel, { von: '2026-10-26', bis: '2026-10-31', anfragen, melde: (s) => meldungen.push(s) });
  check(roh.length === 4 && ruempfe.length === 3 && meldungen.some((m) => /Seiten 1–4: Antwort zu lang, halbiert/.test(m)) && meldungen.some((m) => /Seiten 3–4: 2 gelesen, 100\/50\+7 Tokens/.test(m)), `Lidl: zu lange Antwort → Stapel halbiert, alle 4 Seiten in 2 Anfragen gelesen (${ruempfe.length} Anfragen)`);
  const r = ruempfe[0];
  const g = r.generationConfig;
  check(g.thinkingConfig.thinkingLevel === 'LOW' && g.maxOutputTokens >= 32000 && g.temperature === undefined && g.responseMimeType === 'application/json' && g.responseSchema.title === 'angebote' && /Seiten 1–4/.test(r.contents[0].parts.at(-1).text) && /Keinen Fisch, kein Putenhack/.test(r.system_instruction.parts[0].text) && r.contents[0].parts[0].inline_data.mime_type === 'image/jpeg', 'Lidl: generateContent-Anfrage mit wenig Nachdenken, großer Ausgabegrenze, JSON-Schema, Seitenbereich im Text');
}
{
  const { anfragen, ruempfe } = anfragenMock(0);
  let fehler = null;
  try { await lidlStapelLesen(stapel.slice(0, 1), { von: '', bis: '', anfragen }); } catch (e) { fehler = e; }
  check(fehler?.art === 'zulang' && ruempfe.length === 1, 'Lidl: eine einzelne Seite zu lang → Fehler nach oben, nicht endlos halbieren');
  const kaputt = async () => { const e = new Error('Google lehnt den Schlüssel ab'); e.art = 'schluessel'; throw e; };
  fehler = null;
  try { await lidlStapelLesen(stapel, { von: '', bis: '', anfragen: kaputt }); } catch (e) { fehler = e; }
  check(fehler?.art === 'schluessel', 'Lidl: falscher Schlüssel kommt als Fehler durch');
}

// --- Ausweichen: Überlastung mit Pausen wiederholen, dann das nächste Modell, reihum
{
  const fehlerMit = (art) => { const e = new Error(art); e.art = art; return e; };
  const laufe = async (plan, male = 2) => {
    const rufe = [];
    const meldungen = [];
    const anfragen = async (rumpf, { modell }) => {
      rufe.push(modell);
      const was = plan[modell]?.shift() || 'ok';
      if (was === 'zeit') { const e = fehlerMit('ueberlastet'); e.zeitablauf = true; throw e; }
      if (was !== 'ok') throw fehlerMit(was);
      return { eingabe: { angebote: [] } };
    };
    const f = mitAusweichen({ schluessel: 'k', modelle: ['a', 'b', 'c'], warten: [1, 1], grenzeWarten: 1, anfragen, melde: (m) => meldungen.push(m) });
    const ergebnis = [];
    let fehler = null;
    try { for (let n = 0; n < male; n++) ergebnis.push(await f({})); } catch (e) { fehler = e; }
    return { rufe, meldungen, ergebnis, fehler, f };
  };
  let l = await laufe({ a: ['ueberlastet', 'ueberlastet', 'ok'] });
  check(l.ergebnis[0]?.modell === 'a' && l.rufe.join() === 'a,a,a,a' && !l.meldungen.some((m) => /weiter mit/.test(m)) && /a überlastet, 0 s warten/.test(l.meldungen[0]), 'Ausweichen: zweimal überlastet, dritter Versuch klappt, Modell bleibt');
  l = await laufe({ a: ['ueberlastet', 'ueberlastet', 'ueberlastet'] });
  check(l.ergebnis[0]?.modell === 'b' && l.ergebnis[1]?.modell === 'b' && l.rufe.join() === 'a,a,a,b,b' && l.meldungen.some((m) => /a überlastet, weiter mit b/.test(m)), 'Ausweichen: dreimal überlastet → nächstes Modell, auch für die folgende Anfrage');
  l = await laufe({ a: ['modell'], b: ['modell'] });
  check(l.ergebnis[0]?.modell === 'c' && l.rufe.join() === 'a,b,c,c' && /a gibt es nicht/.test(l.meldungen[0]) && l.f.modell() === 'c', 'Ausweichen: unbekanntes Modell fällt aus der Kette, sofort das nächste');
  l = await laufe({ a: ['zeit', 'zeit'], b: ['modell'], c: ['zeit'] }, 1);
  check(l.fehler?.art === 'ueberlastet' && l.rufe.join() === 'a,b,c' && l.meldungen.join('|') === 'a antwortet nicht, weiter mit b|b gibt es nicht (mehr)', `Ausweichen: jedes Modell einmal, dann Fehler (${l.rufe.join()})`);
  l = await laufe({ a: ['zeit'], b: ['zeit'], c: ['zeit', 'ok'] }, 1);
  const danach = await l.f({});
  check(l.fehler?.art === 'ueberlastet' && danach.modell === 'c' && l.rufe.join() === 'a,b,c,c' && l.meldungen.at(-1) === 'b antwortet nicht, weiter mit c', 'Ausweichen: die nächste Anfrage fängt beim zuletzt versuchten an, ohne wieder bei a zu beginnen');
  l = await laufe({ a: ['zeit', 'zeit'], b: ['zeit', 'zeit'], c: ['zeit', 'zeit'] }, 1);
  await l.f({}).catch(() => {});
  check(l.rufe.join() === 'a,b,c,c,a,b', 'Ausweichen: beim zweiten Mal reihum weiter (c, a, b)');
  l = await laufe({ a: ['schluessel'] });
  check(l.fehler?.art === 'schluessel' && l.rufe.join() === 'a', 'Ausweichen: andere Fehler sofort nach oben');
  l = await laufe({ a: ['grenze', 'ok'] });
  check(l.ergebnis[0]?.modell === 'a' && l.rufe.join() === 'a,a,a' && l.meldungen.length === 1 && /a am Kontingent .*0 s warten/.test(l.meldungen[0]), 'Ausweichen: Kontingent → warten und dasselbe Modell nochmal');
  l = await laufe({ a: ['grenze', 'grenze', 'grenze'] });
  check(l.ergebnis[0]?.modell === 'b' && l.rufe.join() === 'a,a,a,b,b' && l.meldungen.at(-1) === 'a am Kontingent, weiter mit b', 'Ausweichen: Kontingent bleibt → nächstes Modell (das Kontingent gilt je Modell)');
  l = await laufe({ a: ['zeit'] });
  check(l.ergebnis[0]?.modell === 'b' && l.rufe.join() === 'a,b,b' && /a antwortet nicht, weiter mit b/.test(l.meldungen[0]) && l.f.modell() === 'b', 'Ausweichen: Zeitablauf → ohne Wiederholung das nächste Modell; modell() nennt es');
}

// --- geminiAnfragen gegen einen Mock von generateContent
{
  const antworten = [];
  const anfragen = [];
  const server = createServer((req, res) => {
    let body = '';
    req.on('data', (d) => { body += d; });
    req.on('end', () => {
      anfragen.push({ url: req.url, key: req.headers['x-goog-api-key'], rumpf: JSON.parse(body) });
      const [status, antwort] = antworten.shift() || [200, {}];
      res.writeHead(status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(antwort));
    });
  });
  await new Promise((r) => { server.listen(0, '127.0.0.1', r); });
  const api = `http://127.0.0.1:${server.address().port}/models`;
  const rumpf = geminiRumpf({ fotos: ['abc'], text: 'Lidl', katalog });
  const gut = (text, extra = {}) => ({ candidates: [{ content: { parts: [{ text }] }, finishReason: 'STOP', ...extra }], usageMetadata: { promptTokenCount: 1200, candidatesTokenCount: 300, thoughtsTokenCount: 40 } });
  const lauf = async () => { try { return await geminiAnfragen(rumpf, { schluessel: 'AQ.test', api, timeout: 3000 }); } catch (e) { return e; } };

  antworten.push([200, gut('{"angebote":[{"laden":"Lidl","name":"Hähnchenbrustfilet","preis":7.49}]}')]);
  let a = await lauf();
  check(a.eingabe?.angebote?.[0]?.name === 'Hähnchenbrustfilet' && a.usage.ein === 1200 && a.usage.aus === 300 && a.usage.denken === 40 && a.grund === 'STOP' && anfragen[0].url === `/models/gemini-3.8-flash:generateContent` && anfragen[0].key === 'AQ.test' && anfragen[0].rumpf.generationConfig.thinkingConfig.thinkingLevel === 'LOW', 'generateContent: Antwort, Tokens, Modell im Pfad, Schlüssel im Kopf');
  antworten.push([200, gut('```json\n{"angebote":[]}\n```')]);
  a = await lauf();
  check(Array.isArray(a.eingabe?.angebote) && a.eingabe.angebote.length === 0, 'generateContent: ```json``` drumherum wird abgestreift');
  antworten.push([200, gut('{"angebote":[{"laden":"Lidl","na', { finishReason: 'MAX_TOKENS' })]);
  a = await lauf();
  check(a.art === 'zulang' && /300\+40 Tokens/.test(a.detail), `generateContent: MAX_TOKENS → zulang mit Lage (${a.detail})`);
  antworten.push([200, gut('{"angebote":[{"laden":')]);
  a = await lauf();
  check(a.art === 'antwort' && /JSON kaputt/.test(a.detail), 'generateContent: abgeschnittenes JSON → antwort/JSON kaputt');
  antworten.push([200, { candidates: [{ content: { parts: [] }, finishReason: 'SAFETY' }] }]);
  a = await lauf();
  check(a.art === 'sicherheit', 'generateContent: SAFETY → sicherheit');
  antworten.push([400, { error: { code: 400, message: 'thinking_level is not supported for this model', status: 'INVALID_ARGUMENT' } }]);
  antworten.push([200, gut('{"angebote":[]}')]);
  const vorher = anfragen.length;
  a = await lauf();
  check(a.eingabe && anfragen.length === vorher + 2 && anfragen[vorher].rumpf.generationConfig.thinkingConfig && !anfragen[vorher + 1].rumpf.generationConfig.thinkingConfig && anfragen[vorher + 1].rumpf.generationConfig.maxOutputTokens === 32000, 'generateContent: kennt das Modell die Denkstufe nicht → einmal ohne sie');
  antworten.push([429, { error: { code: 429, message: 'You exceeded your current quota, please check your plan and billing details.\n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests', status: 'RESOURCE_EXHAUSTED', details: [{ '@type': 'type.googleapis.com/google.rpc.QuotaFailure', violations: [{ quotaMetric: 'generativelanguage.googleapis.com/generate_content_free_tier_requests', quotaId: 'GenerateRequestsPerMinutePerProjectPerModel-FreeTier', quotaValue: '5' }] }, { '@type': 'type.googleapis.com/google.rpc.RetryInfo', retryDelay: '28s' }] } }]);
  a = await lauf();
  check(a.art === 'grenze' && a.wartezeit === 28000 && /GenerateRequestsPerMinutePerProjectPerModel-FreeTier=5 · warten 28s/.test(a.detail) && !/\n/.test(a.detail), `generateContent: 429 mit „billing“ im Text → grenze, Grenze und Wartezeit im Detail (${a.detail})`);
  antworten.push([400, { error: { code: 400, message: 'API key not valid. Please pass a valid API key.', status: 'INVALID_ARGUMENT' } }]);
  a = await lauf();
  check(a.art === 'schluessel', 'generateContent: ungültiger Schlüssel → schluessel');
  antworten.push([503, { error: { code: 503, message: 'The model is overloaded. Please try again later.', status: 'UNAVAILABLE' } }]);
  a = await lauf();
  check(a.art === 'ueberlastet', 'generateContent: 503 → ueberlastet');
  const langsam = createServer((req, res) => { setTimeout(() => { res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); }, 1500); });
  await new Promise((r) => { langsam.listen(0, '127.0.0.1', r); });
  const zeit = await (async () => { try { return await geminiAnfragen(rumpf, { schluessel: 'AQ.test', api: `http://127.0.0.1:${langsam.address().port}/models`, timeout: 300 }); } catch (e) { return e; } })();
  check(zeit.art === 'ueberlastet' && zeit.zeitablauf === true && /keine Antwort nach 0 s/.test(zeit.detail), 'generateContent: keine Antwort in der Zeit → ueberlastet mit Zeitablauf');
  langsam.close();
  server.close();
  const weg = await (async () => { try { return await geminiAnfragen(rumpf, { schluessel: 'AQ.test', api: 'http://127.0.0.1:9/models', timeout: 3000 }); } catch (e) { return e; } })();
  check(weg.art === 'netz', 'generateContent: nicht erreichbar → netz');
}

// --- Claude liest den Prospekt: Rumpf, Anfrage gegen einen Mock von /v1/messages (Strom), Wahl des Anbieters
{
  const r = claudeRumpf({ fotos: ['abc'], text: 'Lidl, Seiten 1–6', katalog });
  check(r.model === 'claude-opus-5-5' && r.output_config?.format?.type === 'json_schema' && r.output_config.format.schema.required.includes('angebote') && r.messages[0].content[0].source.data === 'abc' && /Seiten 1–6/.test(r.messages[0].content.at(-1).text) && /Keinen Fisch, kein Putenhack/.test(r.system), 'Claude-Rumpf: Fable, JSON nach dem Schema, Seitenbilder, Seitenbereich im Text');
  const { anfragen: mock, ruempfe } = (() => {
    const liste = [];
    return { anfragen: async (rumpf) => { liste.push(rumpf); return { eingabe: { angebote: [{ laden: 'Lidl', name: 'Skyr', preis: 0.99 }] }, usage: { ein: 1, aus: 2, cacheLesen: 2500, cacheSchreiben: 14000, berater: 1 } }; }, ruempfe: liste };
  })();
  const stapel6 = Array.from({ length: 6 }, (_, i) => ({ number: i + 10, b64: 'y' }));
  const meldungen = [];
  const roh = await lidlStapelLesen(stapel6, { von: '2026-11-02', bis: '2026-11-07', anfragen: mock, rumpfBauen: claudeRumpf, melde: (m) => meldungen.push(m) });
  check(roh.length === 1 && ruempfe.length === 1 && ruempfe[0].messages && ruempfe[0].messages[0].content.filter((c) => c.type === 'image').length === 6 && /Seiten 10–15/.test(ruempfe[0].messages[0].content.at(-1).text), 'Lidl-Stapel mit Claude: die Messages-Anfrage statt generateContent');
  check(/Seiten 10–15: 1 gelesen, 1\/2 Tokens \(Zwischenspeicher: 2500 gelesen, 14000 geschrieben\), Berater 1×/.test(meldungen[0] || ''), `Lidl-Protokoll: Zwischenspeicher und Berater je Stapel (${meldungen[0]})`);

  const anfragen = [];
  const antworten = [];
  const strom = (json, { stopp = 'end_turn', stueck = 200 } = {}) => {
    const ev = (o) => `event: ${o.type}\ndata: ${JSON.stringify(o)}\n\n`;
    let s = ev({ type: 'message_start', message: { usage: { input_tokens: 9000, output_tokens: 1 } } });
    s += ev({ type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } });
    for (let i = 0; i < json.length; i += stueck) s += ev({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: json.slice(i, i + stueck) } });
    s += ev({ type: 'content_block_stop', index: 0 });
    s += ev({ type: 'message_delta', delta: { stop_reason: stopp }, usage: { output_tokens: 2500 } });
    s += ev({ type: 'message_stop' });
    return s;
  };
  const server = createServer((req, res) => {
    let body = '';
    req.on('data', (d) => { body += d; });
    req.on('end', () => {
      anfragen.push({ url: req.url, key: req.headers['x-api-key'], version: req.headers['anthropic-version'], rumpf: JSON.parse(body) });
      const [status, antwort, kopf = { 'content-type': 'text/event-stream' }] = antworten.shift() || [200, ''];
      res.writeHead(status, kopf);
      res.end(antwort);
    });
  });
  await new Promise((r) => { server.listen(0, '127.0.0.1', r); });
  const api = `http://127.0.0.1:${server.address().port}/v1/messages`;
  const lauf = async (opt = {}) => { try { return await claudeAnfragen(r, { schluessel: 'sk-ant-test', api, timeout: 3000, ...opt }); } catch (e) { return e; } };
  antworten.push([200, strom(JSON.stringify({ angebote: [{ laden: 'Lidl', name: 'Hähnchenbrustfilet', preis: 7.49, menge: 1, einheit: 'kg' }] }))]);
  let a = await lauf();
  check(a.eingabe?.angebote?.[0]?.name === 'Hähnchenbrustfilet' && a.usage.ein === 9000 && a.usage.aus === 2500 && a.usage.denken === 0 && a.grund === 'json' && typeof a.dauer === 'number', `Messages-API: Antwort aus dem JSON-Strom, Tokens (${JSON.stringify(a.usage)})`);
  check(anfragen[0].key === 'sk-ant-test' && anfragen[0].version && anfragen[0].rumpf.model === 'claude-opus-5-5' && anfragen[0].rumpf.stream === true && anfragen[0].rumpf.output_config.format.type === 'json_schema' && !anfragen[0].rumpf.tool_choice, 'Messages-API: Schlüssel und Version im Kopf, Opus, gestreamt, JSON-Schema statt Werkzeug');
  antworten.push([200, strom('{"angebote":[]}')]);
  a = await lauf({ modell: 'claude-sonnet-5-5' });
  check(anfragen[1].rumpf.model === 'claude-sonnet-5-5' && Array.isArray(a.eingabe?.angebote), 'Messages-API: mitAusweichen gibt das Modell vor');
  // Mit Rat des Beraters und Zwischenspeicher: beides kommt im Verbrauch an (fürs Protokoll des Laufs)
  antworten.push([200, strom('{"angebote":[]}').replace('"usage":{"output_tokens":2500}', `"usage":${JSON.stringify({ input_tokens: 400, cache_read_input_tokens: 9000, cache_creation_input_tokens: 9500, output_tokens: 2600, iterations: [{ type: 'message', input_tokens: 9000 }, { type: 'advisor_message', model: 'claude-fable-5-2', input_tokens: 9100, output_tokens: 700 }, { type: 'message', input_tokens: 400 }] })}`)]);
  a = await lauf();
  check(a.usage.ein === 400 && a.usage.aus === 2600 && a.usage.cacheLesen === 9000 && a.usage.cacheSchreiben === 9500 && a.usage.berater === 1 && anfragen.at(-1).rumpf.cache_control?.type === 'ephemeral',
    `Messages-API: Zwischenspeicher und Berater im Verbrauch (${JSON.stringify(a.usage)})`);
  antworten.push([200, strom('{"angebote":[{"laden":"Lidl","na', { stopp: 'max_tokens' })]);
  a = await lauf();
  check(a.art === 'zulang', 'Messages-API: max_tokens → zulang (der Stapel wird halbiert)');
  antworten.push([529, JSON.stringify({ type: 'error', error: { type: 'overloaded_error', message: 'Overloaded' } }), { 'content-type': 'application/json' }]);
  a = await lauf();
  check(a.art === 'ueberlastet' && !a.zeitablauf, 'Messages-API: 529 → ueberlastet');
  antworten.push([429, JSON.stringify({ type: 'error', error: { type: 'rate_limit_error', message: 'This request would exceed the rate limit' } }), { 'content-type': 'application/json' }]);
  a = await lauf();
  check(a.art === 'grenze', 'Messages-API: 429 → grenze (warten, dann nochmal)');
  antworten.push([400, JSON.stringify({ type: 'error', error: { type: 'invalid_request_error', message: 'Your credit balance is too low to access the Anthropic API.' } }), { 'content-type': 'application/json' }]);
  a = await lauf();
  check(a.art === 'guthaben', 'Messages-API: kein Guthaben → guthaben (der Lauf hört auf)');
  antworten.push([401, JSON.stringify({ type: 'error', error: { type: 'authentication_error', message: 'invalid x-api-key' } }), { 'content-type': 'application/json' }]);
  a = await lauf();
  check(a.art === 'schluessel', 'Messages-API: 401 → schluessel');
  antworten.push([404, JSON.stringify({ type: 'error', error: { type: 'not_found_error', message: 'model: claude-quatsch' } }), { 'content-type': 'application/json' }]);
  a = await lauf();
  check(a.art === 'modell', 'Messages-API: unbekanntes Modell → modell (fällt aus der Kette)');
  const langsam = createServer((req, res) => { setTimeout(() => { res.writeHead(200, { 'content-type': 'text/event-stream' }); res.end(strom('{"angebote":[]}')); }, 1500); });
  await new Promise((r2) => { langsam.listen(0, '127.0.0.1', r2); });
  const zeit = await lauf({ api: `http://127.0.0.1:${langsam.address().port}/v1/messages`, timeout: 300 });
  check(zeit.art === 'ueberlastet' && zeit.zeitablauf === true && /keine Antwort nach 0 s/.test(zeit.detail), 'Messages-API: keine Antwort in der Zeit → ueberlastet mit Zeitablauf');
  langsam.close();
  server.close();
  const weg = await lauf({ api: 'http://127.0.0.1:9/v1/messages' });
  check(weg.art === 'netz', 'Messages-API: nicht erreichbar → netz');

  // Wahl des Anbieters: Claude vor Gemini, Gemini-Modell vom letzten Lauf zuerst, bei Claude bleibt Opus vorn
  const kc = lidlKi({ anthropic: 'sk-ant-x', gemini: 'AQ.y', zuletzt: 'claude-sonnet-5-5' });
  const kg = lidlKi({ anthropic: '', gemini: 'AQ.y', zuletzt: 'gemini-3.6-flash' });
  const kgc = lidlKi({ anthropic: '', gemini: 'AQ.y', zuletzt: 'claude-sonnet-5-5' });
  check(kc.anbieter === 'anthropic' && kc.modelle[0] === 'claude-opus-5-5' && kc.modelle.includes('claude-sonnet-5-5') && kc.nebeneinander === 3 && kc.anfragen === claudeAnfragen && kc.rumpfBauen === claudeRumpf, `Lidl-KI: mit beiden Schlüsseln Claude, Fable zuerst, drei nebeneinander (${kc.modelle.join(' → ')})`);
  check(kg.anbieter === 'gemini' && kg.modelle[0] === 'gemini-3.6-flash' && kg.modelle[1] === 'gemini-3.8-flash' && kg.nebeneinander === 1 && kg.anfragen === geminiAnfragen && kgc.modelle[0] === 'gemini-3.8-flash' && lidlKi({ anthropic: '', gemini: '' }) === null, 'Lidl-KI: nur Gemini → das Modell vom letzten Lauf zuerst, ein Claude-Modell von früher zählt nicht; ohne Schlüssel keine');

  // Schon gelesen: derselbe Prospekt gilt die ganze Woche
  const passende = [{ id: 'aktionsprospekt-a', von: '2026-11-02', bis: '2026-11-07' }, { id: 'aktionsprospekt-b', von: '2026-11-09', bis: '2026-11-14' }];
  const alt = {
    quellen: [{ laden: 'Lidl', prospekte: [{ id: 'aktionsprospekt-a', von: '2026-11-02', bis: '2026-11-07', seiten: 40, gelesen: 40, komplett: true }, { id: 'aktionsprospekt-b', von: '2026-11-09', bis: '2026-11-14', seiten: 40, gelesen: 34, komplett: false }] }],
    angebote: [{ laden: 'Lidl', name: 'Skyr', preis: 0.99, von: '2026-11-02', bis: '2026-11-07' }, { laden: 'Lidl', name: 'Hack', preis: 4.99, von: '2026-11-09', bis: '2026-11-14' }, { laden: 'Aldi', name: 'Skyr', preis: 0.89, von: '2026-11-02' }],
  };
  const schon = lidlSchonGelesen(alt, passende);
  check(Object.keys(schon).join() === 'aktionsprospekt-a' && schon['aktionsprospekt-a'].angebote.length === 1 && schon['aktionsprospekt-a'].angebote[0].name === 'Skyr' && schon['aktionsprospekt-a'].eintrag.komplett === true, 'Schon gelesen: nur der ganz gelesene Prospekt mit seinen Lidl-Angeboten, der halbe nicht, Aldi nicht');
  check(Object.keys(lidlSchonGelesen({ ...alt, angebote: [] }, passende)).length === 0 && Object.keys(lidlSchonGelesen(null, passende)).length === 0 && Object.keys(lidlSchonGelesen(alt, [{ id: 'aktionsprospekt-c', von: '2026-11-16', bis: '2026-11-21' }])).length === 0, 'Schon gelesen: ohne alte Angebote, ohne alte Datei oder bei einem neuen Prospekt nichts');
  // Lidl lädt denselben Prospekt mit neuer Kennung hoch: nicht noch einmal lesen (und bezahlen)
  const altK = { quellen: [{ laden: 'Lidl', prospekte: [{ id: 'aktionsprospekt-14-12-2026-19-12-2026-96b48e', von: '2026-12-14', bis: '2026-12-19', seiten: 32, gelesen: 32, komplett: true }] }], angebote: [{ laden: 'Lidl', name: 'Skyr', preis: 0.99, von: '2026-12-14', bis: '2026-12-19' }] };
  const neuK = { id: 'aktionsprospekt-14-12-2026-19-12-2026-c6980b', von: '2026-12-14', bis: '2026-12-19' };
  const schonK = lidlSchonGelesen(altK, [neuK]);
  check(schonK[neuK.id]?.angebote.length === 1, 'Schon gelesen: derselbe Prospekt mit neuer Kennung wird übernommen');
  check(Object.keys(lidlSchonGelesen(altK, [{ ...neuK, bis: '2026-12-20' }])).length === 0
    && Object.keys(lidlSchonGelesen(altK, [{ id: 'aktionsprospekt-21-12-2026-24-12-2026-c6980b', von: '2026-12-21', bis: '2026-12-24' }])).length === 0
    && Object.keys(lidlSchonGelesen({ ...altK, quellen: [{ laden: 'Lidl', prospekte: [{ ...altK.quellen[0].prospekte[0], komplett: false }] }] }, [neuK])).length === 0,
  'Schon gelesen: anderer Zeitraum, andere Woche oder halb gelesen – neu lesen');
}

// --- Diese und nächste Woche (Mo–Sa); sonntags gilt schon die neue Woche als „diese“
const DO = new Date(2026, 9, 29, 19, 0); // Donnerstag, 29.10.2026
const SO = new Date(2026, 10, 1, 11, 0); // Sonntag, 1.11.
const wD = woche('diese', DO);
const wN = woche('naechste', DO);
check(wD.von === '2026-10-29' && wD.bis === '2026-10-31' && wD.kw === 44 && wN.von === '2026-11-02' && wN.bis === '2026-11-07' && wN.kw === 45, `Donnerstag: diese Woche 29.–31.10. (KW 44), nächste 2.–7.11. (KW 45) – ${JSON.stringify([wD, wN])}`);
const wSo = woche('diese', SO);
check(wSo.von === '2026-11-02' && wSo.kw === 45 && woche('naechste', SO).kw === 46, 'Sonntag: „diese Woche“ ist schon die ab Montag');
check(kwVon(new Date(2026, 11, 31)) === 53 && kwVon(new Date(2027, 0, 4)) === 1, 'Kalenderwochen über den Jahreswechsel (2026 hat 53)');
const altA = { von: '2026-10-26', bis: '2026-10-31' };
const ueber = { von: '2026-10-29', bis: '2026-11-04' };
const neuA = { von: '2026-11-02', bis: '2026-11-07' };
const ohne = { bis: '' };
check(giltIn(altA, wD) && !giltIn(altA, wN) && giltIn(ueber, wD) && giltIn(ueber, wN) && !giltIn(neuA, wD) && giltIn(neuA, wN) && giltIn(ohne, wD) && giltIn(ohne, wN), 'Do.–Mi.-Angebote stehen in beiden Wochen, die neuen nur in der nächsten');
check(inWoche([altA, ueber, neuA], wN).length === 2, 'inWoche filtert');
check(abText({ von: '2026-11-05' }, wN) === 'ab Do.' && abText(neuA, wN) === '' && abText(altA, wD) === '', '„ab Do.“, wenn ein Angebot erst später beginnt');
check(angebotBereinigen({ laden: 'Aldi', name: 'X', preis: 1, von: '2026-11-02', bis: '2026-11-07' }).von === '2026-11-02' && !('von' in angebotBereinigen({ laden: 'Aldi', name: 'X', preis: 1, von: 'Montag' })), 'der Beginn bleibt erhalten, wenn er ein Datum ist');
check(angeboteBereinigen([{ laden: 'Aldi', name: 'Milch', preis: 0.99, von: '2026-10-26' }, { laden: 'Aldi', name: 'Milch', preis: 0.99, von: '2026-11-02' }, { laden: 'Aldi', name: 'Milch', preis: 0.99, von: '2026-11-02' }]).length === 2, 'dasselbe Angebot diese und nächste Woche bleibt zweimal, doppelt in einer Woche einmal');
check(stabileId('Aldi', 'Milch', 0.99, '2026-11-02') !== stabileId('Aldi', 'Milch', 0.99, '2026-10-26') && stabileId('Aldi', 'Milch', 0.99) === stabileId('Aldi', 'Milch', 0.99, ''), 'die id unterscheidet die Wochen');

// --- Nur ein Laden: das Rezept mit den meisten Zutaten dort im Angebot
const DATEN = JSON.parse(readFileSync(path.join(ROOT, 'daten', 'rezepte.json'), 'utf8'));
const dz = { preise: DATEN.preise, naehrwerte: DATEN.naehrwerte };
const nurAngebote = [
  { laden: 'Aldi', name: 'Hähnchenbrust', preis: 5.19, menge: 600, einheit: 'g', k: 'haehnchenbrust' },
  { laden: 'Aldi', name: 'Paprika', preis: 0.99, menge: 500, einheit: 'g', k: 'paprika' },
  { laden: 'Aldi', name: 'Zwiebeln', preis: 0.59, menge: 1, einheit: 'kg', k: 'zwiebeln' },
  { laden: 'Penny', name: 'Rindergulasch', preis: 6.99, menge: 600, einheit: 'g', k: 'rindergulasch' },
  { laden: 'Penny', name: 'Gyoza', preis: 2.49, menge: 400, einheit: 'g', k: '' },
];
const je = besteJeLaden(DATEN.rezepte, nurAngebote, dz);
check(je.length === 2 && je[0].laden === 'Aldi' && je[0].treffer.length === 3 && je[1].laden === 'Penny' && je[1].r.id === 'gulasch', `je Laden das beste Rezept, der Laden mit den meisten Treffern zuerst (${je.map((x) => `${x.laden}: ${x.r.id} ${x.treffer.length}`).join(', ')})`);
const aldiTop = topRezepte(DATEN.rezepte, nurAngebote.filter((a) => a.laden === 'Aldi'), dz, 50);
check(aldiTop.every((x, i) => !i || aldiTop[i - 1].treffer.length >= x.treffer.length) && aldiTop[0].r.id === je[0].r.id, 'das beste ist das mit den meisten Zutaten im Angebot');

ende();
