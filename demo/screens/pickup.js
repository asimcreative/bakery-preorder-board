// Counter screen: today's pre-orders in three columns. Mark an order ready, call the customer's number,
// take the balance in cash or by bank transfer and hand it over.
import { ordersOn, today, total, balance, setStatus, order, dueAt } from '../lib/store.js';
import { icon } from '../lib/icons.js';
import { $, esc, money, time12, dateLong, minsText, clock, toast, dialog, soundSwitch, wireSound, ding, say, empty, isSoundOn } from '../lib/ui.js';

let el = null;
let find = '';
let seenReady = new Set();
let seenOrders = new Set();

function todays() {
  const words = find.trim().toLowerCase();
  return ordersOn(today()).filter((o) => o.status !== 'cancelled').filter((o) => !words || `${o.no} ${o.name} ${o.phone} ${o.phone.replace(/\D/g, '')}`.toLowerCase().includes(words));
}

function lateText(o, now) {
  const diff = (now - dueAt(o)) / 60000;
  if (o.status === 'ready' && diff > 10) return `<span class="flag flag-wait">${icon('clock')}Customer ${minsText(diff)} late</span>`;
  if ((o.status === 'received' || o.status === 'baking') && diff > 0) return `<span class="flag flag-late">${icon('alert')}Due ${minsText(diff)} ago</span>`;
  if ((o.status === 'received' || o.status === 'baking') && diff > -45) return `<span class="flag flag-soon">${icon('clock')}Due in ${minsText(-diff)}</span>`;
  return '';
}

function card(o, now) {
  const due = balance(o);
  const items = o.lines.map((l) => `<li><span class="q">${l.qty}</span>${esc(l.name)}${l.size ? ` <span class="muted">${esc(l.size)}</span>` : ''}${l.flavour ? ` <span class="muted">${esc(l.flavour)}</span>` : ''}${l.writing ? `<span class="writing-mini">${icon('pen')}${esc(l.writing)}</span>` : ''}</li>`).join('');
  if (o.status === 'collected') {
    return `<li class="pcard pcard-done" data-no="${o.no}"><div class="row"><span class="pno">#${o.no}</span><span class="muted small">${o.collectedAt ? `at ${clock(o.collectedAt)}` : ''}</span></div><p><strong>${esc(o.name)}</strong></p><p class="small muted">${money(total(o))} · ${o.payMethod === 'bank' ? 'bank transfer' : 'cash'}</p><button type="button" class="link-btn" data-undo="${o.no}">${icon('reset')}<span>Undo</span></button></li>`;
  }
  return `<li class="pcard st-${o.status}" data-no="${o.no}">
    <div class="row"><span class="pno">#${o.no}</span><span class="ptime">${icon('clock')}${time12(o.time)}</span></div>
    ${lateText(o, now)}
    <p class="pname"><strong>${esc(o.name)}</strong><span class="muted small">${esc(o.phone)}</span></p>
    <ul class="pitems">${items}</ul>
    ${o.note ? `<p class="note small">${icon('note')}${esc(o.note)}</p>` : ''}
    <div class="pmoney">${due ? `<span>To pay</span><strong>${money(due)}</strong>` : '<span class="paid-tag">Paid in advance</span>'}${o.advance && due ? `<span class="muted small">after ${money(o.advance)} advance</span>` : ''}</div>
    <div class="pacts">${o.status === 'ready'
      ? `<button type="button" class="btn btn-ghost btn-sm" data-call="${o.no}" aria-label="Call out order ${o.no}">${icon('soundOn')}Call</button><button type="button" class="btn btn-primary grow" data-collect="${o.no}">${icon('bag')}Hand over</button>`
      : `<span class="chip s-${o.status}">${o.status === 'baking' ? 'Baking' : 'Received'}</span><button type="button" class="btn btn-soft grow" data-ready="${o.no}">${icon('check')}Mark ready</button>`}</div>
  </li>`;
}

