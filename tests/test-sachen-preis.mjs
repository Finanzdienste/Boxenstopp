/*
 * Der Preis einer Sache (v118 / Sachen v28 – Tobi, 21.12.2026: „Lass noch den
 * Preis automatisch einfügen“): ein eigenes Feld preis, das die App beim
 * Nachschlagen von selbst füllt.
 *
 * Ohne Browser: den Betrag lesen (nur Euro), den Text „4,95 € bei dm (Dez.
 * 2026)“, Open Prices (nur Deutschland, der neueste, kein Angebotspreis,
 * höchstens zwei Jahre alt), die Anfrage an Claude nur nach dem Preis (nie die
 * Notiz, Rossmann nicht lesen), was zählt (nur mit belegter Seite), Claudes
 * großer Treffer bringt den Preis ins Feld statt in die Notiz, das Feld in
 * inventar.js, der Nachtrag für ältere Fassungen (sachen.js), Tobis Aktivität
 * und Dashboard.
 *
 * Im Browser (Sachen-App, erfundene Sachen, Open Prices, Datenbank und Claude
 * nachgebaut): „Im Netz nachschlagen“ füllt den Preis von selbst, „Suchen“ am
 * Feld von Hand (auch mit Claude ohne Strichcode), das Blatt zeigt ihn, eine
 * Liste kann ihn ausblenden (dann sucht die App nicht), ohne Netz sagt sie es.
 */
import { pruefer, starteBrowser, handy, bis, githubAttrappe, SACHEN_URL, SCHLUESSEL, PREISE_HOST } from './hilfe.mjs';
import { inventarBereinigen, opDing, dingLeer, dingBereinigen, ausBereinigen, FELDER_AUS, MAX_PREIS } from '../js/inventar.js';
import {
  preisBetrag, preisText, preisAusPreisen, preisNachschlagen, preiseAdresse, rumpfPreis, preisSuche, preisSuchbar, preisBereinigen,
  gesuchtBereinigen, KENNUNG, SUCHE_PREIS, LESEN_PREIS,
} from '../js/inventar-netz.js';
import { ANBIETER } from '../js/ki.js';
import { sachenBereinigen, sachenAnwenden, sachenNachtrag } from '../js/sachen.js';
import { einzelheiten } from '../js/einzelheiten.js';
import { inhaltVon } from '../js/dashboard.js';

const { check, ende } = pruefer();
const zeit = (n) => new Date(Date.UTC(2026, 11, 20, 8, n)).toISOString();
const HEUTE = new Date('2026-12-21T10:00:00Z');

/* ------------------------------------------------------------ Ohne Browser */

// Der Betrag: nur Euro, als „4,95 €“
const betraege = [['4,95 €', '4,95 €'], ['€ 4.95', '4,95 €'], ['ab 29,99 EUR', '29,99 €'], ['1.299,00 €', '1.299,00 €'], ['1,299.00 €', '1.299,00 €'], ['19,9 €', '19,90 €'], ['24,90 Euro', '24,90 €'], [4.95, '4,95 €']];
check(betraege.every(([v, w]) => preisBetrag(v) === w), `Der Betrag wird „x,yy €“ (${betraege.map(([v]) => preisBetrag(v)).join(' | ')})`);
check(['$29.99', '12 CHF', '£ 5', '29.99', '3,5 kg', 'kostenlos', '0,00 €', '25.000,00 €', '', null].every((v) => preisBetrag(v) === ''), 'Kein Preis: andere Währung, ohne „€“, kein Betrag, 0 oder über 20.000 €');
check(preisText('4,95 €', 'dm', HEUTE) === '4,95 € bei dm (Dez. 2026)' && preisText('4,95 €', '', HEUTE) === '4,95 € (Dez. 2026)' && preisText('1.299,00 €', 'x'.repeat(80), HEUTE).length <= MAX_PREIS, 'Der Text: Betrag, wo und der Monat – passt ins Feld');

