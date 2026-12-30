// Customer screen: browse the bakery's products, build a pre-order, pick a pickup day and time,
// then follow the order from Received to Ready. Made for a phone first.
import { state, product, placeOrder, slots, today, order, total, balance } from '../lib/store.js';
import { lineFor, addDays, toMin } from '../data.js';
import { icon, pic } from '../lib/icons.js';
import { $, $$, esc, money, time12, dayName, dateLong, weekday, dateShort, lineText, toast, dialog, clock } from '../lib/ui.js';

const CART_KEY = 'bakery-preorder-board:cart';
const MINE_KEY = 'bakery-preorder-board:mine';
let el = null;
let view = 'menu';
let cat = 'all';
let trackNo = null;
let form = { name: '', phone: '', note: '', date: '', time: '' };

const cart = {
  get: () => { try { return JSON.parse(sessionStorage.getItem(CART_KEY)) || []; } catch { return []; } },
  set: (lines) => sessionStorage.setItem(CART_KEY, JSON.stringify(lines)),
};
const mine = () => { try { return JSON.parse(localStorage.getItem(MINE_KEY)) || []; } catch { return []; } };
const lineKey = (l) => [l.productId, l.size, l.flavour, l.writing].join('|');
const cartCount = () => cart.get().reduce((n, l) => n + l.qty, 0);
const cartTotal = () => cart.get().reduce((n, l) => n + l.qty * l.price, 0);
const leadDays = () => Math.max(0, ...cart.get().map((l) => product(l.productId)?.lead || 0));
const fromPrice = (p) => (p.sizes ? Math.min(...p.sizes.map((s) => s.price)) : p.price);
const hasOptions = (p) => !!(p.sizes || p.flavours || p.writing);

function addLine(line) {
  const lines = cart.get();
  const same = lines.find((l) => lineKey(l) === lineKey(line));
  if (same) same.qty += line.qty;
  else lines.push(line);
  cart.set(lines);
}
function changeQty(key, by) {
  const lines = cart.get();
  const l = lines.find((x) => lineKey(x) === key);
  if (!l) return;
  l.qty += by;
  cart.set(lines.filter((x) => x.qty > 0));
}

// ---------- menu ----------
function menuView() {
  const s = state();
  const list = s.products.filter((p) => cat === 'all' || p.cat === cat);
  const qtyOf = (p) => cart.get().filter((l) => l.productId === p.id).reduce((n, l) => n + l.qty, 0);
  const mineOpen = mine().map((no) => order(no)).filter((o) => o && o.status !== 'collected' && o.status !== 'cancelled');
  const card = (p) => {
    const q = qtyOf(p);
    let action;
    if (!p.available) action = '<span class="soldout">Not taking orders</span>';
    else if (hasOptions(p) || !q) action = `<button type="button" class="btn btn-add" data-add="${p.id}" aria-label="Add ${esc(p.name)}">${icon('plus')}<span>${q ? `${q} added` : 'Add'}</span></button>`;
    else action = `<div class="stepper" aria-label="${esc(p.name)} quantity"><button type="button" data-dec="${p.id}" aria-label="One less">${icon('minus')}</button><span>${q}</span><button type="button" data-inc="${p.id}" aria-label="One more">${icon('plus')}</button></div>`;
    return `<li class="product${p.available ? '' : ' off'}">
      ${pic(p.pic, p.color)}
      <div class="product-body">
        <h3>${esc(p.name)}</h3>
        <p class="muted small">${esc(p.desc)}</p>
        <div class="product-foot"><span class="price">${p.sizes ? 'from ' : ''}${money(fromPrice(p))}</span>${p.lead ? `<span class="lead">${icon('cal')}${p.lead} day${p.lead > 1 ? 's' : ''} ahead</span>` : '<span class="lead lead-today">Same day</span>'}</div>
      </div>
      <div class="product-act">${action}</div>
    </li>`;
  };
  const groups = (cat === 'all' ? s.categories : s.categories.filter((c) => c.id === cat))
    .map((c) => ({ c, items: list.filter((p) => p.cat === c.id) }))
    .filter((g) => g.items.length);
  return `
  <section class="shop-hero">
    <p class="eyebrow">${icon('whisk')} Order ahead</p>
    <h1>${esc(s.settings.bakery)}</h1>
    <p>Choose your cakes and bakes, pick a day and time, and collect them fresh from the counter.</p>
  </section>
  ${mineOpen.length ? `<section class="mine" aria-label="Your pre-orders">${mineOpen.map((o) => `<a class="mine-card" href="#/shop?track=${o.no}"><span><strong>Order #${o.no}</strong><span class="muted small">${dayName(o.date)}, ${time12(o.time)}</span></span><span class="chip s-${o.status}">${o.status === 'ready' ? 'Ready to collect' : o.status === 'baking' ? 'Baking' : 'Received'}</span></a>`).join('')}</section>` : ''}
  <div class="cats" role="group" aria-label="Show">
    ${[{ id: 'all', name: 'Everything' }, ...s.categories].map((c) => `<button type="button" class="cat" data-cat="${c.id}" aria-pressed="${cat === c.id}">${esc(c.name)}</button>`).join('')}
  </div>
  ${groups.map((g) => `<section class="group"><h2>${esc(g.c.name)}</h2><ul class="products">${g.items.map(card).join('')}</ul></section>`).join('')}
  ${cartCount() ? `<div class="cartbar"><button type="button" class="btn btn-primary btn-block" id="open-cart"><span class="cart-n">${cartCount()}</span><span>View pre-order</span><span class="cart-sum">${money(cartTotal())}</span></button></div>` : ''}`;
}

