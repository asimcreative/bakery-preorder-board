// Sample data for the demo: the products, the settings and a week of made-up orders.
// Change the products and settings here. Names and phone numbers are made up.

export const CATEGORIES = [
  { id: 'cakes', name: 'Cakes' },
  { id: 'sweet', name: 'Cupcakes and desserts' },
  { id: 'savoury', name: 'Bread and savoury' },
  { id: 'tea', name: 'Tea-time and biscuits' },
];

// sizes: pick one, each with its own price. flavours: pick one. writing: the customer can ask for writing on top.
// lead: how many days ahead the item must be ordered (0 means it can be picked up today).
export const PRODUCTS = [
  { id: 'choc-fudge', cat: 'cakes', name: 'Chocolate Fudge Cake', desc: 'Moist chocolate sponge with a thick fudge layer.', pic: 'cake', color: '#6b3a22', sizes: [{ label: '1 lb', price: 1500 }, { label: '2 lb', price: 2800 }, { label: '3 lb', price: 4000 }], writing: true, lead: 1 },
  { id: 'pineapple', cat: 'cakes', name: 'Pineapple Cream Cake', desc: 'Light vanilla sponge, fresh cream and pineapple.', pic: 'cake', color: '#d9a21b', sizes: [{ label: '1 lb', price: 1300 }, { label: '2 lb', price: 2500 }, { label: '3 lb', price: 3600 }], writing: true, lead: 1 },
  { id: 'red-velvet', cat: 'cakes', name: 'Red Velvet Cake', desc: 'Soft red sponge with cream cheese frosting.', pic: 'cake', color: '#b3263b', sizes: [{ label: '1 lb', price: 1700 }, { label: '2 lb', price: 3200 }, { label: '3 lb', price: 4600 }], writing: true, lead: 1 },
  { id: 'black-forest', cat: 'cakes', name: 'Black Forest Cake', desc: 'Chocolate sponge, cream and cherries.', pic: 'cake', color: '#3f2a2e', sizes: [{ label: '1 lb', price: 1400 }, { label: '2 lb', price: 2700 }, { label: '3 lb', price: 3900 }], writing: true, lead: 1 },
  { id: 'coffee', cat: 'cakes', name: 'Coffee Caramel Cake', desc: 'Coffee sponge with salted caramel cream.', pic: 'cake', color: '#9a6232', sizes: [{ label: '1 lb', price: 1600 }, { label: '2 lb', price: 3000 }], writing: true, lead: 2 },
  { id: 'cupcakes', cat: 'sweet', name: 'Cupcakes, box of 6', desc: 'Swirled buttercream on soft cupcakes.', pic: 'cupcake', color: '#c45a8a', price: 1200, flavours: ['Vanilla', 'Chocolate', 'Mixed'], lead: 1 },
  { id: 'brownies', cat: 'sweet', name: 'Fudge Brownies, box of 4', desc: 'Dense and chewy with a crackly top.', pic: 'box', color: '#5a3424', price: 950, lead: 0 },
  { id: 'trifle', cat: 'sweet', name: 'Fruit Trifle, 1 kg', desc: 'Custard, jelly, sponge and fruit in a tub.', pic: 'trifle', color: '#d0643b', price: 1100, lead: 1 },
  { id: 'milk-bread', cat: 'savoury', name: 'Milk Bread, large loaf', desc: 'Soft white sandwich loaf, sliced.', pic: 'bread', color: '#c08a4a', price: 240, lead: 0 },
  { id: 'patties', cat: 'savoury', name: 'Chicken Patties, box of 6', desc: 'Flaky puff pastry with spiced chicken.', pic: 'patty', color: '#c9822e', price: 660, lead: 0 },
  { id: 'rolls', cat: 'savoury', name: 'Dinner Rolls, pack of 12', desc: 'Small soft rolls for a dinner table.', pic: 'bread', color: '#b5793d', price: 380, lead: 0 },
  { id: 'nankhatai', cat: 'tea', name: 'Nan Khatai, 500 g', desc: 'Crumbly butter biscuits with cardamom.', pic: 'cookie', color: '#c7953e', price: 700, lead: 0 },
  { id: 'rusk', cat: 'tea', name: 'Cake Rusk, 400 g', desc: 'Twice baked and crisp, for chai.', pic: 'cookie', color: '#a8692e', price: 480, lead: 0 },
  { id: 'plum-cake', cat: 'tea', name: 'Plum Cake, 1 lb', desc: 'Rich tea cake with dried fruit.', pic: 'box', color: '#7a3b4c', price: 850, lead: 1 },
];

