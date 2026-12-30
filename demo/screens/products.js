// Owner screen: add and edit products, sizes and prices, stop taking orders for an item, and set the
// bakery's currency, opening hours, pickup slots and notice rules.
import { state, saveProduct, removeProduct, setAvailable, saveSettings, product } from '../lib/store.js';
import { icon, pic, PIC_KINDS } from '../lib/icons.js';
import { $, esc, money, toast, dialog } from '../lib/ui.js';

let el = null;

const sizesText = (p) => (p.sizes ? p.sizes.map((s) => `${s.label} = ${s.price}`).join(', ') : '');
function parseSizes(text) {
  const out = [];
  for (const part of text.split(',').map((x) => x.trim()).filter(Boolean)) {
    const m = part.match(/^(.+?)\s*=\s*(\d+)$/);
    if (!m) return null;
    out.push({ label: m[1].trim(), price: Number(m[2]) });
  }
  return out;
}

function render() {
  if (!el) return;
  const s = state();
  const set = s.settings;
  el.innerHTML = `
  <div class="page-head">
    <div><h1>Products and settings</h1><p class="muted">${s.products.length} products · ${s.products.filter((p) => !p.available).length} not taking orders. Changes show on the order screen at once.</p></div>
    <button type="button" class="btn btn-primary" id="add-product">${icon('plus')}Add product</button>
  </div>
  <div class="products-grid">
    <div>${s.categories.map((c) => {
      const list = s.products.filter((p) => p.cat === c.id);
      return `<section class="panel"><div class="panel-head"><h2>${esc(c.name)}</h2><span class="muted small">${list.length}</span></div>
      ${list.length ? `<ul class="prod-rows">${list.map((p) => `<li class="${p.available ? '' : 'off'}">
        ${pic(p.pic, p.color)}
        <div class="grow"><p class="pr-name">${esc(p.name)}</p><p class="muted small">${p.sizes ? p.sizes.map((x) => `${esc(x.label)} ${money(x.price)}`).join(' · ') : money(p.price)}${p.flavours ? ` · ${esc(p.flavours.join(', '))}` : ''}</p>
        <p class="small"><span class="lead${p.lead ? '' : ' lead-today'}">${p.lead ? `${p.lead} day${p.lead > 1 ? 's' : ''} notice` : 'Same day'}</span>${p.writing ? '<span class="lead">Writing on top</span>' : ''}</p></div>
        <label class="switch"><input type="checkbox" data-avail="${p.id}"${p.available ? ' checked' : ''}><span class="track" aria-hidden="true"></span><span class="switch-l">${p.available ? 'Taking orders' : 'Paused'}</span></label>
        <button type="button" class="icon-btn" data-edit="${p.id}" aria-label="Edit ${esc(p.name)}">${icon('edit')}</button>
      </li>`).join('')}</ul>` : '<p class="muted">No products in this group yet.</p>'}</section>`;
    }).join('')}</div>
    <aside>
      <form class="panel settings" id="settings-form">
        <div class="panel-head"><h2>Settings</h2></div>
        <div class="field"><label for="s-bakery">Bakery name</label><input id="s-bakery" value="${esc(set.bakery)}" required></div>
        <div class="field"><label for="s-currency">Currency</label><input id="s-currency" value="${esc(set.currency)}" maxlength="6" required></div>
        <div class="grid-2">
          <div class="field"><label for="s-open">First pickup</label><input type="time" id="s-open" value="${set.open}" required></div>
          <div class="field"><label for="s-close">Closing time</label><input type="time" id="s-close" value="${set.close}" required></div>
        </div>
        <div class="grid-2">
          <div class="field"><label for="s-slot">Slot length</label><select id="s-slot">${[15, 30, 60].map((m) => `<option value="${m}"${set.slotMinutes === m ? ' selected' : ''}>${m} minutes</option>`).join('')}</select></div>
          <div class="field"><label for="s-per">Orders per slot</label><input type="number" id="s-per" min="1" max="50" value="${set.perSlot}" required></div>
        </div>
        <div class="grid-2">
          <div class="field"><label for="s-ahead">Days customers can book ahead</label><input type="number" id="s-ahead" min="1" max="30" value="${set.daysAhead}" required></div>
          <div class="field"><label for="s-prep">Same-day notice (minutes)</label><input type="number" id="s-prep" min="0" max="600" step="15" value="${set.prepMinutes}" required></div>
        </div>
        <p class="hint">Prices, hours and notice times are yours to set. The demo has no tax on orders; if a tax applies to you, check the rate where you work.</p>
        <button type="submit" class="btn btn-primary btn-block" id="save-settings">${icon('check')}Save settings</button>
      </form>
    </aside>
  </div>`;
}