function optionsDialog(p) {
  const d = dialog('opt-dialog');
  let size = p.sizes ? p.sizes[0].label : '';
  let flavour = p.flavours ? p.flavours[0] : '';
  let qty = 1;
  const price = () => (p.sizes ? p.sizes.find((s) => s.label === size).price : p.price);
  const draw = () => {
    d.innerHTML = `<form method="dialog" class="sheet" id="opt-form">
      <div class="sheet-head">${pic(p.pic, p.color)}<div><h2>${esc(p.name)}</h2><p class="muted small">${esc(p.desc)}</p></div><button type="button" class="icon-btn" data-close aria-label="Close">${icon('x')}</button></div>
      ${p.sizes ? `<fieldset><legend>Size</legend><div class="pills">${p.sizes.map((s) => `<label class="pill"><input type="radio" name="size" value="${esc(s.label)}"${s.label === size ? ' checked' : ''}><span><strong>${esc(s.label)}</strong><small>${money(s.price)}</small></span></label>`).join('')}</div></fieldset>` : ''}
      ${p.flavours ? `<fieldset><legend>Flavour</legend><div class="pills">${p.flavours.map((f) => `<label class="pill"><input type="radio" name="flavour" value="${esc(f)}"${f === flavour ? ' checked' : ''}><span><strong>${esc(f)}</strong></span></label>`).join('')}</div></fieldset>` : ''}
      ${p.writing ? `<div class="field"><label for="opt-writing">Writing on the cake <span class="muted">(optional)</span></label><input id="opt-writing" maxlength="30" placeholder="For example: Happy Birthday Hamza" autocomplete="off"><p class="hint" id="opt-count">0 of 30 letters</p></div>` : ''}
      <div class="sheet-foot">
        <div class="stepper stepper-lg" aria-label="Quantity"><button type="button" id="opt-dec" aria-label="One less">${icon('minus')}</button><span id="opt-qty">${qty}</span><button type="button" id="opt-inc" aria-label="One more">${icon('plus')}</button></div>
        <button type="submit" class="btn btn-primary grow" id="opt-add">Add to pre-order <span id="opt-price">${money(price() * qty)}</span></button>
      </div>
    </form>`;
  };
  draw();
  const refreshPrice = () => { $('#opt-qty', d).textContent = qty; $('#opt-price', d).textContent = money(price() * qty).replace(/&amp;/g, '&'); };
  d.onchange = (e) => {
    if (e.target.name === 'size') size = e.target.value;
    if (e.target.name === 'flavour') flavour = e.target.value;
    refreshPrice();
  };
  d.oninput = (e) => { if (e.target.id === 'opt-writing') $('#opt-count', d).textContent = `${e.target.value.length} of 30 letters`; };
  d.onclick = (e) => {
    if (e.target === d || e.target.closest('[data-close]')) d.close();
    if (e.target.closest('#opt-dec')) { qty = Math.max(1, qty - 1); refreshPrice(); }
    if (e.target.closest('#opt-inc')) { qty = Math.min(20, qty + 1); refreshPrice(); }
  };
  d.onsubmit = (e) => {
    e.preventDefault();
    const writing = $('#opt-writing', d)?.value.trim() || '';
    addLine(lineFor(p, { size, flavour, writing, qty }));
    d.close();
    toast(`${p.name} added`);
    draw();
    render();
  };
  d.showModal();
}

