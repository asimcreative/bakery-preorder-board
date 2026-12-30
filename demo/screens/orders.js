// Staff screen: every pre-order in one list, with search and filters. Open an order to change its
// pickup day and time, quantities, advance, note or status, or print an order slip.
import { state, order, total, balance, updateOrder, setStatus, today, slots } from '../lib/store.js';
import { addDays, dayKey } from '../data.js';
import { icon } from '../lib/icons.js';
import { $, esc, money, num, time12, dayName, dateLong, chip, lineText, toast, dialog, printThis, empty, clock, statusName, dateShort } from '../lib/ui.js';

let el = null;
let q = '';
let range = 'upcoming';
let status = 'active';

const RANGES = [['today', 'Today'], ['tomorrow', 'Tomorrow'], ['upcoming', 'Next 7 days'], ['past', 'Past'], ['all', 'All']];

function filtered() {
  const t = today();
  const words = q.trim().toLowerCase();
  return state().orders.filter((o) => {
    if (range === 'today' && o.date !== t) return false;
    if (range === 'tomorrow' && o.date !== addDays(t, 1)) return false;
    if (range === 'upcoming' && (o.date < t || o.date > addDays(t, 7))) return false;
    if (range === 'past' && o.date >= t) return false;
    if (status === 'active' && (o.status === 'collected' || o.status === 'cancelled')) return false;
    if (status !== 'active' && status !== 'any' && o.status !== status) return false;
    if (words) {
      const hay = `${o.no} ${o.name} ${o.phone} ${o.phone.replace(/\D/g, '')} ${o.lines.map((l) => `${l.name} ${l.writing}`).join(' ')}`.toLowerCase();
      if (!hay.includes(words)) return false;
    }
    return true;
  }).sort((a, b) => (range === 'past' ? -1 : 1) * (a.date.localeCompare(b.date) || a.time.localeCompare(b.time)) || a.no - b.no);
}

function rows(list) {
  if (!list.length) return empty('search', 'No orders match', 'Try another day, status or search word.');
  return `<div class="table-wrap"><table class="table orders-table">
    <thead><tr><th scope="col">Order</th><th scope="col">Pickup</th><th scope="col">Customer</th><th scope="col">Items</th><th scope="col" class="num">Total</th><th scope="col" class="num">To collect</th><th scope="col">Status</th></tr></thead>
    <tbody>${list.map((o) => `<tr data-open="${o.no}" class="${o.status === 'cancelled' ? 'is-cancelled' : ''}">
      <td><button type="button" class="row-btn" data-open="${o.no}">#${o.no}</button>${o.source === 'phone' ? '<span class="src">phone</span>' : ''}</td>
      <td><strong>${dayName(o.date)}</strong><span class="sub">${time12(o.time)}</span></td>
      <td><strong>${esc(o.name)}</strong><span class="sub">${esc(o.phone)}</span></td>
      <td class="items-cell">${o.lines.map((l) => `<span>${l.qty} × ${lineText(l)}</span>`).join('')}${o.lines.some((l) => l.writing) ? `<span class="writing-mini">${icon('pen')}${o.lines.filter((l) => l.writing).map((l) => esc(l.writing)).join(' / ')}</span>` : ''}</td>
      <td class="num">${money(total(o))}</td>
      <td class="num">${o.status === 'cancelled' ? '<span class="muted">-</span>' : balance(o) ? `<strong>${money(balance(o))}</strong>${o.advance ? `<span class="sub">advance ${num(o.advance)}</span>` : ''}` : '<span class="paid-tag">Paid</span>'}</td>
      <td>${chip(o.status)}</td>
    </tr>`).join('')}</tbody></table></div>`;
}

