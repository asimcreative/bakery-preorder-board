// Bakers' screen: what to make for a chosen day, added up from every order for that day, with the
// writing for each cake and the orders in pickup time order. Tick lines off as they are done, and print it.
import { state, ordersOn, isActive, today, product, toggleBaked, setStatus } from '../lib/store.js';
import { addDays } from '../data.js';
import { icon, pic } from '../lib/icons.js';
import { $, esc, time12, dayName, dateLong, weekday, dateShort, chip, toast, printThis, empty, statusName } from '../lib/ui.js';

let el = null;
let day = null;

function plan(key) {
  const orders = ordersOn(key).filter(isActive);
  const map = new Map();
  for (const o of orders) {
    for (const l of o.lines) {
      const k = [l.productId, l.size, l.flavour].join('|');
      if (!map.has(k)) map.set(k, { key: k, productId: l.productId, name: l.name, size: l.size, flavour: l.flavour, qty: 0, writings: [], orders: new Set() });
      const row = map.get(k);
      row.qty += l.qty;
      row.orders.add(o.no);
      if (l.writing) row.writings.push({ text: l.writing, no: o.no, time: o.time, qty: l.qty });
    }
  }
  const cats = state().categories;
  const rows = [...map.values()];
  const groups = cats.map((c) => ({ c, rows: rows.filter((r) => (product(r.productId)?.cat || 'other') === c.id).sort((a, b) => a.name.localeCompare(b.name) || a.size.localeCompare(b.size)) })).filter((g) => g.rows.length);
  const loose = rows.filter((r) => !cats.some((c) => c.id === product(r.productId)?.cat));
  if (loose.length) groups.push({ c: { id: 'other', name: 'Other' }, rows: loose });
  return { orders, rows, groups };
}

function stripHtml() {
  const t = today();
  return Array.from({ length: 8 }, (_, i) => addDays(t, i)).map((k) => {
    const os = ordersOn(k).filter(isActive);
    const items = os.reduce((n, o) => n + o.lines.reduce((m, l) => m + l.qty, 0), 0);
    return `<button type="button" class="strip-day" data-day="${k}" aria-pressed="${k === day}"><span class="sd-w">${k === t ? 'Today' : k === addDays(t, 1) ? 'Tomorrow' : weekday(k)}</span><span class="sd-d">${dateShort(k)}</span><span class="sd-n">${os.length ? `${os.length} order${os.length > 1 ? 's' : ''}` : 'No orders'}</span>${items ? `<span class="sd-i">${items} items</span>` : ''}</button>`;
  }).join('');
}