// Open Prices: der neueste Preis aus Deutschland
const P = (price, ort, date, mehr = {}) => ({ type: 'PRODUCT', price, currency: 'EUR', date, price_is_discounted: false, price_without_discount: null, location: ort, ...mehr });
const DM = { type: 'OSM', osm_brand: 'dm', osm_name: 'dm-drogerie markt', osm_address_country: 'Deutschland', osm_address_country_code: 'DE' };
const MUELLER = { type: 'OSM', osm_brand: 'Müller', osm_address_country: 'Deutschland', osm_address_country_code: 'DE' };
const PARIS = { type: 'OSM', osm_brand: 'Monoprix', osm_address_country: 'France', osm_address_country_code: 'FR' };
const preise = { items: [
  P(3.2, PARIS, '2026-12-19'), // Frankreich – zählt nicht
  P(2.99, DM, '2026-12-18', { price_is_discounted: true }), // im Angebot, ohne normalen Preis – zählt nicht
  P(4.5, DM, '2026-12-17', { type: 'CATEGORY' }), // ein Preis je Kilo für eine Sorte, kein Produkt
  P(7.0, DM, '2026-12-16', { currency: 'CHF' }),
  P(3.99, MUELLER, '2026-12-12', { price_is_discounted: true, price_without_discount: 5.49 }), // im Angebot: der normale Preis
  P(4.95, DM, '2026-12-03'),
  P(1.0, DM, '2023-05-01'), // zu alt
] };
check(preisAusPreisen(preise, { heute: HEUTE }) === '5,49 € bei Müller (Dez. 2026)', `Open Prices: der neueste aus Deutschland, im Angebot der normale Preis (${preisAusPreisen(preise, { heute: HEUTE })})`);
check(preisAusPreisen({ items: [P(1.0, DM, '2023-05-01'), P(3.2, PARIS, '2026-12-19')] }, { heute: HEUTE }) === '' && preisAusPreisen(null) === '' && preisAusPreisen({ items: 'x' }) === '', 'Nur zu alte oder aus Frankreich: keiner');
const online = { type: 'ONLINE', website_url: 'https://www.beispiel-drogerie.de/' };
check(preisAusPreisen({ items: [P(12.99, online, null, { created: '2026-12-01T09:00:00Z', currency: null })] }, { heute: HEUTE }) === '12,99 € bei beispiel-drogerie.de (Dez. 2026)', 'Ein Shop mit .de zählt auch – ohne Datum zählt, wann es eingetragen wurde');
{
  const rufe = [];
  const holen = async (url, opt) => { rufe.push({ url, opt }); return new Response(JSON.stringify(preise), { status: 200, headers: { 'content-type': 'application/json' } }); };
  const p = await preisNachschlagen(' 4000000000099 ', { holen });
  check(/^\d,\d\d € bei Müller \(\S+ \d{4}\)$/.test(p) && rufe.length === 1 && rufe[0].url === preiseAdresse('4000000000099') && rufe[0].url.startsWith('https://prices.openfoodfacts.org/api/v1/prices?product_code=4000000000099&') && rufe[0].opt.headers['X-User-Agent'] === KENNUNG, `preisNachschlagen: eine Frage an Open Prices, die App nennt sich (${p})`);
  rufe.length = 0;
  check(await preisNachschlagen('abc', { holen }) === '' && rufe.length === 0, 'Ohne richtige Nummer: gar nicht gefragt');
  let fehler = null;
  try { await preisNachschlagen('4000000000099', { holen: async () => new Response('x', { status: 503 }) }); } catch (e) { fehler = e; }
  check(/503/.test(fehler?.message || ''), 'Antwortet sie nicht richtig: ein Fehler (die App sagt dann „nur mit Netz“)');
}

