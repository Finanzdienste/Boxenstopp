/*
 * Eine Nachricht an diese Person (nachrichten.js) als Pop-up – einmal, nach
 * dem Abgleich, wenn kein anderes Fenster offen ist. „Verstanden“ oder der
 * Knopf (etwa zu „Verträglich“) markiert sie gelesen, auf allen Geräten;
 * × schließt nur – beim nächsten Start kommt sie wieder.
 */
import { app, $, zeigeReiter } from './kern.js';
import { esc } from './format.js';
import { offeneNachricht, opNachrichtGelesen, nachrichtHTML, KNOEPFE } from './nachrichten.js';

const KREUZ = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>';
let gezeigt = new Set(); // in dieser Sitzung schon gezeigt (× geschlossen)

function html(n) {
  return `<button type="button" class="tablet-zu" data-act="nachricht-zu" aria-label="Schließen">${KREUZ}</button>
<p class="push-dlg-ic" aria-hidden="true">♡</p>
<h2 class="push-dlg-titel" id="nachricht-titel">${esc(n.titel || `Nachricht von ${n.by || 'Tobi'}`)}</h2>
${nachrichtHTML(n.text, esc)}
${n.by ? `<p class="tablet-fein">von ${esc(n.by)}</p>` : ''}
<div class="tablet-knoepfe">${n.knopf ? `<button type="button" class="btn btn-primary" data-act="nachricht-knopf" data-nachricht="${esc(n.id)}" data-ziel="${esc(n.knopf)}">${esc(KNOEPFE[n.knopf])}</button>` : ''}<button type="button" class="btn ${n.knopf ? 'btn-quiet' : 'btn-primary'}" data-act="nachricht-gelesen" data-nachricht="${esc(n.id)}">Verstanden</button></div>`;
}

function zu() {
  const dlg = $('#nachricht-dlg');
  if (!dlg?.open) return;
  if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
}

/** true, wenn der Klick hierher gehörte. */
export function klickNachricht(el) {
  const d = el?.dataset || {};
  if (d.act === 'nachricht-zu') { zu(); return true; }
  if (d.act === 'nachricht-gelesen' || d.act === 'nachricht-knopf') {
    if (d.nachricht) app.aendern(opNachrichtGelesen(d.nachricht, app.name()));
    zu();
    if (d.act === 'nachricht-knopf') {
      if (d.ziel === 'vertraeglich' || d.ziel === 'notizen') app.amyTeilZeigen?.(d.ziel);
      else if (d.ziel === 'rezepte') zeigeReiter('rezepte');
    }
    return true;
  }
  return false;
}

/** Nach dem Abgleich (app.js): eine ungelesene Nachricht an diese Person zeigen. */
export function nachrichtPruefen() {
  if (!app.zugang || !app.listeDa) return;
  const n = offeneNachricht(app.stand, app.name());
  if (!n || gezeigt.has(n.id)) return;
  const dlg = $('#nachricht-dlg');
  if (!dlg || dlg.open || document.querySelector('dialog[open]')) return;
  gezeigt.add(n.id);
  dlg.innerHTML = html(n);
  if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  dlg.querySelector('.btn-primary')?.focus();
}

/** Für die Tests: wieder zeigen dürfen. */
export const nachrichtZuruecksetzen = () => { gezeigt = new Set(); };