function render() {
  if (!el) return;
  const now = Date.now();
  const list = todays();
  const making = list.filter((o) => o.status === 'received' || o.status === 'baking');
  const ready = list.filter((o) => o.status === 'ready');
  const done = list.filter((o) => o.status === 'collected').sort((a, b) => (b.collectedAt || 0) - (a.collectedAt || 0));
  const all = ordersOn(today()).filter((o) => o.status !== 'cancelled');
  const toTake = all.filter((o) => o.status !== 'collected').reduce((n, o) => n + balance(o), 0);
  const taken = all.filter((o) => o.status === 'collected').reduce((n, o) => n + total(o) - (o.advance || 0), 0);
  const focus = document.activeElement?.id === 'find';
  const col = (title, cls, rows, emptyText) => `<section class="pcol ${cls}" aria-label="${title}"><header><h2>${title}</h2><span class="count">${rows.length}</span></header>${rows.length ? `<ul class="pcards">${rows.map((o) => card(o, now)).join('')}</ul>` : `<p class="col-empty">${emptyText}</p>`}</section>`;
  el.innerHTML = `
  <div class="page-head">
    <div><h1>Pickup board</h1><p class="muted">${dateLong(today())} · ${all.length - all.filter((o) => o.status === 'collected').length} still to collect · ${money(toTake)} to take at the counter · ${money(taken)} taken today</p></div>
    <div class="head-acts">${soundSwitch()}</div>
  </div>
  <label class="search search-lg"><span class="sr-only">Find an order</span>${icon('search')}<input id="find" type="search" placeholder="Find by order number, name or phone" value="${esc(find)}" autocomplete="off"></label>
  ${all.length ? `<div class="pboard">
    ${col('Being made', 'col-making', making, find ? 'No match here.' : 'Nothing left to make for today.')}
    ${col('Ready for pickup', 'col-ready', ready, find ? 'No match here.' : 'Mark an order ready when it is boxed.')}
    ${col('Collected', 'col-done', done, find ? 'No match here.' : 'Handed over orders show here.')}
  </div>` : empty('counter', 'No pickups today', 'Orders for today show here as they come in.')}`;
  wireSound(el, 'Sound is on: a chime for new orders and orders marked ready');
  if (focus) { const i = $('#find'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
}

function collectDialog(no) {
  const o = order(no);
  if (!o) return;
  const due = balance(o);
  const d = dialog('collect-dialog');
  d.innerHTML = `<div class="dlg-body dlg-sm">
    <header class="dlg-head"><div><p class="eyebrow">Hand over order #${o.no}</p><h2>${esc(o.name)}</h2></div><button type="button" class="icon-btn" data-close aria-label="Close">${icon('x')}</button></header>
    <ul class="plain-lines">${o.lines.map((l) => `<li><span>${l.qty} × ${esc(l.name)}${l.size ? ` ${esc(l.size)}` : ''}</span><span>${money(l.price * l.qty)}</span></li>`).join('')}</ul>
    <div class="sum-rows"><div><span>Total</span><strong>${money(total(o))}</strong></div>${o.advance ? `<div><span>Advance (${o.advanceMethod === 'bank' ? 'bank transfer' : 'cash'})</span><span>- ${money(o.advance)}</span></div>` : ''}<div class="due"><span>To take now</span><strong>${money(due)}</strong></div></div>
    ${due ? `<p class="muted small">How did the customer pay the balance?</p><div class="pay-btns"><button type="button" class="btn btn-primary btn-lg" id="pay-cash" data-pay="cash">${icon('cash')}Cash received</button><button type="button" class="btn btn-ghost btn-lg" id="pay-bank" data-pay="bank">${icon('bank')}Bank transfer received</button></div>`
    : `<button type="button" class="btn btn-primary btn-lg btn-block" id="handover" data-pay="${o.advanceMethod || 'cash'}">${icon('check')}Paid in full, hand over</button>`}
  </div>`;
  d.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-close')) d.close();
    if (b.dataset.pay) {
      const before = setStatus(no, 'collected', { payMethod: b.dataset.pay });
      d.close();
      toast(`Order #${no} handed over`, () => setStatus(no, before));
    }
  };
  d.showModal();
}

function onClick(e) {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.ready) { const no = Number(b.dataset.ready); seenReady.add(no); const before = setStatus(no, 'ready'); toast(`Order #${no} is ready`, () => setStatus(no, before)); return; }
  if (b.dataset.collect) { collectDialog(Number(b.dataset.collect)); return; }
  if (b.dataset.undo) { setStatus(Number(b.dataset.undo), 'ready'); toast(`Order #${b.dataset.undo} moved back to ready`); return; }
  if (b.dataset.call) {
    const o = order(b.dataset.call);
    ding([880, 660]);
    say(`Order ${o.no.toString().split('').join(' ')}, for ${o.name.split(' ')[0]}, is ready.`);
    toast(`Calling order #${o.no}${isSoundOn() ? '' : '. Turn sound on to hear it.'}`);
  }
}
function onInput(e) { if (e.target.id === 'find') { find = e.target.value; render(); } }

function remember() {
  const list = ordersOn(today());
  seenReady = new Set(list.filter((o) => o.status === 'ready').map((o) => o.no));
  seenOrders = new Set(list.map((o) => o.no));
}

export default {
  mount(root) {
    el = root;
    remember();
    el.addEventListener('click', onClick);
    el.addEventListener('input', onInput);
    render();
  },
  update(why) {
    const list = ordersOn(today());
    if (why !== 'reset' && (list.some((o) => !seenOrders.has(o.no)) || list.some((o) => o.status === 'ready' && !seenReady.has(o.no)))) ding();
    remember();
    render();
  },
  unmount() { el?.removeEventListener('click', onClick); el?.removeEventListener('input', onInput); el = null; },
};