// Die Websuche nur nach dem Preis
const was = { code: '4000000000099', name: 'Feuchtigkeitscreme', marke: 'Pflegewerk', farbe: '', notiz: 'GEHEIM: verträgt keine Duftstoffe' };
const rp = rumpfPreis(was);
const anfrage = JSON.stringify(rp.messages);
check(rp.model === ANBIETER.anthropic.modell && rp.tools.length === 2 && rp.tools[0] === SUCHE_PREIS && SUCHE_PREIS.type === 'web_search_20250305' && SUCHE_PREIS.max_uses === 3 && SUCHE_PREIS.user_location.country === 'DE' && rp.tools[1] === LESEN_PREIS && LESEN_PREIS.max_uses === 2 && LESEN_PREIS.blocked_domains.join() === 'rossmann.de', 'Die Preissuche: höchstens drei Suchen und zwei Seiten, Rossmann wird nicht gelesen');
check(anfrage.includes('Marke: Pflegewerk') && anfrage.includes('Name: Feuchtigkeitscreme') && anfrage.includes('Nummer unter dem Strichcode: 4000000000099') && !anfrage.includes('GEHEIM') && !anfrage.includes('Farbe'), 'An Claude: Marke, Name und Nummer – nie die Notiz');
check(/Nichts raten/.test(rp.system) && /gefunden false/.test(rp.system) && /normalen Preis/.test(rp.system) && /in Euro/.test(rp.system), 'Der Auftrag: nur der normale Preis in Euro, nichts raten');
check(preisSuche(was).q === 'Pflegewerk Feuchtigkeitscreme Preis' && preisSuche({ code: '4000000000099' }).q === '4000000000099', 'Ohne Claude (Tavily): Marke und Name mit „Preis“, sonst die Nummer');
check(preisSuchbar({ name: 'Creme' }) && preisSuchbar({ code: '4000000000099' }) && !preisSuchbar({ farbe: 'rot' }) && !preisSuchbar({}), 'Suchbar mit Name, Marke oder Nummer – nur mit Farbe nicht');
const SHOP = 'https://www.beispiel-drogerie.de/p/creme-50ml';
check(preisBereinigen({ gefunden: true, preis: '12,99 €', url: SHOP, seite: 'beispiel-drogerie.de' }, { quellen: [{ url: `${SHOP}?x=1` }], heute: HEUTE }) === '12,99 € bei beispiel-drogerie.de (Dez. 2026)', 'Ein Preis mit belegter Seite zählt');
check(preisBereinigen({ gefunden: true, preis: '12,99 €', url: 'https://beispiel-drogerie.de/p/anders' }, { quellen: [{ url: SHOP }], heute: HEUTE }) === '12,99 € bei beispiel-drogerie.de (Dez. 2026)', 'Eine andere Seite derselben Website zählt (ohne seite: die Website)');
check(preisBereinigen({ gefunden: true, preis: '12,99 €', url: 'https://ausgedacht.example/p' }, { quellen: [{ url: SHOP }] }) === '' && preisBereinigen({ gefunden: true, preis: '$12.99', url: SHOP }, { quellen: [{ url: SHOP }] }) === '' && preisBereinigen({ gefunden: false, preis: '12,99 €', url: SHOP }, { quellen: [{ url: SHOP }] }) === '' && preisBereinigen(null) === '', 'Nicht: eine Seite aus keiner Suche, eine andere Währung, gefunden false');
// Claudes großer Treffer (rumpfNachschlagen) bringt den Preis ins Feld, nicht mehr in die Notiz
const g = gesuchtBereinigen({ gefunden: true, name: 'Creme', marke: 'Pflegewerk', details: ['Inhalt: 50 ml'], preis: '12,99 €', beschreibung: 'Leicht.', url: SHOP, seite: 'beispiel-drogerie.de' }, { quellen: [{ url: SHOP }], heute: HEUTE });
check(g.preis === '12,99 € bei beispiel-drogerie.de (Dez. 2026)' && g.notiz === 'Inhalt: 50 ml\nLeicht.', 'Claudes Treffer: der Preis im Feld, in der Notiz nur Angaben und Beschreibung');
check(gesuchtBereinigen({ gefunden: true, name: 'Creme', preis: 'auf Anfrage', url: SHOP }, { quellen: [{ url: SHOP }] }).preis === '', 'Ohne Euro-Betrag: kein Preis');

