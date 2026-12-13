/*
 * Einmal je Gerät ein Hinweis für Amy, wenn sie ein Rezept öffnet (Tobi,
 * 13.12.2026: „Kannst ihr die Features ja in nem Pop-up erklären“): ⚖ genau,
 * ⇄ Stattdessen genommen und dass das Gewogene jetzt alle sehen. Mit einem
 * Knopf für ihre Gewohnheit – Knoblauchgranulat statt Knoblauch, immer so.
 * Nur in der gemeinsamen Liste, nicht bei Gästen.
 */
import { app, $, lese, schreibe, melde } from './kern.js';
import { istEigen } from './profil.js';
import { opImmer } from './ersatz.js';

/** true: Amy hat den Hinweis auf diesem Gerät gesehen. */
export const KOCH_HINWEIS = 'boxenstopp.kochhinweis.v1';

const KREUZ = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>';
const istAmy = (n) => /^amy\b/i.test(String(n || '').trim());
const fuerAmy = () => !!app.zugang && app.listeDa && !istEigen() && istAmy(app.name()) && !lese(KOCH_HINWEIS, false);

function html() {
  const granulat = app.stand.immer?.knoblauch?.name;
  return `<button type="button" class="tablet-zu" data-act="koch-hinweis-zu" aria-label="Schließen">${KREUZ}</button>
<p class="push-dlg-ic" aria-hidden="true"><span class="kh-waage">⚖</span></p>
<h2 class="push-dlg-titel" id="koch-hinweis-titel">Kochen nach Gefühl – und Tobis Ziele passen trotzdem</h2>
<p class="tablet-lead">Du musst nicht alles genau abwiegen. Drei neue Sachen in jedem Rezept:</p>
<ul class="kh-liste">
  <li><b>⚖ genau</b> steht an den 3–5 Zutaten, die die Nährwerte bestimmen – meist Fleisch, Reis oder Nudeln, Sahne, Butter, Käse. Nur die abwiegen. Alles andere nach Gefühl, auch Gewürze und Gemüse.</li>
  <li><b>⇄ an jeder Zutat:</b> Etwas anderes genommen oder weggelassen? Eintragen, z. B. „400 g Skyr“, dann <i>Diesmal</i> oder <i>Immer so</i>. Die App rechnet die Werte pro Box neu und sagt, wie man ausgleicht – etwa „150 g Skyr dazu“.</li>
  <li><b>Gewogenes sehen jetzt alle:</b> Was du mit der Waage wiegst, sieht Tobi auch – mit den echten Werten pro Box.</li>
</ul>
${granulat ? `<p class="tablet-fein">Schon gemerkt: bei euch immer ${granulat} statt Knoblauch.</p>` : '<p class="tablet-fein">Du nimmst immer Knoblauchgranulat? Ein Tipp, und die App zeigt es in jedem Rezept so an – mit der Menge („4 Zehen ≈ 1 TL“).</p>'}
<div class="tablet-knoepfe">${granulat ? '' : '<button type="button" class="btn btn-primary" data-act="koch-hinweis-granulat">Knoblauch: immer Granulat</button>'}<button type="button" class="btn ${granulat ? 'btn-primary' : 'btn-quiet'}" data-act="koch-hinweis-zu">Verstanden</button></div>`;
}

function zu() {
  const dlg = $('#koch-hinweis-dlg');
  if (!dlg?.open) return;
  if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
}

/** true, wenn der Klick hierher gehörte. */
export function klickKochHinweis(el) {
  const act = el?.dataset?.act;
  if (act === 'koch-hinweis-zu') { zu(); return true; }
  if (act === 'koch-hinweis-granulat') {
    app.aendern(opImmer('knoblauch', 'Knoblauchgranulat', app.name()));
    zu();
    melde('Gemerkt: bei euch immer Knoblauchgranulat – in jedem Rezept.');
    return true;
  }
  return false;
}

/** Beim Öffnen eines Rezepts (ansicht-rezepte.js): einmal je Gerät, wenn kein anderes Fenster offen ist. */
export function kochHinweisPruefen() {
  if (!fuerAmy()) return;
  setTimeout(() => {
    const dlg = $('#koch-hinweis-dlg');
    if (!dlg || dlg.open || !fuerAmy() || document.querySelector('dialog[open]')) return;
    dlg.innerHTML = html();
    schreibe(KOCH_HINWEIS, true);
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    dlg.querySelector('.btn-primary')?.focus();
  }, Number(lese('__kochhinweis', 800)) || 800);
}