function listHtml(p, forPrint = false) {
  const done = state().baked[day] || {};
  return p.groups.map((g) => `<section class="bake-group"><h3>${esc(g.c.name)}</h3><ul class="bake-rows">${g.rows.map((r) => {
    const pr = product(r.productId);
    const ok = !!done[r.key];
    return `<li class="bake-row${ok ? ' is-done' : ''}">
      ${forPrint ? `<span class="box">${ok ? '✓' : ''}</span>` : `<button type="button" class="tick" data-bake="${esc(r.key)}" role="checkbox" aria-checked="${ok}" aria-label="Done: ${esc(r.name)} ${esc(r.size)}">${icon('check')}</button>`}
      ${forPrint ? '' : pr ? pic(pr.pic, pr.color) : ''}
      <div class="grow"><p class="bake-name">${esc(r.name)}${r.size || r.flavour ? ` <span class="opt">${esc([r.size, r.flavour].filter(Boolean).join(', '))}</span>` : ''}</p>
        <p class="muted small">For order${r.orders.size > 1 ? 's' : ''} ${[...r.orders].map((n) => `#${n}`).join(', ')}</p>
        ${r.writings.length ? `<ul class="writings">${r.writings.map((w) => `<li><span class="script">“${esc(w.text)}”</span><span class="muted small">#${w.no} · ${time12(w.time)}${w.qty > 1 ? ` · ×${w.qty}` : ''}</span></li>`).join('')}</ul>` : ''}
      </div>
      <span class="bake-qty" aria-label="${r.qty} to make">${r.qty}</span>
    </li>`;
  }).join('')}</ul></section>`).join('');
}

function render() {
  if (!el) return;
  const p = plan(day);
  const done = state().baked[day] || {};
  const doneCount = p.rows.filter((r) => done[r.key]).length;
  const cakes = p.rows.filter((r) => product(r.productId)?.cat === 'cakes').reduce((n, r) => n + r.qty, 0);
  const items = p.rows.reduce((n, r) => n + r.qty, 0);
  const writings = p.rows.reduce((n, r) => n + r.writings.length, 0);
  const pct = p.rows.length ? Math.round((doneCount / p.rows.length) * 100) : 0;
  el.innerHTML = `
  <div class="page-head">
    <div><h1>Bake list</h1><p class="muted">${dateLong(day)}${day === today() ? ' · today' : ''}</p></div>
    <button type="button" class="btn btn-ghost" id="print-bake"${p.rows.length ? '' : ' disabled'}>${icon('print')}Print bake list</button>
  </div>
  <div class="strip" role="group" aria-label="Choose a day">${stripHtml()}</div>
  ${p.orders.length ? `
  <div class="tiles">
    <div class="tile"><span class="tile-k">Orders</span><strong>${p.orders.length}</strong></div>
    <div class="tile"><span class="tile-k">Items to make</span><strong>${items}</strong></div>
    <div class="tile"><span class="tile-k">Cakes</span><strong>${cakes}</strong><span class="tile-s">${writings} with writing</span></div>
    <div class="tile"><span class="tile-k">Lines done</span><strong>${doneCount} of ${p.rows.length}</strong><span class="bar" aria-hidden="true"><span style="width:${pct}%"></span></span></div>
  </div>
  <div class="bake-grid">
    <section class="panel"><div class="panel-head"><h2>What to make</h2><span class="muted small">Added up from ${p.orders.length} order${p.orders.length > 1 ? 's' : ''}</span></div>${listHtml(p)}</section>
    <section class="panel"><div class="panel-head"><h2>Orders by pickup time</h2></div><ol class="timeline">${p.orders.map((o) => `<li class="tl-item st-${o.status}">
      <span class="tl-time">${time12(o.time)}</span>
      <div class="tl-card"><div class="row"><strong>#${o.no} ${esc(o.name)}</strong>${chip(o.status)}</div>
        <p class="small">${o.lines.map((l) => `${l.qty} × ${esc(l.name)}${l.size ? ` ${esc(l.size)}` : ''}`).join(', ')}</p>
        ${o.note ? `<p class="note small">${icon('note')}${esc(o.note)}</p>` : ''}
        ${o.status === 'received' ? `<button type="button" class="btn btn-soft btn-sm" data-start="${o.no}">${icon('oven')}Start baking</button>` : o.status === 'baking' ? `<button type="button" class="btn btn-primary btn-sm" data-ready="${o.no}">${icon('check')}Mark ready</button>` : ''}
      </div></li>`).join('')}</ol></section>
  </div>` : empty('oven', `Nothing to bake ${dayName(day) === 'Today' || dayName(day) === 'Tomorrow' ? dayName(day).toLowerCase() : `on ${dayName(day)}`}`, 'Orders for this day will add up here as customers place them.')}`;
}

function onClick(e) {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.day) { day = b.dataset.day; history.replaceState(null, '', `#/bake?day=${day}`); render(); return; }
  if (b.dataset.bake) { toggleBaked(day, b.dataset.bake); return; }
  if (b.dataset.start || b.dataset.ready) {
    const no = Number(b.dataset.start || b.dataset.ready);
    const to = b.dataset.start ? 'baking' : 'ready';
    const before = setStatus(no, to);
    toast(`Order #${no}: ${statusName(to).toLowerCase()}`, () => setStatus(no, before));
    return;
  }
  if (b.id === 'print-bake') {
    const p = plan(day);
    printThis(`<div class="print-bake"><h1>Bake list: ${dateLong(day)}</h1><p>${esc(state().settings.bakery)} · ${p.orders.length} orders · ${p.rows.reduce((n, r) => n + r.qty, 0)} items</p>${listHtml(p, true)}
      <h2>Orders by pickup time</h2><table>${p.orders.map((o) => `<tr><td>${time12(o.time)}</td><td>#${o.no}</td><td>${esc(o.name)}</td><td>${o.lines.map((l) => `${l.qty} × ${esc(l.name)}${l.size ? ` ${esc(l.size)}` : ''}`).join(', ')}</td></tr>`).join('')}</table></div>`, `Bake list ${day}`);
  }
}

export default {
  mount(root, params) {
    el = root;
    const asked = params.get('day');
    day = asked && /^\d{4}-\d{2}-\d{2}$/.test(asked) ? asked : params.get('in') ? addDays(today(), Number(params.get('in')) || 0) : today();
    el.addEventListener('click', onClick);
    render();
  },
  update(why) { if (why !== 'tick') render(); },
  unmount() { el?.removeEventListener('click', onClick); el = null; },
};
