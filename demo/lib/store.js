// The demo's data, saved in localStorage. Every screen reads from here and changes data only through
// the actions below. Other screens open in the same browser hear about each change through a
// BroadcastChannel message and the storage event, then load the saved data again.
import { sampleState, orderTotal, dayKey, addDays, toMin, toHHMM, stamp } from '../data.js';

const KEY = 'bakery-preorder-board:v1';
const bus = 'BroadcastChannel' in window ? new BroadcastChannel('bakery-preorder-board') : null;
const subs = new Set();
let data = read();

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && saved.version === 1 && saved.seededAt && dayKey(new Date(saved.seededAt)) === dayKey(new Date())) return saved;
  } catch { /* use fresh sample data below */ }
  // Fresh sample data, also on a new day, so "today" always has orders.
  const fresh = sampleState();
  localStorage.setItem(KEY, JSON.stringify(fresh));
  return fresh;
}

export const state = () => data;
export const onChange = (fn) => { subs.add(fn); return () => subs.delete(fn); };
const tell = (why) => subs.forEach((fn) => fn(why));

function save(why) {
  localStorage.setItem(KEY, JSON.stringify(data));
  bus?.postMessage({ why });
  tell(why);
}
function refresh(why) { data = read(); tell(why || 'sync'); }
bus?.addEventListener('message', (e) => refresh(e.data?.why));
window.addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) refresh('sync'); });

// Always start a change from the latest saved data, so two open screens never undo each other.
const fresh = () => { data = read(); };

export function resetDemo() { data = sampleState(); save('reset'); }

// ---------- lookups ----------
export const today = () => dayKey(new Date());
export const product = (id) => data.products.find((p) => p.id === id);
export const order = (no) => data.orders.find((o) => o.no === Number(no));
export const total = orderTotal;
export const balance = (o) => (o.status === 'collected' ? 0 : Math.max(0, orderTotal(o) - (o.advance || 0)));
export const isActive = (o) => o.status !== 'cancelled';
export const ordersOn = (day) => data.orders.filter((o) => o.date === day).sort((a, b) => a.time.localeCompare(b.time) || a.no - b.no);
export const dueAt = (o) => stamp(o.date, o.time);

// Pickup slots for a day, with how many orders each already has.
export function slots(day, leadDays = 0) {
  const s = data.settings;
  const out = [];
  const now = new Date();
  const earliestDay = addDays(today(), leadDays);
  for (let m = toMin(s.open); m + s.slotMinutes <= toMin(s.close); m += s.slotMinutes) {
    const time = toHHMM(m);
    const taken = data.orders.filter((o) => o.date === day && o.time === time && isActive(o)).length;
    let closed = day < earliestDay;
    if (day === today()) closed = closed || m < now.getHours() * 60 + now.getMinutes() + Number(s.prepMinutes || 0);
    out.push({ time, taken, left: Math.max(0, s.perSlot - taken), closed });
  }
  return out;
}

// ---------- customer ----------
export function placeOrder({ name, phone, lines, date, time, note, source = 'online' }) {
  fresh();
  const clean = lines.filter((l) => l.qty > 0 && product(l.productId)?.available);
  if (!clean.length) return null;
  const o = { id: 'o' + data.nextNo, no: data.nextNo++, name: name.trim(), phone: phone.trim(), lines: clean, date, time, note: (note || '').trim(), status: 'received', advance: 0, advanceMethod: '', payMethod: '', source, createdAt: Date.now() };
  data.orders.push(o);
  save('new-order');
  return o;
}

// ---------- staff ----------
const STAMPS = { baking: 'bakingAt', ready: 'readyAt', collected: 'collectedAt', cancelled: 'cancelledAt' };
export function setStatus(no, status, extra = {}) {
  fresh();
  const o = order(no);
  if (!o) return null;
  const before = o.status;
  // Going back clears the later time stamps.
  const flow = ['received', 'baking', 'ready', 'collected'];
  if (flow.indexOf(status) < flow.indexOf(before)) flow.slice(flow.indexOf(status) + 1).forEach((s) => delete o[STAMPS[s]]);
  if (before === 'collected' && status !== 'collected') o.payMethod = '';
  if (before === 'cancelled') delete o.cancelledAt;
  o.status = status;
  if (STAMPS[status]) o[STAMPS[status]] = Date.now();
  Object.assign(o, extra);
  save('status');
  return before;
}

export function updateOrder(no, changes) {
  fresh();
  const o = order(no);
  if (!o) return;
  Object.assign(o, changes);
  o.lines = o.lines.filter((l) => l.qty > 0);
  save('edit');
}

export function toggleBaked(day, key) {
  fresh();
  data.baked[day] = data.baked[day] || {};
  if (data.baked[day][key]) delete data.baked[day][key];
  else data.baked[day][key] = Date.now();
  save('baked');
}

// ---------- owner ----------
export function saveProduct(p) {
  fresh();
  const old = p.id && product(p.id);
  if (old) Object.assign(old, p);
  else data.products.push({ ...p, id: 'p' + Date.now().toString(36), available: true });
  save('products');
}
export function removeProduct(id) {
  fresh();
  data.products = data.products.filter((p) => p.id !== id);
  save('products');
}
export function setAvailable(id, on) {
  fresh();
  const p = product(id);
  if (p) { p.available = on; save('products'); }
}
export function saveSettings(s) {
  fresh();
  Object.assign(data.settings, s);
  save('settings');
}