// ---------- checkout ----------
function pickDefaults() {
  const lead = leadDays();
  const days = bookableDays();
  if (!form.date || form.date < addDays(today(), lead) || !days.find((d) => d.key === form.date && d.open)) form.date = (days.find((d) => d.open) || {}).key || '';
  if (form.time && !slots(form.date, lead).find((x) => x.time === form.time && !x.closed && x.left > 0)) form.time = '';
}
function bookableDays() {
  const lead = leadDays();
  const out = [];
  for (let i = 0; i <= state().settings.daysAhead; i++) {
    const key = addDays(today(), i);
    const free = slots(key, lead).filter((x) => !x.closed && x.left > 0).length;
    out.push({ key, open: free > 0, tooSoon: i < lead, free });
  }
  return out;
}

function daysHtml() {
  return bookableDays().map((d) => `<button type="button" class="day" data-day="${d.key}" aria-pressed="${form.date === d.key}"${d.open ? '' : ' disabled'}>
    <span class="day-w">${d.key === today() ? 'Today' : weekday(d.key)}</span><span class="day-d">${dateShort(d.key)}</span><span class="day-s">${d.tooSoon ? 'Too soon' : d.open ? `${d.free} slots` : 'Full'}</span></button>`).join('');
}
function slotsHtml() {
  if (!form.date) return '<p class="muted">No pickup times left in the next days.</p>';
  const list = slots(form.date, leadDays());
  const open = list.filter((x) => !x.closed);
  if (!open.length) return '<p class="muted">No pickup times left on this day. Pick another day.</p>';
  const parts = [['Morning', 0, 720], ['Afternoon', 720, 1020], ['Evening', 1020, 1440]];
  const btn = (x) => `<button type="button" class="slot" data-slot="${x.time}" aria-pressed="${form.time === x.time}"${x.left ? '' : ' disabled'}><strong>${time12(x.time)}</strong><small>${x.left ? `${x.left} left` : 'Full'}</small></button>`;
  return parts.map(([name, from, to]) => {
    const list = open.filter((x) => toMin(x.time) >= from && toMin(x.time) < to);
    return list.length ? `<div class="slot-part"><h3>${name}</h3><div class="slot-grid">${list.map(btn).join('')}</div></div>` : '';
  }).join('');
}