// Das Feld in inventar.js
const d0 = { id: 'sd-crem0001', liste: null, name: 'Creme', preis: ` 12,99 € bei dm\n(Dez. 2026)${'x'.repeat(80)}` };
const d = dingBereinigen(d0);
check(d.preis.length === MAX_PREIS && !/\n/.test(d.preis) && d.preis.startsWith(' 12,99 € bei dm (Dez. 2026)') && dingBereinigen({ id: 'sd-crem0002' }).preis === '' && dingBereinigen({ id: 'sd-crem0003', preis: 5 }).preis === '', 'Bereinigen: eine Zeile, höchstens 60 Zeichen, sonst leer');
check(opDing({ ...d, preis: '4,95 € bei dm (Dez. 2026)' }, 'Amy').d.preis === '4,95 € bei dm (Dez. 2026)' && !dingLeer({ preis: '4,95 €' }) && dingLeer({ preis: '  ' }), 'Ändern: der Preis geht mit – eine Sache mit nur einem Preis ist nicht leer');
check(FELDER_AUS.some(([k, n]) => k === 'preis' && n === 'Preis') && ausBereinigen(['preis', 'quatsch']).join() === 'preis', 'Eine Liste kann den Preis ausblenden');

// Eine ältere Fassung (vor v118 / Sachen v28) kennt den Preis nicht: schreibt sie sachen.json, fehlt er –
// das nächste Gerät mit der neuen Fassung holt ihn aus dem Stand zurück, den es kannte
const D = (id, mehr = {}) => ({ id, liste: null, name: 'Creme', marke: '', farbe: '', notiz: '', tags: [], laeden: [], passt: [], verbrauch: 0, code: '', foto: null, reihe: 1, at: zeit(1), geaendert: zeit(1), by: 'Amy', ...mehr });
const bekannt = sachenBereinigen({ version: 1, rev: 4, weg: {}, inventar: { listen: {}, dinge: { 'sd-crem0001': D('sd-crem0001', { preis: '12,99 € bei dm (Dez. 2026)' }), 'sd-crem0002': D('sd-crem0002') } } });
const ohnePreis = (x) => Object.fromEntries(Object.entries(x).filter(([k]) => k !== 'preis'));
const rohAlt = { version: 1, rev: 5, weg: {}, inventar: { listen: {}, dinge: Object.fromEntries(Object.entries(bekannt.inventar.dinge).map(([id, x]) => [id, { ...ohnePreis(x), ...(id === 'sd-crem0001' ? { name: 'Creme neu', geaendert: zeit(9) } : {}) }])) } };
const standAlt = sachenBereinigen(rohAlt);
const ops = sachenNachtrag(rohAlt, standAlt, bekannt);
const nach = sachenAnwenden(standAlt, ops);
check(standAlt.inventar.dinge['sd-crem0001'].preis === '' && ops.length === 1 && nach.inventar.dinge['sd-crem0001'].preis === '12,99 € bei dm (Dez. 2026)' && nach.inventar.dinge['sd-crem0001'].name === 'Creme neu' && nach.inventar.dinge['sd-crem0001'].geaendert === zeit(9), 'Nachtrag: der Preis kommt zurück, die Änderung der alten Fassung bleibt');
// Kannte dieses Handy den Preis selbst noch nicht (sein Stand ist von vorher), kommt nichts – auch kein leeres Überschreiben
const bekanntAlt = { inventar: { listen: {}, dinge: { 'sd-crem0001': ohnePreis(D('sd-crem0001')) } } };
check(sachenNachtrag(rohAlt, standAlt, bekanntAlt).length === 0 && sachenNachtrag(rohAlt, standAlt, { inventar: { dinge: { 'sd-crem0001': 'kaputt' } } }).length === 0, 'Kein Nachtrag aus einem Stand, der den Preis selbst nicht kannte');
const rohNeu = JSON.parse(JSON.stringify(sachenAnwenden(bekannt, opDing({ ...bekannt.inventar.dinge['sd-crem0001'], preis: '' }, 'Amy', zeit(20)))));
check(sachenNachtrag(rohNeu, sachenBereinigen(rohNeu), bekannt).length === 0, 'Löscht die neue Fassung den Preis, bleibt er gelöscht');