function render() {
  if (!el) return;
  const list = filtered();
  const sum = list.filter((o) => o.status !== 'cancelled').reduce((n, o) => n + total(o), 0);
  const due = list.reduce((n, o) => n + (o.status === 'cancelled' ? 0 : balance(o)), 0);
  const focus = document.activeElement?.id === 'q';
  el.innerHTML = `
  <div class="page-head">
    <div><h1>Orders</h1><p class="muted">${list.length} order${list.length === 1 ? '' : 's'} shown · ${money(sum)} in value · ${money(due)} still to collect</p></div>
    <a class="btn btn-primary" href="#/shop">${icon('phone')}Take a phone order</a>
  </div>
  <div class="toolbar">
    <label class="search"><span class="sr-only">Search orders</span>${icon('search')}<input id="q" type="search" placeholder="Name, phone, order number or cake writing" value="${esc(q)}" autocomplete="off"></label>
    <div class="seg" role="group" aria-label="Pickup day">${RANGES.map(([k, l]) => `<button type="button" data-range="${k}" aria-pressed="${range === k}">${l}</button>`).join('')}</div>
    <label class="select-wrap"><span class="sr-only">Status</span><select id="status-filter">
      ${[['active', 'Open orders'], ['any', 'Any status'], ['received', 'Received'], ['baking', 'Baking'], ['ready', 'Ready'], ['collected', 'Collected'], ['cancelled', 'Cancelled']].map(([k, l]) => `<option value="${k}"${status === k ? ' selected' : ''}>${l}</option>`).join('')}
    </select></label>
  </div>
  ${rows(list)}`;
  if (focus) { const i = $('#q'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
}

// ---------- order dialog ----------
function slip(o) {
  const s = state().settings;
  return `<div class="slip"><h2>${esc(s.bakery)}</h2><p>Pre-order #${o.no}</p><p><strong>${esc(o.name)}</strong>, ${esc(o.phone)}</p><p>Pickup: ${dateLong(o.date)}, ${time12(o.time)}</p>
  <table>${o.lines.map((l) => `<tr><td>${l.qty} × ${lineText(l)}${l.writing ? `<br><em>Writing: ${esc(l.writing)}</em>` : ''}</td><td class="num">${money(l.price * l.qty)}</td></tr>`).join('')}
  <tr class="tot"><td>Total</td><td class="num">${money(total(o))}</td></tr>${o.advance ? `<tr><td>Advance (${o.advanceMethod === 'bank' ? 'bank transfer' : 'cash'})</td><td class="num">${money(o.advance)}</td></tr>` : ''}<tr class="tot"><td>To pay at pickup</td><td class="num">${money(balance(o))}</td></tr></table>
  ${o.note ? `<p>Note: ${esc(o.note)}</p>` : ''}<p class="slip-foot">Status: ${statusName(o.status)}</p></div>`;
}

export function openOrder(no) {
  const o = order(no);
  if (!o) return;
  const d = dialog('order-dialog');
  const draft = { lines: o.lines.map((l) => ({ ...l })) };
  const times = () => {
    const day = $('#o-date', d)?.value || o.date;
    return slots(day).map((x) => x.time);
  };
  const lineRows = () => draft.lines.map((l, i) => `<li class="${l.qty ? '' : 'removed'}"><div class="grow">${lineText(l)}${l.writing ? `<span class="writing-tag">${icon('pen')}“${esc(l.writing)}”</span>` : ''}<span class="muted small">${money(l.price)} each</span></div>
    <div class="stepper"><button type="button" data-line="${i}" data-by="-1" aria-label="One less ${esc(l.name)}">${icon('minus')}</button><span>${l.qty}</span><button type="button" data-line="${i}" data-by="1" aria-label="One more ${esc(l.name)}">${icon('plus')}</button></div>
    <strong class="lt">${money(l.price * l.qty)}</strong></li>`).join('');
  const draftTotal = () => draft.lines.reduce((n, l) => n + l.price * l.qty, 0);
  const steps = ['received', 'baking', 'ready', 'collected'];
  d.innerHTML = `<form class="dlg-body" id="order-form">
    <header class="dlg-head"><div><p class="eyebrow">Pre-order #${o.no} · ${o.source === 'phone' ? 'phone' : 'online'} · placed ${dayKey(new Date(o.createdAt)) === today() ? 'today' : dateShort(dayKey(new Date(o.createdAt)))}, ${clock(o.createdAt)}</p><h2>${esc(o.name)}</h2><p class="muted">${icon('phone')} ${esc(o.phone)}</p></div><button type="button" class="icon-btn" data-close aria-label="Close">${icon('x')}</button></header>
    <div class="status-steps" role="group" aria-label="Status">${steps.map((s) => `<button type="button" data-set="${s}" aria-pressed="${o.status === s}">${statusName(s)}</button>`).join('')}</div>
    <div class="grid-2">
      <div class="field"><label for="o-date">Pickup day</label><input type="date" id="o-date" value="${o.date}"></div>
      <div class="field"><label for="o-time">Pickup time</label><select id="o-time">${[...new Set([o.time, ...times()])].sort().map((t) => `<option value="${t}"${t === o.time ? ' selected' : ''}>${time12(t)}</option>`).join('')}</select></div>
    </div>
    <h3 class="dlg-sub">Items</h3>
    <ul class="edit-lines" id="o-lines">${lineRows()}</ul>
    <div class="cart-total"><span>Total</span><strong id="o-total">${money(draftTotal())}</strong></div>
    <div class="grid-2">
      <div class="field"><label for="o-adv">Advance received (${esc(state().settings.currency)})</label><input type="number" id="o-adv" min="0" step="50" value="${o.advance || 0}"></div>
      <div class="field"><label for="o-adv-m">Advance paid by</label><select id="o-adv-m"><option value="cash"${o.advanceMethod !== 'bank' ? ' selected' : ''}>Cash</option><option value="bank"${o.advanceMethod === 'bank' ? ' selected' : ''}>Bank transfer</option></select></div>
    </div>
    <div class="field"><label for="o-note">Note</label><textarea id="o-note" rows="2">${esc(o.note)}</textarea></div>
    <footer class="dlg-foot">
      ${o.status === 'cancelled' ? `<button type="button" class="btn btn-ghost" data-set="received">${icon('reset')}Restore order</button>` : `<button type="button" class="btn btn-danger-ghost" data-set="cancelled">${icon('x')}Cancel order</button>`}
      <button type="button" class="btn btn-ghost" id="print-slip">${icon('print')}Print slip</button>
      <button type="submit" class="btn btn-primary" id="save-order">${icon('check')}Save changes</button>
    </footer>
  </form>`;
  const refreshTimes = () => {
    const sel = $('#o-time', d);
    const keep = sel.value;
    const list = times();
    sel.innerHTML = list.map((t) => `<option value="${t}"${t === keep ? ' selected' : ''}>${time12(t)}</option>`).join('');
  };
  d.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-close')) d.close();
    if (b.dataset.line) {
      const l = draft.lines[Number(b.dataset.line)];
      l.qty = Math.max(0, l.qty + Number(b.dataset.by));
      $('#o-lines', d).innerHTML = lineRows();
      $('#o-total', d).innerHTML = money(draftTotal());
    }
    if (b.dataset.set) {
      const before = setStatus(o.no, b.dataset.set, b.dataset.set === 'collected' && !order(o.no).payMethod ? { payMethod: 'cash' } : {});
      d.close();
      toast(`Order #${o.no} is now ${statusName(b.dataset.set).toLowerCase()}`, () => setStatus(o.no, before));
    }
    if (b.id === 'print-slip') printThis(slip(order(o.no)), `Order ${o.no}`);
  };
  d.onchange = (e) => { if (e.target.id === 'o-date') refreshTimes(); };
  d.onsubmit = (e) => {
    e.preventDefault();
    if (!draft.lines.some((l) => l.qty > 0)) { toast('An order needs at least one item. Cancel it instead.'); return; }
    const adv = Math.max(0, Math.min(draftTotal(), Math.round(Number($('#o-adv', d).value) || 0)));
    updateOrder(o.no, { lines: draft.lines, date: $('#o-date', d).value || o.date, time: $('#o-time', d).value, note: $('#o-note', d).value.trim(), advance: adv, advanceMethod: adv ? $('#o-adv-m', d).value : '' });
    d.close();
    toast(`Order #${o.no} saved`);
  };
  d.showModal();
}

function onClick(e) {
  const b = e.target.closest('[data-range], [data-open]');
  if (!b) return;
  if (b.dataset.range) { range = b.dataset.range; render(); return; }
  if (b.dataset.open) openOrder(b.dataset.open);
}
function onInput(e) {
  if (e.target.id === 'q') { q = e.target.value; render(); }
}
function onChangeEvt(e) {
  if (e.target.id === 'status-filter') { status = e.target.value; render(); }
}

export default {
  mount(root, params) {
    el = root;
    if (params.get('q')) { q = params.get('q'); range = 'all'; status = 'any'; }
    el.addEventListener('click', onClick);
    el.addEventListener('input', onInput);
    el.addEventListener('change', onChangeEvt);
    render();
  },
  update(why) { if (why !== 'tick') render(); },
  unmount() {
    el?.removeEventListener('click', onClick);
    el?.removeEventListener('input', onInput);
    el?.removeEventListener('change', onChangeEvt);
    el = null;
  },
};
