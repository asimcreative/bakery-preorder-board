// Small shared helpers: escaping, money and date formats, status chips, toasts, sound and printing.
import { state, today } from './store.js';
import { addDays, toMin } from '../data.js';
import { icon } from './icons.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const num = (n) => Math.round(n).toLocaleString('en-US');
export const money = (n) => `${esc(state().settings.currency)} ${num(n)}`;

const parts = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d); };
export const time12 = (hhmm) => { const m = toMin(hhmm); const h = Math.floor(m / 60); return `${((h + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
export const clock = (ts) => new Date(ts).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
export const weekday = (key) => parts(key).toLocaleDateString('en-US', { weekday: 'short' });
export const dateShort = (key) => parts(key).toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
export const dateLong = (key) => parts(key).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });
export function dayName(key) {
  const t = today();
  if (key === t) return 'Today';
  if (key === addDays(t, 1)) return 'Tomorrow';
  if (key === addDays(t, -1)) return 'Yesterday';
  return `${weekday(key)} ${dateShort(key)}`;
}
export function minsText(m) {
  m = Math.max(0, Math.round(m));
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ''}`.trim();
}

const STATUS = {
  received: ['Received', 's-received'],
  baking: ['Baking', 's-baking'],
  ready: ['Ready', 's-ready'],
  collected: ['Collected', 's-collected'],
  cancelled: ['Cancelled', 's-cancelled'],
};
export const chip = (s) => `<span class="chip ${STATUS[s][1]}">${STATUS[s][0]}</span>`;
export const statusName = (s) => STATUS[s][0];

export function lineText(l) {
  const bits = [l.size, l.flavour].filter(Boolean).join(', ');
  return `${esc(l.name)}${bits ? ` <span class="muted">(${esc(bits)})</span>` : ''}`;
}
export const linesPlain = (lines) => lines.map((l) => `${l.qty} × ${l.name}${l.size ? ' ' + l.size : ''}`).join(', ');

// ---------- toasts ----------
export function toast(msg, undo) {
  const box = $('#toasts');
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `${icon('check')}<span>${esc(msg)}</span>`;
  if (undo) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'Undo';
    b.addEventListener('click', () => { undo(); t.remove(); });
    t.appendChild(b);
  }
  box.appendChild(t);
  const life = undo ? 6000 : 3200;
  setTimeout(() => t.classList.add('gone'), life);
  setTimeout(() => t.remove(), life + 400);
}

// ---------- sound and speech ----------
// Nothing plays until a staff member turns sound on, and the switch can turn it off again.
let ctx = null;
let soundOn = false;
export const isSoundOn = () => soundOn;
export function setSound(on) {
  if (on && !ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (on && ctx.state === 'suspended') ctx.resume();
  soundOn = on;
  if (on) ding([523, 784]);
  else window.speechSynthesis?.cancel();
}
export function ding(notes = [659, 880, 1175]) {
  if (!soundOn || !ctx) return;
  const t0 = ctx.currentTime + 0.03;
  notes.forEach((f, i) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.value = f;
    const s = t0 + i * 0.14;
    g.gain.setValueAtTime(0.0001, s);
    g.gain.exponentialRampToValueAtTime(0.2, s + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, s + 0.6);
    o.connect(g).connect(ctx.destination);
    o.start(s);
    o.stop(s + 0.65);
  });
}
export function say(text) {
  if (!soundOn || !('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.95;
  window.speechSynthesis.speak(u);
}
export const soundSwitch = () => `<button type="button" class="btn btn-ghost" data-sound aria-pressed="${soundOn}">${icon(soundOn ? 'soundOn' : 'soundOff')}<span>${soundOn ? 'Sound on' : 'Sound off'}</span></button>`;
export function wireSound(root, onText) {
  $$('[data-sound]', root).forEach((b) => b.addEventListener('click', () => {
    setSound(!soundOn);
    b.setAttribute('aria-pressed', soundOn);
    b.innerHTML = `${icon(soundOn ? 'soundOn' : 'soundOff')}<span>${soundOn ? 'Sound on' : 'Sound off'}</span>`;
    toast(soundOn ? onText : 'Sound is off');
  }));
}

// ---------- dialogs and printing ----------
export function dialog(id) {
  let d = document.getElementById(id);
  if (!d) {
    d = document.createElement('dialog');
    d.id = id;
    d.className = 'dlg';
    document.body.appendChild(d);
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  }
  return d;
}
export function printThis(html, title) {
  const area = $('#print-area');
  area.innerHTML = html;
  document.body.classList.add('printing');
  const was = document.title;
  document.title = title;
  const done = () => { document.body.classList.remove('printing'); area.innerHTML = ''; document.title = was; window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  window.print();
  setTimeout(done, 800);
}

export const empty = (ic, title, text) => `<div class="empty">${icon(ic)}<h3>${esc(title)}</h3><p class="muted">${esc(text)}</p></div>`;