// Tobis Aktivität und Dashboard
const invV = inventarBereinigen({ listen: { 'sl-pfle0001': { id: 'sl-pfle0001', name: 'Pflege', bild: 'lotion-bottle', at: zeit(0) } }, dinge: { 'sd-crem0001': D('sd-crem0001', { liste: 'sl-pfle0001' }) } });
const invN = inventarBereinigen({ listen: { 'sl-pfle0001': { ...invV.listen['sl-pfle0001'], aus: ['preis'] } }, dinge: { 'sd-crem0001': { ...invV.dinge['sd-crem0001'], preis: '12,99 € bei dm (Dez. 2026)' } } });
const ez = einzelheiten({ inventar: invV }, { inventar: invN }).filter((e) => e.b === 'Sachen').map((e) => `${e.a}: ${e.x.join(' | ')}`);
check(ez.includes('Geändert: Creme: Preis') && ez.includes('Ausgeblendet: Pflege: Preis'), `Aktivität: Preis geändert, Preis ausgeblendet (${ez.join(' / ')})`);
check(!einzelheiten({ inventar: { listen: {}, dinge: { x: ohnePreis(D('x')) } } }, { inventar: { listen: {}, dinge: { x: D('x', { preis: '' }) } } }).some((e) => e.b === 'Sachen'), 'Eine Sache aus einer älteren Fassung (ohne Preis) gilt nicht als geändert');
check(inhaltVon({ inventar: invN }).sachen.listen[0].dinge[0].preis === '12,99 € bei dm (Dez. 2026)', 'Dashboard: die Sache hat ihren Preis');

/* ------------------------------------------------------------ Im Browser */

const browser = await starteBrowser();
const alleFehler = [];
const stand = (a) => JSON.parse(a.zustand.dateien['sachen.json'] || 'null');
const sache = (a, id) => stand(a)?.inventar?.dinge?.[id];

// Open Prices nachgebaut: je Nummer die Preise; anfragen merkt sich jede Frage
const op = { anfragen: [], preise: {}, warten: 0 };
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'X-User-Agent', 'access-control-allow-methods': 'GET, OPTIONS' };
const preiseRoute = async (r) => {
  const req = r.request();
  if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
  const code = new URL(req.url()).searchParams.get('product_code');
  op.anfragen.push({ code, kopf: req.headers()['x-user-agent'] || '' });
  if (op.warten) await new Promise((f) => { setTimeout(f, op.warten); });
  const heute = new Date().toISOString().slice(0, 10);
  const items = (op.preise[code] || []).map(([price, brand]) => P(price, { ...DM, osm_brand: brand }, heute));
  return r.fulfill({ status: 200, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify({ items, total: items.length }) });
};
// Open Beauty Facts nachgebaut: kennt die Creme
const dbRoute = async (r) => {
  const req = r.request();
  if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
  const code = new URL(req.url()).pathname.split('/').pop();
  const json = (status, body) => r.fulfill({ status, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (code !== '4000000000099' && code !== '4000000000105') return json(404, { code, status: 'failure', errors: [{ message: { id: 'product_not_found' } }] });
  return json(200, { code, status: 'success', product: { code, product_name: code.endsWith('99') ? 'Feuchtigkeitscreme' : 'Tagescreme', brands: 'Pflegewerk', product_type: 'beauty' } });
};
// Claude mit der Websuche (ohne Strom): antwortet mit claude.antwort
const claude = { anfragen: [], antwort: null };
const claudeRoute = async (r) => {
  const req = r.request();
  const k = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST, OPTIONS' };
  if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: k });
  claude.anfragen.push(JSON.parse(req.postData() || '{}'));
  return r.fulfill({ status: 200, headers: { ...k, 'content-type': 'application/json' }, body: JSON.stringify(claude.antwort) });
};
const claudeFindet = (json, url) => ({
  id: 'msg_1', type: 'message', role: 'assistant', model: ANBIETER.anthropic.modell, stop_reason: 'end_turn',
  usage: { input_tokens: 1500, output_tokens: 40, server_tool_use: { web_search_requests: 1 } },
  content: [
    { type: 'server_tool_use', id: 'srvtoolu_1', name: 'web_search', input: { query: 'Preis' } },
    { type: 'web_search_tool_result', tool_use_id: 'srvtoolu_1', content: [{ type: 'web_search_result', url, title: 'Treffer', encrypted_content: 'e' }] },
    { type: 'text', text: JSON.stringify(json) },
  ],
});