function checkoutView() {
  const lines = cart.get();
  if (!lines.length) return `<div class="checkout"><button type="button" class="back" data-back>${icon('back')}Back to products</button><div class="empty">${icon('bag')}<h3>Your pre-order is empty</h3><p class="muted">Add a cake or a box of bakes to start.</p></div></div>`;
  pickDefaults();
  const lead = leadDays();
  return `<div class="checkout">
    <button type="button" class="back" data-back>${icon('back')}Back to products</button>
    <h1>Your pre-order</h1>
    <ul class="cart-lines">${lines.map((l) => `<li>
      <div class="grow"><p class="cl-name">${lineText(l)}</p>${l.writing ? `<p class="writing-tag">${icon('pen')}“${esc(l.writing)}”</p>` : ''}<p class="muted small">${money(l.price)} each</p></div>
      <div class="cl-side"><strong>${money(l.price * l.qty)}</strong><div class="stepper"><button type="button" data-q="${esc(lineKey(l))}" data-by="-1" aria-label="One less ${esc(l.name)}">${icon('minus')}</button><span>${l.qty}</span><button type="button" data-q="${esc(lineKey(l))}" data-by="1" aria-label="One more ${esc(l.name)}">${icon('plus')}</button></div></div>
    </li>`).join('')}</ul>
    <div class="cart-total"><span>Total</span><strong>${money(cartTotal())}</strong></div>

    <section class="step" aria-labelledby="h-day"><h2 id="h-day">${icon('cal')} Pickup day</h2>
      ${lead ? `<p class="hint">Something in your order needs ${lead} day${lead > 1 ? 's' : ''} notice, so the earliest day is ${dayName(addDays(today(), lead)).toLowerCase()}.</p>` : ''}
      <div class="days" id="days">${daysHtml()}</div>
    </section>
    <section class="step" aria-labelledby="h-time"><h2 id="h-time">${icon('clock')} Pickup time</h2><div class="slots" id="slots">${slotsHtml()}</div></section>

    <section class="step" aria-labelledby="h-you"><h2 id="h-you">${icon('user')} Your details</h2>
      <div class="field"><label for="c-name">Name</label><input id="c-name" autocomplete="name" value="${esc(form.name)}" required></div>
      <div class="field"><label for="c-phone">Mobile number</label><input id="c-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="0300-0000000" value="${esc(form.phone)}" required></div>
      <div class="field"><label for="c-note">Note for the bakery <span class="muted">(optional)</span></label><textarea id="c-note" rows="2" placeholder="Colours, candles, packing">${esc(form.note)}</textarea></div>
    </section>
    <p class="pay-note">${icon('cash')}<span>You pay at pickup in cash or by bank transfer. For big cakes the bakery may ask for an advance.</span></p>
    <p class="form-error" id="form-error" role="alert"></p>
    <button type="button" class="btn btn-primary btn-block btn-lg" id="place-order">Place pre-order · ${money(cartTotal())}</button>
  </div>`;
}

function submit() {
  form.name = $('#c-name').value.trim();
  form.phone = $('#c-phone').value.trim();
  form.note = $('#c-note').value;
  const err = $('#form-error');
  let msg = '';
  if (!form.time) msg = 'Pick a pickup time.';
  else if (!form.name) msg = 'Enter your name.';
  else if (!/^[0-9+][0-9 -]{9,15}$/.test(form.phone)) msg = 'Enter a mobile number, for example 0300-0000000.';
  if (msg) { err.textContent = msg; return; }
  const slot = slots(form.date, leadDays()).find((x) => x.time === form.time);
  if (!slot || slot.closed || !slot.left) { err.textContent = 'That time just filled up. Pick another time.'; form.time = ''; render(); return; }
  const o = placeOrder({ name: form.name, phone: form.phone, lines: cart.get(), date: form.date, time: form.time, note: form.note });
  if (!o) { err.textContent = 'Nothing in this order can be made right now.'; return; }
  localStorage.setItem(MINE_KEY, JSON.stringify([o.no, ...mine()].slice(0, 10)));
  cart.set([]);
  form = { ...form, note: '', time: '' };
  location.hash = `#/shop?track=${o.no}`;
}

