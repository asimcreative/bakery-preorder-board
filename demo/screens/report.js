// Owner screen: money taken for collected orders, best sellers, cash and bank transfer, and the order
// book for the coming week. Every number is worked out from the orders saved in this browser.
import { state, today, total, balance, isActive, ordersOn } from '../lib/store.js';
import { addDays, dayKey } from '../data.js';
import { icon } from '../lib/icons.js';
import { esc, money, num, dayName, weekday, dateShort, empty } from '../lib/ui.js';

let el = null;
let range = '7';
const RANGES = [['1', 'Today'], ['7', 'Last 7 days'], ['30', 'Last 30 days']];

function collectedIn(days) {
  const from = addDays(today(), -(Number(days) - 1));
  return state().orders.filter((o) => o.status === 'collected' && o.collectedAt && dayKey(new Date(o.collectedAt)) >= from && dayKey(new Date(o.collectedAt)) <= today());
}

function bars(points, label) {
  const max = Math.max(1, ...points.map((p) => p.value));
  const best = points.reduce((b, p) => (p.value > b.value ? p : b), points[0]);
  return `<div class="chart" role="img" aria-label="${esc(label)}">
    <div class="chart-plot">${points.map((p) => `<div class="bar-col" tabindex="0" aria-label="${esc(p.full)}: ${money(p.value)}, ${p.count} order${p.count === 1 ? '' : 's'}">
      <span class="tip">${esc(p.full)}<strong>${money(p.value)}</strong>${p.count} order${p.count === 1 ? '' : 's'}</span>
      ${p === best && p.value ? `<span class="bar-val">${num(p.value)}</span>` : ''}
      <span class="bar-fill" style="height:${p.value ? Math.max(2, (p.value / max) * 100) : 0}%"></span>
    </div>`).join('')}</div>
    <div class="chart-axis">${points.map((p, i) => `<span>${points.length > 14 && i % 5 && i !== points.length - 1 ? '' : esc(p.short)}</span>`).join('')}</div>
  </div>`;
}

