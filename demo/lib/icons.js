// Line icons and product pictures drawn for this demo. Icons are 24x24 and use the current text color.
const svg = (body, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;

const ICONS = {
  whisk: '<path d="M12 3c-3 0-5 4-5 8 0 2.5 2 4 5 4s5-1.5 5-4c0-4-2-8-5-8z"/><path d="M12 3v12M9.5 4.5c-.5 3 0 7 2.5 10.5M14.5 4.5c.5 3 0 7-2.5 10.5"/><path d="M12 15v6"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  oven: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><rect x="7" y="12" width="10" height="5" rx="1"/><path d="M7 6.5h.01M10 6.5h.01"/>',
  counter: '<path d="M3 10h18v3H3z"/><path d="M5 13v7M19 13v7"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/>',
  chart: '<path d="M4 20V4M4 20h16"/><rect x="7" y="12" width="3" height="5" rx="1"/><rect x="12" y="8" width="3" height="9" rx="1"/><rect x="17" y="5" width="3" height="12" rx="1"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8" r="1.3"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>',
  print: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  note: '<path d="M5 3h10l4 4v14H5z"/><path d="M14 3v5h5M8 12h8M8 16h5"/>',
  pen: '<path d="M3 21c3-1 5-3 7-6l7-9a2 2 0 0 1 3 2.5L13 16c-3 2.5-6 4-10 5z"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  soundOn: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  soundOff: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="m17 9.5 5 5M22 9.5l-5 5"/>',
  cash: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v.01M18 14.5v.01"/>',
  bank: '<path d="M3 9.5 12 4l9 5.5"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
  alert: '<path d="M12 4 2.5 20h19z"/><path d="M12 10v4.5M12 17.5v.01"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
  logo: '<path d="M4 20h16"/><path d="M5 20v-6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6"/><path d="M5 16c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 5 0"/><path d="M12 12V8"/><path d="M12 4.5c.8.8.8 2 0 3-.8-1-.8-2.2 0-3z"/>',
};
export const icon = (name, cls) => svg(ICONS[name] || '', cls);

// Product pictures: a soft tile with a simple drawing, tinted by the product color.
const PICS = {
  cake: '<path d="M10 40h44v14H10z" fill="#fff" fill-opacity=".9"/><path d="M10 40c4 4 7 4 11 0s7-4 11 0 7 4 11 0 7-4 11 0" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 28h36v12H14z" fill="currentColor" fill-opacity=".85"/><path d="M14 28c3 3 6 3 9 0s6-3 9 0 6 3 9 0 6-3 9 0" fill="none" stroke="#fff" stroke-width="2.5"/><path d="M32 28v-8" stroke="#3a2a22" stroke-width="2.5"/><path d="M32 12c2 2 2 5 0 7-2-2-2-5 0-7z" fill="#f2a33a"/><path d="M8 56h48" stroke="#3a2a22" stroke-width="3" stroke-linecap="round"/>',
  cupcake: '<path d="M18 34h28l-4 20H22z" fill="#fff" fill-opacity=".9" stroke="currentColor" stroke-width="2.5"/><path d="M24 34l2 20M32 34v20M40 34l-2 20" stroke="currentColor" stroke-width="2"/><path d="M16 34c-2-6 3-10 8-9 1-6 13-8 16-1 5-1 9 4 8 10z" fill="currentColor" fill-opacity=".85"/><circle cx="32" cy="18" r="4" fill="#c8323c"/>',
  bread: '<path d="M10 40c0-12 10-18 22-18s22 6 22 18v10a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z" fill="currentColor" fill-opacity=".8"/><path d="M22 30l4 8M32 28l2 9M42 30l-1 8" stroke="#fff" stroke-width="2.5" stroke-linecap="round" fill="none"/>',
  patty: '<path d="M8 46l24-22 24 22z" fill="currentColor" fill-opacity=".85"/><path d="M14 46h36" stroke="#fff" stroke-width="2.5"/><path d="M20 40l4-4M30 38l4-5M40 40l3-3" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
  cookie: '<circle cx="28" cy="34" r="16" fill="currentColor" fill-opacity=".8"/><circle cx="40" cy="38" r="12" fill="currentColor" fill-opacity=".95" stroke="#fff" stroke-width="2"/><circle cx="24" cy="30" r="2" fill="#fff"/><circle cx="30" cy="38" r="1.8" fill="#fff"/><circle cx="38" cy="36" r="1.8" fill="#fff"/><circle cx="43" cy="42" r="1.8" fill="#fff"/>',
  trifle: '<path d="M16 22h32l-4 32H20z" fill="#fff" fill-opacity=".9" stroke="currentColor" stroke-width="2.5"/><path d="M18 30h28l-1 8H19z" fill="currentColor" fill-opacity=".85"/><path d="M19.5 42h25l-1 6h-23z" fill="#f2c94c"/><circle cx="26" cy="20" r="3" fill="#c8323c"/><circle cx="36" cy="19" r="3" fill="#6ab04c"/>',
  box: '<path d="M10 26h44v28H10z" fill="currentColor" fill-opacity=".8"/><path d="M8 20h48v8H8z" fill="currentColor"/><path d="M32 20v34" stroke="#fff" stroke-width="3"/><path d="M32 20c-4-6-12-6-10 0M32 20c4-6 12-6 10 0" stroke="#fff" stroke-width="2.5" fill="none"/>',
};
export const pic = (kind, color) => `<span class="pic" style="--tint:${color}" aria-hidden="true"><svg viewBox="0 0 64 64" width="64" height="64">${PICS[kind] || PICS.box}</svg></span>`;
export const PIC_KINDS = Object.keys(PICS);