function editDialog(id) {
  const p = id ? product(id) : { name: '', cat: state().categories[0].id, desc: '', pic: 'cake', color: '#8b2d4f', price: 500, lead: 0 };
  const d = dialog('product-dialog');
  d.innerHTML = `<form class="dlg-body" id="product-form">
    <header class="dlg-head"><div><p class="eyebrow">${id ? 'Edit product' : 'New product'}</p><h2>${id ? esc(p.name) : 'Add a product'}</h2></div><button type="button" class="icon-btn" data-close aria-label="Close">${icon('x')}</button></header>
    <div class="field"><label for="p-name">Name</label><input id="p-name" value="${esc(p.name)}" required maxlength="60"></div>
    <div class="grid-2">
      <div class="field"><label for="p-cat">Group</label><select id="p-cat">${state().categories.map((c) => `<option value="${c.id}"${c.id === p.cat ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
      <div class="field"><label for="p-pic">Picture</label><select id="p-pic">${PIC_KINDS.map((k) => `<option value="${k}"${k === p.pic ? ' selected' : ''}>${k}</option>`).join('')}</select></div>
    </div>
    <div class="field"><label for="p-desc">Short description</label><input id="p-desc" value="${esc(p.desc)}" maxlength="80"></div>
    <div class="grid-2">
      <div class="field"><label for="p-price">Price (${esc(state().settings.currency)})</label><input type="number" id="p-price" min="0" step="10" value="${p.sizes ? p.sizes[0].price : p.price}"></div>
      <div class="field"><label for="p-lead">Days of notice</label><input type="number" id="p-lead" min="0" max="14" value="${p.lead || 0}"></div>
    </div>
    <div class="field"><label for="p-sizes">Sizes and prices <span class="muted">(optional, replaces the price)</span></label><input id="p-sizes" value="${esc(sizesText(p))}" placeholder="1 lb = 1500, 2 lb = 2800"></div>
    <div class="field"><label for="p-flav">Flavours <span class="muted">(optional, comma separated)</span></label><input id="p-flav" value="${esc((p.flavours || []).join(', '))}" placeholder="Vanilla, Chocolate"></div>
    <label class="check"><input type="checkbox" id="p-writing"${p.writing ? ' checked' : ''}> Customers can ask for writing on top</label>
    <p class="form-error" id="p-error" role="alert"></p>
    <footer class="dlg-foot">${id ? `<button type="button" class="btn btn-danger-ghost" id="delete-product">${icon('trash')}Delete</button>` : ''}<span class="grow"></span><button type="submit" class="btn btn-primary" id="save-product">${icon('check')}Save product</button></footer>
  </form>`;
  d.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-close')) d.close();
    if (b.id === 'delete-product' && confirm(`Delete ${p.name}? Orders already placed keep their items.`)) { removeProduct(id); d.close(); toast(`${p.name} deleted`); }
  };
  d.onsubmit = (e) => {
    e.preventDefault();
    const sizes = parseSizes($('#p-sizes', d).value);
    if (sizes === null) { $('#p-error', d).textContent = 'Write sizes like this: 1 lb = 1500, 2 lb = 2800'; return; }
    const flavours = $('#p-flav', d).value.split(',').map((x) => x.trim()).filter(Boolean);
    const data = {
      ...(id ? { id } : {}),
      name: $('#p-name', d).value.trim(),
      cat: $('#p-cat', d).value,
      pic: $('#p-pic', d).value,
      color: p.color,
      desc: $('#p-desc', d).value.trim(),
      price: Math.max(0, Number($('#p-price', d).value) || 0),
      lead: Math.max(0, Math.round(Number($('#p-lead', d).value) || 0)),
      sizes: sizes.length ? sizes : undefined,
      flavours: flavours.length ? flavours : undefined,
      writing: $('#p-writing', d).checked,
    };
    if (!data.name) { $('#p-error', d).textContent = 'Give the product a name.'; return; }
    saveProduct(data);
    d.close();
    toast(`${data.name} saved`);
  };
  d.showModal();
}

function onClick(e) {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'add-product') editDialog(null);
  if (b.dataset.edit) editDialog(b.dataset.edit);
}
function onChangeEvt(e) {
  if (e.target.dataset.avail) {
    const p = product(e.target.dataset.avail);
    setAvailable(p.id, e.target.checked);
    toast(e.target.checked ? `${p.name} is taking orders again` : `${p.name} is paused on the order screen`);
  }
}
function onSubmit(e) {
  if (e.target.id !== 'settings-form') return;
  e.preventDefault();
  const v = (id) => $(id).value.trim();
  if (v('#s-open') >= v('#s-close')) { toast('Closing time must be after the first pickup'); return; }
  saveSettings({ bakery: v('#s-bakery'), currency: v('#s-currency'), open: v('#s-open'), close: v('#s-close'), slotMinutes: Number(v('#s-slot')), perSlot: Math.max(1, Number(v('#s-per')) || 1), daysAhead: Math.max(1, Number(v('#s-ahead')) || 1), prepMinutes: Math.max(0, Number(v('#s-prep')) || 0) });
  toast('Settings saved');
}

export default {
  mount(root) {
    el = root;
    el.addEventListener('click', onClick);
    el.addEventListener('change', onChangeEvt);
    el.addEventListener('submit', onSubmit);
    render();
  },
  update(why) {
    if (why === 'tick') return;
    // Do not wipe settings someone is typing.
    if (el?.contains(document.activeElement) && document.activeElement.closest('#settings-form') && why !== 'reset') return;
    render();
  },
  unmount() {
    el?.removeEventListener('click', onClick);
    el?.removeEventListener('change', onChangeEvt);
    el?.removeEventListener('submit', onSubmit);
    el = null;
  },
};