function render() {
  if (!el) return;
  const s = state();
  const done = collectedIn(range);
  const sales = done.reduce((n, o) => n + total(o), 0);
  const avg = done.length ? sales / done.length : 0;
  const cancelled = s.orders.filter((o) => o.status === 'cancelled' && o.date >= addDays(today(), -(Number(range) - 1)) && o.date <= today()).length;

  // Money taken, split by how it was paid: the advance and the balance can be paid in different ways.
  const by = { cash: 0, bank: 0 };
  for (const o of done) {
    if (o.advance) by[o.advanceMethod === 'bank' ? 'bank' : 'cash'] += o.advance;
    by[o.payMethod === 'bank' ? 'bank' : 'cash'] += total(o) - (o.advance || 0);
  }

  // Sales by day, or by hour for today.
  let points;
  if (range === '1') {
    const hours = done.map((o) => new Date(o.collectedAt).getHours());
    const lo = Math.min(9, ...hours), hi = Math.max(20, ...hours);
    points = Array.from({ length: hi - lo + 1 }, (_, i) => {
      const h = lo + i;
      const os = done.filter((o) => new Date(o.collectedAt).getHours() === h);
      const lab = `${((h + 11) % 12) + 1}${h < 12 ? 'am' : 'pm'}`;
      return { short: lab, full: `${lab} to ${((h + 12) % 12) + 1}${h + 1 < 12 || h + 1 === 24 ? 'am' : 'pm'}`, value: os.reduce((n, o) => n + total(o), 0), count: os.length };
    });
  } else {
    points = Array.from({ length: Number(range) }, (_, i) => {
      const k = addDays(today(), i - Number(range) + 1);
      const os = done.filter((o) => dayKey(new Date(o.collectedAt)) === k);
      return { short: range === '7' ? weekday(k) : dateShort(k), full: dayName(k), value: os.reduce((n, o) => n + total(o), 0), count: os.length };
    });
  }

  // Best sellers by quantity.
  const items = new Map();
  for (const o of done) for (const l of o.lines) {
    const k = l.name + (l.size ? ` (${l.size})` : '');
    const it = items.get(k) || { name: k, qty: 0, value: 0 };
    it.qty += l.qty; it.value += l.qty * l.price;
    items.set(k, it);
  }
  const top = [...items.values()].sort((a, b) => b.qty - a.qty || b.value - a.value).slice(0, 6);
  const topMax = Math.max(1, ...top.map((t) => t.qty));

  // The coming week: what is booked, what is already paid and what is still to collect.
  const book = Array.from({ length: 8 }, (_, i) => {
    const k = addDays(today(), i);
    const os = ordersOn(k).filter((o) => isActive(o) && o.status !== 'collected');
    return { k, count: os.length, cakes: os.reduce((n, o) => n + o.lines.filter((l) => s.products.find((p) => p.id === l.productId)?.cat === 'cakes').reduce((m, l) => m + l.qty, 0), 0), value: os.reduce((n, o) => n + total(o), 0), adv: os.reduce((n, o) => n + (o.advance || 0), 0), due: os.reduce((n, o) => n + balance(o), 0) };
  });
  const sum = (f) => book.reduce((n, b) => n + b[f], 0);

  el.innerHTML = `
  <div class="page-head">
    <div><h1>Report</h1><p class="muted">Money counts when an order is collected. Advances for orders not yet collected are shown in the order book.</p></div>
    <div class="seg" role="group" aria-label="Period">${RANGES.map(([k, l]) => `<button type="button" data-range="${k}" aria-pressed="${range === k}">${l}</button>`).join('')}</div>
  </div>
  <div class="tiles">
    <div class="tile tile-hero"><span class="tile-k">Sales from collected orders</span><strong>${money(sales)}</strong></div>
    <div class="tile"><span class="tile-k">Orders collected</span><strong>${done.length}</strong></div>
    <div class="tile"><span class="tile-k">Average order</span><strong>${money(avg)}</strong></div>
    <div class="tile"><span class="tile-k">Cancelled</span><strong>${cancelled}</strong><span class="tile-s">by pickup day</span></div>
  </div>
  <div class="report-grid">
    <section class="panel span-2"><div class="panel-head"><h2>Sales ${range === '1' ? 'by hour today' : 'by day'}</h2><span class="muted small">${money(sales)} in total</span></div>
      ${done.length ? bars(points, `Sales ${range === '1' ? 'by hour' : 'by day'}`) : empty('chart', 'No collected orders yet', 'Sales show here once orders are handed over.')}</section>
    <section class="panel"><div class="panel-head"><h2>How customers paid</h2></div>
      ${sales ? `<div class="split">${[['cash', 'Cash', 'cash'], ['bank', 'Bank transfer', 'bank']].map(([k, l, ic]) => `<div class="split-row"><span class="split-ico">${icon(ic)}</span><div class="grow"><div class="row"><span>${l}</span><strong>${money(by[k])}</strong></div><span class="meter" aria-hidden="true"><span style="width:${(by[k] / sales) * 100}%"></span></span><span class="muted small">${Math.round((by[k] / sales) * 100)}% of money taken, advances included</span></div></div>`).join('')}</div>` : '<p class="muted">Nothing taken in this period.</p>'}
    </section>
    <section class="panel"><div class="panel-head"><h2>Best sellers</h2><span class="muted small">by quantity</span></div>
      ${top.length ? `<ol class="top">${top.map((t) => `<li><div class="row"><span>${esc(t.name)}</span><span><strong>${t.qty}</strong> <span class="muted small">· ${money(t.value)}</span></span></div><span class="meter" aria-hidden="true"><span style="width:${(t.qty / topMax) * 100}%"></span></span></li>`).join('')}</ol>` : '<p class="muted">No items sold in this period.</p>'}
    </section>
    <section class="panel span-2"><div class="panel-head"><h2>Order book, next 7 days</h2><span class="muted small">Open orders by pickup day</span></div>
      <div class="table-wrap"><table class="table">
        <thead><tr><th scope="col">Pickup day</th><th scope="col" class="num">Orders</th><th scope="col" class="num">Cakes</th><th scope="col" class="num">Order value</th><th scope="col" class="num">Advance taken</th><th scope="col" class="num">To collect</th></tr></thead>
        <tbody>${book.map((b) => `<tr><td><a href="#/bake?day=${b.k}">${dayName(b.k)}</a></td><td class="num">${b.count}</td><td class="num">${b.cakes}</td><td class="num">${money(b.value)}</td><td class="num">${money(b.adv)}</td><td class="num"><strong>${money(b.due)}</strong></td></tr>`).join('')}</tbody>
        <tfoot><tr><th scope="row">Total</th><td class="num">${sum('count')}</td><td class="num">${sum('cakes')}</td><td class="num">${money(sum('value'))}</td><td class="num">${money(sum('adv'))}</td><td class="num"><strong>${money(sum('due'))}</strong></td></tr></tfoot>
      </table></div>
    </section>
  </div>`;
}

function onClick(e) {
  const b = e.target.closest('[data-range]');
  if (b) { range = b.dataset.range; render(); }
}

export default {
  mount(root) { el = root; el.addEventListener('click', onClick); render(); },
  update(why) { if (why !== 'tick') render(); },
  unmount() { el?.removeEventListener('click', onClick); el = null; },
};
