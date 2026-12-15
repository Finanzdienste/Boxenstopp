/*
 * Nachrichten an eine Person in der Liste, die bei ihr einmal als Pop-up
 * erscheinen (Tobi, 15.12.2026: „Ne machs doch als Pop up bei ihr“) – etwa,
 * was Amy bei „Verträglich“ eintragen soll. Der Text steht nur in der
 * privaten liste.json, nie im Code. Ohne DOM, tests/test-nachricht.mjs.
 *
 *   nachrichten: { <id>: { an, titel, text, knopf, by, at, gelesen } }
 *     an      der Name, bei dem sie erscheint (ohne Groß und klein)
 *     text    Absätze, „- “ vorn ist ein Punkt, **fett**
 *     knopf   wohin der Knopf führt: 'vertraeglich' | 'notizen' | 'rezepte' | ''
 *     gelesen wann sie „Verstanden“ getippt hat ('' = noch nicht)
 */
export const NACHRICHT_ID = /^na-[a-z0-9]{4,24}$/;
export const KNOEPFE = { vertraeglich: 'Zu „Verträglich“', notizen: 'Zu den Notizen', rezepte: 'Zu den Rezepten' };
export const MAX_NACHRICHTEN = 20;
const istObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const txt = (v, max) => (typeof v === 'string' ? v.replace(/[ \t]+/g, ' ').replace(/\r/g, '').trim().slice(0, max) : '');
const zeile = (v, max) => txt(v, max).replace(/\n+/g, ' ');
const jetzt = () => new Date().toISOString();

export function nachrichtBereinigen(n, id) {
  if (!istObj(n) || !NACHRICHT_ID.test(String(id))) return null;
  const an = zeile(n.an, 40);
  const text = txt(n.text, 2000);
  if (!an || !text) return null;
  return { an, titel: zeile(n.titel, 100), text, knopf: KNOEPFE[n.knopf] ? n.knopf : '', by: zeile(n.by, 40) || null, at: zeile(n.at, 40), gelesen: zeile(n.gelesen, 40) };
}

/** Die neuesten MAX_NACHRICHTEN. */
export function nachrichtenBereinigen(x) {
  const s = {};
  if (!istObj(x)) return s;
  for (const [id, n] of Object.entries(x)) { const b = nachrichtBereinigen(n, id); if (b) s[id] = b; }
  const ids = Object.keys(s).sort((a, b) => String(s[b].at).localeCompare(String(s[a].at)));
  for (const id of ids.slice(MAX_NACHRICHTEN)) delete s[id];
  return s;
}

let zaehler = 0;
export const neueNachrichtId = () => `na-${Date.now().toString(36)}${(zaehler++ % 1296).toString(36).padStart(2, '0')}`;

/** Eine Nachricht schreiben (oder mit derselben id ersetzen). */
export const opNachricht = (id, { an, titel = '', text, knopf = '' }, by, at = jetzt()) => ({ typ: 'nachricht', id, n: { an, titel, text, knopf }, by: by || null, at });
/** Gelesen – sie erscheint nicht wieder. */
export const opNachrichtGelesen = (id, by, at = jetzt()) => ({ typ: 'nachrichtGelesen', id, by: by || null, at });

export function nachrichtAnwenden(s, op) {
  if (!istObj(s.nachrichten)) s.nachrichten = {};
  if (!NACHRICHT_ID.test(String(op.id || ''))) return;
  if (op.typ === 'nachrichtGelesen') {
    if (s.nachrichten[op.id] && !s.nachrichten[op.id].gelesen) s.nachrichten[op.id].gelesen = zeile(op.at, 40) || jetzt();
    return;
  }
  const b = nachrichtBereinigen({ ...op.n, by: op.by, at: op.at, gelesen: s.nachrichten[op.id]?.gelesen || '' }, op.id);
  if (!b) return;
  s.nachrichten[op.id] = b;
  s.nachrichten = nachrichtenBereinigen(s.nachrichten);
}

/** Was eine ältere App-Fassung weggelassen hat, kommt dazu; gelesen bleibt gelesen. */
export function nachrichtenZusammen(s, x) {
  if (!istObj(s.nachrichten)) s.nachrichten = {};
  for (const [id, n] of Object.entries(nachrichtenBereinigen(x))) {
    const da = s.nachrichten[id];
    s.nachrichten[id] = da ? { ...da, gelesen: da.gelesen || n.gelesen } : n;
  }
  s.nachrichten = nachrichtenBereinigen(s.nachrichten);
}

const gleicherName = (a, b) => String(a || '').trim().toLocaleLowerCase('de') === String(b || '').trim().toLocaleLowerCase('de');

/** Die älteste ungelesene Nachricht an diese Person: { id, …n } oder null. */
export function offeneNachricht(stand, name) {
  if (!name) return null;
  const l = Object.entries(stand?.nachrichten || {}).filter(([, n]) => !n.gelesen && gleicherName(n.an, name)).sort((a, b) => String(a[1].at).localeCompare(String(b[1].at)));
  return l.length ? { id: l[0][0], ...l[0][1] } : null;
}

/** Der Text als HTML (esc: die Funktion zum Escapen): Absätze, Punkte, **fett**. */
export function nachrichtHTML(text, esc) {
  const fett = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const out = [];
  let punkte = [];
  const fertig = () => { if (punkte.length) out.push(`<ul class="kh-liste">${punkte.map((p) => `<li>${fett(p)}</li>`).join('')}</ul>`); punkte = []; };
  for (const z of String(text || '').split('\n')) {
    const t = z.trim();
    if (/^[-•]\s+/.test(t)) { punkte.push(t.replace(/^[-•]\s+/, '')); continue; }
    fertig();
    if (t) out.push(`<p class="tablet-lead">${fett(t)}</p>`);
  }
  fertig();
  return out.join('');
}