// ---------- track ----------
function trackView() {
  const o = order(trackNo);
  if (!o) return `<div class="checkout"><a class="back" href="#/shop">${icon('back')}Back to products</a><div class="empty">${icon('search')}<h3>Order not found</h3><p class="muted">Check the order number and try again.</p></div></div>`;
  const steps = [['received', 'Received', 'The bakery has your order.'], ['baking', 'Baking', 'It is being made now.'], ['ready', 'Ready to collect', 'Come to the counter.'], ['collected', 'Collected', 'Enjoy!']];
  const at = { received: o.createdAt, baking: o.bakingAt, ready: o.readyAt, collected: o.collectedAt };
  const idx = steps.findIndex((s) => s[0] === o.status);
  const due = balance(o);
  return `<div class="track">
    <a class="back" href="#/shop">${icon('back')}Order something else</a>
    <div class="track-head ${o.status === 'ready' ? 'is-ready' : ''}">
      <p class="eyebrow">${o.status === 'cancelled' ? 'Cancelled' : o.status === 'ready' ? 'Ready to collect' : 'Pre-order placed'}</p>
      <p class="track-no">#${o.no}</p>
      <p>Show this number at the counter.</p>
    </div>
    <div class="track-when">${icon('cal')}<div><strong>${dateLong(o.date)}</strong><span>Pickup at ${time12(o.time)}</span></div></div>
    ${o.status === 'cancelled' ? '<p class="notice">This order was cancelled. Call the bakery if this is not right.</p>' : `<ol class="progress">${steps.map((s, i) => `<li class="${i < idx ? 'done' : i === idx ? 'now' : ''}"><span class="dot">${i <= idx ? icon('check') : ''}</span><div><strong>${s[1]}</strong><span class="muted small">${i === idx ? s[2] : at[s[0]] ? clock(at[s[0]]) : ''}</span></div></li>`).join('')}</ol>`}
    <section class="card"><h2>Your order</h2>
      <ul class="plain-lines">${o.lines.map((l) => `<li><span>${l.qty} × ${lineText(l)}${l.writing ? `<span class="writing-tag">${icon('pen')}“${esc(l.writing)}”</span>` : ''}</span><strong>${money(l.price * l.qty)}</strong></li>`).join('')}</ul>
      <div class="sum-rows"><div><span>Total</span><strong>${money(total(o))}</strong></div>${o.advance ? `<div><span>Advance paid</span><span>${money(o.advance)}</span></div>` : ''}<div class="due"><span>${o.status === 'collected' ? 'Paid' : 'To pay at pickup'}</span><strong>${money(o.status === 'collected' ? total(o) - (o.advance || 0) : due)}</strong></div></div>
      ${o.note ? `<p class="note">${icon('note')}${esc(o.note)}</p>` : ''}
    </section>
  </div>`;
}

// ---------- render and events ----------
function render() {
  if (!el) return;
  el.innerHTML = view === 'track' ? trackView() : view === 'checkout' ? checkoutView() : menuView();
}

function onClick(e) {
  const t = e.target.closest('button, a');
  if (!t) return;
  if (t.dataset.cat) { cat = t.dataset.cat; render(); return; }
  if (t.dataset.add) {
    const p = product(t.dataset.add);
    if (hasOptions(p)) optionsDialog(p);
    else { addLine(lineFor(p)); render(); }
    return;
  }
  if (t.dataset.inc) { addLine(lineFor(product(t.dataset.inc))); render(); return; }
  if (t.dataset.dec) { changeQty(lineKey(lineFor(product(t.dataset.dec))), -1); render(); return; }
  if (t.id === 'open-cart') { view = 'checkout'; render(); window.scrollTo(0, 0); return; }
  if (t.hasAttribute('data-back')) { view = 'menu'; render(); window.scrollTo(0, 0); return; }
  if (t.dataset.q) { keepForm(); changeQty(t.dataset.q, Number(t.dataset.by)); render(); return; }
  if (t.dataset.day) { keepForm(); form.date = t.dataset.day; form.time = ''; $('#days').innerHTML = daysHtml(); $('#slots').innerHTML = slotsHtml(); return; }
  if (t.dataset.slot) { form.time = t.dataset.slot; $('#slots').innerHTML = slotsHtml(); $('#form-error').textContent = ''; return; }
  if (t.id === 'place-order') submit();
}
function keepForm() {
  if ($('#c-name')) { form.name = $('#c-name').value; form.phone = $('#c-phone').value; form.note = $('#c-note').value; }
}

export default {
  mount(root, params) {
    el = root;
    trackNo = params.get('track');
    view = trackNo ? 'track' : params.get('step') === 'checkout' ? 'checkout' : 'menu';
    el.addEventListener('click', onClick);
    render();
  },
  update(why) {
    if (view === 'checkout') {
      // Keep what the customer typed; only refresh the days and times, which other orders can fill.
      if (why === 'reset') { render(); return; }
      pickDefaults();
      if ($('#days')) { $('#days').innerHTML = daysHtml(); $('#slots').innerHTML = slotsHtml(); }
      return;
    }
    if (why === 'tick' && view === 'menu') return;
    const y = window.scrollY;
    render();
    window.scrollTo(0, y);
  },
  unmount() { el?.removeEventListener('click', onClick); el = null; },
};