// Prices, slots and rules are settings because they differ for every bakery.
export const SETTINGS = {
  bakery: 'Sweet Crumb Bakery',
  currency: 'Rs',
  open: '09:00',
  close: '21:00',
  slotMinutes: 30,
  perSlot: 4,
  daysAhead: 7,
  prepMinutes: 60,
};

const PEOPLE = [
  'Ayesha Khan', 'Bilal Ahmed', 'Sana Tariq', 'Usman Malik', 'Hira Siddiqui', 'Faisal Qureshi', 'Mahnoor Raza', 'Hamza Sheikh',
  'Zainab Ali', 'Omar Farooq', 'Iqra Javed', 'Danish Iqbal', 'Rabia Aslam', 'Kamran Butt', 'Nida Hussain', 'Saad Mirza',
  'Areeba Noor', 'Talha Chaudhry', 'Maryam Abbasi', 'Junaid Akhtar', 'Komal Anwar', 'Asad Rehman', 'Fatima Zafar', 'Waqas Saleem',
  'Amna Yousaf', 'Shoaib Haider', 'Laiba Khalid', 'Adeel Nawaz', 'Sadia Imran', 'Haris Latif', 'Mariam Shah', 'Fahad Riaz',
];
const WRITING = ['Happy Birthday Hamza', 'Well Done Zara', 'Happy Birthday Abbu', 'Welcome Home Baby Ahmed', 'Happy 10th Anniversary', 'Best of Luck Bilal', 'Happy Birthday Noor', 'Congratulations Dr. Sara', 'Happy Retirement', 'Happy 1st Birthday Eman', 'Thank You Teacher', 'Happy Birthday Dadi'];
const NOTES = ['Please add candles', 'Less sweet if possible', 'Pink and white colours please', 'Will send driver to collect', 'Please pack the patties separately', 'Call when ready', ''];

// A small seeded random number generator, so the sample data looks the same on every reset.
function rng(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (key, n) => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + n)); };
export const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
export const toHHMM = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
export const stamp = (key, hhmm) => { const [y, m, d] = key.split('-').map(Number); const t = toMin(hhmm); return new Date(y, m - 1, d, Math.floor(t / 60), t % 60).getTime(); };

export function lineFor(product, opts = {}) {
  const size = product.sizes ? (product.sizes.find((s) => s.label === opts.size) || product.sizes[0]) : null;
  return {
    productId: product.id,
    name: product.name,
    size: size ? size.label : '',
    flavour: product.flavours ? (opts.flavour || product.flavours[0]) : '',
    writing: product.writing ? (opts.writing || '') : '',
    price: size ? size.price : product.price,
    qty: opts.qty || 1,
  };
}

export const orderTotal = (o) => o.lines.reduce((s, l) => s + l.price * l.qty, 0);