async function geraet(a, { ki = '' } = {}) {
  const h = await handy(browser, { attrappe: a, adresse: SACHEN_URL, takt: 400, datenbank: { route: dbRoute }, preise: { route: preiseRoute } });
  await h.ctx.route('https://api.anthropic.com/**', claudeRoute);
  await h.ctx.route('https://generativelanguage.googleapis.com/**', (r) => r.abort('blockedbyclient'));
  await h.page.evaluate(([z, k]) => {
    localStorage.setItem('boxenstopp.zugang.v1', JSON.stringify(z));
    if (k) localStorage.setItem('boxenstopp.ki.v1', JSON.stringify({ schluessel: k, stand: new Date().toISOString() }));
  }, [{ token: SCHLUESSEL, name: 'Amy' }, ki]);
  await h.page.reload();
  await h.page.waitForSelector('#inv');
  alleFehler.push(h.fehler);
  return h;
}
const L = (id, name) => ({ id, name, bild: 'lotion-bottle', eltern: null, aus: [], reihe: 1, at: zeit(0), geaendert: zeit(0), by: 'Amy' });
const a = githubAttrappe();
a.zustand.dateien['sachen.json'] = JSON.stringify({ version: 1, rev: 3, weg: {}, inventar: {
  listen: { 'sl-pfle0001': L('sl-pfle0001', 'Pflege'), 'sl-tee00001': { ...L('sl-tee00001', 'Tee'), reihe: 2 } },
  dinge: {
    'sd-crem0001': D('sd-crem0001', { liste: 'sl-pfle0001', name: '', code: '4000000000099' }),
    'sd-crem0002': D('sd-crem0002', { liste: 'sl-pfle0001', name: 'Handcreme', marke: 'Pflegewerk' }),
    'sd-tee00001': D('sd-tee00001', { liste: 'sl-tee00001', name: '', code: '4000000000105' }),
  },
} });
const { ctx, page: p } = await geraet(a);
const toast = () => p.locator('#toast').innerText();
async function oeffne(liste, id) {
  if (await p.locator('#inv-ding, #inv-blatt').count()) await p.click('[data-act="inv-ding-zu"]');
  if (await p.locator('[data-act="inv-zu"]').count()) await p.click('[data-act="inv-zu"]');
  await p.click(`[data-inv-liste="${liste}"]`);
  await p.click(`[data-inv-ding="${id}"]`);
  await p.waitForSelector('#inv-blatt, #inv-ding');
  if (await p.locator('#inv-blatt').count()) { await p.click('[data-act="inv-aendern"]'); await p.waitForSelector('#inv-ding'); }
}

