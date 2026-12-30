// Router and top bar. Each screen exports mount(el, params) and may export update(why) and unmount().
import { onChange, resetDemo } from './lib/store.js';
import { icon } from './lib/icons.js';
import { $, toast } from './lib/ui.js';
import shop from './screens/shop.js';
import orders from './screens/orders.js';
import bake from './screens/bake.js';
import pickup from './screens/pickup.js';
import report from './screens/report.js';
import products from './screens/products.js';

const ROUTES = {
  shop: { screen: shop, label: 'Order', icon: 'bag', title: 'Order online' },
  orders: { screen: orders, label: 'Orders', icon: 'list', title: 'All orders' },
  bake: { screen: bake, label: 'Bake list', icon: 'oven', title: 'Bake list by day' },
  pickup: { screen: pickup, label: 'Pickup', icon: 'counter', title: 'Pickup board' },
  report: { screen: report, label: 'Report', icon: 'chart', title: 'Report' },
  products: { screen: products, label: 'Products', icon: 'tag', title: 'Products and settings' },
};

let active = null;

function route() {
  const [path, query] = location.hash.replace(/^#\/?/, '').split('?');
  return { name: ROUTES[path] ? path : 'shop', params: new URLSearchParams(query || '') };
}

function bar(current) {
  const links = Object.entries(ROUTES).map(([k, r]) => `<a href="#/${k}"${k === current ? ' aria-current="page"' : ''}>${icon(r.icon)}<span>${r.label}</span></a>`).join('');
  return `<header class="topbar">
  <a class="brand" href="#/shop"><span class="brand-mark">${icon('logo')}</span><span>Bakery <span class="wide">Pre-order </span>Board</span></a>
  <nav class="nav" aria-label="Screens">${links}</nav>
  <div class="bar-end"><span class="sample" title="Every name, order and number here is made up">Sample data</span><button type="button" class="link-btn" id="reset" aria-label="Reset demo" title="Reset demo">${icon('reset')}<span>Reset demo</span></button></div>
</header>`;
}

function render() {
  const { name, params } = route();
  const r = ROUTES[name];
  document.title = `${r.title} | Bakery Pre-order Board demo`;
  document.body.dataset.screen = name;
  $('#topbar').innerHTML = bar(name);
  $('#reset').addEventListener('click', () => {
    if (!confirm('Reset the demo? This brings back the sample products, settings and orders.')) return;
    resetDemo();
    toast('Sample data is back');
  });
  active?.unmount?.();
  const el = $('#view');
  el.innerHTML = '';
  el.className = `view view-${name}`;
  active = r.screen;
  active.mount(el, params);
}

window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
onChange((why) => active?.update?.(why));
setInterval(() => active?.update?.('tick'), 30000);
render();