export function sampleState(now = Date.now()) {
  const r = rng(20261230);
  const pick = (arr) => arr[Math.floor(r() * arr.length)];
  const today = dayKey(new Date(now));
  const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
  const cakes = PRODUCTS.filter((p) => p.cat === 'cakes');
  const others = PRODUCTS.filter((p) => p.cat !== 'cakes');
  const orders = [];
  let no = 1001;
  let person = 0;
  let written = 0;
  const nextWriting = () => WRITING[written++ % WRITING.length];
  const phone = (i) => `0300-00000${String(10 + (i % 90)).padStart(2, '0')}`;

  function make(day, time, status, extra = {}) {
    const lines = [];
    if (extra.lines) lines.push(...extra.lines);
    else {
      if (r() < 0.6) {
        const c = pick(cakes);
        lines.push(lineFor(c, { size: pick(c.sizes).label, writing: r() < 0.75 ? nextWriting() : '' }));
      }
      const n = lines.length ? Math.floor(r() * 2) : 1 + Math.floor(r() * 2);
      for (let i = 0; i < n; i++) {
        const p = pick(others);
        if (lines.some((l) => l.productId === p.id)) continue;
        lines.push(lineFor(p, { qty: p.price < 500 ? 1 + Math.floor(r() * 3) : 1, flavour: p.flavours ? pick(p.flavours) : '' }));
      }
    }
    const name = PEOPLE[person % PEOPLE.length];
    const o = {
      id: 'o' + no,
      no: no++,
      name,
      phone: phone(person++),
      lines,
      date: day,
      time,
      note: extra.note ?? (r() < 0.35 ? pick(NOTES) : ''),
      status,
      advance: 0,
      advanceMethod: '',
      payMethod: '',
      source: r() < 0.7 ? 'online' : 'phone',
      createdAt: Math.min(stamp(addDays(day, -1 - Math.floor(r() * 3)), toHHMM(600 + Math.floor(r() * 20) * 30)), now - (2 + Math.floor(r() * 40)) * 3600000),
    };
    const total = orderTotal(o);
    if (status !== 'cancelled' && lines.some((l) => byId[l.productId].cat === 'cakes') && r() < 0.65) {
      o.advance = Math.round((total * 0.5) / 100) * 100;
      o.advanceMethod = r() < 0.5 ? 'cash' : 'bank';
    }
    const t = stamp(day, time);
    if (status === 'baking' || status === 'ready' || status === 'collected') o.bakingAt = t - 150 * 60000;
    if (status === 'ready' || status === 'collected') o.readyAt = t - 40 * 60000;
    if (status === 'collected') { o.collectedAt = t + Math.floor(r() * 25) * 60000; o.payMethod = r() < 0.7 ? 'cash' : 'bank'; }
    if (status === 'cancelled') o.cancelledAt = o.createdAt + 3600000;
    orders.push(o);
    return o;
  }

  // The last six days: collected orders for the report.
  for (let d = -6; d <= -1; d++) {
    const count = 4 + Math.floor(r() * 4);
    for (let i = 0; i < count; i++) make(addDays(today, d), toHHMM(600 + Math.floor(r() * 20) * 30), r() < 0.06 ? 'cancelled' : 'collected');
  }

  // Today: times placed around the current time so the pickup board looks like a working day.
  const nowMin = Math.round((new Date(now).getHours() * 60 + new Date(now).getMinutes()) / 15) * 15;
  const at = (offset) => toHHMM(Math.min(23 * 60 + 45, Math.max(0, nowMin + offset)));
  const ch = byId['choc-fudge'], rv = byId['red-velvet'], pa = byId.pineapple, bf = byId['black-forest'];
  make(today, at(-180), 'collected', { lines: [lineFor(byId.patties, { qty: 2 }), lineFor(byId['milk-bread'])], note: '' });
  make(today, at(-120), 'collected', { lines: [lineFor(pa, { size: '2 lb', writing: 'Happy Birthday Ammi' })], note: '' });
  make(today, at(-75), 'collected', { lines: [lineFor(byId.cupcakes, { flavour: 'Chocolate' }), lineFor(byId.brownies)] });
  make(today, at(-30), 'ready', { lines: [lineFor(ch, { size: '2 lb', writing: 'Happy 5th Birthday Ali' }), lineFor(byId.patties)], note: 'Please add candles' });
  make(today, at(15), 'ready', { lines: [lineFor(byId.nankhatai, { qty: 2 }), lineFor(byId.rusk)], note: '' });
  make(today, at(45), 'baking', { lines: [lineFor(rv, { size: '1 lb', writing: 'Happy Anniversary' })], note: 'Red and white roses on top' });
  make(today, at(90), 'baking', { lines: [lineFor(byId.rolls, { qty: 2 }), lineFor(byId.trifle)], note: '' });
  make(today, at(150), 'received', { lines: [lineFor(bf, { size: '3 lb', writing: 'Congratulations Sana' }), lineFor(byId.cupcakes, { flavour: 'Mixed' })], note: 'Will send driver to collect' });
  make(today, at(210), 'received', { lines: [lineFor(byId['plum-cake']), lineFor(byId.nankhatai)], note: '' });

  // The coming days: orders waiting for their day.
  const ahead = [[1, 7], [2, 4], [3, 3], [5, 2]];
  for (const [d, count] of ahead) {
    for (let i = 0; i < count; i++) make(addDays(today, d), toHHMM(660 + Math.floor(r() * 18) * 30), 'received');
  }
  make(addDays(today, 2), '17:00', 'cancelled', { note: 'Customer called to cancel' });

  // Today's tick marks on the bake list start empty.
  return { version: 1, settings: { ...SETTINGS }, categories: CATEGORIES.map((c) => ({ ...c })), products: PRODUCTS.map((p) => ({ ...p, available: true })), orders, nextNo: no, baked: {}, seededAt: now };
}