// „Im Netz nachschlagen“: Open Beauty Facts kennt die Creme, Open Prices ihren Preis – er steht von selbst da
op.preise['4000000000099'] = [[4.95, 'dm']];
await oeffne('sl-pfle0001', 'sd-crem0001');
check(await p.locator('#inv-preis').count() === 1 && (await p.locator('#inv-preis').inputValue()) === '' && (await p.locator('[data-act="inv-preis-suchen"]').innerText()).includes('Suchen'), 'Das Formular hat ein Feld „Preis“ mit „Suchen“ (die Sache hat einen Strichcode)');
await p.click('[data-act="inv-nachschlagen"]');
check(await bis(() => /^4,95 € bei dm \(\S+ \d{4}\)$/.test(sache(a, 'sd-crem0001')?.preis || '') && sache(a, 'sd-crem0001').name === 'Feuchtigkeitscreme', 8000), `Nachgeschlagen: Name aus der Datenbank, der Preis aus Open Prices – von selbst (${sache(a, 'sd-crem0001')?.preis})`);
check(await bis(async () => /^4,95 € bei dm/.test(await p.locator('#inv-preis').inputValue())) && await bis(async () => (await toast()).includes('Preis: 4,95 €')) && op.anfragen.length === 1 && op.anfragen[0].code === '4000000000099' && op.anfragen[0].kopf === KENNUNG, 'Im Feld und als Meldung – eine Frage an Open Prices, die App nennt sich');
check(!/Preis/.test(sache(a, 'sd-crem0001').notiz) && claude.anfragen.length === 0, 'Nichts in der Notiz, keine KI (kein Schlüssel)');
check(await bis(async () => (await p.locator('[data-act="inv-preis-suchen"]').innerText()).includes('Neu suchen')), 'Mit Preis heißt der Knopf „Neu suchen“');
// Von Hand: „Neu suchen“ ersetzt, was dasteht
op.preise['4000000000099'] = [[5.25, 'Müller']];
await p.click('[data-act="inv-preis-suchen"]');
check(await bis(() => /^5,25 € bei Müller/.test(sache(a, 'sd-crem0001')?.preis || '')) && op.anfragen.length === 2, 'Neu suchen: der neue Preis ersetzt den alten');
// Nichts gefunden: der Preis bleibt, die App sagt es
op.preise['4000000000099'] = [];
await p.click('[data-act="inv-preis-suchen"]');
check(await bis(async () => (await toast()).includes('Keinen Preis gefunden')) && /^5,25 €/.test(sache(a, 'sd-crem0001').preis), 'Nichts gefunden: „Keinen Preis gefunden“, der alte bleibt');
// Von Hand eintippen geht auch
await p.fill('#inv-preis', '6 € im Angebot');
check(await bis(() => sache(a, 'sd-crem0001')?.preis === '6 € im Angebot'), 'Den Preis selbst eintippen: gespeichert');
// Das Blatt zeigt ihn
await p.click('[data-act="inv-fertig"]');
check(await bis(async () => (await p.locator('#inv-blatt .inv-eig[data-feld="preis"]').count()) === 1) && (await p.locator('#inv-blatt .inv-eig[data-feld="preis"]').innerText()).includes('6 € im Angebot'), 'Das Blatt zeigt den Preis');

// Ohne Netz: die Suche sagt, dass sie Netz braucht – und fragt nichts
await oeffne('sl-pfle0001', 'sd-crem0001');
await ctx.setOffline(true);
const vorOffline = op.anfragen.length;
await p.click('[data-act="inv-preis-suchen"]');
check(await bis(async () => (await toast()).includes('Den Preis sucht die App nur mit Netz')) && op.anfragen.length === vorOffline && sache(a, 'sd-crem0001').preis === '6 € im Angebot', 'Ohne Netz: „Den Preis sucht die App nur mit Netz.“ – keine Frage, der Preis bleibt');
await ctx.setOffline(false);
// Geht die Frage ins Leere (Open Prices antwortet nicht): dieselbe Meldung
await ctx.route(PREISE_HOST, (r) => r.abort('internetdisconnected'));
await p.click('[data-act="inv-preis-suchen"]');
check(await bis(async () => (await toast()).includes('nur mit Netz')) && sache(a, 'sd-crem0001').preis === '6 € im Angebot', 'Kommt keine Antwort: „nur mit Netz“, der Preis bleibt');
await ctx.unroute(PREISE_HOST);
await ctx.route(PREISE_HOST, preiseRoute);

// Ohne Strichcode und ohne KI-Schlüssel gibt es nichts zu suchen: kein Knopf
await oeffne('sl-pfle0001', 'sd-crem0002');
check(await p.locator('#inv-preis').count() === 1 && await p.locator('[data-act="inv-preis-suchen"]').count() === 0, 'Ohne Strichcode und ohne Schlüssel: das Feld, aber kein „Suchen“');

// Eine Liste blendet den Preis aus (Tee): kein Feld, und die App sucht ihn nicht
op.preise['4000000000105'] = [[2.49, 'dm']];
await oeffne('sl-tee00001', 'sd-tee00001');
await p.click('[data-inv-feld-aus="preis"]');
check(await bis(() => (stand(a)?.inventar?.listen?.['sl-tee00001']?.aus || []).includes('preis')) && await bis(async () => (await p.locator('#inv-preis').count()) === 0) && (await p.locator('#inv-ausgeblendet').innerText()).includes('Preis'), '× am Preis: in „Tee“ ausgeblendet, das Feld ist weg');
const vorTee = op.anfragen.length;
await p.click('[data-act="inv-nachschlagen"]');
check(await bis(() => sache(a, 'sd-tee00001')?.name === 'Tagescreme', 8000) && await bis(async () => (await p.locator('.inv-lauf').count()) === 0) && op.anfragen.length === vorTee && !sache(a, 'sd-tee00001').preis, 'Nachgeschlagen in „Tee“: kein Preis gesucht');

// Mit einem Schlüssel von Anthropic: ohne Strichcode sucht Claude nach Marke und Name – nur nach dem Preis
const b = githubAttrappe();
b.zustand.dateien['sachen.json'] = JSON.stringify({ version: 1, rev: 3, weg: {}, inventar: {
  listen: { 'sl-pfle0001': L('sl-pfle0001', 'Pflege') },
  dinge: { 'sd-crem0002': D('sd-crem0002', { liste: 'sl-pfle0001', name: 'Handcreme', marke: 'Pflegewerk', notiz: 'GEHEIM: nur abends' }) },
} });
const AKEY = 'sk-ant-api03-PREISTESTPREISTESTPREISTESTPREISTEST-TEST';
const h2 = await geraet(b, { ki: AKEY });
const p2 = h2.page;
const SHOP2 = 'https://www.beispiel-drogerie.de/p/handcreme-75ml';
claude.antwort = claudeFindet({ gefunden: true, preis: '3,45 €', url: SHOP2, seite: 'beispiel-drogerie.de' }, SHOP2);
await p2.click('[data-inv-liste="sl-pfle0001"]');
await p2.click('[data-inv-ding="sd-crem0002"]');
await p2.click('[data-act="inv-aendern"]');
await p2.waitForSelector('#inv-ding');
check(await p2.locator('[data-act="inv-preis-suchen"]').count() === 1, 'Mit Schlüssel: „Suchen“ auch ohne Strichcode');
await p2.click('[data-act="inv-preis-suchen"]');
check(await bis(() => /^3,45 € bei beispiel-drogerie\.de \(\S+ \d{4}\)$/.test(JSON.parse(b.zustand.dateien['sachen.json']).inventar.dinge['sd-crem0002'].preis || '')), 'Claude findet den Preis: im Feld, mit Shop und Monat');
const cf = claude.anfragen.at(-1);
const cfText = JSON.stringify(cf?.messages || []);
check(claude.anfragen.length === 1 && /Preis eines Produkts/.test(cf.system?.[0]?.text || cf.system || '') && cf.tools.map((t) => `${t.name}:${t.max_uses}`).join() === 'web_search:3,web_fetch:2' && cf.tools[1].blocked_domains.join() === 'rossmann.de' && cfText.includes('Marke: Pflegewerk') && cfText.includes('Name: Handcreme') && !JSON.stringify(cf).includes('GEHEIM'), 'An Claude: nur nach dem Preis, Marke und Name – nie die Notiz');
// Nennt Claude eine Seite aus keiner Suche, zählt der Preis nicht
claude.antwort = claudeFindet({ gefunden: true, preis: '1,00 €', url: 'https://ausgedacht.example/p' }, SHOP2);
await p2.click('[data-act="inv-preis-suchen"]');
check(await bis(async () => (await p2.locator('#toast').innerText()).includes('Keinen Preis gefunden')) && /^3,45 €/.test(JSON.parse(b.zustand.dateien['sachen.json']).inventar.dinge['sd-crem0002'].preis), 'Eine ausgedachte Seite: kein Preis, der alte bleibt');

await browser.close();
const fehler = alleFehler.flat();
check(!fehler.length, `Keine Fehler in der Konsole${fehler.length ? `: ${fehler.slice(0, 3).join(' | ')}` : ''}`);
ende();
